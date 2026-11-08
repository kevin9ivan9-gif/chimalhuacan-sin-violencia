"""Copia los datos de chimalhuacan.db (SQLite) a la base MySQL de backend/.env.

Úsalo una sola vez, con XAMPP encendido, DESPUÉS de importar base_de_datos.sql
y ANTES de arrancar Flask con MySQL:
    python migrar_sqlite_a_mysql.py

- Solo LEE el archivo SQLite: no lo cambia ni lo borra.
- Conserva los mismos números (folios, usuarios) y las contraseñas cifradas.
- Se detiene sin copiar nada si la base MySQL ya tiene usuarios o casos.
- Si algo falla a la mitad, deshace todo lo copiado.
"""
import argparse
import os
import sqlite3
import sys
from contextlib import closing

from dotenv import load_dotenv

from conexion_bd import Conexion, leer_configuracion, sentencias_del_archivo

BASE = os.path.dirname(os.path.abspath(__file__))
# Orden de copia: primero las tablas de las que dependen las demás.
TABLAS = {
    "usuarios": ["id", "usuario", "password_hash", "rol", "creado"],
    "detecciones": ["id", "usuario", "rol", "lugar", "sobre", "colonia_id", "fecha"],
    "detecciones_respuestas": ["id", "deteccion_id", "codigo", "valor"],
    "evaluaciones": ["id", "deteccion_id", "nivel", "fecha"],
    "canalizaciones": ["id", "deteccion_id", "institucion", "sugerida", "fecha"],
    "bitacora_casos": ["id", "deteccion_id", "estado", "autor", "visto", "fecha"],
}


def main():
    opciones = argparse.ArgumentParser(description="Copia los datos de SQLite a MySQL.")
    opciones.add_argument("--sqlite", default=os.path.join(BASE, "chimalhuacan.db"), help="archivo SQLite de origen")
    opciones.add_argument("--base", help=argparse.SUPPRESS)  # solo para pruebas
    args = opciones.parse_args()

    load_dotenv(os.path.join(BASE, ".env"))
    configuracion = leer_configuracion()
    if args.base:
        configuracion["database"] = args.base
    if not os.path.isfile(args.sqlite):
        sys.exit(f"No encontré el archivo SQLite: {args.sqlite}")

    origen = sqlite3.connect(f"file:{args.sqlite}?mode=ro", uri=True)  # solo lectura
    origen.row_factory = sqlite3.Row
    tablas_origen = {f["name"] for f in origen.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}

    with closing(Conexion(configuracion)) as destino:
        for sentencia in sentencias_del_archivo():
            destino.execute(sentencia)
        destino.commit()

        for tabla in TABLAS:
            if destino.execute(f"SELECT 1 FROM {tabla} LIMIT 1").fetchone():
                sys.exit(f"La base MySQL ya tiene datos en '{tabla}'. No se copió nada.")

        # Cada colonia de SQLite debe existir en MySQL con el mismo número y nombre
        # (base_de_datos.sql conserva las 6 de la versión anterior con los números 1 a 6).
        colonias_mysql = {f["id"]: f["nombre"] for f in destino.execute("SELECT id, nombre FROM colonias")}
        for id_colonia, nombre in origen.execute("SELECT id, nombre FROM colonias ORDER BY id"):
            if colonias_mysql.get(id_colonia) != nombre:
                sys.exit(f"La colonia {id_colonia} ({nombre}) no coincide en MySQL. No se copió nada.")

        copiadas = {}
        try:
            for tabla, columnas in TABLAS.items():
                if tabla not in tablas_origen:
                    copiadas[tabla] = 0
                    continue
                existentes = {f["name"] for f in origen.execute(f"PRAGMA table_info({tabla})")}
                usar = [c for c in columnas if c in existentes]
                filas = [tuple(f) for f in origen.execute(f"SELECT {', '.join(usar)} FROM {tabla} ORDER BY id")]
                if filas:
                    marcas = ", ".join(["%s"] * len(usar))
                    destino.executemany(f"INSERT INTO {tabla} ({', '.join(usar)}) VALUES ({marcas})", filas)
                copiadas[tabla] = len(filas)
            destino.commit()
        except Exception:
            destino.rollback()
            print("Hubo un error y se deshizo la copia. La base MySQL quedó sin estos datos.")
            raise

        print("Copia terminada. Filas por tabla (SQLite -> MySQL):")
        bien = True
        for tabla, cantidad in copiadas.items():
            en_mysql = destino.execute(f"SELECT COUNT(*) AS n FROM {tabla}").fetchone()["n"]
            print(f"  {tabla:<24} {cantidad:>5} -> {en_mysql:>5}")
            bien = bien and cantidad == en_mysql
    origen.close()
    if not bien:
        sys.exit("Las cantidades no coinciden. Revisa la base antes de usarla.")
    print("Todo coincide. El archivo SQLite no se modificó.")


if __name__ == "__main__":
    main()
