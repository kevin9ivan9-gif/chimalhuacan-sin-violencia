"""Borra casos de prueba de chimalhuacan.db de forma segura.

Sin opciones solo MUESTRA los casos; no cambia nada:
    python limpiar_casos.py

Para borrar hay que indicar qué casos y escribir BORRAR cuando lo pida:
    python limpiar_casos.py --folios 1,2,3
    python limpiar_casos.py --usuario admin

Antes de borrar crea una copia en backend/respaldos/ y detiene todo si la copia falla.
Borra cada caso junto con sus respuestas, evaluación, canalización y bitácora.
No borra cuentas de usuario, y los folios borrados no se vuelven a usar.
Detén Flask antes de borrar.
"""
import argparse
import os
import sqlite3
import sys
from datetime import datetime

BASE = os.path.dirname(os.path.abspath(__file__))
TABLAS_DEL_CASO = ["detecciones_respuestas", "evaluaciones", "canalizaciones", "bitacora_casos"]


def conectar(ruta):
    db = sqlite3.connect(ruta)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def listar(db, condicion="", parametros=()):
    return db.execute(f"""
        SELECT d.id, d.usuario, d.fecha, d.lugar, e.nivel, c.institucion
        FROM detecciones d
        LEFT JOIN evaluaciones e ON e.deteccion_id = d.id
        LEFT JOIN canalizaciones c ON c.deteccion_id = d.id
        {condicion} ORDER BY d.id
    """, parametros).fetchall()


def mostrar(casos):
    for c in casos:
        print(f"  folio {c['id']:>4} | {c['usuario']:<20} | {c['fecha']} | nivel {c['nivel']} | "
              f"{c['lugar']} | canalizado: {c['institucion'] or 'no'}")
    print(f"Total: {len(casos)} caso(s)")


def respaldar(db, ruta_bd):
    carpeta = os.path.join(os.path.dirname(os.path.abspath(ruta_bd)), "respaldos")
    os.makedirs(carpeta, exist_ok=True)
    destino = os.path.join(carpeta, f"chimalhuacan-antes-de-limpiar-{datetime.now():%Y%m%d-%H%M%S}.db")
    with sqlite3.connect(destino) as copia:
        db.backup(copia)
    copia.close()
    revision = sqlite3.connect(destino)
    resultado = revision.execute("PRAGMA integrity_check").fetchone()[0]
    revision.close()
    if resultado != "ok":
        sys.exit("El respaldo no pasó la revisión. No se borró nada.")
    return destino


def main():
    opciones = argparse.ArgumentParser(description="Muestra o borra casos de prueba.")
    grupo = opciones.add_mutually_exclusive_group()
    grupo.add_argument("--folios", help="folios separados por comas, por ejemplo 1,2,3")
    grupo.add_argument("--usuario", help="borra todos los casos de este usuario")
    opciones.add_argument("--bd", default=os.path.join(BASE, "chimalhuacan.db"), help=argparse.SUPPRESS)
    args = opciones.parse_args()

    if not os.path.isfile(args.bd):
        sys.exit(f"No encontré la base de datos: {args.bd}")
    db = conectar(args.bd)

    if args.folios:
        try:
            folios = [int(f) for f in args.folios.split(",")]
        except ValueError:
            sys.exit("Los folios deben ser números separados por comas, por ejemplo 1,2,3")
        marcas = ",".join("?" for _ in folios)
        casos = listar(db, f"WHERE d.id IN ({marcas})", folios)
        faltan = set(folios) - {c["id"] for c in casos}
        if faltan:
            sys.exit(f"No existen estos folios: {sorted(faltan)}. No se borró nada.")
    elif args.usuario:
        casos = listar(db, "WHERE d.usuario = ?", (args.usuario,))
    else:
        print("Casos en la base de datos (no se cambió nada):")
        mostrar(listar(db))
        print("Para borrar, usa --folios o --usuario. Ejemplo: python limpiar_casos.py --folios 1,2,3")
        return

    if not casos:
        print("No hay casos que coincidan. No se borró nada.")
        return

    print("Se van a borrar estos casos:")
    mostrar(casos)
    if input("Escribe BORRAR para confirmar: ").strip() != "BORRAR":
        print("Cancelado. No se borró nada.")
        return

    destino = respaldar(db, args.bd)
    print("Respaldo creado:", destino)
    folios = [(c["id"],) for c in casos]
    with db:  # todo o nada: si algo falla, no se borra ningún caso
        for tabla in TABLAS_DEL_CASO:
            db.executemany(f"DELETE FROM {tabla} WHERE deteccion_id = ?", folios)
        db.executemany("DELETE FROM detecciones WHERE id = ?", folios)
    print(f"Listo: se borraron {len(folios)} caso(s). Para deshacerlo, restaura el respaldo.")


if __name__ == "__main__":
    main()
