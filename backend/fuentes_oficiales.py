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
