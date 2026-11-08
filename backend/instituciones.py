"""Instituciones a las que se puede canalizar un caso (simulación escolar).

Cada dato de contacto dice de dónde salió y cuándo se consultó. Solo se usaron fuentes oficiales
(sitios del Ayuntamiento de Chimalhuacán y del Gobierno del Estado de México). Lo que no apareció en
una fuente oficial queda como "POR VERIFICAR": el equipo debe confirmarlo antes de usarlo.
No se copiaron celulares ni correos personales de funcionarios.

"clave" se guarda en la base de datos: no la cambies después de tener casos canalizados.
"""
POR_VERIFICAR = "POR VERIFICAR"
CONSULTADO = "07/11/2026"


def dato(valor, fuente, url, nota=None):
    """Un dato confirmado en una fuente oficial."""
    return {"valor": valor, "fuente": fuente, "url": url, "consultado": CONSULTADO, "nota": nota}


def sin_verificar(nota=None):
    """Un dato que no se encontró en una fuente oficial."""
    return {"valor": POR_VERIFICAR, "fuente": None, "url": None, "consultado": CONSULTADO, "nota": nota}


SITIO_AYUNTAMIENTO = "https://chimalhuacan.gob.mx/"

# Líneas generales que publica el Ayuntamiento. No son la línea directa de una dependencia.
ATENCION_CIUDADANA = dato(
    "55 9208 6317, 55 9208 6276 y 55 9208 6220",
    "Sitio oficial del Ayuntamiento de Chimalhuacán, sección «Atención Ciudadana»",
    SITIO_AYUNTAMIENTO,
    "Son líneas generales del Ayuntamiento; el sitio no dice a qué oficina corresponde cada una.",
)

INSTITUCIONES = [
    {
        "clave": "escuela",
        "nombre": "Escuela / Orientación",
        "nombre_oficial": None,
        "atiende": "Situaciones que ocurren en la escuela.",
        "telefono": sin_verificar("Depende de cada escuela: se acude al área de orientación del propio plantel."),
        "direccion": sin_verificar("Depende de cada escuela."),
        "horario": sin_verificar("Depende de cada escuela."),
    },
    {
        "clave": "dif",
        "nombre": "DIF",
        "nombre_oficial": "Sistema Municipal para el Desarrollo Integral de la Familia (DIF) de Chimalhuacán",
        "atiende": "Apoyo a familias, niñas, niños y adolescentes.",
        "telefono": dato("55 9347 4431", "Sitio del DIF Chimalhuacán (enlazado desde el sitio del Ayuntamiento)",
                         "https://www.difchimalhuacan.com/"),
        "direccion": sin_verificar("Ni el sitio del DIF ni el del Ayuntamiento publican la dirección."),
        "horario": sin_verificar("No se publica el horario."),
    },
    {
        "clave": "mujer",
        "nombre": "Instituto de la Mujer",
        "nombre_oficial": "Dirección General de la Mujer de Chimalhuacán",
        "atiende": "Orientación sobre violencia de género y violencia sexual.",
        "telefono": sin_verificar("Su página oficial solo muestra las líneas generales de Atención Ciudadana."),
        "direccion": sin_verificar("No se publica en su página oficial."),
        "horario": sin_verificar("No se publica en su página oficial."),
        "pagina": "https://chimalhuacan.gob.mx/direccion-general-de-la-mujer/",
    },
    {
        "clave": "seguridad",
        "nombre": "Seguridad Pública",
        "nombre_oficial": "Dirección General de Seguridad Ciudadana y Tránsito Municipal de Chimalhuacán",
        "atiende": "Situaciones de peligro y amenazas.",
        "telefono": dato(
            "55 9315 2454 y 55 9315 2455",
            "Boletín Informativo 050/2026 del Ayuntamiento de Chimalhuacán (3 de marzo de 2026)",
            "https://chimalhuacan.gob.mx/2026/03/05/realizan-dispositivos-de-seguridad-permanentes-en-el-transporte-publico-de-chimalhuacan/",
            "Líneas de atención de la dependencia. En una emergencia, llama al 911.",
        ),
        "direccion": sin_verificar("No se publica en su página oficial."),
        "horario": sin_verificar("No se publica en su página oficial."),
    },
    {
        "clave": "trabajo_social",
        "nombre": "Trabajo Social",
        "nombre_oficial": None,
        "atiende": "Acompañamiento y orientación social.",
        "telefono": sin_verificar("No se encontró en fuentes oficiales una oficina municipal de Trabajo Social."),
        "direccion": sin_verificar(),
        "horario": sin_verificar(),
    },
    {
        "clave": "proteccion_civil",
        "nombre": "Protección Civil",
        "nombre_oficial": "Dirección de Protección Civil, Bomberos y Servicios de Emergencia de Chimalhuacán",
        "atiende": "Emergencias y riesgos para las personas. Solo se asigna si la persona la elige.",
        "telefono": dato(
            "55 9208 6318",
            "Directorio de Unidades Municipales de Protección Civil del Estado de México "
            "(actualizado el 21/05/2024) y boletín del Ayuntamiento del 5 de septiembre de 2025",
            "https://cgproteccioncivil.edomex.gob.mx/sites/cgproteccioncivil.edomex.gob.mx/files/files/que%20ofrecemos_pdf/Directorio_U_M_2024/D_U_M_21-05-2024.pdf",
            "Teléfono de oficina. Las dos fuentes coinciden.",
        ),
        "direccion": dato(
            "Calle Ahuacatl No. 3, Chimalhuacán",
            "Directorio de Unidades Municipales de Protección Civil del Estado de México (actualizado el 21/05/2024)",
            "https://cgproteccioncivil.edomex.gob.mx/sites/cgproteccioncivil.edomex.gob.mx/files/files/que%20ofrecemos_pdf/Directorio_U_M_2024/D_U_M_21-05-2024.pdf",
            "El directorio corresponde a la administración 2022-2024: conviene confirmarla.",
        ),
        "horario": sin_verificar("No se publica el horario."),
    },
]

INSTITUCION_POR_CLAVE = {i["clave"]: i for i in INSTITUCIONES}
