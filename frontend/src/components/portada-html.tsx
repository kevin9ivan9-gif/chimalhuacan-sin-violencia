'use dom';

import { useRef, type RefObject } from 'react';
import { useRouter } from 'expo-router';

import { alcance } from './alcance';
import BarraSuperior from './barra-superior';
import EstiloBase from './estilo-base';
import { Amanecer, Brote, IconoPaso } from './ilustraciones';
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
    <div className="portada">
      <EstiloBase />
      <style>{alcance('.portada', CSS)}</style>

      {/* Barra fija: a quién llamar si hay peligro, y el menú */}
      <BarraSuperior llamar={llamar}>
        <nav className="nav-enlaces" aria-label="Secciones">
          <button type="button" onClick={() => ir(comoFunciona)}>Cómo funciona</button>
          <button type="button" onClick={() => ir(lineas)}>Líneas de ayuda</button>
          <button type="button" onClick={() => router.push('/fuentes')}>Fuentes</button>
        </nav>
        <button type="button" className="nav-entrar" onClick={() => router.push('/iniciar-sesion')}>Entrar</button>
        <button type="button" className="btn sec nav-cuenta" onClick={() => router.push('/registro')}>Crear cuenta</button>
      </BarraSuperior>

      <main>
        <section className="hero-zona">
          {/* Fondo: dos brillos y curvas de nivel del cerro, todo decorativo y sin imágenes */}
          <div className="hero-fondo" aria-hidden="true">
            <svg className="curvas" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" focusable="false">
              <path d="M-20 420 C200 340 380 380 560 330 C760 274 900 330 1220 250" />
              <path d="M-20 460 C220 390 400 420 580 376 C780 326 940 372 1220 300" />
              <path d="M-20 500 C240 440 420 462 600 422 C800 378 980 414 1220 350" />
              <path d="M-20 120 C180 160 360 90 560 130 C760 170 960 80 1220 120" />
            </svg>
          </div>
          <div className="contenedor hero">
            <div className="hero-texto entra">
              <p className="chip"><span className="chip-punto" aria-hidden="true" />Chimalhuacán · proyecto escolar</p>
              <h1>Si algo no se siente bien, aquí puedes empezar a <span className="resalta">ponerlo en palabras</span>.</h1>
              <p className="lead">
                Responde unas preguntas sobre lo que vives tú o lo que ves en alguien cercano.
                Te decimos qué tan serio puede ser, qué puedes hacer y a dónde acudir.
              </p>
              <div className="hero-acciones">
                <button type="button" className="btn btn-grande" onClick={() => router.push('/registro')}>
                  Empezar ahora <span className="flecha" aria-hidden="true">→</span>
                </button>
                <button type="button" className="enlace" onClick={() => router.push('/iniciar-sesion')}>Ya tengo cuenta, entrar</button>
              </div>
              <p className="hero-nota">
                Es un proyecto escolar de demostración: lo que escribas no llega a ninguna institución real.
              </p>
            </div>
            <div className="hero-visual entra-tarde">
              <div className="flota"><Amanecer /></div>
              <p className="globo globo-arriba" aria-hidden="true"><span className="globo-check">✓</span>Tú decides en cada paso</p>
              <p className="globo globo-abajo" aria-hidden="true"><span className="globo-num">1</span>Empieza por Detecte</p>
            </div>
          </div>
          <div className="contenedor">
            <ul className="hero-datos" aria-label="En resumen">
              <li><strong>6 pasos</strong><span>a tu ritmo, puedes detenerte</span></li>
              <li><strong>Tú decides</strong><span>nada se canaliza sin tu permiso</span></li>
              <li><strong>«menos de 5»</strong><span>las cifras nunca muestran nombres</span></li>
            </ul>
          </div>
        </section>

        <section className="seccion" ref={comoFunciona} aria-labelledby="t-pasos">
          <div className="contenedor">
            <div className="encabezado revela">
              <p className="etiqueta-seccion">Cómo funciona</p>
              <h2 id="t-pasos">Seis pasos, a tu ritmo</h2>
              <p>Puedes detenerte cuando quieras. Nada se manda a nadie sin que tú lo confirmes.</p>
            </div>
            <ol className="pasos">
              {PASOS.map((paso, i) => (
                <li key={paso.nombre} className="card tarjeta-viva paso revela">
                  <div className="paso-cabeza">
                    <span className="paso-icono"><IconoPaso numero={i + 1} /></span>
                    <span className="paso-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3><span className="visualmente-oculto">Paso {i + 1}: </span>{paso.nombre}</h3>
                  <p>{paso.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="seccion seccion-papel" aria-labelledby="t-cuidamos">
          <div className="contenedor">
            <div className="encabezado revela">
              <p className="etiqueta-seccion">Lo que cuidamos</p>
              <h2 id="t-cuidamos">Hablar de esto no es fácil</h2>
              <p>Por eso pedimos solo lo necesario y te dejamos decidir en cada paso.</p>
            </div>
            <div className="cuidamos-lista">
              <div className="card tarjeta-viva cuidado revela">
                <span className="cuidado-icono"><Manos /></span>
                <h3>Tú decides</h3>
                <p>Nada se canaliza sin tu permiso. Puedes decir que no y volver después.</p>
              </div>
              <div className="card tarjeta-viva cuidado revela">
                <span className="cuidado-icono"><Escudo /></span>
                <h3>Tu privacidad va primero</h3>
                <p>Si en una colonia hay de 1 a 4 casos, solo se muestra «menos de 5», para que nadie pueda saber quién eres.</p>
              </div>
              <div className="card tarjeta-viva cuidado revela">
                <span className="cuidado-icono"><Casa /></span>
                <h3>Datos con fuente</h3>
                <p>Cada teléfono dice de dónde salió y cuándo lo revisamos. Lo que no encontramos publicado dice «por verificar».</p>
              </div>
            </div>
          </div>
        </section>

        <section className="seccion" ref={lineas} aria-labelledby="t-lineas">
          <div className="contenedor">
            <div className="encabezado revela">
              <p className="etiqueta-seccion">Líneas de ayuda</p>
              <h2 id="t-lineas">Si necesitas hablar con alguien hoy</h2>
              <p>
                Los teléfonos pueden cambiar; verifica antes de usarlos.{' '}
                <button type="button" className="enlace" onClick={() => router.push('/fuentes')}>Ver fuentes y avisos</button>
              </p>
            </div>
            <ul className="lineas">
              {LINEAS.map((l, i) => (
                <li key={l.marcar} className={i === 0 ? 'card tarjeta-viva linea linea-urgente revela' : 'card tarjeta-viva linea revela'}>
                  <h3>{l.nombre}</h3>
                  <p>{l.texto}</p>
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
            <div className="cierre-banda revela">
              <div>
                <h2>Cuando quieras, empieza por el paso 1.</h2>
                <p>Crear tu cuenta toma un minuto. Usamos tus datos solo para que entres y veas cómo va tu caso.</p>
                <div className="hero-acciones">
                  <button type="button" className="btn" onClick={() => router.push('/registro')}>Crear cuenta</button>
                  <button type="button" className="enlace" onClick={() => router.push('/iniciar-sesion')}>Ya tengo cuenta, entrar</button>
                </div>
              </div>
              <div className="cierre-dibujo" aria-hidden="true"><Brote /></div>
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
.contenedor{width:100%;max-width:var(--ancho-pagina);margin:0 auto;padding:0 20px;position:relative}
@media (min-width:760px){.contenedor{padding:0 40px}}

/* Enlaces de la barra (los de secciones solo en pantallas anchas) */
.nav-enlaces{display:none;gap:2px;margin-right:8px}
.nav-enlaces button,.nav-entrar{min-height:44px;background:none;border:0;padding:8px 10px;font:500 .98rem var(--letra-texto);color:var(--tinta);cursor:pointer;border-radius:var(--radio-chico)}
.nav-enlaces button:hover,.nav-entrar:hover{color:var(--titulo);text-decoration:underline;text-underline-offset:4px}
.nav-cuenta{min-height:44px;padding:8px 16px;font-size:.95rem}
@media (min-width:960px){.nav-enlaces{display:flex;padding-right:12px;border-right:1px solid var(--linea)}}
@media (max-width:399px){.nav-cuenta{display:none}}
section[aria-labelledby]{scroll-margin-top:var(--alto-barra)}

/* Portada principal */
.hero-zona{position:relative;overflow:hidden;padding-bottom:56px}
.hero-fondo{position:absolute;inset:0;pointer-events:none}
.hero-fondo::before,.hero-fondo::after{content:"";position:absolute;border-radius:50%}
.hero-fondo::before{width:760px;height:560px;right:-180px;top:-120px;background:radial-gradient(closest-side,var(--brillo-principal),transparent)}
.hero-fondo::after{width:620px;height:460px;left:-220px;top:40px;background:radial-gradient(closest-side,var(--brillo-acento),transparent)}
.curvas{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--linea);stroke-width:1.2;opacity:.8}
.hero{display:grid;gap:40px;padding-top:48px;padding-bottom:40px;align-items:center}
@media (min-width:900px){.hero{grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:48px;padding-top:80px;padding-bottom:56px}}
.chip{display:inline-flex;align-items:center;gap:10px;margin:0 0 22px;padding:6px 14px 6px 10px;border:1px solid var(--linea-fuerte);border-radius:999px;
  background:rgba(42,36,30,.7);font:600 .8rem/1.3 var(--letra-texto);letter-spacing:.1em;text-transform:uppercase;color:var(--acento)}
.chip-punto{width:8px;height:8px;border-radius:50%;background:var(--principal);box-shadow:0 0 0 4px var(--brillo-principal)}
.hero h1{max-width:18ch;font-size:clamp(2.4rem,1.6rem + 3.2vw,4rem);line-height:1.04;letter-spacing:-.02em;font-weight:500}
/* Subrayado a mano alzada en coral, dibujado con SVG en el mismo CSS */
.resalta{color:var(--principal);background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 12' preserveAspectRatio='none'%3E%3Cpath d='M2 9 C40 3 90 2 198 6' fill='none' stroke='%23E59C7E' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat 0 100%/100% .28em;padding-bottom:.08em}
.hero .lead{font-size:clamp(1.08rem,1rem + .35vw,1.25rem);max-width:52ch}
.hero-acciones{display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;margin:30px 0 0}
.hero-acciones .enlace{font-size:1rem;font-weight:600}
.btn-grande{min-height:58px;padding:14px 30px;font-size:1.08rem}
.flecha{display:inline-block;transition:transform .25s var(--curva)}
.btn:hover .flecha{transform:translateX(4px)}
@media (max-width:519px){.hero-acciones .btn{width:100%}}
.hero-nota{margin:26px 0 0;font-size:.92rem;color:var(--tinta-suave);padding-left:14px;border-left:2px solid var(--linea-fuerte);max-width:52ch}
.hero-visual{position:relative;justify-self:center;width:100%;max-width:460px}
@media (max-width:899px){.hero-visual{max-width:360px}}
.globo{position:absolute;display:flex;align-items:center;gap:10px;margin:0;padding:10px 16px 10px 10px;border-radius:999px;border:1px solid var(--linea-fuerte);
  background:rgba(42,36,30,.92);box-shadow:0 18px 40px -22px rgba(0,0,0,.9);font:600 .9rem var(--letra-texto);color:var(--titulo);white-space:nowrap}
.globo-check,.globo-num{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-size:.85rem}
.globo-check{background:var(--principal);color:var(--sobre-principal)}
.globo-num{background:var(--acento);color:var(--sobre-acento);font-family:var(--letra-titulo)}
.globo-arriba{top:6%;right:-4%}
.globo-abajo{bottom:8%;left:-6%}
@media (max-width:519px){.globo{font-size:.82rem;padding:8px 12px 8px 8px}.globo-arriba{right:0}.globo-abajo{left:0}}
@media (prefers-reduced-motion:no-preference){
  .globo-arriba{animation:flotar 6s ease-in-out infinite}
  .globo-abajo{animation:flotar 7s ease-in-out -2s infinite}
}
.hero-datos{list-style:none;margin:0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.hero-datos li{display:grid;gap:2px;padding:16px 18px;border:1px solid var(--linea);border-radius:calc(var(--radio) + 4px);background:rgba(36,32,27,.75)}
.hero-datos strong{font:500 1.35rem/1.2 var(--letra-titulo);color:var(--titulo)}
.hero-datos span{font-size:.95rem;color:var(--tinta-suave)}

/* Secciones */
.seccion{padding:72px 0;border-top:1px solid var(--linea)}
@media (min-width:900px){.seccion{padding:104px 0}}
.seccion-papel{background:linear-gradient(180deg,var(--papel-2),var(--papel))}
.encabezado{max-width:60ch;margin-bottom:36px}
.encabezado p{color:var(--tinta-suave);font-size:1.08rem}
.encabezado .enlace{font-weight:600}
.encabezado h2{font-size:clamp(1.9rem,1.4rem + 1.6vw,2.7rem)}

/* Seis pasos en tarjetas */
.pasos{list-style:none;margin:0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.paso{display:grid;align-content:start;gap:8px}
.paso-cabeza{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.paso-icono{display:grid;place-items:center;width:58px;height:58px;border-radius:16px;background:var(--papel-2);border:1px solid var(--linea);transition:border-color .25s ease,box-shadow .25s ease}
.paso-icono .ilus{width:40px;height:40px}
.paso:hover .paso-icono{border-color:var(--borde-vivo);box-shadow:0 0 0 5px var(--brillo-principal)}
.paso-num{font:500 2.4rem/1 var(--letra-titulo);color:transparent;-webkit-text-stroke:1px var(--linea-fuerte);transition:-webkit-text-stroke-color .25s ease}
.paso:hover .paso-num{-webkit-text-stroke-color:var(--acento)}
.paso h3{margin:0;font-size:1.25rem}
.paso p{margin:0;color:var(--tinta-suave)}

/* Lo que cuidamos */
.cuidamos-lista{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}
.cuidado{display:grid;align-content:start;gap:8px}
.cuidado-icono{display:grid;place-items:center;width:72px;height:72px;border-radius:50%;margin-bottom:10px;background:radial-gradient(closest-side,var(--brillo-principal),transparent),var(--papel-2);border:1px solid var(--linea)}
.cuidado h3{margin:0;font-size:1.25rem}
.cuidado p{margin:0;color:var(--tinta-suave)}
.dibujo{width:44px;height:44px;fill:none;stroke:var(--principal);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dibujo .relleno{fill:var(--acento);stroke:none}

/* Líneas de ayuda en tarjetas; el 911 resalta en coral */
.lineas{list-style:none;margin:0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}
.linea{display:grid;align-content:start;gap:6px}
.linea h3{margin:0;font-size:1.25rem}
.linea p{margin:0 0 14px;color:var(--tinta-suave)}
.linea-urgente{border-color:rgba(229,156,126,.55);background:linear-gradient(160deg,var(--acento-suave),var(--superficie) 70%)}
.tel-linea{align-self:end;min-height:56px;width:100%;padding:10px 18px;border-radius:var(--radio);border:1.5px solid var(--principal);background:var(--papel-2);
  color:var(--principal);font:600 1.45rem/1.1 var(--letra-titulo);letter-spacing:.02em;cursor:pointer;transition:background-color .2s ease,transform .2s var(--curva)}
.tel-linea:hover{background:var(--principal-suave);transform:translateY(-1px)}
.linea-urgente .tel-linea{background:var(--acento);border-color:var(--acento);color:var(--sobre-acento)}
.linea-urgente .tel-linea:hover{background:var(--acento-hover)}

/* Cierre: banda con borde en degradado verde agua a coral */
.cierre{padding-top:24px}
.cierre-banda{display:grid;gap:24px;align-items:center;padding:clamp(28px,5vw,56px);border-radius:24px;border:1px solid transparent;
  background:linear-gradient(140deg,var(--superficie),var(--papel-2)) padding-box,linear-gradient(120deg,var(--principal),var(--acento)) border-box;box-shadow:var(--sombra-tarjeta)}
@media (min-width:760px){.cierre-banda{grid-template-columns:minmax(0,3fr) minmax(0,1.2fr)}}
.cierre h2{max-width:22ch;font-size:clamp(1.9rem,1.4rem + 1.6vw,2.7rem)}
.cierre p{color:var(--tinta-suave)}
.cierre-dibujo{max-width:260px;justify-self:center;width:100%}
@media (max-width:759px){.cierre-dibujo{display:none}}

.pie{border-top:1px solid var(--linea);font-size:.92rem;color:var(--tinta-suave);background:linear-gradient(180deg,var(--papel-2),var(--papel))}
.pie-fila{display:flex;flex-wrap:wrap;align-items:flex-start;gap:16px 40px;padding-top:28px;padding-bottom:36px}
.pie p{margin:0;flex:1;min-width:240px}

/* Entrada suave del texto y, un poco después, de la ilustración; se desactiva con "reducir movimiento" */
.entra{animation:entrar .6s var(--curva) both}
.entra-tarde{animation:entrar .8s var(--curva) .15s both}
@keyframes entrar{from{transform:translateY(14px)}to{transform:none}}
`;
