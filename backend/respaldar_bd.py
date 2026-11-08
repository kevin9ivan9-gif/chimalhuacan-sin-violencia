"""Hace un respaldo completo de la base MySQL en backend/respaldos/ con mysqldump.

Úsalo antes de cualquier cambio a la base (necesita XAMPP encendido):
    python respaldar_bd.py

Para restaurarlo, importa el .sql en phpMyAdmin sobre una base vacía.
"""
import os

from dotenv import load_dotenv

from conexion_bd import leer_configuracion, respaldar

BASE = os.path.dirname(os.path.abspath(__file__))

if __name__ == "__main__":
    load_dotenv(os.path.join(BASE, ".env"))
    print("Respaldo creado:", respaldar(leer_configuracion(), os.path.join(BASE, "respaldos"), "respaldo"))
