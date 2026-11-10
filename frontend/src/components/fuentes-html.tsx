'use dom';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import type { FuentesYAvisos, Resultado } from '@/lib/api';
import EstiloBase from './estilo-base';
import FichaInstitucion from './ficha-institucion';
import Logo from './logo';
import { alcance } from './alcance';

type Props = {
  cargarDatos: () => Promise<Resultado & Partial<FuentesYAvisos>>;
  llamar: (numero: string) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

// Pantalla pública: no pide sesión. Muestra cada contacto con su fuente, fecha y estado.
export default function FuentesHTML({ cargarDatos, llamar }: Props) {
  const router = useRouter();
  const [datos, setDatos] = useState<FuentesYAvisos | null>(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    const resultado = await cargarDatos();
    if (resultado.ok) setDatos(resultado as FuentesYAvisos);
    else setError(resultado.error ?? 'No se pudo cargar la información.');
  }, [cargarDatos]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <div className="p-fuentes">
      <EstiloBase />
      <style>{alcance('.p-fuentes', CSS)}</style>

      <header className="top">
        <div className="wrap top-fila">
          <Logo />
          <button type="button" className="volver" onClick={volver}>← Volver</button>
        </div>
      </header>

      <div className="sos">
        <div className="wrap">
          Si estás en peligro ahora, llama al{' '}
          <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>.
          {' '}Para denunciar sin dar tu nombre:{' '}
          <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>.
        </div>
      </div>

      <main className="wrap principal aparece">
        <p className="etiqueta-seccion">Información de contacto</p>
        <h1>Fuentes y avisos</h1>
        <p className="lead">
          De dónde salió cada teléfono, dirección y horario que aparece en la página, y cuándo se consultó.
        </p>

        {error !== '' && (
          <div>
            <p className="alert" role="alert">{error}</p>
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
          </div>
        )}
        {!datos && error === '' && <p className="cargando" role="status">Cargando información...</p>}

        {datos && (
          <>
            <section className="card avisos-lista" aria-labelledby="t-avisos">
              <h2 id="t-avisos">Avisos</h2>
              <ul>
                {datos.avisos.map((aviso) => <li key={aviso}>{aviso}</li>)}
              </ul>
            </section>

            <section className="card" aria-labelledby="t-fuentes">
              <h2 id="t-fuentes">Fuentes consultadas el {datos.fecha_consulta}</h2>
              <ul className="fuentes">
                {datos.fuentes.map((fuente) => (
                  <li key={fuente.url}>
                    <strong>{fuente.nombre}</strong>
                    <a href={fuente.url} target="_blank" rel="noopener noreferrer">{fuente.url}</a>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="t-lineas">
              <h2 id="t-lineas">Líneas de ayuda</h2>
              <div className="rejilla">
                {datos.lineas.map((linea) => <FichaInstitucion key={linea.clave} institucion={linea} />)}
              </div>
            </section>

            <section aria-labelledby="t-instituciones">
              <h2 id="t-instituciones">Instituciones de Canalice</h2>
              <p className="nota">Son las que se pueden elegir al canalizar un caso (simulación).</p>
              <div className="rejilla">
                {datos.instituciones.map((i) => <FichaInstitucion key={i.clave} institucion={i} />)}
              </div>
            </section>

            <section aria-labelledby="t-otros">
              <h2 id="t-otros">Otros contactos</h2>
              <div className="rejilla">
                {datos.otros.map((i) => <FichaInstitucion key={i.clave} institucion={i} />)}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="pie-pagina">
        <div className="wrap">
          Proyecto escolar de demostración. Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.p-fuentes{height:100vh;height:100dvh;overflow-y:auto;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}
.wrap{width:100%;max-width:1080px;margin:0 auto;padding:0 16px}
@media (min-width:720px){.wrap{padding:0 24px}}
header.top{background:var(--hero);color:var(--hero-ink)}
.top-fila{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:12px;padding-bottom:12px}
.volver{min-height:40px;background:none;border:1px solid rgba(255,255,255,.35);border-radius:6px;padding:8px 14px;font:600 .9rem var(--sans);color:var(--hero-ink);cursor:pointer}
.volver:hover{background:rgba(255,255,255,.1)}
.sos{background:var(--helpbg);border-bottom:2px solid var(--help);font-size:.95rem}
.sos .wrap{padding-top:10px;padding-bottom:10px}
.sos .enlace{color:var(--ink)}
.principal{flex:1;padding-top:28px;padding-bottom:48px;display:grid;gap:24px;align-content:start}
.principal > *{min-width:0}
.principal h1{margin-top:0}
.avisos-lista ul{margin:0;padding-left:20px;display:grid;gap:8px}
.fuentes{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.fuentes li{display:grid;gap:2px}
.fuentes a{color:var(--blue);font-size:.88rem;overflow-wrap:anywhere}
.rejilla{display:grid;gap:4px 16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))}
.pie-pagina{border-top:1px solid var(--line);background:var(--surface);color:var(--muted);font-size:.85rem}
.pie-pagina .wrap{padding-top:14px;padding-bottom:14px}
`;
