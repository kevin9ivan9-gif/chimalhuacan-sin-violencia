"""Conexión segura a MySQL / MariaDB (XAMPP) con PyMySQL.

Reglas de seguridad de este módulo:
- Los datos de conexión vienen de backend/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME);
  nunca se escriben en el código. backend/.env no se sube a Git (ver backend/.env.example).
- Se usa el usuario propio del proyecto (chimalhuacan_app) con permisos mínimos, no root.
- Todas las consultas reciben sus valores como parámetros (%s); nunca se concatena texto en el SQL.
- Si la base no responde, se lanza ErrorBaseDatos con un mensaje general: app.py lo convierte en
  { ok: false, error } sin mostrar detalles internos (host, usuario, contraseña ni el error de MySQL).
- La conexión se cierra siempre al terminar (with closing(...) o with Conexion(...) as db).

Conexion devuelve un objeto con execute(), executemany(), commit() y close(), y las filas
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

# Segundos que se espera a MySQL antes de dar por hecho que está apagado.
TIEMPO_CONEXION = 5

BASE = os.path.dirname(os.path.abspath(__file__))
ARCHIVO_SQL = os.path.join(BASE, "base_de_datos.sql")


def leer_configuracion():
    """Lee los datos de conexión de las variables de entorno (backend/.env)."""
    faltan = [v for v in ("DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME") if not os.environ.get(v)]
    if faltan:
        raise RuntimeError("Faltan en backend/.env: " + ", ".join(faltan) + ". Usa backend/.env.example como guía.")
    configuracion = {
        "host": os.environ["DB_HOST"],
        "port": int(os.environ.get("DB_PORT", "3306")),
        "user": os.environ["DB_USER"],
        "password": os.environ["DB_PASSWORD"],
        "database": os.environ["DB_NAME"],
    }
    # En la nube la conexión viaja por internet: con DB_SSL=1 va cifrada (TLS) y se revisa que el
    # certificado del servidor sea válido y corresponda a DB_HOST. En XAMPP (local) no hace falta.
    if os.environ.get("DB_SSL", "0") == "1":
        import certifi
        configuracion["ssl"] = {"ca": os.environ.get("DB_SSL_CA") or certifi.where()}
        configuracion["ssl_verify_cert"] = True
        configuracion["ssl_verify_identity"] = True
    return configuracion


class ErrorBaseDatos(Exception):
    """La base de datos no respondió. El mensaje es general a propósito: no revela datos internos."""

    MENSAJE = "No se pudo conectar con la base de datos. Intenta de nuevo en unos minutos."

    def __init__(self):
        super().__init__(self.MENSAJE)


class Conexion:
    """Envuelve la conexión de PyMySQL para usarla parecido a como se usaba SQLite.

    Se usa con closing(Conexion(config)) o con "with Conexion(config) as db": en los dos casos la
    conexión se cierra al terminar, aunque ocurra un error."""

    def __init__(self, configuracion):
        """Abre la conexión. Si MySQL está apagado o los datos son incorrectos, lanza ErrorBaseDatos."""
        try:
            self._conexion = pymysql.connect(
                **configuracion,
                charset="utf8mb4",
                cursorclass=DictCursor,
                connect_timeout=TIEMPO_CONEXION,
                # Las fechas se guardan en UTC, igual que en SQLite; la API las convierte a hora local.
                init_command="SET time_zone = '+00:00'",
            )
        except pymysql.MySQLError as error:
            # Solo se anota el tipo de error en la consola del servidor; al usuario no se le muestra.
            print(f"[conexion_bd] No se pudo conectar a MySQL ({type(error).__name__}).", file=sys.stderr)
            raise ErrorBaseDatos() from None

    def __enter__(self):
        """Permite escribir "with Conexion(config) as db:"."""
        return self

    def __exit__(self, tipo_error, _valor, _traza):
        """Al salir del with: si hubo un error se deshacen los cambios sin guardar; siempre se cierra."""
        if tipo_error is not None:
            self.rollback()
        self.close()
        return False  # el error sigue su camino para que app.py responda { ok: false, error }

    def execute(self, sql, parametros=()):
        """Ejecuta una sentencia con parámetros (%s). PyMySQL escapa cada valor: evita la inyección SQL."""
        cursor = self._conexion.cursor()
        cursor.execute(sql, parametros)
        return cursor

    def executemany(self, sql, filas):
        """Ejecuta la misma sentencia con varias filas de parámetros."""
        cursor = self._conexion.cursor()
        cursor.executemany(sql, filas)
        return cursor

    def commit(self):
        """Guarda los cambios de la transacción."""
        self._conexion.commit()

    def rollback(self):
        """Deshace los cambios que no se han guardado."""
        try:
            self._conexion.rollback()
        except pymysql.MySQLError:
            pass  # si la conexión ya se perdió, no hay nada que deshacer

    def close(self):
        """Cierra la conexión. Se puede llamar más de una vez sin error."""
        try:
            self._conexion.close()
        except pymysql.MySQLError:
            pass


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
