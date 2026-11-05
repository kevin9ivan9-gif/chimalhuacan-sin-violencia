"""Proyecto 5º semestre: Chimalhuacán sin violencia.
Ventana 1: login          (templates/login.html)  -> portada con el botón Iniciar sesión
Ventana 2: iniciar sesión (templates/iniciar_sesion.html)
Ventana 2b: registro      (templates/registro.html)
Ventana 3: Detecte        (templates/detecte.html)  <- paso 1 del flujo

Uso (con el venv activado):
    pip install flask
    python app.py
"""
import os
import re
import sqlite3
import webbrowser
from contextlib import closing
from functools import wraps
from threading import Timer

from flask import Flask, flash, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

BASE = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE, "chimalhuacan.db")

app = Flask(__name__, template_folder=os.path.join(BASE, "templates"))
# Cambia esto por una clave larga y secreta (o ponla en una variable de entorno).
app.secret_key = os.environ.get("SECRET_KEY", "cambia-esta-clave-por-una-larga-y-secreta")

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
     "apoyo": "Gracias por decirlo. No tienes que pasar por esto sola o solo. Puedes llamar a la Línea de la Vida al 800 911 2000, y si es urgente, al 911."},
    {"codigo": "c07", "texto": "¿Hay una persona adulta de confianza que sepa lo que está pasando?"},
]

USUARIO_RE = re.compile(r"^[A-Za-z0-9_.-]{3,40}$")

CODIGOS_V = {codigo for g in VIOLENTOMETRO for codigo, _ in g["preguntas"]}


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
        """)
        db.executemany("INSERT OR IGNORE INTO colonias (nombre) VALUES (?)", [
            ("San Agustín Atlapulco",), ("Santa María Nativitas",), ("Xochiaca",),
            ("San Lorenzo",), ("Transfiguración",), ("Otra / no sé",)])
        if not db.execute("SELECT 1 FROM usuarios").fetchone():
            db.execute("INSERT INTO usuarios (usuario, password_hash) VALUES (?, ?)",
                       ("admin", generate_password_hash("admin123")))
            print("Usuario de prueba creado -> usuario: admin | contraseña: admin123 (cámbialo)")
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
# Rutas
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
    if os.environ.get("WERKZEUG_RUN_MAIN") != "true":
        verificar_plantillas()
    # Con debug=True Flask arranca dos veces; así el navegador se abre solo una.
    if os.environ.get("WERKZEUG_RUN_MAIN") != "true":
        Timer(1, lambda: webbrowser.open_new("http://127.0.0.1:5000/")).start()
    app.run(debug=True, port=5000)