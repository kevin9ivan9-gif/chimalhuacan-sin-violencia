'use dom';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import type { Orientacion, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';

type Props = PropsMarco & {
  folio: string;
  cargarOrientacion: (folio: string) => Promise<Resultado & Partial<Orientacion>>;
  dom?: import('expo/dom').DOMProps;
};

export default function OrienteHTML({ folio, cargarOrientacion, ...marco }: Props) {
  const router = useRouter();
  const { llamar } = marco;
  const [orientacion, setOrientacion] = useState<Orientacion | null>(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    const resultado = await cargarOrientacion(folio);
    if (resultado.ok) {
      setOrientacion(resultado as Orientacion);
    } else {
      setError(resultado.error ?? 'No se pudo cargar la orientación.');
    }
  }, [cargarOrientacion, folio]);

  useEffect(() => {
    if (folio) cargar();
    else router.replace('/detecte');
  }, [cargar, folio, router]);

  return (
    <MarcoProceso {...marco} pantalla="s-oriente" paso={3}>
      <style>{alcance('.s-oriente', CSS)}</style>

      <button type="button" className="regresar" onClick={() => router.replace(`/evalua?folio=${folio}`)}>
        ← Volver a Evalúe
      </button>
      <h1>Orientación para este caso</h1>

      {error !== '' && (
        <div className="contenido">
          <p className="alert" role="alert">{error}</p>
          <div className="fin">
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
            <button type="button" className="btn sec" onClick={() => router.replace('/detecte')}>Ir a Detecte</button>
          </div>
        </div>
      )}
      {!orientacion && error === '' && <p className="cargando" role="status">Cargando orientación...</p>}

      {orientacion && error === '' && (
        <div className="contenido">
          <p className="lead mensaje">{orientacion.mensaje}</p>
          <p className="datos">
            Folio {orientacion.folio} · Nivel de riesgo:{' '}
            <strong style={{ color: `var(--n${orientacion.nivel})` }}>{orientacion.nombre}</strong> · {orientacion.lugar}
          </p>

          {orientacion.apoyo && (
            <section className="inmediato" role="alert">
              <h2>Apoyo inmediato</h2>
              <p>{orientacion.apoyo}</p>
              <div className="fin">
                <button type="button" className="btn" onClick={() => llamar('911')}>Llamar al 911</button>
                <button type="button" className="btn sec" onClick={() => llamar('8009112000')}>
                  Línea de la Vida: 800 911 2000
                </button>
              </div>
            </section>
          )}

          <div className="columnas">
            <section className="card">
              <h2>Recomendaciones</h2>
              <ul>
                {orientacion.recomendaciones.map((texto) => <li key={texto}>{texto}</li>)}
              </ul>
            </section>

            <section className="card">
              <h2>Pasos sugeridos</h2>
              <ol>
                {orientacion.pasos.map((texto) => <li key={texto}>{texto}</li>)}
              </ol>
            </section>
          </div>

          <section className="card">
            <h2>Recursos de ayuda</h2>
            <div className="recursos">
              {orientacion.recursos.map((recurso) => (
                <div className="recurso" key={recurso.numero}>
                  <strong>{recurso.nombre}</strong>
                  <p>{recurso.texto}</p>
                  <button type="button" className="btn sec" onClick={() => llamar(recurso.marcar)}>
                    Llamar al {recurso.numero}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <p className="nota">Esta información es una orientación, no un diagnóstico. No sustituye la atención de una persona profesional.</p>

          <div className="fin">
            <button type="button" className="btn" onClick={() => router.replace(`/canalice?folio=${folio}`)}>
              Continuar a Canalice
            </button>
            <span>Siguiente paso: Canalice</span>
          </div>
        </div>
      )}
    </MarcoProceso>
  );
}

const CSS = `
.mensaje{font:400 1.15rem/1.55 var(--serif);color:var(--ink);margin:0;max-width:60ch}
.datos{margin:0;color:var(--muted);font-size:.92rem}
.columnas{display:grid;gap:var(--space-5)}
@media (min-width:760px){.columnas{grid-template-columns:1fr 1fr;align-items:start}}
.columnas ul,.columnas ol{margin:10px 0 0;padding-left:20px}
.columnas li{margin:10px 0;line-height:1.5}
.recursos{display:grid;gap:var(--space-3);margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.recurso{display:flex;flex-direction:column;gap:6px;align-items:flex-start;padding:14px;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--surface-2)}
.recurso p{margin:0;color:var(--muted);font-size:.92rem;flex:1}
.recurso .btn{min-height:40px;padding:8px 14px;font-size:.92rem}
`;
