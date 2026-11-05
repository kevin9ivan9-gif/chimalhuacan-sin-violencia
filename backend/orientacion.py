"""Paso 3 (Oriente): textos según el nivel de riesgo, a quién le pasa y dónde ocurre.

Reglas para editar estos textos:
- Lenguaje sencillo y sin culpar a la persona.
- Los únicos números permitidos son 911, 089 y la Línea de la Vida 800 911 2000.
"""

MENSAJE = {
    "yo": "Nada de esto es tu culpa. Mereces estar a salvo y recibir apoyo.",
    "otra": "Gracias por preocuparte. Lo que le pasa a esa persona no es su culpa, y tu apoyo puede hacer una diferencia.",
}

RECOMENDACIONES_POR_NIVEL = {
    1: {
        "yo": ["Pon atención a cómo te sientes: si algo te lastima, importa aunque parezca pequeño.",
               "Cuéntale a alguien de confianza lo que está pasando."],
        "otra": ["Pregúntale cómo se siente y escucha sin juzgar.",
                 "Hazle saber que puede contar contigo si la situación cambia."],
    },
    2: {
        "yo": ["Busca el apoyo de una persona de confianza; no tienes que resolverlo sin ayuda.",
               "Anota qué pasó y cuándo, solo si hacerlo es seguro para ti."],
        "otra": ["Dile que le crees y que no está sola o solo.",
                 "Ayúdale a identificar a quién puede acudir, sin presionarle."],
    },
    3: {
        "yo": ["Busca ayuda profesional pronto; no tienes que esperar a que empeore.",
               "Piensa en un lugar seguro al que puedas ir y a quién avisarle si lo necesitas."],
        "otra": ["Anímale a buscar ayuda profesional y ofrécete a acompañarle.",
                 "No enfrentes a quien ejerce la violencia: podría aumentar el peligro."],
    },
    4: {
        "yo": ["Tu seguridad es lo primero. Si estás en peligro ahora, llama al 911.",
               "Si puedes, ve a un lugar seguro y avísale a alguien de confianza."],
        "otra": ["Si esa persona está en peligro ahora, llama al 911.",
                 "No enfrentes a quien ejerce la violencia y cuida también tu seguridad."],
    },
}

RECOMENDACIONES_POR_LUGAR = {
    "En casa": {
        "yo": ["Identifica un espacio seguro y a una persona fuera de casa a quien puedas avisar."],
        "otra": ["Ofrécele un lugar o una persona a quien pueda acudir fuera de casa."],
    },
    "En la escuela": {
        "yo": ["Puedes acudir a orientación o a una maestra o maestro de confianza."],
        "otra": ["Avisa a orientación o a una maestra o maestro de confianza, y cuéntale a la persona que lo harás."],
    },
    "En la calle o en la colonia": {
        "yo": ["Cuando puedas, avisa a alguien de tus trayectos o ve con compañía."],
        "otra": ["Ofrécete a acompañarle en sus trayectos si es seguro para ti."],
    },
    "En internet o redes sociales": {
        "yo": ["Guarda capturas de pantalla, bloquea la cuenta y repórtala en la plataforma."],
        "otra": ["Ayúdale a guardar capturas de pantalla, y a bloquear y reportar la cuenta."],
    },
    "En varios lugares": {
        "yo": ["Piensa en una persona de confianza en cada lugar donde pasas tiempo."],
        "otra": ["Ayúdale a pensar en una persona de confianza en cada lugar donde pasa tiempo."],
    },
}

PASOS_POR_NIVEL = {
    1: ["Platica con alguien de confianza.",
        "Si la situación se repite o aumenta, vuelve a responder Detecte.",
        "Revisa la siguiente pantalla, Canalice, si quieres recibir orientación."],
    2: ["Habla hoy con una persona de confianza.",
        "Revisa los recursos de ayuda de esta página.",
        "Continúa a Canalice para ver qué institución podría orientar este caso."],
    3: ["Busca ayuda profesional lo antes posible.",
        "Ten a la mano los números de ayuda de esta página.",
        "Continúa a Canalice para ver qué institución podría atender este caso."],
    4: ["Si hay peligro ahora, llama al 911.",
        "Busca un lugar seguro y una persona que pueda acompañar.",
        "Cuando sea seguro, continúa a Canalice."],
}

RECURSOS = [
    {"nombre": "Emergencias", "numero": "911", "marcar": "911",
     "texto": "Si hay peligro en este momento."},
    {"nombre": "Denuncia anónima", "numero": "089", "marcar": "089",
     "texto": "Para denunciar sin dar tu nombre."},
    {"nombre": "Línea de la Vida", "numero": "800 911 2000", "marcar": "8009112000",
     "texto": "Para hablar si sientes que no puedes más o has pensado en hacerte daño."},
]


def construir_orientacion(nivel, sobre, lugar, respuestas):
    """Arma la orientación personalizada. No guarda nada."""
    recomendaciones = list(RECOMENDACIONES_POR_NIVEL[nivel][sobre])
    recomendaciones += RECOMENDACIONES_POR_LUGAR.get(lugar, {}).get(sobre, [])
    if respuestas.get("c07") == "no":
        if sobre == "yo":
            recomendaciones.append("Buscar a una persona adulta de confianza puede ayudarte: un familiar, una maestra o maestro, u otra persona que te haga sentir segura o seguro.")
        else:
            recomendaciones.append("Ayúdale a encontrar a una persona adulta de confianza que pueda saber lo que pasa.")
    return {
        "mensaje": MENSAJE[sobre],
        "recomendaciones": recomendaciones,
        "pasos": PASOS_POR_NIVEL[nivel],
        "recursos": RECURSOS,
    }
