"""Pruebas: el nombre de usuario no se puede cambiar después de crear la cuenta.

1. Revisión del código: ninguna sentencia UPDATE del backend modifica la columna usuario.
2. Contra la API (Flask local): manda un nombre nuevo «a mano» en el cuerpo de todas las rutas que
   cambian algo de una cuenta (contraseña, palabra secreta, recuperar, rol, código) y revisa que el
   nombre siga igual en la base y que no aparezca ninguna cuenta con el nombre nuevo.

Necesita XAMPP (MySQL) y Flask encendidos. Uso, dentro de backend/ con el venv activado:
    python pruebas_usuario_fijo.py

Crea cuentas ficticias (prueba_fijo_*) y las borra al terminar. No imprime contraseñas ni tokens.
"""
import json
import os
import re
import secrets
import sys
import urllib.error
import urllib.request
from contextlib import closing

from dotenv import load_dotenv

BASE = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE, ".env"))

from conexion_bd import Conexion, leer_configuracion  # noqa: E402

API = os.environ.get("API_PRUEBAS", "http://127.0.0.1:5000")
CFG = leer_configuracion()
PATRON = "prueba\\_fijo\\_%"
NOMBRE_NUEVO = "prueba_fijo_renombrada"
resultados = []


def revisar(nombre, condicion, detalle=""):
    resultados.append(bool(condicion))
    print(("PASA   " if condicion else "FALLA  ") + nombre + (f"  [{detalle}]" if detalle and not condicion else ""))


def pedir(metodo, ruta, cuerpo=None, token=None):
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    req = urllib.request.Request(API + ruta, data=datos, method=metodo)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except ValueError:
            return e.code, {}


def nombre_de(id_cuenta):
    with closing(Conexion(CFG)) as db:
        fila = db.execute("SELECT usuario FROM usuarios WHERE id = %s", (id_cuenta,)).fetchone()
    return fila and fila["usuario"]


def existe(nombre):
    with closing(Conexion(CFG)) as db:
        return db.execute("SELECT 1 FROM usuarios WHERE lower(usuario) = lower(%s)", (nombre,)).fetchone() is not None


def revision_del_codigo():
    print("== 1) Revisión del código")
    for archivo in ("app.py", "cambiar_password_admin.py", "limpiar_casos.py", "preparar_bd.py"):
        texto = open(os.path.join(BASE, archivo), encoding="utf-8").read()
        # Lo que va entre SET y WHERE en cada UPDATE usuarios (puede ocupar varias líneas)
        asignaciones = re.findall(r"UPDATE\s+usuarios\s+SET\s+(.*?)\s+WHERE", texto, flags=re.S | re.I)
        cambia_usuario = [a for a in asignaciones if re.search(r"(^|[\s,])usuario\s*=", a, flags=re.I)]
        revisar(f"{archivo}: ningún UPDATE cambia la columna usuario ({len(asignaciones)} UPDATE revisados)",
                not cambia_usuario, cambia_usuario)


def pruebas_api():
    print("== 2) Contra la API local")
    pw, palabra = secrets.token_urlsafe(14), "palabra fija " + secrets.token_hex(4)
    pw_p = secrets.token_urlsafe(14)
    st, r = pedir("POST", "/api/registro", {"usuario": "prueba_fijo_ana", "password": pw, "confirmar": pw, "palabra": palabra})
    revisar("registro de la cuenta de prueba", st == 201, st)
    token = r.get("token")
    pedir("POST", "/api/registro", {"usuario": "prueba_fijo_personal", "password": pw_p, "confirmar": pw_p,
                                    "palabra": "palabra personal " + secrets.token_hex(4)})
    with closing(Conexion(CFG)) as db:
        db.execute("UPDATE usuarios SET rol = 'personal' WHERE usuario = 'prueba_fijo_personal'")
        db.commit()
        id_ana = db.execute("SELECT id FROM usuarios WHERE usuario = 'prueba_fijo_ana'").fetchone()["id"]
    token_p = pedir("POST", "/api/iniciar-sesion", {"usuario": "prueba_fijo_personal", "password": pw_p})[1]["token"]
    extra = {"usuario": NOMBRE_NUEVO, "nuevo_usuario": NOMBRE_NUEVO, "usuario_nuevo": NOMBRE_NUEVO, "nombre": NOMBRE_NUEVO}

    nueva = secrets.token_urlsafe(14)
    st, r = pedir("POST", "/api/cambiar-password", {"actual": pw, "nueva": nueva, "confirmar": nueva, **extra}, token)
    revisar("cambiar contraseña con un nombre nuevo en el cuerpo: cambia la contraseña", st == 200, st)
    revisar("  ... pero el nombre sigue igual", nombre_de(id_ana) == "prueba_fijo_ana")
    token = r.get("token", token)
    revisar("  ... y se entra con el nombre original", pedir("POST", "/api/iniciar-sesion", {"usuario": "prueba_fijo_ana", "password": nueva})[0] == 200)

    otra = "otra palabra " + secrets.token_hex(4)
    st, _ = pedir("POST", "/api/cambiar-palabra", {"actual": nueva, "palabra": otra, "confirmar_palabra": otra, **extra}, token)
    revisar("cambiar palabra secreta con un nombre nuevo: nombre igual", st == 200 and nombre_de(id_ana) == "prueba_fijo_ana", st)

    final = secrets.token_urlsafe(14)
    st, _ = pedir("POST", "/api/recuperar", {"usuario": "prueba_fijo_ana", "palabra": otra, "password": final, "confirmar": final,
                                             "nuevo_usuario": NOMBRE_NUEVO, "usuario_nuevo": NOMBRE_NUEVO, "nombre": NOMBRE_NUEVO})
    revisar("recuperar con un nombre nuevo en el cuerpo: nombre igual", st == 200 and nombre_de(id_ana) == "prueba_fijo_ana", st)

    st, _ = pedir("POST", f"/api/personal/usuarios/{id_ana}/rol", {"rol": "personal", **extra}, token_p)
    revisar("el personal cambia el rol mandando un nombre nuevo: nombre igual", st == 200 and nombre_de(id_ana) == "prueba_fijo_ana", st)
    pedir("POST", f"/api/personal/usuarios/{id_ana}/rol", {"rol": "comun"}, token_p)
    st, _ = pedir("POST", f"/api/personal/usuarios/{id_ana}/codigo", extra, token_p)
    revisar("el personal genera un código mandando un nombre nuevo: nombre igual", st == 201 and nombre_de(id_ana) == "prueba_fijo_ana", st)

    # No hay ninguna ruta para editar una cuenta: PUT/PATCH no existen
    for metodo, ruta in (("PUT", "/api/yo"), ("PATCH", "/api/yo"), ("PUT", f"/api/personal/usuarios/{id_ana}"),
                         ("PATCH", f"/api/personal/usuarios/{id_ana}"), ("POST", f"/api/personal/usuarios/{id_ana}")):
        st, _ = pedir(metodo, ruta, extra, token_p)
        revisar(f"{metodo} {ruta} no existe (404 o 405)", st in (404, 405), st)

    # Registrarse con el mismo nombre (otras mayúsculas) no «toma» la cuenta
    st, _ = pedir("POST", "/api/registro", {"usuario": "PRUEBA_FIJO_ANA", "password": pw, "confirmar": pw, "palabra": palabra})
    revisar("no se puede registrar el mismo nombre con otras mayúsculas (409)", st == 409, st)

    revisar("en la base no existe ninguna cuenta con el nombre nuevo", not existe(NOMBRE_NUEVO))
    revisar("la cuenta conserva su nombre original al final", nombre_de(id_ana) == "prueba_fijo_ana")


def limpiar():
    with closing(Conexion(CFG)) as db:
        ids = [f["id"] for f in db.execute("SELECT id FROM usuarios WHERE usuario LIKE %s", (PATRON,)).fetchall()]
        try:
            db.executemany("DELETE FROM codigos_recuperacion WHERE usuario_id = %s", [(i,) for i in ids])
            db.execute("DELETE FROM usuarios WHERE usuario LIKE %s", (PATRON,))
            db.commit()
        except Exception:
            db.rollback()
            raise
        quedan = db.execute("SELECT COUNT(*) n FROM usuarios WHERE usuario LIKE %s", (PATRON,)).fetchone()["n"]
    print(f"\nLimpieza: cuentas prueba_fijo_* restantes: {quedan}")


if __name__ == "__main__":
    revision_del_codigo()
    try:
        pruebas_api()
    finally:
        limpiar()
    print(f"Resultado: {sum(resultados)}/{len(resultados)} pruebas pasan")
    sys.exit(0 if all(resultados) else 1)
