"""Fuentes oficiales de los datos reales que usa la página. Cada dato dice de dónde salió y cuándo.

Si actualizas algún dato, cambia también su fecha de consulta.
"""

FUENTE_COLONIAS = {
    "nombre": "Catálogo Nacional de Códigos Postales, Correos de México (SEPOMEX)",
    "detalle": "Asentamientos del municipio de Chimalhuacán, Estado de México (128 colonias, barrios, fraccionamientos y ejidos)",
    "url": "https://www.correosdemexico.gob.mx/SSLServicios/ConsultaCP/CodigoPostal_Exportar.aspx",
    "consultado": "07/11/2026",
}

# Mapa de calor: se buscó un contorno confiable de cada colonia para dibujar un mapa real.
# No se encontró, así que la página usa un mosaico (un cuadro por colonia) y no inventa coordenadas.
LIMITES_COLONIAS = {
    "hay_limites_confiables": False,
    "nota": "No hay límites oficiales de colonias publicados para Chimalhuacán: el INEGI organiza su "
            "Marco Geoestadístico por AGEB, no por colonias, y en OpenStreetMap no hay colonias trazadas "
            "dentro del municipio.",
    "revisado": [
        {"fuente": "INEGI, Marco Geoestadístico (unidades AGEB, no colonias)",
         "url": "https://www.inegi.org.mx/temas/mg/", "consultado": "07/11/2026"},
        {"fuente": "OpenStreetMap, límite municipal de Chimalhuacán (relación 5605654): 0 colonias trazadas",
         "url": "https://www.openstreetmap.org/relation/5605654", "consultado": "07/11/2026"},
    ],
}

# Estadísticas oficiales de delitos relacionados con violencia en Chimalhuacán.
# Se calcularon sumando los 12 meses de cada año del archivo municipal oficial (clave 15031).
# Los totales de 2025 se compararon con el archivo XLSX de 2025 del mismo paquete y coinciden.
ESTADISTICAS_SESNSP = {
    "fuente": "Secretariado Ejecutivo del Sistema Nacional de Seguridad Pública (SESNSP), "
              "Incidencia delictiva del fuero común municipal, metodología 2015-2025",
    "archivo": "Municipal-Delitos-2015-2025_sep2026.zip (cifras de enero de 2015 a diciembre de 2025, "
               "con corte de actualización de septiembre de 2026)",
    "url": "https://www.gob.mx/sesnsp/acciones-y-programas/datos-abiertos-de-incidencia-delictiva",
    "consultado": "07/11/2026",
    "que_cuenta": "Presuntos delitos registrados en carpetas de investigación iniciadas por las fiscalías. "
                  "No es el número de víctimas, y muchos casos de violencia nunca se denuncian.",
    "municipio": "Chimalhuacán, Estado de México (clave 15031)",
    "anios": [2019, 2020, 2021, 2022, 2023, 2024, 2025],
    "delitos": [
        {"nombre": "Violencia familiar", "subtipos": ["Violencia familiar"], "valores": [371, 735, 913, 969, 1224, 1067, 1202]},
        {"nombre": "Violencia de género distinta a la violencia familiar", "subtipos": ["Violencia de género en todas sus modalidades distinta a la violencia familiar"], "valores": [38, 69, 64, 68, 98, 77, 89]},
        {"nombre": "Feminicidio", "subtipos": ["Feminicidio"], "valores": [9, 7, 5, 3, 7, 3, 6]},
        {"nombre": "Violación (simple y equiparada)", "subtipos": ["Violación simple", "Violación equiparada"], "valores": [78, 73, 108, 161, 132, 116, 123]},
        {"nombre": "Abuso sexual", "subtipos": ["Abuso sexual"], "valores": [86, 81, 170, 212, 204, 163, 184]},
        {"nombre": "Acoso y hostigamiento sexual", "subtipos": ["Acoso sexual", "Hostigamiento sexual"], "valores": [12, 33, 34, 146, 200, 103, 91]},
        {"nombre": "Lesiones dolosas", "subtipos": ["Lesiones dolosas"], "valores": [1666, 1257, 1447, 1704, 1702, 1601, 1358]},
    ],
}
