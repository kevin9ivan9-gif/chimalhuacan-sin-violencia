"""Proyecto 5º semestre: Chimalhuacán sin violencia (Centinela Digital).

API JSON para la app de Expo (rutas que empiezan con /api):
    POST /api/registro          crea una cuenta y devuelve un token
    POST /api/iniciar-sesion    revisa usuario y contraseña y devuelve un token
    POST /api/cambiar-password  cambia la contraseña propia y devuelve un token nuevo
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
    GET  /api/personal/casos    todos los casos con su bitácora (solo personal)
    POST /api/personal/casos/<folio>/estado  cambia el estado de un caso (solo personal)
    GET  /api/indicadores       cifras agregadas con protección de privacidad (solo personal)

Rutas HTML viejas (siguen aquí mientras se termina el frontend):
    /login, /iniciar-sesion, /registro, /detecte, /evalua/<id>, /logout

Uso (dentro de la carpeta backend, con el venv activado):
    pip install -r requirements.txt
    python app.py
"""
import os
import re
import sqlite3
from contextlib import closing
from datetime import datetime, timezone
from functools import wraps
import hashlib
import hmac

from dotenv import load_dotenv
from flask import Flask, flash, g, jsonify, redirect, render_template, request, session, url_for
from flask_cors import CORS
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash, generate_password_hash

from instituciones import INSTITUCION_POR_CLAVE, INSTITUCIONES
from orientacion import construir_orientacion

BASE = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE, "chimalhuacan.db")

# La clave secreta vive en backend/.env, que nunca se sube a Git.
load_dotenv(os.path.join(BASE, ".env"))
SECRET_KEY = os.environ.get("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("Falta SECRET_KEY. Crea backend/.env usando backend/.env.example como guía.")

app = Flask(__name__, template_folder=os.path.join(BASE, "templates"))
app.secret_key = SECRET_KEY
# Conserva el orden original de los datos (por ejemplo, "yo" antes que "otra") y los acentos.
app.json.sort_keys = False
app.json.ensure_ascii = False

# CORS deja que el frontend web, que corre en otra dirección, llame a la API.
# Permitir cualquier origen es aceptable aquí porque la API usa un token en el
# encabezado Authorization y no cookies: otra página web no tiene ese token.
CORS(app, resources={r"/api/*": {"origins": "*"}})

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
    filas = db.execute("SELECT codigo, valor FROM detecciones_respuestas WHERE deteccion_id = ?",
                       (deteccion_id,)).fetchall()
    marcadas = {f["codigo"] for f in filas if f["codigo"] in CODIGOS_V and f["valor"] == 1}
    respuestas = {f["codigo"]: "si" if f["valor"] == 1 else "no" for f in filas if f["codigo"] not in CODIGOS_V}
    return marcadas, respuestas


def guardar_evaluacion(db, deteccion_id):
    """Calcula y guarda la evaluación si aún no existe. No hace commit."""
    nivel, _ = calcular_riesgo(*respuestas_de_deteccion(db, deteccion_id))
    db.execute("INSERT OR IGNORE INTO evaluaciones (deteccion_id, nivel) VALUES (?, ?)", (deteccion_id, nivel))


def cargar_caso(db, folio, usuario):
    """Devuelve los datos de un folio de ese usuario, o None si no existe o es de otra persona.
    Los folios guardados antes de existir Evalúe, o desde las rutas HTML viejas, se evalúan aquí."""
    deteccion = db.execute("SELECT * FROM detecciones WHERE id = ? AND usuario = ?", (folio, usuario)).fetchone()
    if not deteccion:
        return None
    guardar_evaluacion(db, folio)
    db.commit()
    evaluacion = db.execute("SELECT nivel, fecha FROM evaluaciones WHERE deteccion_id = ?", (folio,)).fetchone()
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
    db.execute("INSERT INTO bitacora_casos (deteccion_id, estado, autor, visto) VALUES (?, ?, ?, ?)",
               (deteccion_id, estado, autor, visto))


def asegurar_bitacora(db):
    """Agrega la historia de los casos que no la tienen: los anteriores a esta tabla
    o los guardados desde las rutas HTML viejas. Se puede ejecutar varias veces. No hace commit."""
    db.execute("""
        INSERT INTO bitacora_casos (deteccion_id, estado, autor, visto, fecha)
        SELECT d.id, 'recibido', ?, 1, d.fecha FROM detecciones d
        WHERE NOT EXISTS (SELECT 1 FROM bitacora_casos b WHERE b.deteccion_id = d.id AND b.estado = 'recibido')
    """, (AUTOR_SISTEMA,))
    db.execute("""
        INSERT INTO bitacora_casos (deteccion_id, estado, autor, visto, fecha)
        SELECT c.deteccion_id, 'canalizado', ?, 1, c.fecha FROM canalizaciones c
        WHERE NOT EXISTS (SELECT 1 FROM bitacora_casos b WHERE b.deteccion_id = c.deteccion_id AND b.estado = 'canalizado')
    """, (AUTOR_SISTEMA,))


def bitacoras_de(db, folios):
    """Devuelve { folio: [renglones de la bitácora, del más antiguo al más nuevo] }."""
    resultado = {folio: [] for folio in folios}
    for fila in db.execute("SELECT deteccion_id, estado, autor, fecha FROM bitacora_casos ORDER BY id"):
        if fila["deteccion_id"] in resultado:
            resultado[fila["deteccion_id"]].append(fila)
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
    """Evalúa los casos sin evaluación (por ejemplo, los guardados desde las rutas HTML viejas)."""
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
    fecha = datetime.strptime(fecha_utc, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc).astimezone()
    return fecha.year, fecha.month


def conteo_por_mes(fechas):
    """Cuenta casos por mes, incluyendo con 0 los meses sin casos entre el primero y el último."""
    meses = [mes_local(f) for f in fechas]
    if not meses:
        return []
    anio, mes = min(meses)
    ultimo = max(meses)
    resultado = []
    while (anio, mes) <= ultimo:
        resultado.append((f"{MESES[mes - 1]} {anio}", meses.count((anio, mes))))
        anio, mes = (anio + 1, 1) if mes == 12 else (anio, mes + 1)
    return resultado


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
    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def verificar_estructura_bd():
    """Crea las tablas si no existen y el usuario de prueba la primera vez."""
    with closing(conectar()) as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS usuarios (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario       TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                creado        TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS colonias (
                id     INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS detecciones (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario    TEXT NOT NULL,
                rol        TEXT NOT NULL,
                lugar      TEXT NOT NULL,
                sobre      TEXT NOT NULL,
                colonia_id INTEGER NOT NULL REFERENCES colonias(id),
                fecha      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS detecciones_respuestas (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                deteccion_id INTEGER NOT NULL REFERENCES detecciones(id),
                codigo       TEXT NOT NULL,   -- v01..v19 (violentómetro) o c01..c07 (cuestionario)
                valor        INTEGER NOT NULL -- 1 = marcado / sí, 0 = no
            );
            CREATE TABLE IF NOT EXISTS evaluaciones (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                deteccion_id INTEGER NOT NULL UNIQUE REFERENCES detecciones(id),
                nivel        INTEGER NOT NULL, -- 1=Bajo, 2=Medio, 3=Alto, 4=Alerta
                fecha        TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS canalizaciones (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                deteccion_id INTEGER NOT NULL UNIQUE REFERENCES detecciones(id),
                institucion  TEXT NOT NULL, -- clave elegida (ver instituciones.py)
                sugerida     TEXT NOT NULL, -- clave que sugirió la regla
                fecha        TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS bitacora_casos (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                deteccion_id INTEGER NOT NULL REFERENCES detecciones(id),
                estado       TEXT NOT NULL,    -- recibido, en_revision, canalizado, en_atencion, concluido
                autor        TEXT NOT NULL,    -- usuario del personal, o "sistema"
                visto        INTEGER NOT NULL DEFAULT 1, -- 0 = la persona tiene un aviso sin leer
                fecha        TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        """)
        # Las bases creadas antes de la Parte 5 no tienen la columna rol. Solo al agregarla
        # el usuario admin pasa a ser "personal"; quien se registre después siempre es común.
        columnas = {fila["name"] for fila in db.execute("PRAGMA table_info(usuarios)")}
        if "rol" not in columnas:
            db.execute(f"ALTER TABLE usuarios ADD COLUMN rol TEXT NOT NULL DEFAULT '{ROL_COMUN}'")
            db.execute("UPDATE usuarios SET rol = ? WHERE usuario = 'admin'", (ROL_PERSONAL,))
        db.executemany("INSERT OR IGNORE INTO colonias (nombre) VALUES (?)", [
            ("San Agustín Atlapulco",), ("Santa María Nativitas",), ("Xochiaca",),
            ("San Lorenzo",), ("Transfiguración",), ("Otra / no sé",)])
        if not db.execute("SELECT 1 FROM usuarios").fetchone():
            db.execute("INSERT INTO usuarios (usuario, password_hash, rol) VALUES (?, ?, ?)",
                       ("admin", generate_password_hash("admin123"), ROL_PERSONAL))
            print("Usuario de prueba creado -> usuario: admin | contraseña: admin123 (cámbialo)")
        asegurar_evaluaciones(db)
        asegurar_bitacora(db)
        db.commit()


PLANTILLAS = ["login.html", "iniciar_sesion.html", "registro.html", "detecte.html"]


def verificar_plantillas():
    """Avisa en la terminal si falta algún HTML y dónde lo está buscando Flask."""
    carpeta = os.path.join(BASE, "templates")
    print("Carpeta de plantillas:", carpeta)
    faltan = [p for p in PLANTILLAS if not os.path.isfile(os.path.join(carpeta, p))]
    if faltan:
        print(">>> FALTAN estos archivos en esa carpeta:", ", ".join(faltan))
        print(">>> Lo que sí hay ahí:", os.listdir(carpeta) if os.path.isdir(carpeta) else "(la carpeta no existe)")
    else:
        print("Plantillas OK")


def login_requerido(vista):
    @wraps(vista)
    def envoltura(*args, **kwargs):
        if "usuario" not in session:
            return redirect(url_for("login"))
        return vista(*args, **kwargs)
    return envoltura


# ---------------------------------------------------------------------------
# Ayudantes de la API
# ---------------------------------------------------------------------------
def fecha_local(fecha_utc):
    """SQLite guarda las fechas en hora UTC. Esto las convierte a la hora de la computadora para mostrarlas."""
    if not fecha_utc:
        return None
    fecha = datetime.strptime(fecha_utc, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
    return fecha.astimezone().strftime("%d/%m/%Y %H:%M")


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
            fila = db.execute("SELECT rol, password_hash FROM usuarios WHERE usuario = ?",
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


# ---------------------------------------------------------------------------
# Rutas de la API
# ---------------------------------------------------------------------------
@app.route("/api/registro", methods=["POST"])
def api_registro():
    datos = leer_json()
    usuario = texto(datos, "usuario").strip()
    password = texto(datos, "password")
    confirmar = texto(datos, "confirmar")
    if not USUARIO_RE.match(usuario):
        return error_api("El usuario debe tener de 3 a 40 caracteres: letras, números, punto, guion o guion bajo.", 400)
    if len(password) < 8:
        return error_api("La contraseña debe tener al menos 8 caracteres.", 400)
    if password != confirmar:
        return error_api("Las contraseñas no coinciden.", 400)
    with closing(conectar()) as db:
        if db.execute("SELECT 1 FROM usuarios WHERE lower(usuario) = lower(?)", (usuario,)).fetchone():
            return error_api("Ese nombre de usuario ya está en uso. Elige otro.", 409)
        password_hash = generate_password_hash(password)
        try:
            db.execute("INSERT INTO usuarios (usuario, password_hash) VALUES (?, ?)", (usuario, password_hash))
            db.commit()
        except sqlite3.IntegrityError:  # dos personas pidieron el mismo nombre al mismo tiempo
            return error_api("Ese nombre de usuario ya está en uso. Elige otro.", 409)
    return jsonify(ok=True, token=crear_token(usuario, password_hash), usuario=usuario), 201


@app.route("/api/iniciar-sesion", methods=["POST"])
def api_iniciar_sesion():
    datos = leer_json()
    usuario = texto(datos, "usuario").strip()
    password = texto(datos, "password")
    with closing(conectar()) as db:
        fila = db.execute("SELECT * FROM usuarios WHERE usuario = ?", (usuario,)).fetchone()
    if fila and check_password_hash(fila["password_hash"], password):
        return jsonify(ok=True, token=crear_token(fila["usuario"], fila["password_hash"]), usuario=fila["usuario"])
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
        fila = db.execute("SELECT password_hash FROM usuarios WHERE usuario = ?", (g.usuario,)).fetchone()
        if not check_password_hash(fila["password_hash"], actual):
            return error_api("La contraseña actual no es correcta.", 400)
        if len(nueva) < 8:
            return error_api("La contraseña nueva debe tener al menos 8 caracteres.", 400)
        if nueva != confirmar:
            return error_api("Las contraseñas no coinciden.", 400)
        if nueva == actual:
            return error_api("La contraseña nueva debe ser distinta de la actual.", 400)
        password_hash = generate_password_hash(nueva)
        db.execute("UPDATE usuarios SET password_hash = ? WHERE usuario = ?", (password_hash, g.usuario))
        db.commit()
    return jsonify(ok=True, token=crear_token(g.usuario, password_hash))


@app.route("/api/yo")
@token_requerido
def api_yo():
    return jsonify(ok=True, usuario=g.usuario, rol=g.rol)


@app.route("/api/detecte/opciones")
@token_requerido
def api_detecte_opciones():
    with closing(conectar()) as db:
        colonias = [dict(fila) for fila in db.execute("SELECT id, nombre FROM colonias ORDER BY id")]
    return jsonify(ok=True, roles=ROLES, lugares=LUGARES, sobre=SOBRE, colonias=colonias,
                   violentometro=VIOLENTOMETRO, cuestionario=CUESTIONARIO)


@app.route("/api/detecte", methods=["POST"])
@token_requerido
def api_detecte():
    """Espera: { rol, lugar, sobre, colonia, v: ["v01", ...], c01: "si" | "no", ... }"""
    datos = leer_json()
    rol = texto(datos, "rol")
    lugar = texto(datos, "lugar")
    sobre = texto(datos, "sobre")
    with closing(conectar()) as db:
        ids_colonias = {str(fila["id"]): fila["id"] for fila in db.execute("SELECT id FROM colonias")}
        colonia_id = ids_colonias.get(str(datos.get("colonia")))
        if rol not in ROLES or lugar not in LUGARES or sobre not in SOBRE or colonia_id is None:
            return error_api("Completa los datos de la parte 1 para continuar.", 400)
        cur = db.execute(
            "INSERT INTO detecciones (usuario, rol, lugar, sobre, colonia_id) VALUES (?, ?, ?, ?, ?)",
            (g.usuario, rol, lugar, sobre, colonia_id))
        did = cur.lastrowid
        marcadas = datos.get("v") if isinstance(datos.get("v"), list) else []
        filas = [(did, c, 1) for c in sorted(CODIGOS_V.intersection(m for m in marcadas if isinstance(m, str)))]
        for p in CUESTIONARIO:
            resp = datos.get(p["codigo"])
            if resp in ("si", "no"):
                filas.append((did, p["codigo"], 1 if resp == "si" else 0))
        db.executemany(
            "INSERT INTO detecciones_respuestas (deteccion_id, codigo, valor) VALUES (?, ?, ?)", filas)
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
    fila = db.execute("SELECT institucion, sugerida, fecha FROM canalizaciones WHERE deteccion_id = ?",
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
                   instituciones=INSTITUCIONES, canalizacion=canalizacion)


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
            db.execute("INSERT INTO canalizaciones (deteccion_id, institucion, sugerida) VALUES (?, ?, ?)",
                       (folio, clave, sugerida))
            registrar_estado(db, folio, "canalizado")
            db.commit()
        except sqlite3.IntegrityError:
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
        filas = db.execute(CONSULTA_CASOS + " WHERE d.usuario = ? ORDER BY d.id DESC", (g.usuario,)).fetchall()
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
            WHERE d.usuario = ? AND b.visto = 0 ORDER BY b.id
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
            WHERE id = ? AND deteccion_id IN (SELECT id FROM detecciones WHERE usuario = ?)
        """, (aviso_id, g.usuario))
        db.commit()
    if cur.rowcount == 0:
        return error_api("No encontramos ese aviso.", 404)
    return jsonify(ok=True)


@app.route("/api/personal/casos")
@token_requerido
@personal_requerido
def api_personal_casos():
    """Todos los casos con su bitácora. Solo para el personal."""
    with closing(conectar()) as db:
        asegurar_evaluaciones(db)
        asegurar_bitacora(db)
        db.commit()
        filas = db.execute(CONSULTA_CASOS + " ORDER BY d.id DESC").fetchall()
        bitacoras = bitacoras_de(db, [f["id"] for f in filas])
    casos = []
    for fila in filas:
        renglones = bitacoras[fila["id"]]
        casos.append({**datos_de_caso(fila, renglones), "usuario": fila["usuario"], "colonia": fila["colonia"],
                      "bitacora": [{"estado": NOMBRE_ESTADO[r["estado"]], "autor": r["autor"],
                                    "fecha": fecha_local(r["fecha"])}
                                   for r in renglones]})
    return jsonify(ok=True, estados=ESTADOS, casos=casos)


@app.route("/api/indicadores")
@token_requerido
@personal_requerido
def api_indicadores():
    """Tablero para el personal: solo cifras agregadas, sin nombres ni usuarios."""
    with closing(conectar()) as db:
        asegurar_evaluaciones(db)
        db.commit()
        casos = db.execute("""SELECT d.colonia_id, d.lugar, d.fecha, e.nivel
                              FROM detecciones d JOIN evaluaciones e ON e.deteccion_id = d.id""").fetchall()
        colonias = db.execute("SELECT id, nombre FROM colonias ORDER BY id").fetchall()
    total = len(casos)
    return jsonify(
        ok=True,
        minimo=MINIMO_VISIBLE,
        total={"valor": total if total >= MINIMO_VISIBLE else None,
               "texto": str(total) if total >= MINIMO_VISIBLE else "menos de 5"},
        colonias=proteger([(c["nombre"], sum(1 for x in casos if x["colonia_id"] == c["id"])) for c in colonias]),
        niveles=proteger([(NIVELES[n]["nombre"], sum(1 for x in casos if x["nivel"] == n)) for n in NIVELES]),
        lugares=proteger([(lugar, sum(1 for x in casos if x["lugar"] == lugar)) for lugar in LUGARES]),
        meses=proteger(conteo_por_mes([x["fecha"] for x in casos])),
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
        if not db.execute("SELECT 1 FROM detecciones WHERE id = ?", (folio,)).fetchone():
            return error_api("No encontramos ese caso.", 404)
        asegurar_bitacora(db)
        actual = db.execute("SELECT estado FROM bitacora_casos WHERE deteccion_id = ? ORDER BY id DESC LIMIT 1",
                            (folio,)).fetchone()["estado"]
        if estado == actual:
            return error_api("El caso ya está en ese estado.", 400)
        if estado in ESTADOS_QUE_REQUIEREN_CANALIZACION and not db.execute(
                "SELECT 1 FROM canalizaciones WHERE deteccion_id = ?", (folio,)).fetchone():
            return error_api("La persona todavía no ha aceptado canalizar este caso.", 400)
        registrar_estado(db, folio, estado, autor=g.usuario, visto=0)
        db.commit()
    return jsonify(ok=True, folio=folio, estado=estado, estado_nombre=NOMBRE_ESTADO[estado])


# ---------------------------------------------------------------------------
# Rutas HTML viejas (usan cookies; la app de Expo no las necesita)
# ---------------------------------------------------------------------------
@app.route("/")
def raiz():
    return redirect(url_for("login"))


@app.route("/login")
def login():
    """Portada: tiene el botón que lleva a Iniciar sesión."""
    if "usuario" in session:
        return redirect(url_for("detecte"))
    return render_template("login.html")


@app.route("/iniciar-sesion", methods=["GET", "POST"])
def iniciar_sesion():
    """Ventana con el formulario de usuario y contraseña."""
    usuario = ""
    if request.method == "POST":
        usuario = request.form.get("usuario", "").strip()
        password = request.form.get("password", "")
        with closing(conectar()) as db:
            fila = db.execute("SELECT * FROM usuarios WHERE usuario = ?", (usuario,)).fetchone()
        if fila and check_password_hash(fila["password_hash"], password):
            session.clear()
            session["usuario"] = fila["usuario"]
            return redirect(url_for("detecte"))
        flash("Usuario o contraseña incorrectos.")
    return render_template("iniciar_sesion.html", usuario=usuario)


@app.route("/registro", methods=["GET", "POST"])
def registro():
    """Ventana para crear una cuenta nueva (usuario y contraseña)."""
    if "usuario" in session:
        return redirect(url_for("detecte"))
    usuario = ""
    if request.method == "POST":
        usuario = request.form.get("usuario", "").strip()
        password = request.form.get("password", "")
        confirmar = request.form.get("confirmar", "")
        if not USUARIO_RE.match(usuario):
            flash("El usuario debe tener de 3 a 40 caracteres: letras, números, punto, guion o guion bajo.")
        elif len(password) < 8:
            flash("La contraseña debe tener al menos 8 caracteres.")
        elif password != confirmar:
            flash("Las contraseñas no coinciden.")
        else:
            with closing(conectar()) as db:
                existe = db.execute("SELECT 1 FROM usuarios WHERE lower(usuario) = lower(?)", (usuario,)).fetchone()
                if existe:
                    flash("Ese nombre de usuario ya está en uso. Elige otro.")
                else:
                    db.execute("INSERT INTO usuarios (usuario, password_hash) VALUES (?, ?)",
                               (usuario, generate_password_hash(password)))
                    db.commit()
                    session.clear()
                    session["usuario"] = usuario
                    return redirect(url_for("detecte"))
    return render_template("registro.html", usuario=usuario)


@app.route("/detecte", methods=["GET", "POST"])
@login_requerido
def detecte():
    with closing(conectar()) as db:
        colonias = db.execute("SELECT id, nombre FROM colonias ORDER BY id").fetchall()
        if request.method == "POST":
            f = request.form
            colonia_ok = db.execute("SELECT 1 FROM colonias WHERE id = ?", (f.get("colonia"),)).fetchone()
            if f.get("rol") not in ROLES or f.get("lugar") not in LUGARES \
                    or f.get("sobre") not in SOBRE or not colonia_ok:
                flash("Completa los datos de la parte 1 para continuar.")
            else:
                cur = db.execute(
                    "INSERT INTO detecciones (usuario, rol, lugar, sobre, colonia_id) VALUES (?, ?, ?, ?, ?)",
                    (session["usuario"], f["rol"], f["lugar"], f["sobre"], f["colonia"]))
                did = cur.lastrowid
                filas = [(did, c, 1) for c in f.getlist("v") if c in CODIGOS_V]
                for p in CUESTIONARIO:
                    resp = f.get(p["codigo"])
                    if resp in ("si", "no"):
                        filas.append((did, p["codigo"], 1 if resp == "si" else 0))
                db.executemany(
                    "INSERT INTO detecciones_respuestas (deteccion_id, codigo, valor) VALUES (?, ?, ?)", filas)
                db.commit()
                return redirect(url_for("evalua", deteccion_id=did))
    return render_template("detecte.html", roles=ROLES, lugares=LUGARES, sobre=SOBRE,
                           colonias=colonias, violentometro=VIOLENTOMETRO, cuestionario=CUESTIONARIO)


@app.route("/evalua/<int:deteccion_id>")
@login_requerido
def evalua(deteccion_id):
    with closing(conectar()) as db:
        d = db.execute("SELECT id FROM detecciones WHERE id = ? AND usuario = ?",
                       (deteccion_id, session["usuario"])).fetchone()
    if not d:
        return redirect(url_for("detecte"))
    # Aquí irá la ventana 3 (Evalúe: calcula el nivel de riesgo).
    return (f"Respuestas guardadas (folio {d['id']}). Aquí irá el paso 2: Evalúe. "
            f"<a href='{url_for('detecte')}'>Volver</a> · <a href='{url_for('logout')}'>Salir</a>")


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


if __name__ == '__main__':
    verificar_estructura_bd()
    # Con el recargador activo Flask arranca dos veces; así el aviso solo sale una vez.
    if os.environ.get("WERKZEUG_RUN_MAIN") != "true":
        verificar_plantillas()
    # host="0.0.0.0" deja que el celular entre por la IP de la computadora en el WiFi.
    # debug queda apagado porque su consola permitiría ejecutar código a otros en esa red;
    # use_reloader reinicia Flask solo cuando guardas cambios.
    app.run(host="0.0.0.0", port=5000, debug=False, use_reloader=True)
