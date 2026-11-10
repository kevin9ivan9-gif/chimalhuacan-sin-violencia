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
.resultado{display:grid;gap:var(--space-4);align-items:center}
@media (min-width:760px){.resultado{grid-template-columns:minmax(0,380px) 1fr}}
.velocimetro{display:block;width:100%;max-width:380px;margin:0 auto}
.resultado h2{font-size:1.5rem;margin:4px 0 6px}
.resultado p{margin:6px 0 0}
.folio{margin:0;color:var(--muted);font-size:.85rem;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.resultado .nota{margin-top:12px}
.motivos{margin:8px 0 0;padding-left:20px}
.motivos li{margin:6px 0}
.aviso-orientacion{margin:0;padding:12px 14px;border:1px solid var(--line);border-left:4px solid var(--blue);border-radius:var(--radius-sm);background:var(--surface)}
`;
