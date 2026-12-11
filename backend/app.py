"""Proyecto 5º semestre: Chimalhuacán sin violencia (Centinela Digital).

API JSON para la app de Expo (rutas que empiezan con /api):
    POST /api/registro          crea una cuenta y devuelve un token
    POST /api/iniciar-sesion    revisa usuario y contraseña y devuelve un token
    GET  /api/fuentes           instituciones, líneas de ayuda, fuentes consultadas y avisos (pública)
    POST /api/cambiar-password  cambia la contraseña propia y devuelve un token nuevo
    POST /api/cambiar-palabra   crea o cambia la palabra secreta de recuperación (pide la contraseña)
    POST /api/recuperar         cambia la contraseña con la palabra secreta o con un código del personal (pública)
    GET  /api/yo                dice quién es el dueño del token
    GET  /api/detecte/opciones  roles, lugares, sobre, colonias, violentómetro y cuestionario
    POST /api/detecte           guarda las respuestas, calcula la evaluación y devuelve el folio
    GET  /api/evaluacion/<folio> nivel de riesgo de un folio propio
    GET  /api/oriente/<folio>   orientación personalizada de un folio propio
    GET  /api/canalice/<folio>  institución sugerida, lista y canalización guardada
    POST /api/canalice/<folio>  guarda la canalización confirmada (simulación, no envía nada)
    GET  /api/seguimiento       casos propios con su línea de tiempo
    GET  /api/avisos            cambios de estado sin leer
    POST /api/avisos/<id>/visto marca un aviso propio como leído
    GET  /api/personal/casos    casos con su bitácora; ?estado=Recibido filtra por estatus (solo personal)
    POST /api/personal/casos/<folio>/estado  cambia el estado de un caso (solo personal)
    POST /api/personal/casos/<folio>/notas   agrega una nota interna al caso (solo personal)
    GET  /api/personal/casos.csv  la tabla de reportes en CSV; ?estado= filtra igual (solo personal)
    GET  /api/personal/bitacora últimos cambios de estatus de todos los casos (solo personal)
    GET  /api/indicadores       tablero de cifras agregadas con privacidad; ?periodo= filtra (solo personal)
    GET  /api/personal/usuarios cuentas con rol, fecha y casos; ?buscar=texto filtra (solo personal)
    POST /api/personal/usuarios/<id>/rol  cambia el rol comun <-> personal (solo personal)
    POST /api/personal/usuarios/<id>/codigo  genera un código de recuperación (solo personal)

GET / solo responde que la API está encendida: la página web es el frontend de Expo.

Base de datos: MySQL / MariaDB de XAMPP (ver base_de_datos.sql y conexion_bd.py).
Los datos de conexión van en backend/.env (ver backend/.env.example).

Uso (dentro de la carpeta backend, con el venv activado y MySQL encendido en XAMPP):
    pip install -r requirements.txt
    python app.py
"""
import csv
import io
import os
import re
import secrets
from contextlib import closing
from datetime import datetime, timezone
from functools import wraps
import hashlib
import hmac

from dotenv import load_dotenv
from pymysql.err import IntegrityError, MySQLError
from flask import Flask, Response, g, jsonify, request
from flask_cors import CORS
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash, generate_password_hash

from conexion_bd import Conexion, ErrorBaseDatos, leer_configuracion, sentencias_del_archivo
from consultas_reportes import (ESTATUS_PERMITIDOS, consultar_reportes, contar_reportes_por_estatus,
                                 fila_para_tabla, normalizar_estatus)
from fuentes_oficiales import ESTADISTICAS_SESNSP, FUENTE_COLONIAS, LIMITES_COLONIAS
from instituciones import ATENCION_CIUDADANA, INSTITUCION_POR_CLAVE, INSTITUCIONES, datos_fuentes
from orientacion import construir_orientacion

BASE = os.path.dirname(os.path.abspath(__file__))

# La clave secreta y los datos de MySQL viven en backend/.env, que nunca se sube a Git.
load_dotenv(os.path.join(BASE, ".env"))
SECRET_KEY = os.environ.get("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("Falta SECRET_KEY. Crea backend/.env usando backend/.env.example como guía.")
CONFIG_BD = leer_configuracion()

app = Flask(__name__)
# Conserva el orden original de los datos (por ejemplo, "yo" antes que "otra") y los acentos.
app.json.sort_keys = False
app.json.ensure_ascii = False

# CORS deja que el frontend web, que corre en otra dirección, llame a la API.
# CORS_ORIGENES (en .env o en Render) limita qué páginas pueden llamarla, separadas por comas,
# por ejemplo: https://mi-sitio.netlify.app,http://localhost:8081
# Si no se define (en la compu), se permite cualquier origen: es aceptable porque la API usa un
# token en el encabezado Authorization y no cookies, así que otra página web no tiene ese token.
ORIGENES_PERMITIDOS = [o.strip().rstrip("/") for o in os.environ.get("CORS_ORIGENES", "").split(",") if o.strip()]
# expose_headers deja que la página lea el nombre del archivo CSV que descarga el personal.
CORS(app, resources={r"/api/*": {"origins": ORIGENES_PERMITIDOS or "*"}}, expose_headers=["Content-Disposition"])

# Token firmado: cualquiera puede leerlo, pero nadie puede alterarlo sin SECRET_KEY.
serializador = URLSafeTimedSerializer(SECRET_KEY, salt="token-api")
TOKEN_DURACION = 8 * 60 * 60  # 8 horas, en segundos: después hay que iniciar sesión de nuevo

# ---------------------------------------------------------------------------
# Contenido del paso 1 (Detecte). Para cambiar preguntas, edita aquí.
# ---------------------------------------------------------------------------
ROLES = ["Estudiante", "Madre, padre o tutor", "Docente", "Otra persona de la comunidad"]
LUGARES = ["En casa", "En la escuela", "En la calle o en la colonia",
           "En internet o redes sociales", "En varios lugares"]
SOBRE = {"yo": "Me está pasando a mí", "otra": "Le está pasando a otra persona"}

# Violentómetro: de menor a mayor gravedad. "nivel" 1=bajo, 2=medio, 3=alto, 4=alerta.
VIOLENTOMETRO = [
    {"nivel": 1, "clave": "bajo", "titulo": "Ten cuidado", "texto": "La violencia puede aumentar.", "preguntas": [
        ("v01", "Te hacen bromas que te lastiman"),
        ("v02", "Te ignoran o dejan de hablarte para castigarte"),
        ("v03", "Te mienten o te engañan"),
        ("v04", "Te culpan de todo lo que sale mal"),
        ("v05", "Se burlan de ti o te ponen apodos que te hieren"),
        ("v06", "Te vigilan o revisan tu celular sin permiso"),
    ]},
    {"nivel": 2, "clave": "medio", "titulo": "Reacciona", "texto": "No te dejes destruir.", "preguntas": [
        ("v07", "Te humillan frente a otras personas"),
        ("v08", "Te prohíben ver a tus amistades o a tu familia"),
        ("v09", "Controlan lo que haces, a dónde vas o con quién hablas"),
        ("v10", "Te intimidan o te amenazan con hacerte daño"),
        ("v11", "Rompen o esconden tus cosas a propósito"),
        ("v12", "Te presionan o te chantajean para que hagas lo que no quieres"),
    ]},
    {"nivel": 3, "clave": "alto", "titulo": "Necesitas ayuda", "texto": "Habla con una persona profesional.", "preguntas": [
        ("v13", "Te empujan, te jalonean o te pellizcan"),
        ("v14", "Te golpean, te dan cachetadas o patadas"),
        ("v15", "Te encierran o no te dejan salir"),
        ("v16", "Te tocan u obligan a tener contacto sexual sin tu permiso"),
    ]},
    {"nivel": 4, "clave": "alerta", "titulo": "Alerta", "texto": "Tu seguridad puede estar en peligro.", "preguntas": [
        ("v17", "Te amenazan con un arma o con un objeto con el que podrían herirte"),
        ("v18", "Te han dicho que te van a matar o a hacer un daño grave"),
        ("v19", "Sientes que tu vida está en peligro"),
    ]},
]

# Cuestionario de señales de riesgo (Sí / No).
CUESTIONARIO = [
    {"codigo": "c01", "texto": "¿Sientes miedo de ir a tu casa, a la escuela o a ciertos lugares?"},
    {"codigo": "c02", "texto": "¿Has dejado de convivir con tus amistades o familia por esta situación?"},
    {"codigo": "c03", "texto": "¿Ha cambiado tu forma de dormir, de comer o de estudiar o trabajar?"},
    {"codigo": "c04", "texto": "¿Te han dicho que no cuentes lo que pasa, o que algo malo ocurrirá si lo haces?"},
    {"codigo": "c05", "texto": "¿Esta situación pasa cada vez con más frecuencia o con más fuerza?"},
    {"codigo": "c06", "texto": "¿Has sentido que no quieres seguir adelante o has pensado en hacerte daño?",
     "apoyo": "Gracias por decirlo. No tienes que pasar por esto sola o solo. Puedes llamar a la Línea de la Vida al 800 911 2000, y si es urgente, al 911.",
     "apoyo_otra": "Gracias por decirlo. Si esa persona ha pensado en hacerse daño, no tiene que pasar por esto sola. Pueden llamar juntos a la Línea de la Vida al 800 911 2000, y si es urgente, al 911."},
    {"codigo": "c07", "texto": "¿Hay una persona adulta de confianza que sepa lo que está pasando?"},
]

OTRA_COLONIA = "Otra / no sé"

USUARIO_RE = re.compile(r"^[A-Za-z0-9_.-]{3,40}$")

CODIGOS_V = {codigo for g in VIOLENTOMETRO for codigo, _ in g["preguntas"]}

# ---------------------------------------------------------------------------
# Paso 2 (Evalúe): cálculo automático del nivel de riesgo
# ---------------------------------------------------------------------------
NIVEL_DE_PREGUNTA = {codigo: g["nivel"] for g in VIOLENTOMETRO for codigo, _ in g["preguntas"]}
NIVEL_BAJO, NIVEL_ALERTA = 1, 4
NIVELES = {
    1: {"clave": "bajo", "nombre": "Bajo", "texto": "Riesgo bajo: ten cuidado, la violencia puede aumentar."},
    2: {"clave": "medio", "nombre": "Medio", "texto": "Riesgo medio: reacciona y busca el apoyo de alguien de confianza."},
    3: {"clave": "alto", "nombre": "Alto", "texto": "Riesgo alto: necesitas ayuda profesional."},
    4: {"clave": "alerta", "nombre": "Alerta", "texto": "ALERTA: tu seguridad puede estar en peligro. Llama al 911 ahora."},
}
PREGUNTA_C06 = next(p for p in CUESTIONARIO if p["codigo"] == "c06")
APOYO_C06 = {"yo": PREGUNTA_C06["apoyo"], "otra": PREGUNTA_C06["apoyo_otra"]}
APOYO_ALERTA = "Tu seguridad puede estar en peligro. Llama al 911 ahora."


def calcular_riesgo(marcadas, respuestas):
    """Calcula el nivel de riesgo (1=Bajo, 2=Medio, 3=Alto, 4=Alerta). Regla acordada:

    1. Nivel base: el nivel más alto marcado en el violentómetro. Sin marcas, empieza en Bajo.
    2. Si c04 (te dijeron que no cuentes) o c05 (la situación aumenta) es "Sí", sube UN nivel.
       Si las dos son "Sí", también sube uno solo. Alto con una señal llega a Alerta.
    3. Si c06 (hacerse daño) es "Sí" o hay una marca del nivel Alerta (v17 a v19),
       el resultado siempre es Alerta.

    c01, c02, c03, c07 y las preguntas sin contestar no cambian el nivel.
    Devuelve (nivel, motivos). Es una orientación, no un diagnóstico.
    """
    base = max((NIVEL_DE_PREGUNTA[c] for c in marcadas), default=NIVEL_BAJO)
    if marcadas:
        motivos = [f"Marcaste situaciones del nivel {NIVELES[base]['nombre']} en el violentómetro."]
    else:
        motivos = ["No marcaste situaciones en el violentómetro."]

    nivel = base
    if respuestas.get("c04") == "si" or respuestas.get("c05") == "si":
        nivel = min(base + 1, NIVEL_ALERTA)
        motivos.append("Indicaste que te han pedido no contar lo que pasa o que la situación aumenta; por eso sube un nivel.")
    if respuestas.get("c06") == "si":
        nivel = NIVEL_ALERTA
        motivos.append("La respuesta sobre hacerse daño lleva a Alerta para ofrecer apoyo de inmediato.")
    if base == NIVEL_ALERTA:
        nivel = NIVEL_ALERTA
    return nivel, motivos


def respuestas_de_deteccion(db, deteccion_id):
    """Lee lo guardado en Detecte: (códigos marcados del violentómetro, respuestas Sí/No)."""
    filas = db.execute("SELECT codigo, valor FROM detecciones_respuestas WHERE deteccion_id = %s",
                       (deteccion_id,)).fetchall()
    marcadas = {f["codigo"] for f in filas if f["codigo"] in CODIGOS_V and f["valor"] == 1}
    respuestas = {f["codigo"]: "si" if f["valor"] == 1 else "no" for f in filas if f["codigo"] not in CODIGOS_V}
    return marcadas, respuestas


def guardar_evaluacion(db, deteccion_id):
    """Calcula y guarda la evaluación si aún no existe. No hace commit."""
    nivel, _ = calcular_riesgo(*respuestas_de_deteccion(db, deteccion_id))
    db.execute("INSERT IGNORE INTO evaluaciones (deteccion_id, nivel) VALUES (%s, %s)", (deteccion_id, nivel))


def cargar_caso(db, folio, usuario):
    """Devuelve los datos de un folio de ese usuario, o None si no existe o es de otra persona.
    Los folios guardados antes de existir Evalúe se evalúan aquí."""
    deteccion = db.execute("SELECT * FROM detecciones WHERE id = %s AND usuario = %s", (folio, usuario)).fetchone()
    if not deteccion:
        return None
    guardar_evaluacion(db, folio)
    db.commit()
    evaluacion = db.execute("SELECT nivel, fecha FROM evaluaciones WHERE deteccion_id = %s", (folio,)).fetchone()
    marcadas, respuestas = respuestas_de_deteccion(db, folio)
    apoyo = None
    if evaluacion["nivel"] == NIVEL_ALERTA:
        apoyo = APOYO_C06[deteccion["sobre"]] if respuestas.get("c06") == "si" else APOYO_ALERTA
    return {"folio": folio, "sobre": deteccion["sobre"], "lugar": deteccion["lugar"], "nivel": evaluacion["nivel"],
            "fecha": fecha_local(evaluacion["fecha"]), "marcadas": marcadas, "respuestas": respuestas, "apoyo": apoyo}


# ---------------------------------------------------------------------------
# Paso 5 (Dé seguimiento): estados del caso y bitácora
# ---------------------------------------------------------------------------
ROL_COMUN, ROL_PERSONAL = "comun", "personal"
ESTADOS = [
    {"clave": "recibido", "nombre": "Recibido"},
    {"clave": "en_revision", "nombre": "En revisión"},
    {"clave": "canalizado", "nombre": "Canalizado"},
    {"clave": "en_atencion", "nombre": "En atención"},
    {"clave": "concluido", "nombre": "Concluido"},
]
NOMBRE_ESTADO = {e["clave"]: e["nombre"] for e in ESTADOS}
# La persona debe aceptar la canalización: sin ella, el personal no puede usar estos estados.
ESTADOS_QUE_REQUIEREN_CANALIZACION = {"canalizado", "en_atencion"}
AUTOR_SISTEMA = "sistema"


def registrar_estado(db, deteccion_id, estado, autor=AUTOR_SISTEMA, visto=1):
    """Agrega un renglón a la bitácora. visto=0 hace que la persona reciba un aviso. No hace commit."""
    db.execute("INSERT INTO bitacora_casos (deteccion_id, estado, autor, visto) VALUES (%s, %s, %s, %s)",
               (deteccion_id, estado, autor, visto))


def asegurar_bitacora(db):
    """Agrega la historia de los casos que no la tienen: los anteriores a esta tabla
    (los guardados antes de la Parte 5). Se puede ejecutar varias veces. No hace commit."""
    db.execute("""
        INSERT INTO bitacora_casos (deteccion_id, estado, autor, visto, fecha)
        SELECT d.id, 'recibido', %s, 1, d.fecha FROM detecciones d
        WHERE NOT EXISTS (SELECT 1 FROM bitacora_casos b WHERE b.deteccion_id = d.id AND b.estado = 'recibido')
    """, (AUTOR_SISTEMA,))
    db.execute("""
        INSERT INTO bitacora_casos (deteccion_id, estado, autor, visto, fecha)
        SELECT c.deteccion_id, 'canalizado', %s, 1, c.fecha FROM canalizaciones c
        WHERE NOT EXISTS (SELECT 1 FROM bitacora_casos b WHERE b.deteccion_id = c.deteccion_id AND b.estado = 'canalizado')
    """, (AUTOR_SISTEMA,))


def bitacoras_de(db, folios):
    """Devuelve { folio: [renglones de la bitácora, del más antiguo al más nuevo] }."""
    resultado = {folio: [] for folio in folios}
    for fila in db.execute("SELECT deteccion_id, estado, autor, fecha FROM bitacora_casos ORDER BY id"):
        if fila["deteccion_id"] in resultado:
            resultado[fila["deteccion_id"]].append(fila)
    return resultado


def notas_de(db, folios):
    """Notas internas del personal: { folio: [notas, de la más nueva a la más antigua] }.
    Solo la usan rutas con @personal_requerido; Dé seguimiento no las consulta."""
    resultado = {folio: [] for folio in folios}
    if not folios:
        return resultado
    marcadores = ", ".join(["%s"] * len(folios))
    for fila in db.execute(f"SELECT id, deteccion_id, autor, texto, fecha FROM notas_casos "
                           f"WHERE deteccion_id IN ({marcadores}) ORDER BY id DESC", list(folios)):
        resultado[fila["deteccion_id"]].append({"id": fila["id"], "autor": fila["autor"], "texto": fila["texto"],
                                                "fecha": fecha_local(fila["fecha"])})
    return resultado


def linea_de_tiempo(renglones):
    """Convierte la bitácora en los 5 pasos de la línea de tiempo. El estado actual es el último renglón."""
    actual = renglones[-1]["estado"]
    indice_actual = next(i for i, e in enumerate(ESTADOS) if e["clave"] == actual)
    fechas = {r["estado"]: fecha_local(r["fecha"]) for r in renglones}  # si se repite un estado, queda la más reciente
    # "omitido": el caso pasó este estado sin registrarlo (por ejemplo, concluido sin canalizar).
    return actual, [{**e, "hecho": i <= indice_actual and e["clave"] in fechas, "actual": i == indice_actual,
                     "omitido": i < indice_actual and e["clave"] not in fechas,
                     "fecha": fechas.get(e["clave"]) if i <= indice_actual else None}
                    for i, e in enumerate(ESTADOS)]


def datos_de_caso(fila, renglones):
    """Datos del caso que puede ver su dueño o el personal. El personal además recibe más campos."""
    actual, linea = linea_de_tiempo(renglones)
    return {"folio": fila["id"], "fecha": fecha_local(fila["fecha"]), "lugar": fila["lugar"], "sobre": SOBRE[fila["sobre"]],
            "nivel": fila["nivel"], "nivel_nombre": NIVELES[fila["nivel"]]["nombre"],
            "institucion": INSTITUCION_POR_CLAVE[fila["institucion"]]["nombre"] if fila["institucion"] else None,
            "estado": actual, "estado_nombre": NOMBRE_ESTADO[actual], "linea": linea}


CONSULTA_CASOS = """
    SELECT d.id, d.usuario, d.fecha, d.lugar, d.sobre, col.nombre AS colonia, e.nivel, c.institucion
    FROM detecciones d
    JOIN colonias col ON col.id = d.colonia_id
    JOIN evaluaciones e ON e.deteccion_id = d.id
    LEFT JOIN canalizaciones c ON c.deteccion_id = d.id
"""


def asegurar_evaluaciones(db):
    """Evalúa los casos sin evaluación (por ejemplo, los guardados antes de existir Evalúe)."""
    filas = db.execute("""SELECT d.id FROM detecciones d
                          WHERE NOT EXISTS (SELECT 1 FROM evaluaciones e WHERE e.deteccion_id = d.id)""").fetchall()
    for fila in filas:
        guardar_evaluacion(db, fila["id"])


# ---------------------------------------------------------------------------
# Paso 6 (Genere indicadores): cifras agregadas con protección de privacidad
# ---------------------------------------------------------------------------
MINIMO_VISIBLE = 5
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]


def proteger(grupo):
    """Recibe [(etiqueta, cantidad), ...] y oculta cifras para que nadie pueda ser identificado.

    Regla 1: toda cantidad de 1 a 4 se muestra como "menos de 5".
    Regla 2: si en el grupo solo una quedó oculta, se oculta también la siguiente más pequeña
             (de preferencia una que no sea 0), para que no se pueda despejar restando del total.
    Un 0 se muestra tal cual, salvo que la regla 2 lo oculte.
    """
    filas = [{"etiqueta": etiqueta, "cantidad": cantidad, "oculto": None} for etiqueta, cantidad in grupo]
    for fila in filas:
        if 0 < fila["cantidad"] < MINIMO_VISIBLE:
            fila["oculto"] = "menos de 5"
    if sum(1 for f in filas if f["oculto"]) == 1:
        visibles = [f for f in filas if not f["oculto"]]
        candidatos = [f for f in visibles if f["cantidad"] > 0] or visibles
        if candidatos:
            min(candidatos, key=lambda f: f["cantidad"])["oculto"] = "oculto por privacidad"
    return [{"etiqueta": f["etiqueta"], "valor": None if f["oculto"] else f["cantidad"],
             "texto": f["oculto"] or str(f["cantidad"])} for f in filas]


def mes_local(fecha_utc):
    """Devuelve (año, mes) en la hora de la computadora."""
    fecha = a_hora_local(fecha_utc)
    return fecha.year, fecha.month


def mes_anterior(anio, mes, cuantos=1):
    """Resta meses a (año, mes): mes_anterior(2026, 1) -> (2025, 12)."""
    total = anio * 12 + (mes - 1) - cuantos
    return total // 12, total % 12 + 1


def ultimos_meses(fechas, cuantos=12):
    """Cuenta casos por mes en los últimos `cuantos` meses de calendario, terminando en el mes actual
    (hora de la computadora). Los meses sin casos aparecen con 0."""
    hoy = datetime.now().astimezone()
    meses = [mes_anterior(hoy.year, hoy.month, i) for i in range(cuantos - 1, -1, -1)]
    contados = [mes_local(f) for f in fechas]
    return [(f"{MESES[m - 1]} {a}", contados.count((a, m))) for a, m in meses]


def una_cifra(cantidad):
    """Una cifra suelta con la regla 1: de 1 a 4 se muestra como «menos de 5»."""
    oculta = 0 < cantidad < MINIMO_VISIBLE
    return {"valor": None if oculta else cantidad, "texto": "menos de 5" if oculta else str(cantidad)}


def completar_ocultas(filas):
    """Regla 2 sobre filas ya protegidas: si en el grupo quedó exactamente una oculta, oculta también
    la visible más pequeña (de preferencia no 0), para que no se pueda despejar restando del total."""
    ocultas = [f for f in filas if f["valor"] is None]
    if len(ocultas) == 1:
        visibles = [f for f in filas if f["valor"] is not None]
        candidatos = [f for f in visibles if f["valor"] > 0] or visibles
        if candidatos:
            elegida = min(candidatos, key=lambda f: f["valor"])
            elegida["valor"], elegida["texto"] = None, "oculto por privacidad"
    return filas


def ocultar(fila):
    if fila["valor"] is not None:
        fila["valor"], fila["texto"] = None, "oculto por privacidad"


# ---------------------------------------------------------------------------
# Paso 4 (Canalice): institución sugerida
# ---------------------------------------------------------------------------
def sugerir_institucion(nivel, lugar, marcadas, respuestas):
    """Elige la institución sugerida. Regla acordada: se usa la primera que se cumpla.

    1. Alerta, salvo que haya llegado ahí solo por c06  -> Seguridad Pública
    2. Alerta solo por c06                              -> Trabajo Social
    3. Marcó v16 (contacto sexual sin permiso)          -> Instituto de la Mujer
    4. Ocurre en la escuela                             -> Escuela / Orientación
    5. Ocurre en casa                                   -> DIF
    6. Calle, internet o varios lugares                 -> Trabajo Social

    Protección Civil nunca se sugiere: solo aparece en la lista para elegirla.
    La persona puede aceptar, elegir otra o no canalizar. Devuelve (clave, motivo).
    """
    if nivel == NIVEL_ALERTA:
        sin_c06 = {codigo: valor for codigo, valor in respuestas.items() if codigo != "c06"}
        if calcular_riesgo(marcadas, sin_c06)[0] == NIVEL_ALERTA:
            return "seguridad", "El resultado fue Alerta y puede haber peligro físico inmediato."
        return "trabajo_social", "La respuesta sobre hacerse daño indica que es importante recibir acompañamiento cercano."
    if "v16" in marcadas:
        return "mujer", "Se marcó una situación de contacto sexual sin permiso, que requiere atención especializada."
    if lugar == "En la escuela":
        return "escuela", "La situación ocurre en la escuela."
    if lugar == "En casa":
        return "dif", "La situación ocurre en casa."
    return "trabajo_social", "La situación ocurre fuera de casa y de la escuela, o en varios lugares."


# ---------------------------------------------------------------------------
# Base de datos
# ---------------------------------------------------------------------------
def conectar():
    """Abre una conexión a MySQL con los datos de backend/.env. Úsala con closing(conectar())."""
    return Conexion(CONFIG_BD)


def verificar_estructura_bd():
    """Crea las tablas que falten (con base_de_datos.sql) y el usuario de prueba la primera vez."""
    with closing(conectar()) as db:
        for sentencia in sentencias_del_archivo():
            db.execute(sentencia)
        if not db.execute("SELECT 1 FROM usuarios").fetchone():
            # La contraseña inicial viene de backend/.env; nunca se escribe en el código.
            inicial = os.environ.get("ADMIN_PASSWORD_INICIAL", "")
            if len(inicial) >= 8:
                db.execute("INSERT INTO usuarios (usuario, password_hash, rol) VALUES (%s, %s, %s)",
                           ("admin", generate_password_hash(inicial), ROL_PERSONAL))
                print("Usuario de personal creado -> usuario: admin (contraseña: ADMIN_PASSWORD_INICIAL del .env)")
            else:
                print("No se creó el usuario admin: pon ADMIN_PASSWORD_INICIAL (8 caracteres o más) en backend/.env")
        asegurar_evaluaciones(db)
        asegurar_bitacora(db)
        db.commit()


# ---------------------------------------------------------------------------
# Ayudantes de la API
# ---------------------------------------------------------------------------
def a_hora_local(fecha_utc):
    """La base guarda las fechas en hora UTC (ver conexion_bd.py). Las convierte a la hora de la computadora.
    MySQL las entrega como datetime; también acepta texto "AAAA-MM-DD HH:MM:SS"."""
    if isinstance(fecha_utc, str):
        fecha_utc = datetime.strptime(fecha_utc, "%Y-%m-%d %H:%M:%S")
    return fecha_utc.replace(tzinfo=timezone.utc).astimezone()


def fecha_local(fecha_utc):
    """Fecha lista para mostrar, por ejemplo 05/11/2026 22:18."""
    if not fecha_utc:
        return None
    return a_hora_local(fecha_utc).strftime("%d/%m/%Y %H:%M")


def error_api(mensaje, codigo):
    """Todas las respuestas de error de la API tienen la forma { ok: false, error }."""
    return jsonify(ok=False, error=mensaje), codigo


def leer_json():
    """Devuelve el cuerpo de la petición como diccionario, o {} si no es válido."""
    datos = request.get_json(silent=True)
    return datos if isinstance(datos, dict) else {}


def texto(datos, campo):
    """Lee un campo de texto; si falta o es de otro tipo, devuelve una cadena vacía."""
    valor = datos.get(campo)
    return valor if isinstance(valor, str) else ""


def huella_password(password_hash):
    """Valor que cambia junto con la contraseña. Va dentro del token para que, al cambiarla,
    dejen de servir los tokens anteriores. No permite recuperar la contraseña."""
    return hmac.new(SECRET_KEY.encode(), password_hash.encode(), hashlib.sha256).hexdigest()


def crear_token(usuario, password_hash):
    return serializador.dumps({"usuario": usuario, "huella": huella_password(password_hash)})


def token_requerido(vista):
    """Pide el encabezado 'Authorization: Bearer <token>' y guarda el usuario en g.usuario."""
    @wraps(vista)
    def envoltura(*args, **kwargs):
        tipo, _, token = request.headers.get("Authorization", "").partition(" ")
        if tipo.lower() != "bearer" or not token.strip():
            return error_api("Debes iniciar sesión.", 401)
        try:
            datos = serializador.loads(token.strip(), max_age=TOKEN_DURACION)
        except SignatureExpired:
            return error_api("Tu sesión expiró. Inicia sesión de nuevo.", 401)
        except BadSignature:
            return error_api("Tu sesión no es válida. Inicia sesión de nuevo.", 401)
        with closing(conectar()) as db:
            fila = db.execute("SELECT rol, password_hash FROM usuarios WHERE usuario = %s",
                              (datos["usuario"],)).fetchone()
        huella = datos.get("huella")
        if not fila or not isinstance(huella, str) \
                or not hmac.compare_digest(huella, huella_password(fila["password_hash"])):
            return error_api("Tu sesión no es válida. Inicia sesión de nuevo.", 401)
        g.usuario = datos["usuario"]
        g.rol = fila["rol"]  # se lee de la base en cada petición, no del token
        return vista(*args, **kwargs)
    return envoltura


def personal_requerido(vista):
    """Solo deja pasar al personal operativo. Se usa debajo de @token_requerido."""
    @wraps(vista)
    def envoltura(*args, **kwargs):
        if g.rol != ROL_PERSONAL:
            return error_api("Solo el personal puede ver esta información.", 403)
        return vista(*args, **kwargs)
    return envoltura


@app.errorhandler(HTTPException)
def manejar_error_http(e):
    """En /api los errores (404, 405, 500...) también se responden en JSON."""
    if request.path.startswith("/api/"):
        return error_api(e.description, e.code)
    return e


@app.errorhandler(ErrorBaseDatos)
@app.errorhandler(MySQLError)
def manejar_error_base_datos(e):
    """MySQL apagado o una consulta que falló: { ok: false, error } con un mensaje general.
    El detalle solo se anota en la consola del servidor; nunca se envía al navegador."""
    app.logger.warning("Error de base de datos en %s: %s", request.path, type(e).__name__)
    return error_api(ErrorBaseDatos.MENSAJE, 503)


@app.errorhandler(Exception)
def manejar_error_inesperado(e):
    """Cualquier otro error sin controlar: respuesta general, sin mostrar el detalle interno."""
    app.logger.exception("Error inesperado en %s", request.path)
    return error_api("Ocurrió un error inesperado. Intenta de nuevo.", 500)


# ---------------------------------------------------------------------------
# Rutas de la API
# ---------------------------------------------------------------------------
@app.route("/api/registro", methods=["POST"])
def api_registro():
    datos = leer_json()
    usuario = texto(datos, "usuario").strip()
    password = texto(datos, "password")
    confirmar = texto(datos, "confirmar")
    palabra = normalizar_palabra(texto(datos, "palabra"))
    if not USUARIO_RE.match(usuario):
        return error_api("El usuario debe tener de 3 a 40 caracteres: letras, números, punto, guion o guion bajo.", 400)
    if len(password) < 8:
        return error_api("La contraseña debe tener al menos 8 caracteres.", 400)
    if password != confirmar:
        return error_api("Las contraseñas no coinciden.", 400)
    problema = problema_de_palabra(palabra, usuario, password)
    if problema:
        return error_api(problema, 400)
    with closing(conectar()) as db:
        if db.execute("SELECT 1 FROM usuarios WHERE lower(usuario) = lower(%s)", (usuario,)).fetchone():
            return error_api("Ese nombre de usuario ya está en uso. Elige otro.", 409)
        password_hash = generate_password_hash(password)
        try:
            db.execute("INSERT INTO usuarios (usuario, password_hash, palabra_hash) VALUES (%s, %s, %s)",
                       (usuario, password_hash, generate_password_hash(palabra)))
            db.commit()
        except IntegrityError:  # dos personas pidieron el mismo nombre al mismo tiempo
            return error_api("Ese nombre de usuario ya está en uso. Elige otro.", 409)
    return jsonify(ok=True, token=crear_token(usuario, password_hash), usuario=usuario), 201


@app.route("/api/iniciar-sesion", methods=["POST"])
def api_iniciar_sesion():
    datos = leer_json()
    usuario = texto(datos, "usuario").strip()
    password = texto(datos, "password")
    with closing(conectar()) as db:
        fila = db.execute("SELECT * FROM usuarios WHERE usuario = %s", (usuario,)).fetchone()
    if fila and check_password_hash(fila["password_hash"], password):
        # El rol solo sirve para que la página elija a dónde entrar (el personal va al Panel);
        # los permisos se revisan en cada petición con el rol guardado en la base.
        return jsonify(ok=True, token=crear_token(fila["usuario"], fila["password_hash"]),
                       usuario=fila["usuario"], rol=fila["rol"])
    return error_api("Usuario o contraseña incorrectos.", 401)


@app.route("/api/cambiar-password", methods=["POST"])
@token_requerido
def api_cambiar_password():
    """Cambia la contraseña de quien tiene la sesión. Los tokens anteriores dejan de servir,
    en cualquier dispositivo, y esta sesión recibe uno nuevo. Espera: { actual, nueva, confirmar }"""
    datos = leer_json()
    actual = texto(datos, "actual")
    nueva = texto(datos, "nueva")
    confirmar = texto(datos, "confirmar")
    with closing(conectar()) as db:
        fila = db.execute("SELECT password_hash FROM usuarios WHERE usuario = %s", (g.usuario,)).fetchone()
        if not check_password_hash(fila["password_hash"], actual):
            return error_api("La contraseña actual no es correcta.", 400)
        if len(nueva) < 8:
            return error_api("La contraseña nueva debe tener al menos 8 caracteres.", 400)
        if nueva != confirmar:
            return error_api("Las contraseñas no coinciden.", 400)
        if nueva == actual:
            return error_api("La contraseña nueva debe ser distinta de la actual.", 400)
        password_hash = generate_password_hash(nueva)
        db.execute("UPDATE usuarios SET password_hash = %s WHERE usuario = %s", (password_hash, g.usuario))
        db.commit()
    return jsonify(ok=True, token=crear_token(g.usuario, password_hash))


@app.route("/api/fuentes")
def api_fuentes():
    """Datos de contacto con su fuente, fecha de consulta y estado. Es información pública: no pide token."""
    return jsonify(ok=True, **datos_fuentes())


@app.route("/api/yo")
@token_requerido
def api_yo():
    with closing(conectar()) as db:
        fila = db.execute("SELECT palabra_hash IS NOT NULL AS tiene FROM usuarios WHERE usuario = %s",
                          (g.usuario,)).fetchone()
    # tiene_palabra solo dice si existe; la palabra nunca sale de la base.
    return jsonify(ok=True, usuario=g.usuario, rol=g.rol, tiene_palabra=bool(fila["tiene"]))


@app.route("/api/cambiar-palabra", methods=["POST"])
@token_requerido
def api_cambiar_palabra():
    """Crea o cambia la palabra secreta de recuperación de quien tiene la sesión.
    Espera: { actual, palabra, confirmar_palabra }. Pide la contraseña actual."""
    datos = leer_json()
    actual = texto(datos, "actual")
    palabra = normalizar_palabra(texto(datos, "palabra"))
    with closing(conectar()) as db:
        fila = db.execute("SELECT password_hash FROM usuarios WHERE usuario = %s", (g.usuario,)).fetchone()
        if not check_password_hash(fila["password_hash"], actual):
            return error_api("La contraseña actual no es correcta.", 400)
        if palabra != normalizar_palabra(texto(datos, "confirmar_palabra")):
            return error_api("Las palabras secretas no coinciden.", 400)
        problema = problema_de_palabra(palabra, g.usuario, actual)
        if problema:
            return error_api(problema, 400)
        db.execute("""UPDATE usuarios SET palabra_hash = %s, recuperar_fallidos = 0, recuperar_bloqueo = NULL
                      WHERE usuario = %s""", (generate_password_hash(palabra), g.usuario))
        db.commit()
    return jsonify(ok=True, mensaje="Tu palabra secreta de recuperación quedó guardada.")


@app.route("/api/detecte/opciones")
@token_requerido
def api_detecte_opciones():
    with closing(conectar()) as db:
        # Solo las colonias activas, en orden alfabético y con "Otra / no sé" al final.
        colonias = [dict(fila) for fila in db.execute(f"""
            SELECT id, nombre, tipo, codigo_postal FROM colonias WHERE activa = 1
            ORDER BY nombre = '{OTRA_COLONIA}', nombre""")]
    return jsonify(ok=True, roles=ROLES, lugares=LUGARES, sobre=SOBRE, colonias=colonias,
                   fuente_colonias=FUENTE_COLONIAS, violentometro=VIOLENTOMETRO, cuestionario=CUESTIONARIO)


@app.route("/api/detecte", methods=["POST"])
@token_requerido
def api_detecte():
    """Espera: { rol, lugar, sobre, colonia, v: ["v01", ...], c01: "si" | "no", ... }"""
    datos = leer_json()
    rol = texto(datos, "rol")
    lugar = texto(datos, "lugar")
    sobre = texto(datos, "sobre")
    with closing(conectar()) as db:
        ids_colonias = {str(fila["id"]): fila["id"] for fila in db.execute("SELECT id FROM colonias WHERE activa = 1")}
        colonia_id = ids_colonias.get(str(datos.get("colonia")))
        if rol not in ROLES or lugar not in LUGARES or sobre not in SOBRE or colonia_id is None:
            return error_api("Completa los datos de la parte 1 para continuar.", 400)
        cur = db.execute(
            "INSERT INTO detecciones (usuario, rol, lugar, sobre, colonia_id) VALUES (%s, %s, %s, %s, %s)",
            (g.usuario, rol, lugar, sobre, colonia_id))
        did = cur.lastrowid
        marcadas = datos.get("v") if isinstance(datos.get("v"), list) else []
        filas = [(did, c, 1) for c in sorted(CODIGOS_V.intersection(m for m in marcadas if isinstance(m, str)))]
        for p in CUESTIONARIO:
            resp = datos.get(p["codigo"])
            if resp in ("si", "no"):
                filas.append((did, p["codigo"], 1 if resp == "si" else 0))
        db.executemany(
            "INSERT INTO detecciones_respuestas (deteccion_id, codigo, valor) VALUES (%s, %s, %s)", filas)
        guardar_evaluacion(db, did)
        registrar_estado(db, did, "recibido")
        db.commit()
    return jsonify(ok=True, folio=did), 201


@app.route("/api/evaluacion/<int:folio>")
@token_requerido
def api_evaluacion(folio):
    """Devuelve la evaluación de un folio. Cada persona solo puede ver las suyas."""
    with closing(conectar()) as db:
        caso = cargar_caso(db, folio, g.usuario)
    if not caso:
        return error_api("No encontramos esa evaluación.", 404)
    _, motivos = calcular_riesgo(caso["marcadas"], caso["respuestas"])
    return jsonify(ok=True, folio=folio, nivel=caso["nivel"], **NIVELES[caso["nivel"]], motivos=motivos,
                   apoyo=caso["apoyo"], fecha=caso["fecha"])


@app.route("/api/oriente/<int:folio>")
@token_requerido
def api_oriente(folio):
    """Orientación personalizada según el nivel, a quién le pasa y dónde ocurre."""
    with closing(conectar()) as db:
        caso = cargar_caso(db, folio, g.usuario)
    if not caso:
        return error_api("No encontramos ese caso.", 404)
    orientacion = construir_orientacion(caso["nivel"], caso["sobre"], caso["lugar"], caso["respuestas"])
    return jsonify(ok=True, folio=folio, nivel=caso["nivel"], nombre=NIVELES[caso["nivel"]]["nombre"],
                   sobre=caso["sobre"], lugar=caso["lugar"], apoyo=caso["apoyo"], **orientacion)


def datos_canalizacion(db, folio):
    """Devuelve la canalización ya guardada de un folio, o None."""
    fila = db.execute("SELECT institucion, sugerida, fecha FROM canalizaciones WHERE deteccion_id = %s",
                      (folio,)).fetchone()
    if not fila:
        return None
    return {"institucion": INSTITUCION_POR_CLAVE[fila["institucion"]], "fecha": fecha_local(fila["fecha"]),
            "fue_la_sugerida": fila["institucion"] == fila["sugerida"]}


@app.route("/api/canalice/<int:folio>")
@token_requerido
def api_canalice(folio):
    """Institución sugerida, lista para elegir y canalización ya guardada, si existe."""
    with closing(conectar()) as db:
        caso = cargar_caso(db, folio, g.usuario)
        if not caso:
            return error_api("No encontramos ese caso.", 404)
        canalizacion = datos_canalizacion(db, folio)
    clave, motivo = sugerir_institucion(caso["nivel"], caso["lugar"], caso["marcadas"], caso["respuestas"])
    return jsonify(ok=True, folio=folio, nivel=caso["nivel"], nombre=NIVELES[caso["nivel"]]["nombre"],
                   sobre=caso["sobre"], apoyo=caso["apoyo"], sugerida=INSTITUCION_POR_CLAVE[clave], motivo=motivo,
                   instituciones=INSTITUCIONES, atencion_ciudadana=ATENCION_CIUDADANA, canalizacion=canalizacion)


@app.route("/api/canalice/<int:folio>", methods=["POST"])
@token_requerido
def api_canalice_confirmar(folio):
    """Guarda la canalización si la persona confirmó. Es una simulación: no envía nada a ninguna institución.
    Espera: { institucion: "dif", confirmo: true }"""
    datos = leer_json()
    clave = texto(datos, "institucion")
    with closing(conectar()) as db:
        caso = cargar_caso(db, folio, g.usuario)
        if not caso:
            return error_api("No encontramos ese caso.", 404)
        if clave not in INSTITUCION_POR_CLAVE:
            return error_api("Elige una institución de la lista.", 400)
        if datos.get("confirmo") is not True:
            return error_api("Para canalizar el caso debes confirmar que estás de acuerdo.", 400)
        sugerida, _ = sugerir_institucion(caso["nivel"], caso["lugar"], caso["marcadas"], caso["respuestas"])
        try:
            db.execute("INSERT INTO canalizaciones (deteccion_id, institucion, sugerida) VALUES (%s, %s, %s)",
                       (folio, clave, sugerida))
            registrar_estado(db, folio, "canalizado")
            db.commit()
        except IntegrityError:
            return error_api("Este caso ya fue canalizado.", 409)
        canalizacion = datos_canalizacion(db, folio)
    return jsonify(ok=True, folio=folio, canalizacion=canalizacion), 201


@app.route("/api/seguimiento")
@token_requerido
def api_seguimiento():
    """Casos de la persona, del más nuevo al más antiguo, con su línea de tiempo."""
    with closing(conectar()) as db:
        asegurar_evaluaciones(db)
        asegurar_bitacora(db)
        db.commit()
        filas = db.execute(CONSULTA_CASOS + " WHERE d.usuario = %s ORDER BY d.id DESC", (g.usuario,)).fetchall()
        bitacoras = bitacoras_de(db, [f["id"] for f in filas])
    return jsonify(ok=True, casos=[datos_de_caso(f, bitacoras[f["id"]]) for f in filas])


@app.route("/api/avisos")
@token_requerido
def api_avisos():
    """Cambios de estado de los casos de la persona que aún no ha leído."""
    with closing(conectar()) as db:
        filas = db.execute("""
            SELECT b.id, b.deteccion_id AS folio, b.estado, b.fecha
            FROM bitacora_casos b JOIN detecciones d ON d.id = b.deteccion_id
            WHERE d.usuario = %s AND b.visto = 0 ORDER BY b.id
        """, (g.usuario,)).fetchall()
    return jsonify(ok=True, avisos=[{"id": f["id"], "folio": f["folio"], "estado": NOMBRE_ESTADO[f["estado"]],
                                     "fecha": fecha_local(f["fecha"])} for f in filas])


@app.route("/api/avisos/<int:aviso_id>/visto", methods=["POST"])
@token_requerido
def api_aviso_visto(aviso_id):
    """Marca un aviso como leído. Cada persona solo puede marcar los suyos."""
    with closing(conectar()) as db:
        cur = db.execute("""
            UPDATE bitacora_casos SET visto = 1
            WHERE id = %s AND deteccion_id IN (SELECT id FROM detecciones WHERE usuario = %s)
        """, (aviso_id, g.usuario))
        db.commit()
    if cur.rowcount == 0:
        return error_api("No encontramos ese aviso.", 404)
    return jsonify(ok=True)


@app.route("/api/personal/casos")
@token_requerido
@personal_requerido
def api_personal_casos():
    """Casos con su bitácora, solo para el personal (pide token y rol de personal).

    ?estado=Recibido (o En revisión, Canalizado, En atención, Concluido) filtra por estatus con
    consultar_reportes(). Un estatus que no sea uno de los cinco se rechaza con 400.
    Además de los casos completos, devuelve "reportes" (las filas de la tabla), "total" y "conteo"."""
    valor = request.args.get("estado", "").strip()
    estatus = normalizar_estatus(valor) if valor else None
    if valor and estatus is None:
        permitidos = ", ".join(nombre for _, nombre in ESTATUS_PERMITIDOS)
        return error_api(f"Estatus no válido. Usa uno de estos: {permitidos}.", 400)
    with closing(conectar()) as db:
        asegurar_evaluaciones(db)
        asegurar_bitacora(db)
        db.commit()
        reportes = consultar_reportes(db, estatus)
        conteo = contar_reportes_por_estatus(db)
        folios = [r["folio"] for r in reportes]
        filas = []
        if folios:
            # Un marcador %s por folio: la lista también viaja como parámetros, no como texto.
            marcadores = ", ".join(["%s"] * len(folios))
            filas = db.execute(CONSULTA_CASOS + f" WHERE d.id IN ({marcadores}) ORDER BY d.id DESC",
                               folios).fetchall()
        bitacoras = bitacoras_de(db, [f["id"] for f in filas])
        notas = notas_de(db, [f["id"] for f in filas])
    casos = []
    for fila in filas:
        renglones = bitacoras[fila["id"]]
        casos.append({**datos_de_caso(fila, renglones), "usuario": fila["usuario"], "colonia": fila["colonia"],
                      "bitacora": [{"estado": NOMBRE_ESTADO[r["estado"]], "autor": r["autor"],
                                    "fecha": fecha_local(r["fecha"])}
                                   for r in renglones],
                      "notas": notas[fila["id"]]})
    return jsonify(ok=True, estados=ESTADOS, casos=casos, filtro=estatus,
                   reportes=[fila_para_tabla(r, fecha_local) for r in reportes],
                   total=len(reportes), conteo=conteo)


COLUMNAS_CSV = [("folio", "Folio"), ("fecha", "Fecha"), ("colonia", "Colonia"),
                ("nivel_nombre", "Nivel de riesgo"), ("estado_nombre", "Estatus")]


def celda_csv(valor):
    """Texto seguro para Excel: si empieza con = + - @ se le antepone ' para que no se lea como fórmula."""
    valor = "" if valor is None else str(valor)
    return "'" + valor if valor[:1] in ("=", "+", "-", "@") else valor


@app.route("/api/personal/casos.csv")
@token_requerido
@personal_requerido
def api_personal_casos_csv():
    """Descarga los casos en CSV con las mismas columnas que la tabla del panel: folio, fecha, colonia,
    nivel y estatus. No incluye usuarios, respuestas ni notas. ?estado= filtra igual que el panel."""
    valor = request.args.get("estado", "").strip()
    estatus = normalizar_estatus(valor) if valor else None
    if valor and estatus is None:
        permitidos = ", ".join(nombre for _, nombre in ESTATUS_PERMITIDOS)
        return error_api(f"Estatus no válido. Usa uno de estos: {permitidos}.", 400)
    with closing(conectar()) as db:
        asegurar_evaluaciones(db)
        asegurar_bitacora(db)
        db.commit()
        reportes = [fila_para_tabla(r, fecha_local) for r in consultar_reportes(db, estatus)]
    salida = io.StringIO()
    escritor = csv.writer(salida, lineterminator="\r\n")
    escritor.writerow([titulo for _, titulo in COLUMNAS_CSV])
    for r in reportes:
        escritor.writerow([celda_csv(r[clave]) for clave, _ in COLUMNAS_CSV])
    nombre = f"casos-{datetime.now().strftime('%Y%m%d-%H%M')}{'-' + estatus if estatus else ''}.csv"
    # El BOM (\ufeff) hace que Excel lea bien los acentos.
    return Response("\ufeff" + salida.getvalue(), mimetype="text/csv; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="{nombre}"',
                             "Cache-Control": "no-store"})


LIMITE_BITACORA, LIMITE_BITACORA_MAXIMO = 50, 200


@app.route("/api/personal/bitacora")
@token_requerido
@personal_requerido
def api_personal_bitacora():
    """Bitácora general: los últimos cambios de estatus de todos los casos, del más nuevo al más antiguo.
    Cada renglón dice quién (autor: usuario del personal, o "sistema" si fue automático), cuándo y de qué
    estatus a qué estatus. "de" es el renglón anterior de ese mismo folio (vacío en el primero).
    ?limite=N cambia cuántos renglones se ven (de 1 a 200; 50 si no se indica). Solo lee: no cambia nada."""
    try:
        limite = int(request.args.get("limite", LIMITE_BITACORA))
    except ValueError:
        return error_api("El límite debe ser un número.", 400)
    limite = max(1, min(limite, LIMITE_BITACORA_MAXIMO))
    with closing(conectar()) as db:
        filas = db.execute("""
            SELECT b.id, b.deteccion_id AS folio, b.estado, b.autor, b.fecha,
                   (SELECT b2.estado FROM bitacora_casos b2
                    WHERE b2.deteccion_id = b.deteccion_id AND b2.id < b.id
                    ORDER BY b2.id DESC LIMIT 1) AS anterior
            FROM bitacora_casos b
            ORDER BY b.id DESC LIMIT %s
        """, (limite,)).fetchall()
        total = db.execute("SELECT COUNT(*) AS n FROM bitacora_casos").fetchone()["n"]
    return jsonify(ok=True, limite=limite, total=total, cambios=[
        {"id": f["id"], "folio": f["folio"], "autor": f["autor"], "es_sistema": f["autor"] == AUTOR_SISTEMA,
         "fecha": fecha_local(f["fecha"]),
         "de": NOMBRE_ESTADO.get(f["anterior"]) if f["anterior"] else None,
         "a": NOMBRE_ESTADO.get(f["estado"], f["estado"])} for f in filas])


PERIODOS = {"mes": ("Último mes", 1), "6m": ("Últimos 6 meses", 6), "anio": ("Último año", 12), "todo": ("Todo", None)}


@app.route("/api/indicadores")
@token_requerido
@personal_requerido
def api_indicadores():
    """Tablero para el personal: solo cifras agregadas, sin nombres, usuarios ni folios.

    ?periodo=mes|6m|anio|todo (meses de calendario que terminan en el mes actual; «todo» si no se da)
    filtra las tarjetas, la dona y las barras. La gráfica por mes siempre muestra los últimos 12 meses.
    Privacidad: cada cifra de 1 a 4 es «menos de 5», y en cada grupo se oculta otra si solo quedaría
    una escondida. Las cifras que se repiten en dos lugares (Alerta, Concluidos, este mes) salen del
    mismo grupo protegido, para que no se pueda despejar comparando una tarjeta con una gráfica."""
    clave = request.args.get("periodo", "todo").strip() or "todo"
    if clave not in PERIODOS:
        return error_api("Periodo no válido. Usa mes, 6m, anio o todo.", 400)
    nombre_periodo, cuantos_meses = PERIODOS[clave]
    with closing(conectar()) as db:
        asegurar_evaluaciones(db)
        asegurar_bitacora(db)
        db.commit()
        todos = db.execute("""
            SELECT d.colonia_id, d.lugar, d.fecha, e.nivel, b.estado
            FROM detecciones d
            JOIN evaluaciones e ON e.deteccion_id = d.id
            JOIN bitacora_casos b ON b.id = (SELECT MAX(b2.id) FROM bitacora_casos b2 WHERE b2.deteccion_id = d.id)
        """).fetchall()
        colonias = db.execute("SELECT id, nombre FROM colonias ORDER BY nombre").fetchall()
        total_colonias = db.execute("SELECT COUNT(*) AS n FROM colonias WHERE activa = 1").fetchone()["n"]
        cuentas = db.execute("SELECT COUNT(*) AS n FROM usuarios").fetchone()["n"]

    hoy = datetime.now().astimezone()
    desde = mes_anterior(hoy.year, hoy.month, cuantos_meses - 1) if cuantos_meses else None
    casos = [x for x in todos if desde is None or mes_local(x["fecha"]) >= desde]

    # Serie de 12 meses (no depende del filtro) y la tarjeta «este mes», que es su último punto.
    meses = proteger(ultimos_meses([x["fecha"] for x in todos]))
    niveles = proteger([(NIVELES[n]["nombre"], sum(1 for x in casos if x["nivel"] == n)) for n in NIVELES])
    estatus = proteger([(e["nombre"], sum(1 for x in casos if x["estado"] == e["clave"])) for e in ESTADOS])
    concluidos = sum(1 for x in casos if x["estado"] == "concluido")
    par = proteger([("Abiertos", len(casos) - concluidos), ("Concluidos", concluidos)])
    # Concluidos aparece en la dona de estatus y en su tarjeta: si se oculta en un lado, se oculta en
    # los dos (y Abiertos con él), y luego se vuelve a revisar que la dona no quede con una sola oculta.
    fila_concluido = next(f for f in estatus if f["etiqueta"] == "Concluido")
    if fila_concluido["valor"] is None or par[1]["valor"] is None:
        ocultar(fila_concluido)
        ocultar(par[0])
        ocultar(par[1])
        completar_ocultas(estatus)

    # El total del periodo es la suma de los meses de la gráfica que caen en el periodo. Si en esos meses
    # hay exactamente uno oculto y el total se ve, ese mes se despejaría restando: se oculta otro mes de
    # la misma ventana (o el total, si la ventana es de un solo mes).
    total = una_cifra(len(casos))
    if cuantos_meses and total["valor"] is not None:
        ventana = meses[-cuantos_meses:]
        if sum(1 for m in ventana if m["valor"] is None) == 1:
            otros = [m for m in ventana if m["valor"]]
            if otros:
                ocultar(min(otros, key=lambda m: m["valor"]))
            else:
                ocultar(total)

    por_colonia = [(c["nombre"], sum(1 for x in casos if x["colonia_id"] == c["id"])) for c in colonias]
    protegidas = proteger([(n, k) for n, k in por_colonia if k > 0])
    protegidas.sort(key=lambda c: (c["valor"] is None, -(c["valor"] or 0), c["etiqueta"]))

    return jsonify(
        ok=True,
        minimo=MINIMO_VISIBLE,
        periodo={"clave": clave, "nombre": nombre_periodo,
                 "desde": f"{MESES[desde[1] - 1]} {desde[0]}" if desde else None,
                 "opciones": [{"clave": k, "nombre": v[0]} for k, v in PERIODOS.items()]},
        tarjetas={
            "total": total,
            "este_mes": {"valor": meses[-1]["valor"], "texto": meses[-1]["texto"]},
            "abiertos": {"valor": par[0]["valor"], "texto": par[0]["texto"]},
            "concluidos": {"valor": par[1]["valor"], "texto": par[1]["texto"]},
            "alerta": {"valor": niveles[3]["valor"], "texto": niveles[3]["texto"]},
            "cuentas": una_cifra(cuentas),
        },
        meses=meses,
        niveles=niveles,
        estatus=estatus,
        colonias=protegidas,
        colonias_sin_casos=total_colonias - sum(1 for _, k in por_colonia if k > 0),
        lugares=proteger([(lugar, sum(1 for x in casos if x["lugar"] == lugar)) for lugar in LUGARES]),
        mapa=LIMITES_COLONIAS,
        # Datos públicos oficiales, separados de los casos registrados en esta página.
        oficiales=ESTADISTICAS_SESNSP,
    )


@app.route("/api/personal/casos/<int:folio>/estado", methods=["POST"])
@token_requerido
@personal_requerido
def api_personal_cambiar_estado(folio):
    """Cambia el estado de un caso, lo anota en la bitácora y deja un aviso para su dueño.
    Espera: { estado: "en_revision" }"""
    estado = texto(leer_json(), "estado")
    if estado not in NOMBRE_ESTADO:
        return error_api("Elige un estado de la lista.", 400)
    with closing(conectar()) as db:
        if not db.execute("SELECT 1 FROM detecciones WHERE id = %s", (folio,)).fetchone():
            return error_api("No encontramos ese caso.", 404)
        asegurar_bitacora(db)
        actual = db.execute("SELECT estado FROM bitacora_casos WHERE deteccion_id = %s ORDER BY id DESC LIMIT 1",
                            (folio,)).fetchone()["estado"]
        if estado == actual:
            return error_api("El caso ya está en ese estado.", 400)
        if estado in ESTADOS_QUE_REQUIEREN_CANALIZACION and not db.execute(
                "SELECT 1 FROM canalizaciones WHERE deteccion_id = %s", (folio,)).fetchone():
            return error_api("La persona todavía no ha aceptado canalizar este caso.", 400)
        registrar_estado(db, folio, estado, autor=g.usuario, visto=0)
        db.commit()
    return jsonify(ok=True, folio=folio, estado=estado, estado_nombre=NOMBRE_ESTADO[estado])


LARGO_MAXIMO_NOTA = 1000


@app.route("/api/personal/casos/<int:folio>/notas", methods=["POST"])
@token_requerido
@personal_requerido
def api_personal_agregar_nota(folio):
    """Guarda una nota interna con su autor y fecha. Solo el personal la ve; no se avisa a la persona
    y no cambia el estado del caso. Espera: { texto: "..." }"""
    nota = texto(leer_json(), "texto").strip()
    if not nota:
        return error_api("Escribe la nota antes de guardarla.", 400)
    if len(nota) > LARGO_MAXIMO_NOTA:
        return error_api(f"La nota puede tener como máximo {LARGO_MAXIMO_NOTA} caracteres.", 400)
    with closing(conectar()) as db:
        if not db.execute("SELECT 1 FROM detecciones WHERE id = %s", (folio,)).fetchone():
            return error_api("No encontramos ese caso.", 404)
        cur = db.execute("INSERT INTO notas_casos (deteccion_id, autor, texto) VALUES (%s, %s, %s)",
                         (folio, g.usuario, nota))
        db.commit()
    return jsonify(ok=True, folio=folio, id=cur.lastrowid), 201


# ---------------------------------------------------------------------------
# Gestión de usuarios (solo personal)
# ---------------------------------------------------------------------------
ROLES_DE_CUENTA = {ROL_COMUN: "Común", ROL_PERSONAL: "Personal"}
MAXIMO_USUARIOS = 500


def escapar_like(valor):
    """Escapa %, _ y \\ para que se busquen como letras normales dentro de LIKE."""
    return valor.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


@app.route("/api/personal/usuarios")
@token_requerido
@personal_requerido
def api_personal_usuarios():
    """Cuentas con su rol, fecha de creación y cuántos casos han registrado.
    ?buscar=texto muestra solo los usuarios cuyo nombre contiene ese texto. No devuelve contraseñas."""
    buscar = request.args.get("buscar", "").strip()[:40]
    condicion, parametros = "", []
    if buscar:
        condicion = "WHERE u.usuario COLLATE utf8mb4_general_ci LIKE %s"
        parametros.append(f"%{escapar_like(buscar)}%")
    with closing(conectar()) as db:
        filas = db.execute(f"""
            SELECT u.id, u.usuario, u.rol, u.creado,
                   (SELECT COUNT(*) FROM detecciones d WHERE d.usuario = u.usuario) AS casos,
                   cr.creado_por AS codigo_por, cr.creado AS codigo_creado, cr.usado AS codigo_usado,
                   cr.anulado AS codigo_anulado, cr.expira > UTC_TIMESTAMP() AS codigo_vigente
            FROM usuarios u
            LEFT JOIN codigos_recuperacion cr ON cr.id = (
                SELECT MAX(c2.id) FROM codigos_recuperacion c2 WHERE c2.usuario_id = u.id)
            {condicion}
            ORDER BY u.usuario LIMIT {MAXIMO_USUARIOS}
        """, parametros).fetchall()
        total_personal = db.execute("SELECT COUNT(*) AS n FROM usuarios WHERE rol = %s",
                                    (ROL_PERSONAL,)).fetchone()["n"]
    return jsonify(ok=True, buscar=buscar, total_personal=total_personal, roles=ROLES_DE_CUENTA,
                   usuarios=[{"id": f["id"], "usuario": f["usuario"], "rol": f["rol"],
                              "rol_nombre": ROLES_DE_CUENTA.get(f["rol"], f["rol"]),
                              "creado": fecha_local(f["creado"]), "casos": int(f["casos"]),
                              "soy_yo": f["usuario"] == g.usuario,
                              "ultimo_codigo": estado_de_codigo(f)} for f in filas])


@app.route("/api/personal/usuarios/<int:usuario_id>/rol", methods=["POST"])
@token_requerido
@personal_requerido
def api_personal_cambiar_rol(usuario_id):
    """Cambia el rol de una cuenta entre comun y personal. Espera: { rol: "personal" }

    Nadie puede quitarse el rol de personal a sí mismo, y no se le puede quitar al último personal,
    para que siempre quede alguien que pueda entrar al panel. El cambio vale desde la siguiente
    petición de esa persona, porque el rol se lee de la base cada vez."""
    rol = texto(leer_json(), "rol")
    if rol not in ROLES_DE_CUENTA:
        return error_api("Elige un rol válido: comun o personal.", 400)
    with closing(conectar()) as db:
        # FOR UPDATE bloquea estas filas hasta el commit: si dos personas del personal se quitan el rol
        # al mismo tiempo, la segunda espera y ya ve el resultado de la primera.
        personal = db.execute("SELECT id FROM usuarios WHERE rol = %s FOR UPDATE", (ROL_PERSONAL,)).fetchall()
        cuenta = db.execute("SELECT id, usuario, rol FROM usuarios WHERE id = %s FOR UPDATE",
                            (usuario_id,)).fetchone()
        if not cuenta:
            return error_api("No encontramos esa cuenta.", 404)
        if cuenta["rol"] == rol:
            return error_api("La cuenta ya tiene ese rol.", 400)
        if rol == ROL_COMUN:
            if cuenta["usuario"] == g.usuario:
                return error_api("No puedes quitarte a ti mismo el rol de personal.", 400)
            if len(personal) <= 1:
                return error_api("No se puede quitar el rol al último usuario de personal.", 400)
        db.execute("UPDATE usuarios SET rol = %s WHERE id = %s", (rol, usuario_id))
        db.commit()
    return jsonify(ok=True, id=usuario_id, usuario=cuenta["usuario"], rol=rol, rol_nombre=ROLES_DE_CUENTA[rol])


# ---------------------------------------------------------------------------
# Recuperar contraseña con un código del personal (las cuentas no tienen correo)
# ---------------------------------------------------------------------------
# Sin 0/O ni 1/I/L para que no se confundan al dictarlo o copiarlo. 8 caracteres de 31 posibles.
LETRAS_CODIGO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
LARGO_CODIGO = 8
MINUTOS_CODIGO = 30
INTENTOS_CODIGO = 5
ERROR_RECUPERAR = ("No se pudo cambiar la contraseña. Revisa tu usuario y el código: el código dura "
                   f"{MINUTOS_CODIGO} minutos, sirve una sola vez y deja de servir después de "
                   f"{INTENTOS_CODIGO} intentos. Si no funciona, pide uno nuevo al personal.")
# Hash de un código cualquiera: cuando el usuario no existe se revisa contra este, para que la
# respuesta tarde lo mismo y no deje adivinar qué usuarios existen.
HASH_DE_RELLENO = generate_password_hash(secrets.token_urlsafe(16))


MINIMO_PALABRA = 6
INTENTOS_PALABRA = 5
MINUTOS_BLOQUEO = 15
ERROR_RECUPERAR_PALABRA = ("No se pudo cambiar la contraseña. Revisa tu usuario y tu palabra secreta. Después de "
                           f"{INTENTOS_PALABRA} intentos fallidos se bloquea {MINUTOS_BLOQUEO} minutos. Si no creaste "
                           "una palabra secreta o la olvidaste, pide ayuda al personal: te pueden dar un código.")


def normalizar_palabra(valor):
    """La palabra secreta no distingue mayúsculas ni espacios de más: «Mi Gato» = «mi  gato»."""
    return " ".join(valor.split()).lower()


def problema_de_palabra(palabra, usuario, password):
    """Devuelve el motivo por el que la palabra secreta no sirve, o None si está bien."""
    if len(palabra) < MINIMO_PALABRA:
        return f"La palabra secreta debe tener al menos {MINIMO_PALABRA} caracteres."
    if palabra == usuario.lower():
        return "La palabra secreta no puede ser igual a tu nombre de usuario."
    if palabra == normalizar_palabra(password):
        return "La palabra secreta no puede ser igual a tu contraseña."
    return None


def recuperar_con_palabra(db, usuario, palabra, password):
    """Cambia la contraseña si la palabra secreta es correcta. Cada fallo suma un intento en la base;
    al quinto, la recuperación de esa cuenta se bloquea 15 minutos. Devuelve True si cambió."""
    cuenta = db.execute("""SELECT id, palabra_hash, recuperar_fallidos,
                                 recuperar_bloqueo > UTC_TIMESTAMP() AS bloqueada
                          FROM usuarios WHERE usuario = %s FOR UPDATE""", (usuario,)).fetchone()
    if not cuenta or not cuenta["palabra_hash"] or cuenta["bloqueada"]:
        check_password_hash(HASH_DE_RELLENO, palabra)  # mismo tiempo de respuesta en todos los casos
        return False
    if not check_password_hash(cuenta["palabra_hash"], palabra):
        fallidos = cuenta["recuperar_fallidos"] + 1
        if fallidos >= INTENTOS_PALABRA:
            db.execute("""UPDATE usuarios SET recuperar_fallidos = 0,
                          recuperar_bloqueo = DATE_ADD(UTC_TIMESTAMP(), INTERVAL %s MINUTE) WHERE id = %s""",
                       (MINUTOS_BLOQUEO, cuenta["id"]))
        else:
            db.execute("UPDATE usuarios SET recuperar_fallidos = %s WHERE id = %s", (fallidos, cuenta["id"]))
        db.commit()
        return False
    db.execute("""UPDATE usuarios SET password_hash = %s, recuperar_fallidos = 0, recuperar_bloqueo = NULL
                  WHERE id = %s""", (generate_password_hash(password), cuenta["id"]))
    db.commit()
    return True


def nuevo_codigo():
    return "".join(secrets.choice(LETRAS_CODIGO) for _ in range(LARGO_CODIGO))


def normalizar_codigo(valor):
    """Acepta el código con guion, espacios o minúsculas: ABCD-2345, abcd 2345..."""
    return re.sub(r"[\s-]", "", valor).upper()


def estado_de_codigo(fila):
    """Resumen del último código de una cuenta para la lista de usuarios (nunca el código)."""
    if not fila.get("codigo_creado"):
        return None
    if fila["codigo_usado"]:
        estado = "usado"
    elif fila["codigo_anulado"]:
        estado = "anulado"
    elif fila["codigo_vigente"]:
        estado = "vigente"
    else:
        estado = "caducado"
    return {"por": fila["codigo_por"], "fecha": fecha_local(fila["codigo_creado"]), "estado": estado}


@app.route("/api/personal/usuarios/<int:usuario_id>/codigo", methods=["POST"])
@token_requerido
@personal_requerido
def api_personal_generar_codigo(usuario_id):
    """Genera un código de recuperación para otra cuenta. El código solo viaja en esta respuesta:
    en la base queda su hash, quién lo generó y cuándo. Anula los códigos anteriores de esa cuenta."""
    with closing(conectar()) as db:
        cuenta = db.execute("SELECT id, usuario FROM usuarios WHERE id = %s FOR UPDATE", (usuario_id,)).fetchone()
        if not cuenta:
            return error_api("No encontramos esa cuenta.", 404)
        if cuenta["usuario"] == g.usuario:
            return error_api("Para tu propia cuenta usa «Contraseña» en el menú.", 400)
        codigo = nuevo_codigo()
        db.execute("UPDATE codigos_recuperacion SET anulado = 1 WHERE usuario_id = %s AND usado IS NULL AND anulado = 0",
                   (usuario_id,))
        db.execute("""INSERT INTO codigos_recuperacion (usuario_id, codigo_hash, creado_por, expira)
                      VALUES (%s, %s, %s, DATE_ADD(UTC_TIMESTAMP(), INTERVAL %s MINUTE))""",
                   (usuario_id, generate_password_hash(codigo), g.usuario, MINUTOS_CODIGO))
        db.commit()
        expira = db.execute("SELECT expira FROM codigos_recuperacion WHERE usuario_id = %s ORDER BY id DESC LIMIT 1",
                            (usuario_id,)).fetchone()["expira"]
    respuesta = jsonify(ok=True, usuario=cuenta["usuario"], codigo=f"{codigo[:4]}-{codigo[4:]}",
                        expira=fecha_local(expira), minutos=MINUTOS_CODIGO)
    respuesta.headers["Cache-Control"] = "no-store"
    return respuesta, 201


@app.route("/api/recuperar", methods=["POST"])
def api_recuperar():
    """Cambia la contraseña con la palabra secreta { usuario, palabra, password, confirmar } o, como
    respaldo, con un código del personal { usuario, codigo, password, confirmar }.

    Si algo no coincide (usuario, código, caducado, usado o sin intentos) el mensaje es siempre el mismo,
    para no revelar si el usuario existe. Cada intento fallido suma uno al código; al quinto se anula.
    Al cambiar la contraseña, las sesiones abiertas de esa cuenta dejan de servir (el token lleva la
    huella de la contraseña). No inicia sesión: la persona entra después con su contraseña nueva."""
    datos = leer_json()
    usuario = texto(datos, "usuario").strip()
    codigo = normalizar_codigo(texto(datos, "codigo"))
    palabra = normalizar_palabra(texto(datos, "palabra"))
    password = texto(datos, "password")
    confirmar = texto(datos, "confirmar")
    if len(password) < 8:
        return error_api("La contraseña nueva debe tener al menos 8 caracteres.", 400)
    if password != confirmar:
        return error_api("Las contraseñas no coinciden.", 400)
    if not codigo:
        # Camino normal: la palabra secreta que la persona eligió (sin ayuda del personal).
        with closing(conectar()) as db:
            if not recuperar_con_palabra(db, usuario, palabra, password):
                return error_api(ERROR_RECUPERAR_PALABRA, 400)
        return jsonify(ok=True, mensaje="Listo: tu contraseña cambió. Ya puedes iniciar sesión con la nueva.")
    # Respaldo: código que entregó el personal (para quien no tiene palabra secreta o la olvidó).
    with closing(conectar()) as db:
        vigente = db.execute("""
            SELECT cr.id, cr.codigo_hash, cr.intentos, u.id AS usuario_id
            FROM usuarios u JOIN codigos_recuperacion cr ON cr.usuario_id = u.id
            WHERE u.usuario = %s AND cr.usado IS NULL AND cr.anulado = 0
              AND cr.expira > UTC_TIMESTAMP() AND cr.intentos < %s
            ORDER BY cr.id DESC LIMIT 1 FOR UPDATE""", (usuario, INTENTOS_CODIGO)).fetchone()
        if not vigente:
            check_password_hash(HASH_DE_RELLENO, codigo)  # mismo tiempo de respuesta
            return error_api(ERROR_RECUPERAR, 400)
        if len(codigo) != LARGO_CODIGO or not check_password_hash(vigente["codigo_hash"], codigo):
            intentos = vigente["intentos"] + 1  # la fila está bloqueada (FOR UPDATE) hasta el commit
            db.execute("UPDATE codigos_recuperacion SET intentos = %s, anulado = %s WHERE id = %s",
                       (intentos, 1 if intentos >= INTENTOS_CODIGO else 0, vigente["id"]))
            db.commit()
            return error_api(ERROR_RECUPERAR, 400)
        db.execute("UPDATE usuarios SET password_hash = %s WHERE id = %s",
                   (generate_password_hash(password), vigente["usuario_id"]))
        db.execute("UPDATE codigos_recuperacion SET usado = UTC_TIMESTAMP() WHERE id = %s", (vigente["id"],))
        db.commit()
    return jsonify(ok=True, mensaje="Listo: tu contraseña cambió. Ya puedes iniciar sesión con la nueva.")


@app.route("/")
def raiz():
    """Sirve para comprobar que Flask está encendido. La página está en el frontend de Expo."""
    return jsonify(ok=True, mensaje="API de Chimalhuacán sin violencia. La página está en el frontend de Expo.")


if __name__ == '__main__':
    verificar_estructura_bd()
    # host="0.0.0.0" deja que el celular entre por la IP de la computadora en el WiFi.
    # debug queda apagado porque su consola permitiría ejecutar código a otros en esa red;
    # use_reloader reinicia Flask solo cuando guardas cambios.
    # En internet (Render) no se usa esto: ahí arranca gunicorn (ver README, sección Despliegue).
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")), debug=False, use_reloader=True)
