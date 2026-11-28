"""Prepara la base de datos antes de encender la API con gunicorn (Render).

Hace lo mismo que "python app.py" al arrancar: crea las tablas que falten con base_de_datos.sql,
carga las colonias de SEPOMEX (INSERT IGNORE) y crea el usuario "admin" con la contraseña de
ADMIN_PASSWORD_INICIAL solo si la tabla usuarios está vacía. Se puede ejecutar muchas veces: no
borra ni duplica nada. No carga casos ni usuarios de prueba.

Uso (Render lo hace solo en el comando de inicio):
    python preparar_bd.py && gunicorn app:app
"""
import sys

from app import ErrorBaseDatos, verificar_estructura_bd

if __name__ == "__main__":
    try:
        verificar_estructura_bd()
    except ErrorBaseDatos:
        sys.exit("[preparar_bd] No se pudo conectar a la base de datos. Revisa las variables DB_* y DB_SSL.")
    print("[preparar_bd] Base de datos lista.")
