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
    <div className="p-fuentes tema-natural">
      <EstiloBase />
      <style>{alcance('.p-fuentes', CSS)}</style>

      {/* Igual que en la portada: a quién llamar va primero */}
      <div className="urgente" role="region" aria-label="Emergencias">
        <div className="contenedor urgente-fila">
          <p><strong>¿Estás en peligro ahora?</strong> No esperes.</p>
          <div className="urgente-botones">
            <button type="button" className="tel tel-fuerte" onClick={() => llamar('911')}>Llamar al 911</button>
            <button type="button" className="tel" onClick={() => llamar('089')}>Denuncia anónima 089</button>
          </div>
        </div>
      </div>

      <header className="nav">
        <div className="contenedor nav-fila">
          <Logo />
          <button type="button" className="volver" onClick={volver}>← Volver</button>
        </div>
      </header>

      <main className="contenedor principal">
        <header className="encabezado entra">
          <p className="etiqueta-seccion">Información de contacto</p>
          <h1>Fuentes y avisos</h1>
          <p className="lead">
            Aquí ves de dónde salió cada teléfono, dirección y horario de la página, y cuándo lo revisamos.
            Si un dato no estaba publicado, lo dejamos como «por verificar».
          </p>
        </header>

        {error !== '' && (
          <div>
            <p className="alert" role="alert">{error}</p>
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
          </div>
        )}
        {!datos && error === '' && <p className="cargando" role="status">Cargando información...</p>}

        {datos && (
          <>
            <div className="dos-columnas primeras">
              <section className="avisos" aria-labelledby="t-avisos">
                <h2 id="t-avisos">Antes de usar estos datos</h2>
                <ul>
                  {datos.avisos.map((aviso) => <li key={aviso}>{aviso}</li>)}
                </ul>
              </section>

              <section aria-labelledby="t-fuentes">
                <h2 id="t-fuentes">Fuentes consultadas el {datos.fecha_consulta}</h2>
                <ol className="fuentes">
                  {datos.fuentes.map((fuente) => (
                    <li key={fuente.url}>
                      <span className="fuente-nombre">{fuente.nombre}</span>
                      <a href={fuente.url} target="_blank" rel="noopener noreferrer">{fuente.url}</a>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <section className="grupo" aria-labelledby="t-lineas">
              <div className="grupo-intro">
                <h2 id="t-lineas">Líneas de ayuda</h2>
                <p>Nacionales y del Estado de México.</p>
              </div>
              <div className="lista-fichas">
                {datos.lineas.map((linea) => <FichaInstitucion key={linea.clave} institucion={linea} />)}
              </div>
            </section>

            <section className="grupo" aria-labelledby="t-instituciones">
              <div className="grupo-intro">
                <h2 id="t-instituciones">Instituciones de Canalice</h2>
                <p>Son las que puedes elegir al canalizar un caso. Es una simulación: no se les envía nada.</p>
              </div>
              <div className="lista-fichas">
                {datos.instituciones.map((i) => <FichaInstitucion key={i.clave} institucion={i} />)}
              </div>
            </section>

            <section className="grupo" aria-labelledby="t-otros">
              <div className="grupo-intro">
                <h2 id="t-otros">Otros contactos</h2>
                <p>Aparecen aquí para que sepas que existen, pero no se eligen en Canalice.</p>
              </div>
              <div className="lista-fichas">
                {datos.otros.map((i) => <FichaInstitucion key={i.clave} institucion={i} />)}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="pie">
        <div className="contenedor pie-fila">
          <Logo />
          <p>
            Proyecto escolar de demostración. Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.
          </p>
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.p-fuentes{height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden}
.contenedor{width:100%;max-width:var(--ancho-pagina);margin:0 auto;padding:0 20px}
@media (min-width:760px){.contenedor{padding:0 40px}}
.logo{color:var(--tinta)}
.logo-lema{font-family:var(--letra-titulo);font-weight:600;font-size:1.2rem;letter-spacing:0}
.logo-lugar{color:var(--tinta-suave);opacity:1}

.urgente{background:var(--acento-suave);border-bottom:1px solid var(--linea)}
.urgente-fila{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 24px;padding-top:12px;padding-bottom:12px}
.urgente p{margin:0}
.urgente-botones{display:flex;flex-wrap:wrap;gap:8px}
.tel{min-height:44px;padding:8px 16px;border-radius:var(--radio);border:1.5px solid var(--acento);background:transparent;color:var(--acento);
  font:700 1rem/1.2 var(--letra-texto);cursor:pointer;transition:background-color .15s ease}
.tel:hover{background:var(--superficie)}
.tel-fuerte{background:var(--acento);color:var(--sobre-acento)}
.tel-fuerte:hover{background:var(--acento);filter:brightness(.92)}
@media (max-width:519px){.urgente-botones{width:100%}.tel{flex:1 1 140px;min-height:48px}}

.nav{border-bottom:1px solid var(--linea)}
.nav-fila{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:72px}
.volver{min-height:44px;padding:8px 14px;background:none;border:1px solid var(--linea-fuerte);border-radius:var(--radio);font:600 .95rem var(--letra-texto);color:var(--tinta);cursor:pointer}
.volver:hover{background:var(--papel-2)}

.principal{padding-top:48px;padding-bottom:80px}
@media (min-width:900px){.principal{padding-top:72px}}
.encabezado{max-width:44rem;margin-bottom:48px}

.dos-columnas{display:grid;gap:40px}
@media (min-width:900px){.dos-columnas{grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:64px;align-items:start}}
.primeras{padding-bottom:56px;border-bottom:1px solid var(--linea)}
.avisos{padding:20px 22px;background:var(--aviso-fondo);border-left:4px solid var(--aviso-borde);border-radius:var(--radio-chico)}
.avisos h2{font-size:1.3rem}
.avisos ul{margin:0;padding-left:20px;display:grid;gap:10px}
.avisos li::marker{color:var(--aviso-borde)}
.fuentes{margin:0;padding:0;list-style:none;border-top:1px solid var(--linea);counter-reset:f}
.fuentes li{display:grid;gap:2px;padding:14px 0 14px 36px;border-bottom:1px solid var(--linea);position:relative;counter-increment:f}
.fuentes li::before{content:counter(f);position:absolute;left:0;top:13px;font:500 1.15rem/1.3 var(--letra-titulo);color:var(--acento)}
.fuente-nombre{font-weight:600}
.fuentes a{font-size:.9rem;overflow-wrap:anywhere}

/* Grupos: título a la izquierda, filas a la derecha */
.grupo{display:grid;gap:20px;padding:48px 0;border-bottom:1px solid var(--linea)}
.grupo:last-child{border-bottom:0}
@media (min-width:900px){.grupo{grid-template-columns:minmax(0,3fr) minmax(0,8fr);gap:56px}}
.grupo-intro p{color:var(--tinta-suave);margin:0}
.lista-fichas{border-top:1px solid var(--linea)}

/* Las fichas aquí son filas con línea fina, no tarjetas */
.lista-fichas .ficha{margin:0;padding:20px 0;background:none;border:0;border-bottom:1px solid var(--linea);border-radius:0}
.lista-fichas .ficha-nombre{font-family:var(--letra-titulo);font-weight:600;font-size:1.15rem}
.lista-fichas .ficha-estado{display:inline-flex;align-items:center;gap:6px;padding:0;border:0;background:none;
  font:600 .85rem/1.3 var(--letra-texto);letter-spacing:0;text-transform:none}
.lista-fichas .ficha-estado::before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor}
.lista-fichas .ficha-estado.oficial{color:var(--bien);background:none}
.lista-fichas .ficha-estado.verificar{color:var(--aviso-tinta);background:none}
.lista-fichas .ficha dt{font-size:.78rem;letter-spacing:.06em;color:var(--tinta-suave)}
.lista-fichas .ficha dd{font-weight:500}

.pie{border-top:1px solid var(--linea);font-size:.92rem;color:var(--tinta-suave)}
.pie-fila{display:flex;flex-wrap:wrap;align-items:flex-start;gap:16px 40px;padding-top:28px;padding-bottom:36px}
.pie p{margin:0;flex:1;min-width:240px}

.entra{animation:entrar .5s ease-out both}
@keyframes entrar{from{transform:translateY(8px)}to{transform:none}}
`;
