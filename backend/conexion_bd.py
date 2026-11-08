"""Conexión a MySQL / MariaDB (XAMPP) con PyMySQL.

Los datos de conexión vienen de backend/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME).
conectar() devuelve un objeto con execute(), executemany(), commit() y close(), y las filas
se leen por nombre de columna, por ejemplo fila["usuario"].
"""
import os
import re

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


def sentencias_del_archivo(ruta=ARCHIVO_SQL):
    """Divide base_de_datos.sql en sentencias, quitando los comentarios que empiezan con "-- "."""
    with open(ruta, encoding="utf-8") as archivo:
        lineas = [re.sub(r"(^|\s)-- .*$", "", linea) for linea in archivo]
    texto = "".join(lineas)
    return [s.strip() for s in texto.split(";") if s.strip()]
