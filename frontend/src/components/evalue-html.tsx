'use dom';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import type { Evaluacion, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';

type Props = PropsMarco & {
  folio: string;
  cargarEvaluacion: (folio: string) => Promise<Resultado & Partial<Evaluacion>>;
  dom?: import('expo/dom').DOMProps;
};

const NOMBRES = ['Bajo', 'Medio', 'Alto', 'Alerta'];
const CENTRO_X = 170;
const CENTRO_Y = 170;
const RADIO = 112;

// Convierte un ángulo del medidor (180° a la izquierda, 0° a la derecha) en un punto.
function punto(angulo: number, radio: number) {
  const radianes = (angulo * Math.PI) / 180;
  return {
    x: CENTRO_X + radio * Math.cos(radianes),
    y: CENTRO_Y - radio * Math.sin(radianes),
  };
}

function Velocimetro({ nivel }: { nivel: number }) {
  const aguja = punto(180 - (nivel - 0.5) * 45, RADIO - 22);

  return (
    <svg className="velocimetro" viewBox="0 0 340 190" role="img" aria-label={`Nivel de riesgo: ${NOMBRES[nivel - 1]}`}>
      {NOMBRES.map((nombre, i) => {
        const inicio = punto(180 - i * 45 - 1, RADIO);
        const fin = punto(180 - (i + 1) * 45 + 1, RADIO);
        // Las etiquetas de los extremos se alinean hacia afuera para no encimarse con el arco.
        const esExtremo = i === 0 || i === 3;
        const etiqueta = punto(180 - (i + 0.5) * 45, RADIO + (esExtremo ? 24 : 32));
        const activo = i + 1 === nivel;
        const alineacion = i === 0 ? 'end' : i === 3 ? 'start' : 'middle';
        return (
          <g key={nombre}>
            <path
              d={`M ${inicio.x} ${inicio.y} A ${RADIO} ${RADIO} 0 0 1 ${fin.x} ${fin.y}`}
              style={{ fill: 'none', stroke: `var(--n${i + 1})`, strokeWidth: 30, opacity: activo ? 1 : 0.35 }}
            />
            <text
              x={etiqueta.x}
              y={etiqueta.y}
              textAnchor={alineacion}
              dominantBaseline="middle"
              style={{ fill: 'var(--ink)', fontSize: 14, fontWeight: activo ? 700 : 400 }}
            >
              {nombre}
            </text>
          </g>
        );
      })}
      <line
        x1={CENTRO_X}
        y1={CENTRO_Y}
        x2={aguja.x}
        y2={aguja.y}
        style={{ stroke: 'var(--ink)', strokeWidth: 5, strokeLinecap: 'round' }}
      />
      <circle cx={CENTRO_X} cy={CENTRO_Y} r={9} style={{ fill: 'var(--ink)' }} />
    </svg>
  );
}

export default function EvalueHTML({ folio, cargarEvaluacion, ...marco }: Props) {
  const router = useRouter();
  const { llamar } = marco;
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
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

  return (
    <MarcoProceso {...marco} pantalla="s-evalue" paso={2}>
      <style>{alcance('.s-evalue', CSS)}</style>

      <p className="etiqueta-seccion">Paso 2 de 6 · Evalúe</p>
      <h1>Evaluación del nivel de riesgo</h1>
      <p className="lead">El sistema calcula el nivel con las respuestas que diste en Detecte.</p>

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
                <button type="button" className="btn" onClick={() => llamar('911')}>Llamar al 911</button>
                <button type="button" className="btn sec" onClick={() => llamar('8009112000')}>
                  Línea de la Vida: 800 911 2000
                </button>
              </div>
            </section>
          )}

          <section className="card resultado">
            <Velocimetro nivel={evaluacion.nivel} />
            <div>
              <p className="folio">Folio {evaluacion.folio}</p>
              <h2>Nivel de riesgo: <span style={{ color: `var(--n${evaluacion.nivel})` }}>{evaluacion.nombre}</span></h2>
              <p>{evaluacion.texto}</p>
              {evaluacion.nivel === 1 && (
                <p className="nota">Un nivel bajo no significa que no pase nada. Si algo te hace sentir mal, también cuenta y puedes buscar apoyo.</p>
              )}
            </div>
          </section>

          <section className="card">
            <h2>¿Por qué este resultado?</h2>
            <ul className="motivos">
              {evaluacion.motivos.map((motivo) => <li key={motivo}>{motivo}</li>)}
            </ul>
          </section>

          <p className="aviso-orientacion">
            <strong>Esta evaluación es una orientación, no un diagnóstico.</strong>{' '}
            No sustituye la atención de una persona profesional.
          </p>

          <div className="fin">
            <button type="button" className="btn" onClick={() => router.replace(`/oriente?folio=${folio}`)}>
              Continuar a Oriente
            </button>
            <button type="button" className="btn sec" onClick={() => router.replace('/detecte')}>Responder de nuevo</button>
          </div>
        </div>
      )}
    </MarcoProceso>
  );
}

const CSS = `
/* Tarjeta del resultado oscura, como la vista de ejemplo de la portada. Dentro se redefinen los colores
   para que el velocímetro (que usa --ink y --n1..--n4) se lea bien sobre fondo oscuro. */
.resultado{display:grid;gap:var(--space-5);align-items:center;position:relative;isolation:isolate;overflow:hidden;
  background:var(--hero);border-color:rgba(255,255,255,.14);color:var(--hero-ink);padding:clamp(22px,4vw,40px);
  --ink:#F4F5FB;--muted:#B9BEDA;--n1:#4ED4A0;--n2:#FFC24B;--n3:#FF8A5B;--n4:#FF7A92}
.resultado::before{content:"";position:absolute;inset:0;z-index:-1;background:
  radial-gradient(420px 260px at 0% 0%,rgba(91,61,245,.5),transparent 70%),
  radial-gradient(380px 240px at 100% 100%,rgba(194,51,127,.4),transparent 70%)}
@media (min-width:760px){.resultado{grid-template-columns:minmax(0,380px) 1fr}}
.velocimetro{display:block;width:100%;max-width:380px;margin:0 auto}
.resultado h2{font-size:clamp(1.5rem,1.2rem + 1.2vw,2.1rem);letter-spacing:-.025em;margin:6px 0 8px;color:#fff}
.resultado p{margin:6px 0 0}
.folio{display:inline-block;margin:0;padding:4px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.2);color:var(--muted);font-size:.78rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.resultado .nota{margin-top:12px}
.motivos{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}
.motivos li{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:var(--radius-sm);background:var(--surface-2)}
.motivos li::before{content:"";flex:none;width:8px;height:8px;margin-top:.55em;border-radius:50%;background:var(--grad)}
.aviso-orientacion{margin:0;padding:14px 18px;border:1px solid var(--blue);border-radius:var(--radius-sm);background:var(--blue-soft)}
`;
