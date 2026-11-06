'use dom';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import type { Caso, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';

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
    <MarcoProceso {...marco} paso={5}>
      <style>{CSS}</style>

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
      {!casos && error === '' && <p className="lead">Cargando casos...</p>}

      {casos && error === '' && (
        <div className="contenido">
          {casos.length === 0 && (
            <section className="card">
              <h2>Aún no tienes casos</h2>
              <p>Cuando respondas Detecte, tu caso aparecerá aquí.</p>
              <button type="button" className="btn" onClick={() => router.replace('/detecte')}>Ir a Detecte</button>
            </section>
          )}

          {casos.map((caso) => (
            <article className={String(caso.folio) === folio ? 'card destacado' : 'card'} key={caso.folio}>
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
.aviso-escolar{background:var(--helpbg);border-left:4px solid var(--help);border-radius:0 6px 6px 0;padding:10px 14px;margin:12px 0 16px;font-size:.95rem}
.contenido{display:grid;gap:20px;padding:4px 0 48px}
.destacado{border:2px solid var(--blue)}
.caso-titulo{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.estado-actual{background:var(--blue);color:var(--surface);border-radius:999px;padding:2px 12px;font-size:.85rem;font-weight:600}
.datos{margin:6px 0 16px;color:var(--muted);font-size:.92rem}
.linea{list-style:none;margin:0;padding:0;display:grid;gap:0}
.linea li{position:relative;padding:0 0 16px 26px;color:var(--muted)}
.linea li::before{content:"";position:absolute;left:4px;top:7px;width:12px;height:12px;border-radius:50%;background:var(--surface);border:2px solid var(--line)}
.linea li::after{content:"";position:absolute;left:9px;top:21px;bottom:-5px;width:2px;background:var(--line)}
.linea li:last-child::after{display:none}
.linea li.hecho{color:var(--ink)}
.linea li.hecho::before{background:var(--blue);border-color:var(--blue)}
.linea li.actual::before{box-shadow:0 0 0 3px var(--helpbg),0 0 0 5px var(--help)}
.linea strong{display:block;font-size:.95rem}
.linea small{display:block;font-size:.82rem;color:var(--muted)}
@media (min-width:760px){
  .linea{grid-template-columns:repeat(5,1fr)}
  .linea li{padding:24px 10px 0 0}
  .linea li::before{left:0;top:0}
  .linea li::after{left:18px;right:2px;top:6px;bottom:auto;width:auto;height:2px}
}
.acciones{margin-top:12px;gap:8px 18px}
.enlace-azul{background:none;border:0;padding:0;font:inherit;font-size:.92rem;color:var(--blue);font-weight:600;text-decoration:underline;cursor:pointer}
`;
