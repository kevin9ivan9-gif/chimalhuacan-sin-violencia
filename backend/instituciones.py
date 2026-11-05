"""Instituciones a las que se puede canalizar un caso (simulación escolar).

EL EQUIPO DEBE LLENAR ESTE ARCHIVO: cambia cada "POR VERIFICAR" por el dato real,
después de confirmarlo con la institución. No inventes teléfonos, direcciones ni horarios.

"clave" se guarda en la base de datos: no la cambies después de tener casos canalizados.
"""
POR_VERIFICAR = "POR VERIFICAR"

INSTITUCIONES = [
    {
        "clave": "escuela",
        "nombre": "Escuela / Orientación",
        "atiende": "Situaciones que ocurren en la escuela.",
        "telefono": POR_VERIFICAR,
        "direccion": POR_VERIFICAR,
        "horario": POR_VERIFICAR,
    },
    {
        "clave": "dif",
        "nombre": "DIF",
        "atiende": "Apoyo a familias, niñas, niños y adolescentes.",
        "telefono": POR_VERIFICAR,
        "direccion": POR_VERIFICAR,
        "horario": POR_VERIFICAR,
    },
    {
        "clave": "mujer",
        "nombre": "Instituto de la Mujer",
        "atiende": "Orientación sobre violencia de género y violencia sexual.",
        "telefono": POR_VERIFICAR,
        "direccion": POR_VERIFICAR,
        "horario": POR_VERIFICAR,
    },
    {
        "clave": "seguridad",
        "nombre": "Seguridad Pública",
        "atiende": "Situaciones de peligro y amenazas.",
        "telefono": POR_VERIFICAR,
        "direccion": POR_VERIFICAR,
        "horario": POR_VERIFICAR,
    },
    {
        "clave": "trabajo_social",
        "nombre": "Trabajo Social",
        "atiende": "Acompañamiento y orientación social.",
        "telefono": POR_VERIFICAR,
        "direccion": POR_VERIFICAR,
        "horario": POR_VERIFICAR,
    },
    {
        "clave": "proteccion_civil",
        "nombre": "Protección Civil",
        "atiende": "Emergencias y riesgos para las personas. Solo se asigna si la persona la elige.",
        "telefono": POR_VERIFICAR,
        "direccion": POR_VERIFICAR,
        "horario": POR_VERIFICAR,
    },
]

INSTITUCION_POR_CLAVE = {i["clave"]: i for i in INSTITUCIONES}
