"""Conexión a MySQL / MariaDB (XAMPP) con PyMySQL.

Los datos de conexión vienen de backend/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME).
conectar() devuelve un objeto con execute(), executemany(), commit() y close(), y las filas
se leen por nombre de columna, por ejemplo fila["usuario"].
"""
import os
import re
import subprocess
import sys
import tempfile
from datetime import datetime

import pymysql
from pymysql.cursors import DictCursor

BASE = os.path.dirname(os.path.abspath(__file__))
ARCHIVO_SQL = os.path.join(BASE, "base_de_datos.sql")


def leer_configuracion():
    """Lee los datos de conexión de las variables de entorno (backend/.env)."""
    faltan = [v for v in ("DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME") if not os.environ.get(v)]
    if faltan:
        raise RuntimeError("Faltan en backend/.env: " + ", ".join(faltan) + ". Usa backend/.env.example como guía.")
    return {
        "host": os.environ["DB_HOST"],
        "port": int(os.environ.get("DB_PORT", "3306")),
        "user": os.environ["DB_USER"],
        "password": os.environ["DB_PASSWORD"],
        "database": os.environ["DB_NAME"],
    }


class Conexion:
    """Envuelve la conexión de PyMySQL para usarla parecido a como se usaba SQLite."""

    def __init__(self, configuracion):
        self._conexion = pymysql.connect(
            **configuracion,
            charset="utf8mb4",
            cursorclass=DictCursor,
            # Las fechas se guardan en UTC, igual que en SQLite; la API las convierte a hora local.
            init_command="SET time_zone = '+00:00'",
        )

    def execute(self, sql, parametros=()):
        cursor = self._conexion.cursor()
        cursor.execute(sql, parametros)
        return cursor

    def executemany(self, sql, filas):
        cursor = self._conexion.cursor()
        cursor.executemany(sql, filas)
        return cursor

    def commit(self):
        self._conexion.commit()

    def rollback(self):
        self._conexion.rollback()

    def close(self):
        self._conexion.close()


def respaldar(configuracion, carpeta, motivo):
    """Respaldo completo con mysqldump (ruta en MYSQLDUMP de backend/.env). Devuelve la ruta del .sql.
    La contraseña va en un archivo temporal, no en el comando. Si algo falla, detiene el programa."""
    mysqldump = os.environ.get("MYSQLDUMP", "mysqldump")
    os.makedirs(carpeta, exist_ok=True)
    destino = os.path.join(carpeta, f"{configuracion['database']}-{motivo}-{datetime.now():%Y%m%d-%H%M%S}.sql")
    credenciales = tempfile.NamedTemporaryFile("w", suffix=".cnf", delete=False, encoding="utf-8")
    try:
        credenciales.write("[client]\n"
                           f"host={configuracion['host']}\nport={configuracion['port']}\n"
                           f"user={configuracion['user']}\npassword={configuracion['password']}\n")
        credenciales.close()
        resultado = subprocess.run(
            [mysqldump, f"--defaults-extra-file={credenciales.name}", "--single-transaction",
             "--default-character-set=utf8mb4", f"--result-file={destino}", configuracion["database"]],
            capture_output=True, text=True)
    except FileNotFoundError:
        sys.exit(f"No encontré mysqldump en: {mysqldump}. Revisa MYSQLDUMP en backend/.env.")
    finally:
        os.remove(credenciales.name)
    if resultado.returncode != 0:
        sys.exit("mysqldump falló:\n" + resultado.stderr)
    with open(destino, encoding="utf-8") as archivo:
        contenido = archivo.read()
    if "CREATE TABLE `detecciones`" not in contenido or "Dump completed" not in contenido:
        sys.exit("El respaldo quedó incompleto.")
    return destino


def sentencias_del_archivo(ruta=ARCHIVO_SQL):
    """Divide base_de_datos.sql en sentencias, quitando los comentarios que empiezan con "-- "."""
    with open(ruta, encoding="utf-8") as archivo:
        lineas = [re.sub(r"(^|\s)-- .*$", "", linea) for linea in archivo]
    texto = "".join(lineas)
    return [s.strip() for s in texto.split(";") if s.strip()]
