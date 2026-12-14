// Nombre corto y explicación de cada conducta del violentómetro (v01 a v19), para el termómetro de
// Detecte. Las preguntas, sus niveles y las reglas siguen en Flask (app.py): esto solo es texto de apoyo.
// Los textos coinciden con los del violentómetro de Evalúe; v19 no aparece allá y se agregó aquí.

export type Conducta = { corto: string; explicacion: string };

export const CONDUCTAS: Record<string, Conducta> = {
  v01: { corto: 'Bromas hirientes', explicacion: 'Chistes o comentarios que te hacen sentir mal, aunque te digan que «era broma».' },
  v02: { corto: 'Ley del hielo', explicacion: 'Dejar de hablarte para castigarte o para que te sientas culpable.' },
  v03: { corto: 'Mentiras y engaños', explicacion: 'Ocultarte cosas o mentirte para cambiar lo que piensas o decides.' },
  v04: { corto: 'Culparte', explicacion: 'Hacerte responsable de todo lo que sale mal, hasta de su enojo.' },
  v05: { corto: 'Burlas y apodos', explicacion: 'Burlarse de tu cuerpo, de tu forma de ser o de tus gustos.' },
  v06: { corto: 'Celos y vigilancia', explicacion: 'Revisar tu celular o preguntarte todo el tiempo dónde estás. Los celos no son amor.' },
  v07: { corto: 'Humillar', explicacion: 'Ridiculizarte o gritarte frente a otras personas.' },
  v08: { corto: 'Aislarte', explicacion: 'Prohibirte ver a tus amistades o a tu familia.' },
  v09: { corto: 'Controlar', explicacion: 'Decidir por ti qué haces, a dónde vas, cómo te vistes o con quién hablas.' },
  v10: { corto: 'Intimidar o amenazar', explicacion: 'Usar gritos, golpes a las cosas o amenazas para darte miedo.' },
  v11: { corto: 'Romper tus cosas', explicacion: 'Esconder o destruir lo que es tuyo para lastimarte.' },
  v12: { corto: 'Chantajear', explicacion: 'Presionarte con amenazas o con culpa para que hagas lo que no quieres.' },
  v13: { corto: 'Empujar o jalonear', explicacion: 'Cualquier contacto que te lastime es violencia física, aunque digan que fue «jugando».' },
  v14: { corto: 'Golpear', explicacion: 'Cachetadas, patadas o golpes. Nadie tiene derecho a hacerte daño.' },
  v15: { corto: 'Encerrarte', explicacion: 'No dejarte salir o quitarte la forma de pedir ayuda.' },
  v16: { corto: 'Contacto sexual sin permiso', explicacion: 'Tocarte u obligarte a algo sexual que no quieres. Tu cuerpo es tuyo.' },
  v17: { corto: 'Amenazar con armas', explicacion: 'Mostrar o usar un objeto para herirte. Es una situación de peligro.' },
  v18: { corto: 'Amenazas de muerte', explicacion: 'Decir que te va a matar o a hacer un daño grave. Busca ayuda de inmediato.' },
  v19: { corto: 'Tu vida en peligro', explicacion: 'Si sientes que tu vida corre peligro, créele a lo que sientes: busca un lugar seguro y llama al 911.' },
};
