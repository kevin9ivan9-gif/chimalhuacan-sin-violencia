"""Cambia la contraseña del usuario "admin" en la base LOCAL (XAMPP).

Sirve cuando no sabes la contraseña de admin y no puedes entrar a la página para cambiarla en
/cuenta. La contraseña nueva se escribe en la terminal con getpass: no se ve al escribirla, no se
guarda en ningún archivo y no aparece en el historial de la terminal.

Qué hace:
- Lee los datos de conexión de backend/.env y se niega a trabajar si DB_HOST no es la computadora
  (localhost o 127.0.0.1), para no cambiar por error la base de la nube (TiDB).
- Pide la contraseña dos veces (mínimo 8 caracteres) y la guarda con generate_password_hash, el
  mismo hash scrypt que usa app.py. Solo cambia al usuario admin.
- Antes de cambiar, hace un respaldo con mysqldump en backend/respaldos/ si MYSQLDUMP está en .env.
- Al cambiar la contraseña, las sesiones abiertas de admin dejan de servir (igual que en /cuenta).

Uso (dentro de backend/, con el venv activado y MySQL encendido en XAMPP):
    python cambiar_password_admin.py
"""
import getpass
import os
import sys
from contextlib import closing

from dotenv import load_dotenv
from werkzeug.security import generate_password_hash

from conexion_bd import Conexion, ErrorBaseDatos, leer_configuracion, respaldar

BASE = os.path.dirname(os.path.abspath(__file__))
USUARIO = "admin"
MINIMO = 8
HOSTS_LOCALES = {"localhost", "127.0.0.1", "::1"}


def pedir_password():
    """Pide la contraseña nueva dos veces sin mostrarla. Devuelve la contraseña o termina el programa."""
    for _ in range(3):
        nueva = getpass.getpass(f"Contraseña nueva para {USUARIO} (mínimo {MINIMO} caracteres, no se ve al escribir): ")
        if len(nueva) < MINIMO:
            print(f"Debe tener al menos {MINIMO} caracteres. Intenta de nuevo.\n")
            continue
        if nueva != getpass.getpass("Escríbela otra vez para confirmar: "):
            print("No coinciden. Intenta de nuevo.\n")
            continue
        return nueva
    sys.exit("Demasiados intentos. No se cambió nada.")


def main():
    load_dotenv(os.path.join(BASE, ".env"))
    configuracion = leer_configuracion()
    if configuracion["host"].lower() not in HOSTS_LOCALES:
        sys.exit("DB_HOST de backend/.env no es esta computadora. Este script solo cambia la base local "
                 "(XAMPP). En internet, cambia la contraseña desde /cuenta en la página.")

    try:
        with closing(Conexion(configuracion)) as db:
            cuenta = db.execute("SELECT id, rol FROM usuarios WHERE usuario = %s", (USUARIO,)).fetchone()
    except ErrorBaseDatos:
        sys.exit("No se pudo conectar a MySQL. Revisa que XAMPP tenga MySQL encendido.")
    if not cuenta:
        sys.exit(f"No existe el usuario {USUARIO} en la base {configuracion['database']}. No se cambió nada.")
    print(f"Base: {configuracion['database']} en {configuracion['host']} · usuario: {USUARIO} (rol {cuenta['rol']})")

    nueva = pedir_password()

    if os.environ.get("MYSQLDUMP"):
        print("Respaldo creado:", respaldar(configuracion, os.path.join(BASE, "respaldos"), "antes-de-cambiar-admin"))
    else:
        print("Aviso: no hay MYSQLDUMP en backend/.env, así que no se hizo respaldo (solo cambia una contraseña).")

    with closing(Conexion(configuracion)) as db:
        cur = db.execute("UPDATE usuarios SET password_hash = %s WHERE usuario = %s",
                         (generate_password_hash(nueva), USUARIO))
        db.commit()
    if cur.rowcount != 1:
        sys.exit("No se pudo cambiar la contraseña. No se cambió nada.")
    print(f"Listo: la contraseña de {USUARIO} cambió. Las sesiones abiertas de {USUARIO} se cierran; "
          "entra de nuevo en la página.")


if __name__ == "__main__":
    main()
