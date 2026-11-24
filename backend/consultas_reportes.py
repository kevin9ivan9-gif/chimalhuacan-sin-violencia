"""Consultas de lectura (SELECT) para ver el estatus de los reportes (Práctica 9).

Una función por consulta. Todas reciben la conexión abierta (db) y le pasan los valores a MySQL como
parámetros (%s), nunca pegados al texto del SQL, para evitar la inyección SQL.

El estatus actual de un reporte es el último renglón de su bitácora (bitacora_casos), igual que en
Dé seguimiento. Estos son los cinco estatus permitidos, con la clave que se guarda en la base y el
nombre que se muestra.
"""

ESTATUS_PERMITIDOS = [
    ("recibido", "Recibido"),
    ("en_revision", "En revisión"),
    ("canalizado", "Canalizado"),
    ("en_atencion", "En atención"),
    ("concluido", "Concluido"),
]
NOMBRE_DE_ESTATUS = dict(ESTATUS_PERMITIDOS)
NOMBRES_DE_NIVEL = {1: "Bajo", 2: "Medio", 3: "Alto", 4: "Alerta"}

# Parte común: cada reporte con su colonia, su nivel de riesgo y su estatus actual
# (el renglón de la bitácora con el id más alto de ese reporte).
_SELECT_REPORTES = """
    SELECT d.id AS folio, d.fecha, col.nombre AS colonia, e.nivel, b.estado
    FROM detecciones d
    JOIN colonias col ON col.id = d.colonia_id
    JOIN evaluaciones e ON e.deteccion_id = d.id
    JOIN bitacora_casos b ON b.id = (
        SELECT MAX(b2.id) FROM bitacora_casos b2 WHERE b2.deteccion_id = d.id
    )
"""


def normalizar_estatus(valor):
    """Valida el estatus que llega en la dirección (?estado=...).

    Acepta el nombre ("En revisión") o la clave ("en_revision"), sin importar mayúsculas.
    Devuelve la clave si es uno de los cinco permitidos, o None si no lo es."""
    if not isinstance(valor, str):
        return None
    buscado = valor.strip().lower()
    for clave, nombre in ESTATUS_PERMITIDOS:
        if buscado in (clave, nombre.lower()):
            return clave
    return None


def consultar_reportes(db, estatus=None):
    """SELECT de los reportes, del más nuevo al más antiguo.

    Si se da un estatus (clave ya validada con normalizar_estatus), solo devuelve los reportes
    que están en ese estatus. El valor viaja como parámetro (%s), no dentro del texto del SQL."""
    if estatus is None:
        return db.execute(_SELECT_REPORTES + " ORDER BY d.id DESC").fetchall()
    return db.execute(_SELECT_REPORTES + " WHERE b.estado = %s ORDER BY d.id DESC", (estatus,)).fetchall()


def contar_reportes_por_estatus(db):
    """SELECT con GROUP BY: cuántos reportes hay en cada estatus. Devuelve { clave: total } con los cinco."""
    filas = db.execute("""
        SELECT b.estado, COUNT(*) AS total
        FROM detecciones d
        JOIN bitacora_casos b ON b.id = (
            SELECT MAX(b2.id) FROM bitacora_casos b2 WHERE b2.deteccion_id = d.id
        )
        GROUP BY b.estado
    """).fetchall()
    conteo = {clave: 0 for clave, _ in ESTATUS_PERMITIDOS}
    for fila in filas:
        if fila["estado"] in conteo:
            conteo[fila["estado"]] = fila["total"]
    return conteo


def fila_para_tabla(fila, formatear_fecha):
    """Convierte una fila de consultar_reportes en lo que muestra la tabla del panel de personal."""
    return {
        "folio": fila["folio"],
        "fecha": formatear_fecha(fila["fecha"]),
        "colonia": fila["colonia"],
        "nivel": fila["nivel"],
        "nivel_nombre": NOMBRES_DE_NIVEL.get(fila["nivel"], "Sin nivel"),
        "estado": fila["estado"],
        "estado_nombre": NOMBRE_DE_ESTATUS.get(fila["estado"], fila["estado"]),
    }
