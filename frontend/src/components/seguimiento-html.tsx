'use dom';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import type { Caso, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Brote, Sendero } from './ilustraciones';

type Props = PropsMarco & {
  folio: string;
  cargarCasos: () => Promise<Resultado & { casos?: Caso[] }>;
  dom?: import('expo/dom').DOMProps;
};

export default function SeguimientoHTML({ folio, cargarCasos, ...marco }: Props) {
  const router = useRouter();
  const [casos, setCasos] = useState<Caso[] | null>(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    const resultado = await cargarCasos();
    if (resultado.ok) {
      setCasos(resultado.casos ?? []);
    } else {
      setError(resultado.error ?? 'No se pudieron cargar tus casos.');
    }
  }, [cargarCasos]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return (
    <MarcoProceso {...marco} pantalla="s-seguimiento" dibujo={<Sendero />} paso={5}>
      <style>{alcance('.s-seguimiento', CSS)}</style>

      <p className="etiqueta-seccion">Paso 5 de 6 · Dé seguimiento</p>
      <h1>Seguimiento de tus casos</h1>
      <p className="lead">Consulta en qué estado está cada caso. Aquí verás los cambios que registre el personal.</p>
      <p className="aviso-escolar" role="note">
        <strong>Proyecto escolar de demostración.</strong> Los casos no llegan a ninguna institución real y estos estados son una simulación. Si estás en peligro, llama al 911.
      </p>

      {error !== '' && (
        <div className="contenido">
          <p className="alert" role="alert">{error}</p>
          <div className="fin">
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
          </div>
        </div>
      )}
      {!casos && error === '' && <p className="cargando" role="status">Cargando casos...</p>}

      {casos && error === '' && (
        <div className="contenido">
          {casos.length === 0 && (
            <section className="card vacio-ilustrado">
              <Brote />
              <h2>Aún no tienes casos</h2>
              <p>Cuando respondas Detecte, tu caso aparecerá aquí.</p>
              <button type="button" className="btn" onClick={() => router.replace('/detecte')}>Ir a Detecte</button>
            </section>
          )}

          {casos.map((caso) => (
            <article className={String(caso.folio) === folio ? 'card tarjeta-viva destacado' : 'card tarjeta-viva'} key={caso.folio}>
              <header className="caso-titulo">
                <h2>Folio {caso.folio}</h2>
                <span className="estado-actual">{caso.estado_nombre}</span>
              </header>
              <p className="datos">
                Nivel de riesgo: <strong style={{ color: `var(--n${caso.nivel})` }}>{caso.nivel_nombre}</strong>
                {' · '}{caso.lugar}
                {' · '}Institución: {caso.institucion ?? 'sin canalizar'}
              </p>

              <ol className="linea" aria-label={`Línea de tiempo del folio ${caso.folio}`}>
                {caso.linea.map((paso) => (
                  <li
                    key={paso.clave}
                    className={paso.actual ? 'hecho actual' : paso.hecho ? 'hecho' : undefined}
                    aria-current={paso.actual ? 'step' : undefined}
                  >
                    <strong>{paso.nombre}</strong>
                    <small>{paso.fecha ?? (paso.omitido ? 'No aplicó' : 'Pendiente')}</small>
                  </li>
                ))}
              </ol>

              <div className="fin acciones">
                <button type="button" className="enlace-azul" onClick={() => router.replace(`/evalua?folio=${caso.folio}`)}>Ver evaluación</button>
                <button type="button" className="enlace-azul" onClick={() => router.replace(`/oriente?folio=${caso.folio}`)}>Ver orientación</button>
                <button type="button" className="enlace-azul" onClick={() => router.replace(`/canalice?folio=${caso.folio}`)}>
                  {caso.institucion ? 'Ver canalización' : 'Canalizar'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </MarcoProceso>
  );
}

const CSS = `
.destacado{border-color:var(--blue);box-shadow:0 0 0 1px var(--blue)}
.caso-titulo{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.caso-titulo h2{margin:0;font-size:1.5rem;letter-spacing:-.025em}
.estado-actual{background:var(--grad);color:var(--sobre-principal);border-radius:999px;padding:4px 14px;font-size:.82rem;font-weight:700}
.datos{margin:8px 0 22px;color:var(--muted);font-size:.92rem}
.linea{list-style:none;margin:0;padding:0;display:grid;gap:0}
.linea li{position:relative;padding:0 0 18px 28px;color:var(--muted)}
.linea li::before{content:"";position:absolute;left:2px;top:4px;width:16px;height:16px;border-radius:50%;background:var(--surface);border:2px solid var(--line-strong)}
.linea li::after{content:"";position:absolute;left:9px;top:22px;bottom:-4px;width:2px;background:var(--line)}
.linea li:last-child::after{display:none}
.linea li.hecho{color:var(--ink)}
.linea li.hecho::before{background:var(--grad);border-color:transparent}
.linea li.hecho:not(.actual)::after{background:var(--blue)}
.linea li.actual::before{box-shadow:0 0 0 5px var(--blue-soft)}
.linea strong{display:block;font-size:.95rem}
.linea small{display:block;font-size:.82rem;color:var(--muted)}
@media (min-width:760px){
  .linea{grid-template-columns:repeat(5,1fr)}
  .linea li{padding:28px 10px 0 0}
  .linea li::before{left:0;top:0}
  .linea li::after{left:20px;right:4px;top:7px;bottom:auto;width:auto;height:2px}
}
.acciones{margin-top:18px;padding-top:16px;border-top:1px solid var(--line);gap:8px 20px}
.acciones .enlace-azul{font-size:.92rem}
`;
