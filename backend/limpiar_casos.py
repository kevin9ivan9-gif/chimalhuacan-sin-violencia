"""Borra casos de prueba de la base MySQL de forma segura.

Sin opciones solo MUESTRA los casos; no cambia nada:
    python limpiar_casos.py

Para borrar hay que indicar qué casos y escribir BORRAR cuando lo pida:
    python limpiar_casos.py --folios 1,2,3
    python limpiar_casos.py --usuario admin

Antes de borrar crea un respaldo con mysqldump en backend/respaldos/ y se detiene si falla.
Borra cada caso junto con sus respuestas, evaluación, canalización y bitácora, todo o nada.
No borra cuentas de usuario, y los folios borrados no se vuelven a usar.
Necesita XAMPP encendido y MYSQLDUMP en backend/.env. Detén Flask antes de borrar.

Para deshacerlo, importa el respaldo .sql en phpMyAdmin sobre una base vacía.
"""
import argparse
import os
import subprocess
import sys
import tempfile
from contextlib import closing
from datetime import datetime

from dotenv import load_dotenv

from conexion_bd import Conexion, leer_configuracion

BASE = os.path.dirname(os.path.abspath(__file__))
TABLAS_DEL_CASO = ["detecciones_respuestas", "evaluaciones", "canalizaciones", "bitacora_casos"]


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
        print(f"  folio {c['id']:>4} | {c['usuario']:<20} | {c['fecha']} UTC | nivel {c['nivel']} | "
              f"{c['lugar']} | canalizado: {c['institucion'] or 'no'}")
    print(f"Total: {len(casos)} caso(s)")


def respaldar(configuracion, carpeta):
    """Respaldo completo con mysqldump. La contraseña va en un archivo temporal, no en el comando."""
    mysqldump = os.environ.get("MYSQLDUMP", "mysqldump")
    os.makedirs(carpeta, exist_ok=True)
    destino = os.path.join(carpeta, f"{configuracion['database']}-antes-de-limpiar-{datetime.now():%Y%m%d-%H%M%S}.sql")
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
        sys.exit(f"No encontré mysqldump en: {mysqldump}. Revisa MYSQLDUMP en backend/.env. No se borró nada.")
    finally:
        os.remove(credenciales.name)
    if resultado.returncode != 0:
        sys.exit("mysqldump falló, así que no se borró nada:\n" + resultado.stderr)
    with open(destino, encoding="utf-8") as archivo:
        contenido = archivo.read()
    if "CREATE TABLE `detecciones`" not in contenido or "Dump completed" not in contenido:
        sys.exit("El respaldo quedó incompleto. No se borró nada.")
    return destino


def main():
    opciones = argparse.ArgumentParser(description="Muestra o borra casos de prueba.")
    grupo = opciones.add_mutually_exclusive_group()
    grupo.add_argument("--folios", help="folios separados por comas, por ejemplo 1,2,3")
    grupo.add_argument("--usuario", help="borra todos los casos de este usuario")
    opciones.add_argument("--base", help=argparse.SUPPRESS)       # solo para pruebas
    opciones.add_argument("--respaldos", help=argparse.SUPPRESS)  # solo para pruebas
    args = opciones.parse_args()

    load_dotenv(os.path.join(BASE, ".env"))
    configuracion = leer_configuracion()
    if args.base:
        configuracion["database"] = args.base
    carpeta = args.respaldos or os.path.join(BASE, "respaldos")

    with closing(Conexion(configuracion)) as db:
        if args.folios:
            try:
                folios = [int(f) for f in args.folios.split(",")]
            except ValueError:
                sys.exit("Los folios deben ser números separados por comas, por ejemplo 1,2,3")
            marcas = ",".join(["%s"] * len(folios))
            casos = listar(db, f"WHERE d.id IN ({marcas})", folios)
            faltan = set(folios) - {c["id"] for c in casos}
            if faltan:
                sys.exit(f"No existen estos folios: {sorted(faltan)}. No se borró nada.")
        elif args.usuario:
            casos = listar(db, "WHERE d.usuario = %s", (args.usuario,))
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

        destino = respaldar(configuracion, carpeta)
        print("Respaldo creado:", destino)
        folios = [(c["id"],) for c in casos]
        try:  # todo o nada: si algo falla, no se borra ningún caso
            for tabla in TABLAS_DEL_CASO:
                db.executemany(f"DELETE FROM {tabla} WHERE deteccion_id = %s", folios)
            db.executemany("DELETE FROM detecciones WHERE id = %s", folios)
            db.commit()
        except Exception:
            db.rollback()
            print("Hubo un error y no se borró ningún caso.")
            raise
    print(f"Listo: se borraron {len(folios)} caso(s). Para deshacerlo, importa el respaldo en phpMyAdmin.")


if __name__ == "__main__":
    main()
