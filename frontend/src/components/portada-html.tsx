'use dom';

import { useRef, type RefObject } from 'react';
import { useRouter } from 'expo-router';

import { alcance } from './alcance';
import EstiloBase from './estilo-base';
import Logo from './logo';

type Props = {
  llamar: (numero: string) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

const PASOS = [
  { nombre: 'Detecte', texto: 'Marca lo que has vivido o visto. Si una pregunta no te late, déjala en blanco.' },
  { nombre: 'Evalúe', texto: 'Con tus respuestas calculamos un nivel: bajo, medio, alto o alerta.' },
  { nombre: 'Oriente', texto: 'Te damos ideas concretas de qué hacer, según tu caso y a quién le está pasando.' },
  { nombre: 'Canalice', texto: 'Te sugerimos una institución. Tú decides si sí o si no.' },
  { nombre: 'Dé seguimiento', texto: 'Con tu folio ves en qué va tu caso y te avisamos si cambia.' },
  { nombre: 'Indicadores', texto: 'El personal ve cifras generales de la comunidad, nunca nombres.' },
];

const LINEAS = [
  { numero: '911', marcar: '911', nombre: 'Emergencias', texto: 'Si tú u otra persona están en peligro ahora.' },
  { numero: '089', marcar: '089', nombre: 'Denuncia anónima', texto: 'Para avisar de algo sin dar tu nombre.' },
  { numero: '800 911 2000', marcar: '8009112000', nombre: 'Línea de la Vida', texto: 'Para hablar con alguien y recibir orientación.' },
];

// Ilustración principal: un camino que sube hacia una casa, con el escudo del logo. Trazo a mano, sin personas.
function Camino() {
  return (
    <svg className="ilustracion" viewBox="0 0 360 300" aria-hidden="true" focusable="false">
      <circle className="sol" cx="278" cy="62" r="26" />
      <path className="cerro" d="M0 214 C60 186 104 176 160 188 C214 200 262 170 360 150" />
      <path className="cerro tenue" d="M0 246 C80 228 150 232 214 242 C268 250 316 238 360 226" />
      <path className="camino" d="M70 300 C92 268 150 262 168 240 C186 218 150 206 176 190 C196 178 222 182 236 170" />
      <path className="camino-borde" d="M112 300 C132 274 182 268 196 244 C210 222 180 210 198 196 C212 186 232 188 244 176" />
      <g className="casa">
        <path d="M226 168 L246 150 L266 168" />
        <path d="M230 165 V190 H262 V165" />
        <path d="M242 190 V177 H250 V190" />
      </g>
      <g className="escudo" transform="translate(52 72)">
        <path d="M30 2 L54 11 V30 C54 47 44 58 30 64 C16 58 6 47 6 30 V11 Z" />
        <path className="corazon" d="M30 46 C21 39.5 17.5 35 17.5 30 C17.5 26.4 20.2 23.8 23.6 23.8 C26.2 23.8 28.4 25.3 30 27.6 C31.6 25.3 33.8 23.8 36.4 23.8 C39.8 23.8 42.5 26.4 42.5 30 C42.5 35 39 39.5 30 46 Z" />
      </g>
      <path className="pasto" d="M300 214 q3 -10 6 0 M310 210 q3 -12 6 0 M40 236 q3 -10 6 0 M50 233 q3 -12 6 0" />
    </svg>
  );
}

// Dibujos pequeños de trazo suave para "Lo que cuidamos"
function Manos() {
  return (
    <svg className="dibujo" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M8 34 C8 46 18 54 32 54 C46 54 56 46 56 34" />
      <path d="M8 34 C12 32 16 33 19 37 M56 34 C52 32 48 33 45 37" />
      <path className="relleno" d="M32 40 C26 35.5 23.5 32.5 23.5 29.5 C23.5 27 25.4 25.2 27.7 25.2 C29.5 25.2 31 26.2 32 27.8 C33 26.2 34.5 25.2 36.3 25.2 C38.6 25.2 40.5 27 40.5 29.5 C40.5 32.5 38 35.5 32 40 Z" />
    </svg>
  );
}

function Escudo() {
  return (
    <svg className="dibujo" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M32 6 L52 14 V30 C52 44 43 53 32 58 C21 53 12 44 12 30 V14 Z" />
      <path d="M24 31 L30 37 L41 25" />
    </svg>
  );
}

function Casa() {
  return (
    <svg className="dibujo" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M8 30 L32 10 L56 30" />
      <path d="M14 26 V54 H50 V26" />
      <path d="M27 54 V40 H37 V54" />
      <path d="M41 20 V12 H47 V25" />
    </svg>
  );
}

export default function PortadaHTML({ llamar }: Props) {
  const router = useRouter();
  const comoFunciona = useRef<HTMLElement>(null);
  const lineas = useRef<HTMLElement>(null);

  const ir = (seccion: RefObject<HTMLElement | null>) =>
    seccion.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="portada tema-natural">
      <EstiloBase />
      <style>{alcance('.portada', CSS)}</style>

      {/* Lo primero que se ve: a quién llamar si hay peligro */}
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
          <nav className="nav-enlaces" aria-label="Secciones">
            <button type="button" onClick={() => ir(comoFunciona)}>Cómo funciona</button>
            <button type="button" onClick={() => ir(lineas)}>Líneas de ayuda</button>
            <button type="button" onClick={() => router.push('/fuentes')}>Fuentes</button>
          </nav>
          <div className="nav-acciones">
            <button type="button" className="nav-entrar" onClick={() => router.push('/iniciar-sesion')}>Entrar</button>
            <button type="button" className="btn sec nav-cuenta" onClick={() => router.push('/registro')}>Crear cuenta</button>
          </div>
        </div>
      </header>

      <main>
        <section className="contenedor hero">
          <div className="hero-texto entra">
            <p className="etiqueta-seccion">Chimalhuacán · proyecto escolar</p>
            <h1>Si algo no se siente bien, aquí puedes empezar a ponerlo en palabras.</h1>
            <p className="lead">
              Responde unas preguntas sobre lo que vives tú o lo que ves en alguien cercano.
              Te decimos qué tan serio puede ser, qué puedes hacer y a dónde acudir.
            </p>
            <div className="hero-acciones">
              <button type="button" className="btn" onClick={() => router.push('/registro')}>Empezar ahora</button>
              <button type="button" className="enlace" onClick={() => router.push('/iniciar-sesion')}>Ya tengo cuenta, entrar</button>
            </div>
            <p className="hero-nota">
              Es un proyecto escolar de demostración: lo que escribas no llega a ninguna institución real.
            </p>
          </div>
          <figure className="hero-dibujo">
            <Camino />
          </figure>
        </section>

        <section className="seccion" ref={comoFunciona} aria-labelledby="t-pasos">
          <div className="contenedor dos-columnas">
            <div className="columna-intro">
              <p className="etiqueta-seccion">Cómo funciona</p>
              <h2 id="t-pasos">Seis pasos, a tu ritmo</h2>
              <p>Puedes detenerte cuando quieras. Nada se manda a nadie sin que tú lo confirmes.</p>
            </div>
            <ol className="pasos">
              {PASOS.map((paso, i) => (
                <li key={paso.nombre}>
                  <span className="paso-num" aria-hidden="true">{i + 1}</span>
                  <div>
                    <h3>{paso.nombre}</h3>
                    <p>{paso.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="seccion seccion-papel" aria-labelledby="t-cuidamos">
          <div className="contenedor cuidamos">
            <div className="cuidamos-intro">
              <p className="etiqueta-seccion">Lo que cuidamos</p>
              <h2 id="t-cuidamos">Hablar de esto no es fácil</h2>
              <p>Por eso pedimos solo lo necesario y te dejamos decidir en cada paso.</p>
            </div>
            <div className="cuidamos-lista">
              <div className="cuidado">
                <Manos />
                <div>
                  <h3>Tú decides</h3>
                  <p>Nada se canaliza sin tu permiso. Puedes decir que no y volver después.</p>
                </div>
              </div>
              <div className="cuidado">
                <Escudo />
                <div>
                  <h3>Tu privacidad va primero</h3>
                  <p>Si en una colonia hay de 1 a 4 casos, solo se muestra «menos de 5», para que nadie pueda saber quién eres.</p>
                </div>
              </div>
              <div className="cuidado">
                <Casa />
                <div>
                  <h3>Datos con fuente</h3>
                  <p>Cada teléfono dice de dónde salió y cuándo lo revisamos. Lo que no encontramos publicado dice «por verificar».</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="seccion" ref={lineas} aria-labelledby="t-lineas">
          <div className="contenedor dos-columnas">
            <div className="columna-intro">
              <p className="etiqueta-seccion">Líneas de ayuda</p>
              <h2 id="t-lineas">Si necesitas hablar con alguien hoy</h2>
              <p>
                Los teléfonos pueden cambiar; verifica antes de usarlos.{' '}
                <button type="button" className="enlace" onClick={() => router.push('/fuentes')}>Ver fuentes y avisos</button>
              </p>
            </div>
            <ul className="lineas">
              {LINEAS.map((l) => (
                <li key={l.marcar}>
                  <div>
                    <h3>{l.nombre}</h3>
                    <p>{l.texto}</p>
                  </div>
                  <button type="button" className="tel-linea" onClick={() => llamar(l.marcar)} aria-label={`Llamar a ${l.nombre}, ${l.numero}`}>
                    {l.numero}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="seccion cierre">
          <div className="contenedor">
            <h2>Cuando quieras, empieza por el paso 1.</h2>
            <p>Crear tu cuenta toma un minuto. Usamos tus datos solo para que entres y veas cómo va tu caso.</p>
            <div className="hero-acciones">
              <button type="button" className="btn" onClick={() => router.push('/registro')}>Crear cuenta</button>
              <button type="button" className="enlace" onClick={() => router.push('/iniciar-sesion')}>Ya tengo cuenta, entrar</button>
            </div>
          </div>
        </section>
      </main>

      <footer className="pie">
        <div className="contenedor pie-fila">
          <Logo />
          <p>
            Proyecto escolar de demostración del CECyTEM, Técnico en Programación, grupo 512.
            Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.{' '}
            <button type="button" className="enlace" onClick={() => router.push('/fuentes')}>Fuentes y avisos</button>
          </p>
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.portada{height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden;scroll-behavior:smooth}
.contenedor{width:100%;max-width:var(--ancho-pagina);margin:0 auto;padding:0 20px}
@media (min-width:760px){.contenedor{padding:0 40px}}
.logo{color:var(--tinta)}
.logo-lema{font-family:var(--letra-titulo);font-weight:600;font-size:1.2rem;letter-spacing:0}
.logo-lugar{color:var(--tinta-suave);opacity:1}

/* Emergencias: la franja más visible de la página */
.urgente{background:var(--acento-suave);border-bottom:1px solid var(--linea)}
.urgente-fila{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 24px;padding-top:12px;padding-bottom:12px}
.urgente p{margin:0;font-size:1rem}
.urgente-botones{display:flex;flex-wrap:wrap;gap:8px}
.tel{min-height:44px;padding:8px 16px;border-radius:var(--radio);border:1.5px solid var(--acento);background:transparent;color:var(--acento);
  font:700 1rem/1.2 var(--letra-texto);cursor:pointer;transition:background-color .15s ease}
.tel:hover{background:var(--superficie)}
.tel-fuerte{background:var(--acento);color:var(--sobre-acento)}
.tel-fuerte:hover{background:var(--acento);filter:brightness(.92)}
@media (max-width:519px){.urgente-botones{width:100%}.tel{flex:1 1 140px;min-height:48px}}

/* Barra de navegación sencilla, con línea fina */
.nav{border-bottom:1px solid var(--linea)}
.nav-fila{display:flex;align-items:center;gap:16px;min-height:72px}
.nav-enlaces{display:none;gap:4px;margin-left:auto}
.nav-enlaces button,.nav-entrar{background:none;border:0;padding:8px 10px;font:500 .98rem var(--letra-texto);color:var(--tinta);cursor:pointer;border-radius:var(--radio-chico)}
.nav-enlaces button:hover,.nav-entrar:hover{text-decoration:underline;text-underline-offset:4px}
.nav-acciones{display:flex;align-items:center;gap:8px;margin-left:auto}
.nav-cuenta{min-height:44px;padding:8px 16px;font-size:.95rem}
@media (min-width:900px){.nav-enlaces{display:flex}.nav-acciones{margin-left:16px;padding-left:16px;border-left:1px solid var(--linea)}}
@media (max-width:399px){.nav-cuenta{display:none}}

/* Portada principal: texto a la izquierda, dibujo a la derecha, columnas distintas */
.hero{display:grid;gap:32px;padding-top:56px;padding-bottom:72px;align-items:center}
@media (min-width:900px){.hero{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:56px;padding-top:88px;padding-bottom:104px}}
.hero h1{max-width:20ch}
.hero-acciones{display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;margin:28px 0 0}
.hero-acciones .enlace{font-size:1rem;font-weight:600}
@media (max-width:519px){.hero-acciones .btn{width:100%}}
.hero-nota{margin:24px 0 0;font-size:.92rem;color:var(--tinta-suave);padding-left:14px;border-left:2px solid var(--linea-fuerte)}
.hero-dibujo{margin:0;max-width:420px;justify-self:center;width:100%}
@media (max-width:899px){.hero-dibujo{max-width:260px;justify-self:start}}
.ilustracion{display:block;width:100%;height:auto;fill:none;stroke-linecap:round;stroke-linejoin:round}
.ilustracion .sol{fill:var(--acento-suave);stroke:var(--acento);stroke-width:1.5}
.ilustracion .cerro{stroke:var(--tinta-suave);stroke-width:1.6}
.ilustracion .cerro.tenue{stroke:var(--linea-fuerte);stroke-width:1.3}
.ilustracion .camino,.ilustracion .camino-borde{stroke:var(--principal);stroke-width:1.8}
.ilustracion .camino-borde{stroke-dasharray:2 7}
.ilustracion .casa path{stroke:var(--tinta);stroke-width:1.8}
.ilustracion .escudo path{stroke:var(--principal);stroke-width:2}
.ilustracion .escudo .corazon{fill:var(--acento);stroke:none}
.ilustracion .pasto{stroke:var(--principal);stroke-width:1.4}

/* Secciones: ritmo distinto, divisores finos en vez de tarjetas */
.seccion{padding:64px 0;border-top:1px solid var(--linea)}
@media (min-width:900px){.seccion{padding:88px 0}}
.seccion-papel{background:var(--papel-2)}
.dos-columnas{display:grid;gap:32px}
@media (min-width:900px){.dos-columnas{grid-template-columns:minmax(0,4fr) minmax(0,7fr);gap:72px;align-items:start}}
.columna-intro p{color:var(--tinta-suave)}
.columna-intro .enlace{font-weight:600}

.pasos{list-style:none;margin:0;padding:0;border-top:1px solid var(--linea)}
.pasos li{display:grid;grid-template-columns:44px 1fr;gap:8px 16px;padding:20px 0;border-bottom:1px solid var(--linea)}
.paso-num{font:500 1.6rem/1.1 var(--letra-titulo);color:var(--acento)}
.pasos h3{margin:2px 0 4px}
.pasos p{margin:0;color:var(--tinta-suave)}

.cuidamos{display:grid;gap:36px}
@media (min-width:900px){.cuidamos{grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:72px}}
.cuidamos-intro{align-self:start}
@media (min-width:900px){.cuidamos-intro{padding-top:8px}}
.cuidamos-intro p{color:var(--tinta-suave);font-size:1.08rem}
.cuidamos-lista{display:grid;gap:0}
.cuidado{display:grid;grid-template-columns:56px 1fr;gap:18px;padding:22px 0;border-bottom:1px solid var(--linea)}
.cuidado:first-child{padding-top:0}
.cuidado:last-child{border-bottom:0;padding-bottom:0}
.cuidado p{margin:0;color:var(--tinta-suave)}
.dibujo{width:56px;height:56px;fill:none;stroke:var(--principal);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dibujo .relleno{fill:var(--acento);stroke:none}

.lineas{list-style:none;margin:0;padding:0;border-top:1px solid var(--linea)}
.lineas li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 24px;padding:20px 0;border-bottom:1px solid var(--linea)}
.lineas h3{margin:0 0 2px}
.lineas p{margin:0;color:var(--tinta-suave)}
.tel-linea{min-height:52px;min-width:150px;padding:10px 18px;border-radius:var(--radio);border:1.5px solid var(--principal);background:var(--superficie);
  color:var(--principal);font:600 1.3rem/1.1 var(--letra-titulo);cursor:pointer;transition:background-color .15s ease}
.tel-linea:hover{background:var(--principal-suave)}
.lineas li:first-child .tel-linea{background:var(--acento);border-color:var(--acento);color:var(--sobre-acento)}
@media (max-width:519px){.tel-linea{width:100%}}

.cierre h2{max-width:24ch}
.cierre p{color:var(--tinta-suave)}

.pie{border-top:1px solid var(--linea);font-size:.92rem;color:var(--tinta-suave)}
.pie-fila{display:flex;flex-wrap:wrap;align-items:flex-start;gap:16px 40px;padding-top:28px;padding-bottom:36px}
.pie p{margin:0;flex:1;min-width:240px}

/* Una sola animación suave al entrar; se desactiva con "reducir movimiento" (ver estilo-base) */
.entra{animation:entrar .5s ease-out both}
@keyframes entrar{from{transform:translateY(8px)}to{transform:none}}
`;
