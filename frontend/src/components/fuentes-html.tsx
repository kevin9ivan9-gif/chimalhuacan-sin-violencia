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

      <section className="banda">
        <div className="banda-fondo" aria-hidden="true" />
        <div className="wrap banda-contenido">
          <p className="etiqueta-seccion">Información de contacto</p>
          <h1>Fuentes y avisos</h1>
          <p className="lead">
            De dónde salió cada teléfono, dirección y horario que aparece en la página, y cuándo se consultó.
          </p>
          <p className="sos">
            <span className="sos-icono" aria-hidden="true">!</span>
            <span>
              Si estás en peligro ahora, llama al{' '}
              <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>.
              {' '}Para denunciar sin dar tu nombre:{' '}
              <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>.
            </span>
          </p>
        </div>
      </section>

      <main className="wrap principal aparece">
        {error !== '' && (
          <div>
            <p className="alert" role="alert">{error}</p>
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
          </div>
        )}
        {!datos && error === '' && <p className="cargando" role="status">Cargando información...</p>}

        {datos && (
          <>
            <div className="dos">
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
            </div>

            <section aria-labelledby="t-lineas">
              <p className="antetitulo">Para llamar</p>
              <h2 id="t-lineas" className="titulo-grupo">Líneas de ayuda</h2>
              <div className="rejilla">
                {datos.lineas.map((linea) => <FichaInstitucion key={linea.clave} institucion={linea} />)}
              </div>
            </section>

            <section aria-labelledby="t-instituciones">
              <p className="antetitulo">Canalice</p>
              <h2 id="t-instituciones" className="titulo-grupo">Instituciones de Canalice</h2>
              <p className="nota">Son las que se pueden elegir al canalizar un caso (simulación).</p>
              <div className="rejilla">
                {datos.instituciones.map((i) => <FichaInstitucion key={i.clave} institucion={i} />)}
              </div>
            </section>

            <section aria-labelledby="t-otros">
              <p className="antetitulo">Directorio</p>
              <h2 id="t-otros" className="titulo-grupo">Otros contactos</h2>
              <div className="rejilla">
                {datos.otros.map((i) => <FichaInstitucion key={i.clave} institucion={i} />)}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="pie-pagina">
        <div className="wrap pie-fila">
          <Logo />
          <p>
            <strong>Proyecto escolar de demostración.</strong> Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.
          </p>
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.p-fuentes{height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden;background:var(--bg);color:var(--ink)}
.wrap{width:100%;max-width:1180px;margin:0 auto;padding:0 16px}
@media (min-width:720px){.wrap{padding:0 32px}}

header.top{position:sticky;top:0;z-index:20;background:rgba(7,11,26,.92);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);
  border-bottom:1px solid rgba(255,255,255,.08);color:var(--hero-ink)}
.top-fila{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px}
.volver{min-height:40px;background:none;border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:8px 16px;font:600 .9rem var(--sans);color:var(--hero-ink);cursor:pointer}
.volver:hover{background:rgba(255,255,255,.08)}

.banda{position:relative;isolation:isolate;overflow:hidden;background:var(--hero);color:var(--hero-ink)}
.banda-fondo{position:absolute;inset:0;z-index:-1;background:
  radial-gradient(560px 300px at 8% 0%,rgba(91,61,245,.55),transparent 70%),
  radial-gradient(520px 280px at 95% 120%,rgba(194,51,127,.45),transparent 70%)}
.banda-contenido{padding-top:40px;padding-bottom:36px}
@media (min-width:960px){.banda-contenido{padding-top:64px;padding-bottom:56px}}
.banda .etiqueta-seccion{color:#C9BEFF}
.banda h1{color:#fff;font-size:clamp(2.2rem,1.4rem + 3.4vw,3.6rem);letter-spacing:-.035em;margin:0 0 14px}
.banda .lead{color:var(--hero-muted);margin:0 0 24px}
.sos{display:inline-flex;align-items:center;gap:12px;margin:0;padding:12px 16px;border-radius:14px;font-size:.93rem;
  background:rgba(255,181,71,.08);border:1px solid rgba(255,181,71,.35);color:var(--hero-ink)}
.sos .enlace{color:#FFB547;font-weight:800}
.sos-icono{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#FFB547;color:#070B1A;font-weight:800;font-size:.85rem}

.principal{padding-top:36px;padding-bottom:56px;display:grid;gap:44px;align-content:start}
.principal > *{min-width:0}
.dos{display:grid;gap:20px}
@media (min-width:900px){.dos{grid-template-columns:1fr 1fr;align-items:start}}
.antetitulo{margin:0 0 8px;font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--blue)}
.titulo-grupo{font-size:clamp(1.5rem,1.2rem + 1.2vw,2rem);letter-spacing:-.025em;margin:0 0 6px}
.avisos-lista ul{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:12px}
.avisos-lista li{display:flex;gap:12px;align-items:flex-start}
.avisos-lista li::before{content:"";flex:none;width:8px;height:8px;margin-top:.6em;border-radius:50%;background:var(--grad)}
.fuentes{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:14px}
.fuentes li{display:grid;gap:2px}
.fuentes a{color:var(--blue);font-size:.86rem;overflow-wrap:anywhere}
.rejilla{display:grid;gap:4px 16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))}

.pie-pagina{border-top:1px solid var(--line);background:var(--surface);color:var(--muted);font-size:.88rem}
.pie-fila{display:flex;flex-wrap:wrap;align-items:center;gap:12px 32px;padding-top:22px;padding-bottom:22px}
.pie-fila .logo{color:var(--ink)}
.pie-fila p{margin:0;flex:1;min-width:240px}
`;
