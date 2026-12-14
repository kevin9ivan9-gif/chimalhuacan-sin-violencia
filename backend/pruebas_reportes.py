"""Pruebas de las consultas de reportes por estatus.

Necesita XAMPP (MySQL) y Flask encendidos. Uso, dentro de backend/ con el venv activado:
    python pruebas_reportes.py

Compara lo que devuelve GET /api/personal/casos?estado=... con la misma consulta hecha directo en
MySQL (la que se usa en phpMyAdmin) y revisa que los errores sean controlados. No imprime
contraseñas ni tokens. Crea un usuario común de prueba ("prueba_reportes_comun") si no existe.
"""
import json
import os
import secrets
import sys
import urllib.error
import urllib.parse
import urllib.request
from contextlib import closing

from dotenv import load_dotenv

BASE = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE, ".env"))

from conexion_bd import Conexion, leer_configuracion  # noqa: E402
from consultas_reportes import ESTATUS_PERMITIDOS  # noqa: E402

API = os.environ.get("API_PRUEBAS", "http://127.0.0.1:5000")
# Usuario de personal que crea app.py la primera vez, con la contraseña de ADMIN_PASSWORD_INICIAL
# en backend/.env. Si ya la cambiaste, pon la actual en PASSWORD_ADMIN_PRUEBAS.
PERSONAL = ("admin", os.environ.get("PASSWORD_ADMIN_PRUEBAS") or os.environ.get("ADMIN_PASSWORD_INICIAL", ""))

# Misma consulta que se pega en phpMyAdmin para comparar (el estatus va como parámetro).
SQL_PHPMYADMIN = """
SELECT d.id AS folio FROM detecciones d
JOIN bitacora_casos b ON b.id = (SELECT MAX(b2.id) FROM bitacora_casos b2 WHERE b2.deteccion_id = d.id)
WHERE b.estado = %s ORDER BY d.id DESC
"""

resultados = []


def pedir(ruta, cuerpo=None, token=None):
    """Hace una petición a la API y devuelve (código HTTP, JSON)."""
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    req = urllib.request.Request(API + ruta, data=datos, method="POST" if cuerpo is not None else "GET")
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(req, timeout=15) as respuesta:
            return respuesta.status, json.loads(respuesta.read())
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read())


def anotar(prueba, esperado, obtenido, paso):
    resultados.append((prueba, esperado, obtenido, "Pasa" if paso else "No pasa"))


def main():
    _, r = pedir("/api/iniciar-sesion", {"usuario": PERSONAL[0], "password": PERSONAL[1]})
    if not r.get("ok"):
        sys.exit("No se pudo iniciar sesión como personal: " + str(r.get("error")))
    token = r["token"]

    # 1. Sin filtro
    codigo, r = pedir("/api/personal/casos", token=token)
    with closing(Conexion(leer_configuracion())) as db:
        total_bd = db.execute("SELECT COUNT(*) AS n FROM detecciones").fetchone()["n"]
    anotar("Sin filtro (todos)", f"200 y {total_bd} reportes", f"{codigo} y {r.get('total')} reportes",
           codigo == 200 and r.get("total") == total_bd)

    # 2. Cada estatus: la tabla de la API contra la consulta directa en MySQL
    with closing(Conexion(leer_configuracion())) as db:
        for clave, nombre in ESTATUS_PERMITIDOS:
            en_bd = [f["folio"] for f in db.execute(SQL_PHPMYADMIN, (clave,)).fetchall()]
            codigo, r = pedir("/api/personal/casos?estado=" + urllib.parse.quote(nombre), token=token)
            en_api = [f["folio"] for f in r.get("reportes", [])]
            anotar(f"Filtro «{nombre}»", f"200, folios {en_bd}", f"{codigo}, folios {en_api}",
                   codigo == 200 and en_api == en_bd and r.get("total") == len(en_bd))

    # 3. La clave también se acepta
    codigo, r = pedir("/api/personal/casos?estado=en_revision", token=token)
    anotar("Filtro con la clave «en_revision»", "200", str(codigo), codigo == 200)

    # 4. Estatus inválido
    codigo, r = pedir("/api/personal/casos?estado=Archivado", token=token)
    anotar("Estatus inválido «Archivado»", "400 { ok: false, error }", f"{codigo} «{r.get('error')}»",
           codigo == 400 and r.get("ok") is False)

    # 5. Intento de inyección SQL
    codigo, r = pedir("/api/personal/casos?estado=" + urllib.parse.quote("' OR '1'='1"), token=token)
    anotar("Intento de inyección «' OR '1'='1»", "400, no se ejecuta", f"{codigo} «{r.get('error')}»",
           codigo == 400 and r.get("ok") is False)

    # 6. Sin token
    codigo, r = pedir("/api/personal/casos?estado=Recibido")
    anotar("Sin token", "401 { ok: false, error }", f"{codigo} «{r.get('error')}»", codigo == 401 and r.get("ok") is False)

    # 7. Usuario común (no personal)
    clave = secrets.token_urlsafe(12)
    # Desde que existe la palabra secreta de recuperación, el registro también la pide.
    pedir("/api/registro", {"usuario": "prueba_reportes_comun", "password": clave, "confirmar": clave,
                            "palabra": "palabra de prueba " + secrets.token_hex(4)})
    codigo_login, r = pedir("/api/iniciar-sesion", {"usuario": "prueba_reportes_comun", "password": clave})
    if not r.get("ok"):
        anotar("Usuario común", "403", "no se pudo crear el usuario de prueba (ya existía con otra contraseña)", False)
    else:
        codigo, r = pedir("/api/personal/casos?estado=Recibido", token=r["token"])
        anotar("Usuario común (rol «común»)", "403 { ok: false, error }", f"{codigo} «{r.get('error')}»",
               codigo == 403 and r.get("ok") is False)

    # 8. MySQL apagado: se simula apuntando a un puerto cerrado en una copia de la app (sin apagar XAMPP)
    import app as aplicacion  # noqa: E402
    aplicacion.CONFIG_BD = {**aplicacion.CONFIG_BD, "port": 1}
    respuesta = aplicacion.app.test_client().get("/api/personal/casos?estado=Recibido",
                                                  headers={"Authorization": "Bearer " + token})
    cuerpo = respuesta.get_json()
    secreto = os.environ.get("DB_PASSWORD", "")
    sin_detalles = bool(secreto) and secreto not in respuesta.get_data(as_text=True) \
        and os.environ.get("DB_USER", "") not in respuesta.get_data(as_text=True)
    anotar("MySQL apagado (puerto cerrado)", "503, mensaje general sin datos internos",
           f"{respuesta.status_code} «{cuerpo.get('error')}»", respuesta.status_code == 503 and sin_detalles)

    ancho = max(len(p[0]) for p in resultados)
    for prueba, esperado, obtenido, estado in resultados:
        print(f"{estado:8} | {prueba:<{ancho}} | esperado: {esperado} | obtenido: {obtenido}")
    print(f"\n{sum(1 for p in resultados if p[3] == 'Pasa')} de {len(resultados)} pruebas pasan.")
    with open(os.path.join(BASE, "respaldos", "resultados_reportes.json"), "w", encoding="utf-8") as archivo:
        json.dump(resultados, archivo, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
