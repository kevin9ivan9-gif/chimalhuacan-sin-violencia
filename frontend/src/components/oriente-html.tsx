'use dom';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import type { Orientacion, Resultado } from '@/lib/api';
import MarcoProceso from './marco-proceso';

type Props = {
  usuario: string;
  folio: string;
  llamar: (numero: string) => Promise<void>;
  salir: () => Promise<void>;
  cargarOrientacion: (folio: string) => Promise<Resultado & Partial<Orientacion>>;
  dom?: import('expo/dom').DOMProps;
};

export default function OrienteHTML({ usuario, folio, llamar, salir, cargarOrientacion }: Props) {
  const router = useRouter();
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
    <MarcoProceso usuario={usuario} paso={3} llamar={llamar} salir={salir}>
      <style>{CSS}</style>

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
      {!orientacion && error === '' && <p className="lead">Cargando orientación...</p>}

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
.regresar{background:none;border:0;padding:0;margin:0 0 8px;font-size:.92rem;color:var(--blue);cursor:pointer}
.regresar:hover{text-decoration:underline}
.contenido{display:grid;gap:20px;padding:4px 0 48px}
.mensaje{font-size:1.1rem;color:var(--ink);margin:0}
.datos{margin:0;color:var(--muted);font-size:.92rem}
.inmediato{background:var(--helpbg);border-left:6px solid var(--n4);border-radius:0 8px 8px 0;padding:18px 20px}
.inmediato h2{font:600 1.35rem/1.25 var(--serif);margin:0 0 6px}
.inmediato p{margin:0 0 14px}
.columnas{display:grid;gap:20px}
@media (min-width:760px){.columnas{grid-template-columns:1fr 1fr;align-items:start}}
.card ul,.card ol{margin:10px 0 0;padding-left:20px}
.card li{margin:8px 0}
.recursos{display:grid;gap:16px;margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.recurso{display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.recurso p{margin:0;color:var(--muted);font-size:.92rem;flex:1}
.recurso .btn{padding:9px 14px;font-size:.92rem}
.nota{margin:0;color:var(--muted);font-size:.92rem}
`;
