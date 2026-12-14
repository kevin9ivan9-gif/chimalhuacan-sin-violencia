// Violentómetro de Detecte en forma de termómetro: un tubo con bulbo abajo y cuatro tramos de color
// (Bajo, Medio, Alto, Alerta). Se llena con una animación suave hasta el nivel más alto marcado. Al
// lado de cada tramo van sus conductas; al pasar el mouse, tocar o enfocar una, aparece su explicación.
// Es solo visual: el nivel real lo calcula Flask en Evalúe. Diseño propio (no copia ningún violentómetro).
// No lleva 'use dom': se usa DENTRO de detecte-html.tsx.
import { useEffect, useRef } from 'react';

import type { OpcionesDetecte } from '@/lib/api';
import { alcance } from './alcance';
import { CONDUCTAS } from './conductas';

type Grupo = OpcionesDetecte['violentometro'][number];

type Props = {
  grupos: Grupo[];
  marcadas: string[];
  nivel: number; // 0 = sin marcas; 1 a 4 = el nivel más alto marcado
  explicando: string | null;
  explicar: (codigo: string | null) => void;
};

const NOMBRE: Record<number, string> = { 1: 'Bajo', 2: 'Medio', 3: 'Alto', 4: 'Alerta' };

// Textos por nivel: claros, sin asustar. El 911 aparece solo en Alerta.
export const TEXTO_NIVEL: Record<number, { titulo: string; texto: string }> = {
  0: { titulo: 'Sin marcas todavía', texto: 'Cuando marques una conducta, el termómetro mostrará hasta qué nivel llega.' },
  1: { titulo: 'Bajo: pon atención', texto: 'Estas conductas pueden crecer con el tiempo. Hablarlo pronto con alguien de confianza ayuda.' },
  2: { titulo: 'Medio: reacciona', texto: 'Esto ya te hace daño y no es tu culpa. Busca a alguien de confianza; no tienes que cargarlo a solas.' },
  3: { titulo: 'Alto: busca ayuda profesional', texto: 'Mereces estar a salvo. En el paso 4 te sugerimos a quién acudir.' },
  4: { titulo: 'Alerta: busca ayuda ya', texto: 'Tu seguridad puede estar en peligro. Si es ahora, llama al 911.' },
};

export default function Termometro({ grupos, marcadas, nivel, explicando, explicar }: Props) {
  // Al subir, el tubo se llena de abajo hacia arriba; al bajar, se vacía de arriba hacia abajo.
  const anterior = useRef(nivel);
  const subiendo = nivel >= anterior.current;
  useEffect(() => {
    anterior.current = nivel;
  }, [nivel]);

  const ordenados = [...grupos].sort((a, b) => b.nivel - a.nivel); // Alerta arriba, Bajo abajo
  const texto = TEXTO_NIVEL[nivel];
  const conducta = explicando ? CONDUCTAS[explicando] : null;

  return (
    <aside className={`termo nivel-${nivel}`} aria-labelledby="t-termo">
      <style>{alcance('.termo', CSS)}</style>
      <h2 id="t-termo">Violentómetro</h2>
      <p className="visualmente-oculto" aria-live="polite">
        {nivel ? `Termómetro lleno hasta el nivel ${NOMBRE[nivel]}.` : 'Termómetro vacío: aún no hay conductas marcadas.'}
      </p>

      {/* Cada nivel es una fila: tramo del tubo + sus conductas. En celular las filas se acomodan en
          horizontal y las conductas se ocultan (ya están en el formulario). */}
      <div className="termo-cuerpo">
        {ordenados.map((g) => {
          const lleno = g.nivel <= nivel;
          const retraso = (subiendo ? g.nivel - 1 : 4 - g.nivel) * 0.16;
          return (
            <section
              key={g.nivel}
              className={`tramo t${g.nivel}${lleno ? ' lleno' : ''}${g.nivel === nivel ? ' actual' : ''}`}
              style={{ ['--retraso' as string]: `${retraso}s` }}
              aria-label={`Nivel ${NOMBRE[g.nivel]}: ${g.titulo}`}
            >
              <div className="tubo" aria-hidden="true"><span className="relleno" /></div>
              <div className="tramo-info">
                <h3><span className="punto" aria-hidden="true" />{NOMBRE[g.nivel]}{g.titulo !== NOMBRE[g.nivel] && <small>· {g.titulo}</small>}</h3>
                <ul>
                  {g.preguntas.map(([codigo]) => {
                    const marcada = marcadas.includes(codigo);
                    return (
                      <li key={codigo}>
                        <button
                          type="button"
                          className={`chip${marcada ? ' marcada' : ''}${explicando === codigo ? ' viendo' : ''}`}
                          onPointerEnter={() => explicar(codigo)}
                          onFocus={() => explicar(codigo)}
                          onClick={() => explicar(codigo)}
                          aria-describedby="termo-explicacion"
                        >
                          {marcada && <span className="visualmente-oculto">Marcada: </span>}
                          {CONDUCTAS[codigo]?.corto ?? codigo}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          );
        })}
        <div className="base" aria-hidden="true">
          <svg className="bulbo" viewBox="0 0 44 44" focusable="false">
            <circle cx="22" cy="22" r="19" className="bulbo-vidrio" />
            <circle cx="22" cy="22" r="13" className="bulbo-liquido" />
            <circle cx="17" cy="17" r="3.5" className="bulbo-brillo" />
          </svg>
        </div>
      </div>

      <div className="termo-texto">
        <strong>{texto.titulo}</strong>
        <span>{texto.texto}</span>
      </div>
      <p className="termo-explicacion" id="termo-explicacion" aria-live="polite">
        {conducta ? (
          <><strong>{conducta.corto}.</strong> {conducta.explicacion}</>
        ) : (
          'Pasa el mouse, toca o recorre con el teclado una conducta para ver qué significa.'
        )}
      </p>
      <p className="termo-nota">Es una guía visual, no un diagnóstico. La evaluación completa se hace en el siguiente paso.</p>
    </aside>
  );
}

const CSS = `
/* Escala del termómetro: verde agua, amarillo, naranja y coral-rojo, revisada con el validador
   (vecinos distinguibles también con daltonismo; cada tramo lleva además su nombre y su posición). */
.termo{--t1:#3fa58f;--t2:#ead061;--t3:#e3843a;--t4:#cf3f5c;--vidrio:#3a322a;
  --actual:var(--principal-suave);
  background:linear-gradient(180deg,rgba(242,233,220,.03),rgba(242,233,220,0) 140px),var(--superficie);border:1px solid var(--linea);border-radius:18px;
  padding:16px 18px;box-shadow:var(--sombra-tarjeta)}
.termo.nivel-1{--actual:var(--t1)}.termo.nivel-2{--actual:var(--t2)}.termo.nivel-3{--actual:var(--t3)}.termo.nivel-4{--actual:var(--t4)}
.termo h2{font-size:1.1rem;margin:0 0 12px}
.t1{--c:var(--t1)}.t2{--c:var(--t2)}.t3{--c:var(--t3)}.t4{--c:var(--t4)}

/* Celular y tableta: termómetro horizontal y compacto (bulbo a la izquierda, Bajo junto a él) */
.termo-cuerpo{display:flex;flex-direction:row-reverse;align-items:flex-start;gap:3px}
.tramo{flex:1;display:grid;gap:6px;min-width:0}
.tubo{position:relative;height:16px;background:var(--vidrio);overflow:hidden;box-shadow:inset 0 1px 2px rgba(0,0,0,.45)}
.tramo.t4 .tubo{border-radius:0 999px 999px 0}
.relleno{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--c);
  transition:width .45s cubic-bezier(.3,.7,.3,1) var(--retraso,0s),height .45s cubic-bezier(.3,.7,.3,1) var(--retraso,0s)}
.tramo.lleno .relleno{width:100%}
.tramo-info h3{margin:0;font:600 .78rem var(--letra-texto);color:var(--tinta-suave);text-align:center;transition:color .3s ease}
.tramo-info h3 small,.tramo-info .punto,.tramo-info ul{display:none}
.tramo.actual .tramo-info h3{color:var(--titulo)}
.base{flex:none;margin:-9px -2px 0 0;position:relative;z-index:1}
.bulbo{display:block;width:34px;height:34px}
.bulbo-vidrio{fill:var(--vidrio);stroke:var(--linea-fuerte);stroke-width:1.5}
.bulbo-liquido{fill:var(--actual);transition:fill .45s ease}
.termo.nivel-0 .bulbo-liquido{fill:var(--principal-suave)}
.bulbo-brillo{fill:rgba(255,255,255,.35)}
.termo-texto{display:grid;gap:2px;margin:12px 0 0;padding:10px 12px;border-left:3px solid var(--actual);background:var(--papel-2);border-radius:0 8px 8px 0;transition:border-color .4s ease}
.termo.nivel-0 .termo-texto{border-left-color:var(--linea-fuerte)}
.termo-texto strong{font-size:.95rem;color:var(--titulo)}
.termo-texto span{font-size:.86rem;color:var(--tinta-suave)}
.termo-explicacion,.termo-nota{display:none}
/* Celular: más compacto, porque va fijo arriba mientras se contesta */
@media (max-width:899px){
  .termo{padding:10px 14px 12px;border-radius:14px}
  .termo h2{font-size:.95rem;margin:0 0 8px}
  .tubo{height:12px}
  .bulbo{width:28px;height:28px}
  .base{margin-top:-8px}
  .termo-texto{margin-top:8px;padding:6px 10px;display:block}
  .termo-texto strong{font-size:.86rem;margin-right:6px}
  .termo-texto span{font-size:.8rem;line-height:1.35}
}

/* Pantallas anchas: termómetro vertical (Alerta arriba, bulbo abajo) con las conductas de cada nivel al lado.
   Cada fila crece con sus conductas, así el tramo del tubo siempre mide lo mismo que su grupo. */
@media (min-width:900px){
  .termo{padding:14px 16px 12px}
  .termo h2{margin-bottom:8px}
  .termo-cuerpo{display:grid;gap:0}
  .tramo{display:grid;grid-template-columns:34px minmax(0,1fr);gap:0 12px}
  .tubo{width:18px;height:auto;min-height:52px;justify-self:center;border-radius:0}
  .tramo.t4 .tubo{border-radius:999px 999px 0 0}
  .relleno{left:0;right:0;top:auto;bottom:0;width:auto;height:0}
  .tramo.lleno .relleno{width:auto;height:100%}
  .tramo-info{padding:0 0 6px}
  .tramo-info h3{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:.9rem;text-align:left;color:var(--tinta)}
  .tramo-info h3 small{display:inline;font-weight:500;color:var(--tinta-suave);font-size:.78rem}
  .tramo-info .punto{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--c);flex:none}
  .tramo.lleno .tramo-info h3{color:var(--titulo)}
  .tramo-info ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:4px}
  .chip{min-height:25px;padding:2px 8px;border:1px solid var(--linea-fuerte);border-radius:999px;background:transparent;color:var(--tinta);
    font:500 .76rem/1.2 var(--letra-texto);cursor:help;transition:background-color .2s ease,border-color .2s ease,color .2s ease}
  .chip:hover,.chip.viendo{border-color:var(--c);color:var(--titulo)}
  .chip.marcada{background:var(--c);border-color:var(--c);color:#1D1915;font-weight:600}
  .base{display:grid;grid-template-columns:34px;margin:-6px 0 0}
  .termo-texto{margin-top:8px;padding:7px 12px}
  .termo-texto span{font-size:.82rem}
  .termo-explicacion{display:block;margin:8px 0 0;padding:8px 12px;border:1px dashed var(--linea-fuerte);border-radius:8px;font-size:.8rem;line-height:1.45;color:var(--tinta);min-height:3.2em}
  .termo-nota{display:block;font-size:.74rem;line-height:1.4;color:var(--tinta-suave);margin:8px 0 0}
}
`;
