"""Instituciones, líneas de ayuda y fuentes que muestra la página (simulación escolar).

Cada registro lleva los mismos campos:
    nombre, telefono, direccion, horario, correo, fuente_url, fecha_consulta y estado.
"estado" es "sitio oficial" cuando los datos publicados salen de la fuente indicada, o "por verificar"
cuando falta la fuente. Un campo que no aparece en la fuente dice "por verificar". No se inventa nada:
no se llamó a ninguna institución, solo se leyeron sus sitios. No se copian nombres de titulares,
celulares ni correos personales.

INSTITUCIONES son las que se pueden elegir en Canalice. Su "clave" se guarda en la base de datos
y la usa sugerir_institucion() en app.py: no la cambies después de tener casos canalizados.
"""
POR_VERIFICAR = "por verificar"
SITIO_OFICIAL = "sitio oficial"
FECHA_CONSULTA = "10/11/2026"

URL_C4 = ("https://chimalhuacan.gob.mx/2026/11/04/despliega-gobierno-de-chimalhuacan-operativo-especial-de-"
          "seguridad-y-vigilancia-en-panteones-por-dia-de-muertos/")
URL_DIF = "https://www.difchimalhuacan.com/contact"
URL_PROCURADURIA = "https://chimalhuacan.gob.mx/procuradria-de-proteccion-de-ninas-ninos-y-adolescentes/"
URL_DIRECCIONES = "https://chimalhuacan.gob.mx/direcciones/"
# Boletín municipal de mayo de 2026 con los teléfonos de Protección Civil, Bomberos y Ambulancias.
# Todavía no se registró su dirección web: cuando la tengas, ponla aquí y cambia el estado.
URL_BOLETIN_PROTECCION_CIVIL = None


def registro(clave, nombre, *, telefono=POR_VERIFICAR, direccion=POR_VERIFICAR, horario=POR_VERIFICAR,
             correo=POR_VERIFICAR, fuente=None, fuente_url=None, atiende=None, nota=None):
    """Arma un registro con todos los campos. Sin fuente_url, el estado queda "por verificar"."""
    return {
        "clave": clave,
        "nombre": nombre,
        "atiende": atiende,
        "telefono": telefono,
        "direccion": direccion,
        "horario": horario,
        "correo": correo,
        "fuente": fuente,
        "fuente_url": fuente_url or POR_VERIFICAR,
        "fecha_consulta": FECHA_CONSULTA,
        "estado": SITIO_OFICIAL if fuente_url else POR_VERIFICAR,
        "nota": nota,
    }


# ---------------------------------------------------------------------------
# Instituciones que se pueden elegir en Canalice
# ---------------------------------------------------------------------------
INSTITUCIONES = [
    registro(
        "escuela", "Escuela / Orientación",
        atiende="Situaciones que ocurren en la escuela.",
        nota="Depende de cada escuela: se acude al área de orientación del propio plantel.",
    ),
    registro(
        "dif", "DIF Municipal (SMDIF Chimalhuacán)",
        atiende="Apoyo a familias, niñas, niños y adolescentes.",
        telefono="55 9347 4431",
        correo="contactodifchimalhuacan@gmail.com",
        direccion="Av. Morelos No. 15, Bo. San Pedro, C.P. 56334, Chimalhuacán, Edo. de Méx.",
        horario="Lunes a viernes de 9:00 a 16:00; sábado de 9:00 a 14:00",
        fuente="Sitio del DIF Chimalhuacán, página de contacto",
        fuente_url=URL_DIF,
    ),
    registro(
        "mujer", "Dirección General de la Mujer",
        atiende="Área del Gobierno de Chimalhuacán dedicada a las mujeres.",
        telefono="55 5852 5773",
        correo="mujer@chimalhuacan.gob.mx",
        fuente="Gobierno de Chimalhuacán, página «Direcciones»",
        fuente_url=URL_DIRECCIONES,
        nota="Teléfono institucional publicado por el Gobierno de Chimalhuacán; confirmar con el área antes de un trámite.",
    ),
    registro(
        "seguridad", "Seguridad Pública (C4 Chimalhuacán)",
        atiende="Situaciones de peligro y amenazas.",
        telefono="55 9315 2454 / 55 9315 2455",
        fuente="Boletín del Gobierno de Chimalhuacán del 4 de noviembre de 2026 (operativo de Día de Muertos)",
        fuente_url=URL_C4,
        nota="En una emergencia, llama al 911.",
    ),
    registro(
        "trabajo_social", "Trabajo Social",
        atiende="Acompañamiento y orientación social.",
        nota="No se encontró en las fuentes consultadas una oficina municipal de Trabajo Social.",
    ),
    registro(
        "proteccion_civil", "Protección Civil, Bomberos y Ambulancias",
        atiende="Emergencias y riesgos para las personas. Solo se asigna si la persona la elige.",
        telefono="Protección Civil: 55 9208 6319 · Bomberos: 55 9208 6318 · Ambulancias: 55 9296 7447",
        fuente="Boletín del Gobierno de Chimalhuacán de mayo de 2026",
        fuente_url=URL_BOLETIN_PROTECCION_CIVIL,
        nota="Teléfonos tomados de un boletín municipal de mayo de 2026; falta registrar la dirección web del boletín.",
    ),
]

INSTITUCION_POR_CLAVE = {i["clave"]: i for i in INSTITUCIONES}

# ---------------------------------------------------------------------------
# Otros contactos (se muestran, pero no se pueden elegir en Canalice)
# ---------------------------------------------------------------------------
ATENCION_CIUDADANA = registro(
    "atencion_ciudadana", "Atención Ciudadana del Gobierno de Chimalhuacán",
    telefono="55 9208 6317, 55 9208 6276 y 55 9208 6220",
    fuente="Gobierno de Chimalhuacán, pie de página de «Direcciones»",
    fuente_url=URL_DIRECCIONES,
    nota="Contacto general municipal; no sustituye a cada institución.",
)

OTROS_CONTACTOS = [
    registro(
        "procuraduria_nna", "Procuraduría de Protección de Niñas, Niños y Adolescentes (DIF)",
        fuente="Gobierno de Chimalhuacán, página de la Procuraduría",
        fuente_url=URL_PROCURADURIA,
        nota="Para contacto general, ver Atención Ciudadana.",
    ),
    ATENCION_CIUDADANA,
    registro("ministerio_publico", "Ministerio Público"),
    registro("centro_justicia_mujeres", "Centro de Justicia para las Mujeres"),
]

# ---------------------------------------------------------------------------
# Líneas nacionales y estatales. No tenían fuente registrada en el proyecto: quedan "por verificar".
# ---------------------------------------------------------------------------
LINEAS = [
    registro("911", "Emergencias", telefono="911", direccion="No aplica", correo="No aplica"),
    registro("089", "Denuncia anónima", telefono="089", direccion="No aplica", correo="No aplica"),
    registro("linea_vida", "Línea de la Vida", telefono="800 911 2000", direccion="No aplica", correo="No aplica"),
    registro("linea_sin_violencia", "Línea Sin Violencia (Secretaría de las Mujeres del Estado de México)",
             telefono="800 108 40 53", direccion="No aplica", correo="No aplica"),
    registro("linea_mujeres", "Línea de las Mujeres", telefono="079, opción 1", direccion="No aplica",
             correo="No aplica"),
]

# ---------------------------------------------------------------------------
# Sección «Fuentes y avisos»
# ---------------------------------------------------------------------------
FUENTES_CONSULTADAS = [
    {"nombre": "Boletín del Gobierno de Chimalhuacán: operativo de seguridad en panteones (C4)", "url": URL_C4},
    {"nombre": "DIF Chimalhuacán, página de contacto", "url": URL_DIF},
    {"nombre": "Gobierno de Chimalhuacán, Procuraduría de Protección de Niñas, Niños y Adolescentes",
     "url": URL_PROCURADURIA},
    {"nombre": "Gobierno de Chimalhuacán, página «Direcciones» (Dirección General de la Mujer y Atención Ciudadana)",
     "url": URL_DIRECCIONES},
]

AVISOS = [
    "Los datos publicados corresponden a la información visible en esas fuentes en la fecha indicada. "
    "Los campos 'por verificar' no están publicados en las fuentes consultadas.",
    "Proyecto escolar de demostración; no sustituye la atención de una institución. "
    "En emergencia llama al 911; denuncia anónima al 089.",
    "Los teléfonos y horarios pueden cambiar; verifica antes de usarlos.",
]


def datos_fuentes():
    """Todo lo que muestra la pantalla «Fuentes y avisos»."""
    return {"fecha_consulta": FECHA_CONSULTA, "instituciones": INSTITUCIONES, "otros": OTROS_CONTACTOS,
            "lineas": LINEAS, "fuentes": FUENTES_CONSULTADAS, "avisos": AVISOS}
