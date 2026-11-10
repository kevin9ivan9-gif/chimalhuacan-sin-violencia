// En la web, los DOM components NO van en un iframe: se dibujan en el mismo documento, y el Stack de
// expo-router deja montadas las pantallas anteriores. Por eso el CSS de cada pantalla es global y una
// clase como .rejilla de la portada se aplicaba también a la pantalla de Fuentes.
//
// alcance('.p-fuentes', css) antepone la clase raíz a cada selector, para que las reglas de una pantalla
// solo afecten a esa pantalla. Respeta @media/@supports y deja intactos @keyframes y @font-face.
// Un selector que ya empieza con la raíz (por ejemplo ".p-fuentes{...}") se queda igual.

function prefijar(raiz: string, selectores: string): string {
  return selectores
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    // :root dentro de una pantalla (variables propias, como la escala del mapa de calor) pasa a ser la raíz.
    .map((s) => (s === ':root' ? raiz : s))
    .map((s) => (s === raiz || s.startsWith(`${raiz}.`) || s.startsWith(`${raiz}:`) || s.startsWith(`${raiz} `) ? s : `${raiz} ${s}`))
    .join(',');
}

export function alcance(raiz: string, css: string): string {
  const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let salida = '';
  let i = 0;
  while (i < sinComentarios.length) {
    const llave = sinComentarios.indexOf('{', i);
    if (llave === -1) break;
    const cabeza = sinComentarios.slice(i, llave).trim();
    // Busca la llave de cierre que corresponde (puede haber bloques anidados en @media).
    let nivel = 1;
    let j = llave + 1;
    while (j < sinComentarios.length && nivel > 0) {
      if (sinComentarios[j] === '{') nivel++;
      else if (sinComentarios[j] === '}') nivel--;
      j++;
    }
    const cuerpo = sinComentarios.slice(llave + 1, j - 1);
    if (/^@(media|supports|container)/.test(cabeza)) {
      salida += `${cabeza}{${alcance(raiz, cuerpo)}}\n`;
    } else if (cabeza.startsWith('@')) {
      salida += `${cabeza}{${cuerpo}}\n`;
    } else {
      salida += `${prefijar(raiz, cabeza)}{${cuerpo}}\n`;
    }
    i = j;
  }
  return salida;
}
