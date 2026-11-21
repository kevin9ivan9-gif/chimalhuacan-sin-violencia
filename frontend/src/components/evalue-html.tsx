'use dom';

import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { useRouter } from 'expo-router';

import type { Evaluacion, Resultado } from '@/lib/api';
import { alcance } from './alcance';
import { IconoAyuda, IconoCuidado, IconoReacciona } from './ilustraciones';
import MarcoProceso, { type PropsMarco } from './marco-proceso';

type Props = PropsMarco & {
  folio: string;
  cargarEvaluacion: (folio: string) => Promise<Resultado & Partial<Evaluacion>>;
  dom?: import('expo/dom').DOMProps;
};

type Conducta = { nombre: string; explicacion: string };
type Banda = { titulo: string; frase: string; mensaje: string; Icono: ComponentType<{ className?: string }>; conductas: Conducta[] };

// Las tres franjas clásicas del violentómetro. Solo es una guía visual: el nivel lo calcula Evalúe
// (niveles 1 a 4). El nivel 1 cae en la primera franja, el 2 en la segunda y el 3 y el 4 en la tercera.
const BANDAS: Banda[] = [
  {
    titulo: 'Ten cuidado',
    frase: 'La violencia aumentará.',
    mensaje: 'Lo que marcaste puede parecer pequeño, pero suele crecer con el tiempo. Hablarlo pronto ayuda.',
    Icono: IconoCuidado,
    conductas: [
      { nombre: 'Bromas hirientes', explicacion: 'Chistes o comentarios que te hacen sentir mal, aunque te digan que «era broma».' },
      { nombre: 'Ley del hielo', explicacion: 'Dejar de hablarte para castigarte o para que te sientas culpable.' },
      { nombre: 'Mentiras y engaños', explicacion: 'Ocultarte cosas o mentirte para cambiar lo que piensas o decides.' },
      { nombre: 'Culparte', explicacion: 'Hacerte responsable de todo lo que sale mal, hasta de su enojo.' },
      { nombre: 'Burlas y apodos', explicacion: 'Burlarse de tu cuerpo, de tu forma de ser o de tus gustos.' },
      { nombre: 'Celos y vigilancia', explicacion: 'Revisar tu celular o preguntarte todo el tiempo dónde estás. Los celos no son amor.' },
    ],
  },
  {
    titulo: 'Reacciona',
    frase: 'No te dejes destruir.',
    mensaje: 'Esto ya te está haciendo daño. No es tu culpa, y no tienes que cargarlo a solas.',
    Icono: IconoReacciona,
    conductas: [
      { nombre: 'Humillar', explicacion: 'Ridiculizarte o gritarte frente a otras personas.' },
      { nombre: 'Aislarte', explicacion: 'Prohibirte ver a tus amistades o a tu familia.' },
      { nombre: 'Controlar', explicacion: 'Decidir por ti qué haces, a dónde vas, cómo te vistes o con quién hablas.' },
      { nombre: 'Intimidar o amenazar', explicacion: 'Usar gritos, golpes a las cosas o amenazas para darte miedo.' },
      { nombre: 'Romper tus cosas', explicacion: 'Esconder o destruir lo que es tuyo para lastimarte.' },
      { nombre: 'Chantajear', explicacion: 'Presionarte con amenazas o con culpa para que hagas lo que no quieres.' },
    ],
  },
  {
    titulo: 'Necesitas ayuda profesional',
    frase: 'Mereces estar a salvo.',
    mensaje: 'Busca apoyo hoy, con alguien de confianza o con una institución. Si hay peligro ahora, llama al 911.',
    Icono: IconoAyuda,
    conductas: [
      { nombre: 'Empujar o jalonear', explicacion: 'Cualquier contacto que te lastime es violencia física, aunque digan que fue «jugando».' },
      { nombre: 'Golpear', explicacion: 'Cachetadas, patadas o golpes. Nadie tiene derecho a hacerte daño.' },
      { nombre: 'Encerrarte', explicacion: 'No dejarte salir o quitarte la forma de pedir ayuda.' },
      { nombre: 'Contacto sexual sin permiso', explicacion: 'Tocarte u obligarte a algo sexual que no quieres. Tu cuerpo es tuyo.' },
      { nombre: 'Amenazar con armas', explicacion: 'Mostrar o usar un objeto para herirte. Es una situación de peligro.' },
      { nombre: 'Amenazas de muerte', explicacion: 'Decir que te va a matar o a hacer un daño grave. Busca ayuda de inmediato.' },
    ],
  },
];

// Posición del marcador sobre la escala (de abajo hacia arriba, en %) según el nivel de Evalúe.
const POSICION: Record<number, number> = { 1: 17, 2: 50, 3: 76, 4: 92 };
const bandaDeNivel = (nivel: number) => (nivel <= 1 ? 0 : nivel === 2 ? 1 : 2);

export default function EvalueHTML({ folio, cargarEvaluacion, ...marco }: Props) {
  const router = useRouter();
  const { llamar } = marco;
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const [error, setError] = useState('');
  const [marcadorListo, setMarcadorListo] = useState(false);
  const [explicacion, setExplicacion] = useState<Conducta | null>(null);

  const cargar = useCallback(async () => {
    setError('');
    setMarcadorListo(false);
    const resultado = await cargarEvaluacion(folio);
    if (resultado.ok) {
      setEvaluacion(resultado as Evaluacion);
    } else {
      setError(resultado.error ?? 'No se pudo cargar la evaluación.');
    }
  }, [cargarEvaluacion, folio]);

  useEffect(() => {
    if (folio) cargar();
    else router.replace('/detecte');
  }, [cargar, folio, router]);

  // El marcador sale desde abajo y sube con suavidad hasta el nivel (sin animación si se pidió reducir movimiento).
  useEffect(() => {
    if (!evaluacion) return;
    const temporizador = setTimeout(() => setMarcadorListo(true), 250);
    return () => clearTimeout(temporizador);
  }, [evaluacion]);

  const banda = evaluacion ? bandaDeNivel(evaluacion.nivel) : 0;
  const datosBanda = BANDAS[banda];

  return (
    <MarcoProceso {...marco} pantalla="s-evalue" paso={2}>
      <style>{alcance('.s-evalue', CSS)}</style>

      <p className="etiqueta-seccion">Paso 2 de 6 · Evalúe</p>
      <h1>Evaluación del nivel de riesgo</h1>
      <p className="lead">El sistema calcula el nivel con las respuestas que diste en Detecte. Míralo con calma.</p>

      {error !== '' && (
        <div className="contenido">
          <p className="alert" role="alert">{error}</p>
          <div className="fin">
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
            <button type="button" className="btn sec" onClick={() => router.replace('/detecte')}>Ir a Detecte</button>
          </div>
        </div>
      )}
      {!evaluacion && error === '' && <p className="cargando" role="status">Calculando...</p>}

      {evaluacion && error === '' && (
        <div className="contenido">
          {evaluacion.apoyo && (
            <section className="inmediato" role="alert">
              <h2>Apoyo inmediato</h2>
              <p>{evaluacion.apoyo}</p>
              <div className="fin">
                <button type="button" className="btn alerta" onClick={() => llamar('911')}>Llamar al 911</button>
                <button type="button" className="btn sec" onClick={() => llamar('8009112000')}>
                  Línea de la Vida: 800 911 2000
                </button>
              </div>
            </section>
          )}

          <section className="vm" aria-labelledby="t-resultado">
            {/* Escala: franjas de abajo (menos grave) hacia arriba (más grave) */}
            <div className="vm-escala">
              <div className="vm-barra" aria-hidden="true">
                <span className="vm-marcador" style={{ bottom: marcadorListo ? `${POSICION[evaluacion.nivel] ?? 17}%` : '0%' }}>
                  <span className="vm-marcador-texto">Tú</span>
                </span>
              </div>
              <ol className="vm-bandas" aria-label="Violentómetro, de menos grave a más grave">
                {BANDAS.map((b, i) => (
                  <li key={b.titulo} className={`vm-banda banda-${i}${i === banda ? ' actual' : ''}`} aria-current={i === banda ? 'true' : undefined}>
                    <div className="vm-banda-cabeza">
                      <b.Icono className="vm-icono" />
                      <div>
                        <p className="vm-banda-titulo">{b.titulo}</p>
                        <p className="vm-banda-frase">{b.frase}</p>
                      </div>
                      {i === banda && <span className="vm-aqui">Tu resultado</span>}
                    </div>
                    <ul className="vm-conductas">
                      {b.conductas.map((c) => (
                        <li key={c.nombre}>
                          <button
                            type="button"
                            className={explicacion?.nombre === c.nombre ? 'vm-conducta elegida' : 'vm-conducta'}
                            aria-pressed={explicacion?.nombre === c.nombre}
                            onMouseEnter={() => setExplicacion(c)}
                            onFocus={() => setExplicacion(c)}
                            onClick={() => setExplicacion(c)}
                          >
                            {c.nombre}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>

            <p className="vm-explicacion" aria-live="polite">
              {explicacion ? (
                <><strong>{explicacion.nombre}.</strong> {explicacion.explicacion}</>
              ) : (
                'Pasa el cursor, toca o recorre con el teclado cada conducta para saber qué significa.'
              )}
            </p>

            {/* Resultado y qué hacer */}
            <div className="vm-resultado">
              <p className="vm-folio">Folio {evaluacion.folio}</p>
              <h2 id="t-resultado">
                Nivel de riesgo: <span className={`nivel-texto n-${evaluacion.nivel}`}>{evaluacion.nombre}</span>
              </h2>
              <p className="vm-titular">
                <datosBanda.Icono className="vm-icono-chico" />
                <span>{datosBanda.titulo}: {datosBanda.frase.toLowerCase()}</span>
              </p>
              <p className="vm-mensaje">{datosBanda.mensaje}</p>
              <p className="vm-texto">{evaluacion.texto}</p>
              {evaluacion.nivel === 1 && (
                <p className="nota">Un nivel bajo no significa que no pase nada. Si algo te hace sentir mal, también cuenta y puedes buscar apoyo.</p>
              )}

              {banda === 0 && (
                <div className="vm-acciones">
                  <button type="button" className="btn" onClick={() => router.replace(`/oriente?folio=${folio}`)}>Ver qué puedo hacer (Oriente)</button>
                </div>
              )}

              {banda === 1 && (
                <>
                  <div className="vm-acciones">
                    <button type="button" className="btn" onClick={() => router.replace(`/canalice?folio=${folio}`)}>Buscar a quién acudir (Canalice)</button>
                    <button type="button" className="btn sec" onClick={() => router.replace(`/oriente?folio=${folio}`)}>Ver orientación</button>
                  </div>
                  <p className="vm-lineas-titulo">Líneas de ayuda</p>
                  <div className="vm-lineas">
                    <button type="button" className="vm-linea" onClick={() => llamar('8009112000')}>Línea de la Vida · 800 911 2000</button>
                    <button type="button" className="vm-linea" onClick={() => llamar('089')}>Denuncia anónima · 089</button>
                    <button type="button" className="vm-linea fuerte" onClick={() => llamar('911')}>Emergencias · 911</button>
                  </div>
                </>
              )}

              {banda === 2 && (
                <>
                  <div className="vm-urgentes">
                    <button type="button" className="vm-urgente fuerte" onClick={() => llamar('911')}>
                      <span className="vm-urgente-num">911</span>
                      <span>Llamar a emergencias</span>
                    </button>
                    <button type="button" className="vm-urgente" onClick={() => llamar('089')}>
                      <span className="vm-urgente-num">089</span>
                      <span>Denuncia anónima</span>
                    </button>
                  </div>
                  <div className="vm-acciones">
                    <button type="button" className="btn sec" onClick={() => router.replace(`/canalice?folio=${folio}`)}>Buscar a quién acudir (Canalice)</button>
                    <button type="button" className="btn sec" onClick={() => router.replace(`/oriente?folio=${folio}`)}>Ver orientación</button>
                  </div>
                </>
              )}
            </div>
          </section>

          <section className="motivos-bloque" aria-labelledby="t-motivos">
            <h2 id="t-motivos">¿Por qué este resultado?</h2>
            <ul className="motivos">
              {evaluacion.motivos.map((motivo) => <li key={motivo}>{motivo}</li>)}
            </ul>
          </section>

          <p className="aviso-escolar">
            <strong>Esta evaluación es una orientación, no un diagnóstico.</strong>{' '}
            No sustituye la atención de una persona profesional.
          </p>

          <div className="fin">
            <button type="button" className="btn sec" onClick={() => router.replace(`/oriente?folio=${folio}`)}>Continuar a Oriente</button>
            <button type="button" className="enlace" onClick={() => router.replace('/detecte')}>Responder de nuevo</button>
          </div>
        </div>
      )}
    </MarcoProceso>
  );
}

const CSS = `
/* Violentómetro: escala vertical a la izquierda (o arriba en celular) y resultado a la derecha */
.vm{display:grid;gap:24px 48px;padding:clamp(18px,3vw,32px);background:var(--superficie);border:1px solid var(--linea);border-radius:var(--radio)}
@media (min-width:960px){.vm{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);grid-template-areas:"escala resultado" "explicacion resultado"}
  .vm-escala{grid-area:escala}.vm-explicacion{grid-area:explicacion}.vm-resultado{grid-area:resultado}}

.vm-escala{display:grid;grid-template-columns:22px 1fr;gap:16px;min-width:0}
/* Barra con degradado verde agua, amarillo, coral y rojo (de abajo hacia arriba) */
.vm-barra{position:relative;border-radius:11px;background:linear-gradient(to top,#86BDB4 0%,#DDB86E 38%,#E59C7E 66%,#D9665C 100%)}
.vm-marcador{position:absolute;left:50%;width:34px;height:34px;margin-bottom:-17px;transform:translateX(-50%);border-radius:50%;
  background:var(--papel);border:3px solid var(--titulo);display:grid;place-items:center;
  transition:bottom 1.6s cubic-bezier(.22,.9,.3,1)}
.vm-marcador-texto{font:700 .72rem/1 var(--letra-texto);color:var(--titulo)}

/* Tres franjas de igual alto para que el marcador quede alineado; la menos grave va abajo */
.vm-bandas{list-style:none;margin:0;padding:0;display:grid;grid-template-rows:repeat(3,1fr);gap:8px;min-width:0}
.banda-0{grid-row:3}.banda-1{grid-row:2}.banda-2{grid-row:1}
.vm-banda{padding:14px 16px;border:1px solid var(--linea);border-radius:var(--radio-chico);background:var(--papel-2);min-width:0}
.vm-banda.actual{border-color:var(--titulo);background:var(--superficie-2)}
.vm-banda-cabeza{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}
.vm-banda-cabeza > div{flex:1;min-width:150px}
.vm-icono{width:36px;height:36px;flex:none}
.vm-banda-titulo{margin:0;font:600 1.08rem/1.25 var(--letra-titulo);color:var(--titulo)}
.vm-banda-frase{margin:2px 0 0;font-size:.93rem;color:var(--tinta-suave)}
.vm-aqui{flex:none;padding:3px 10px;border-radius:var(--radio-chico);background:var(--titulo);color:var(--papel);font:700 .78rem/1.3 var(--letra-texto)}
.vm-conductas{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.vm-conducta{min-height:36px;padding:6px 12px;border:1px solid var(--linea-fuerte);border-radius:999px;background:transparent;
  font:500 .9rem/1.2 var(--letra-texto);color:var(--tinta);cursor:help;transition:background-color .15s ease,border-color .15s ease,color .15s ease}
.vm-conducta:hover,.vm-conducta.elegida{border-color:var(--principal);background:var(--principal-suave);color:var(--titulo)}
@media (max-width:519px){.vm-conducta{min-height:40px}}

.vm-explicacion{margin:0;padding:12px 16px;border-left:2px solid var(--principal);color:var(--tinta);min-height:3.6em;max-width:none}
.vm-explicacion strong{color:var(--titulo)}

/* Resultado */
.vm-resultado{min-width:0}
@media (min-width:960px){.vm-resultado{padding-left:40px;border-left:1px solid var(--linea)}}
.vm-folio{display:inline-block;margin:0 0 10px;font:600 .8rem/1.3 var(--letra-texto);letter-spacing:.12em;text-transform:uppercase;color:var(--acento)}
.vm-resultado h2{font-size:clamp(1.6rem,1.3rem + 1.2vw,2.2rem)}
.nivel-texto.n-1{color:var(--riesgo-1)}.nivel-texto.n-2{color:var(--riesgo-2)}.nivel-texto.n-3{color:var(--riesgo-3)}.nivel-texto.n-4{color:var(--riesgo-4)}
.vm-titular{display:flex;align-items:center;gap:10px;margin:0 0 10px;font:600 1.05rem/1.35 var(--letra-texto);color:var(--titulo)}
.vm-icono-chico{width:30px;height:30px;flex:none}
.vm-mensaje{font-size:1.08rem;color:var(--tinta)}
.vm-texto{color:var(--tinta-suave)}
.vm-acciones{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}
@media (max-width:519px){.vm-acciones .btn{width:100%}}
.vm-lineas-titulo{margin:22px 0 8px;font:600 .8rem/1.3 var(--letra-texto);letter-spacing:.12em;text-transform:uppercase;color:var(--acento)}
.vm-lineas{display:flex;flex-wrap:wrap;gap:8px}
.vm-linea{min-height:44px;padding:8px 14px;border:1.5px solid var(--principal);border-radius:var(--radio-chico);background:transparent;color:var(--principal);font:600 .95rem var(--letra-texto);cursor:pointer}
.vm-linea:hover{background:var(--principal-suave)}
.vm-linea.fuerte{border-color:var(--acento);color:var(--acento)}
/* Nivel más alto: 911 y 089 grandes y destacados */
.vm-urgentes{display:grid;gap:12px;margin-top:22px;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))}
.vm-urgente{display:grid;gap:4px;justify-items:start;text-align:left;padding:18px 20px;border-radius:var(--radio);border:2px solid var(--acento);
  background:transparent;color:var(--acento);font:600 1rem/1.3 var(--letra-texto);cursor:pointer;transition:background-color .15s ease}
.vm-urgente:hover{background:var(--acento-suave)}
.vm-urgente.fuerte{background:var(--acento);color:var(--sobre-acento)}
.vm-urgente.fuerte:hover{background:var(--acento-hover)}
.vm-urgente-num{font:500 2.4rem/1 var(--letra-titulo)}

.motivos-bloque{padding-top:8px}
.motivos{list-style:none;margin:12px 0 0;padding:0;border-top:1px solid var(--linea);max-width:var(--ancho-lectura)}
.motivos li{padding:12px 0 12px 22px;border-bottom:1px solid var(--linea);position:relative}
.motivos li::before{content:"";position:absolute;left:2px;top:1.25em;width:8px;height:8px;border-radius:50%;background:var(--acento)}
`;
