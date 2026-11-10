'use dom';

import { useRef, type RefObject } from 'react';
import { useRouter } from 'expo-router';

import EstiloBase from './estilo-base';
import Logo from './logo';
import { alcance } from './alcance';

type Props = {
  llamar: (numero: string) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

// Íconos de línea dibujados aquí mismo (sin imágenes externas). Usan currentColor.
const ICONOS: Record<string, string> = {
  detecte: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4.35-4.35',
  evalue: 'M4 19a8 8 0 1 1 16 0M12 19l4-6M4 19h16',
  oriente: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3.5 5.5-2 5-5 2 2-5 5-2Z',
  canalice: 'M5 12h11M12 6l6 6-6 6',
  seguimiento: 'M4 6h16M4 12h10M4 18h7M18 15l2 2 3-4',
  indicadores: 'M5 20V11M11 20V5M17 20v-7M3 20h18',
  candado: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  mano: 'M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  tel: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z',
};

function Icono({ nombre }: { nombre: string }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={ICONOS[nombre]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const PASOS = [
  { icono: 'detecte', nombre: 'Detecte', texto: 'Responde el violentómetro y unas preguntas breves sobre lo que pasa.' },
  { icono: 'evalue', nombre: 'Evalúe', texto: 'La página calcula un nivel de riesgo: bajo, medio, alto o alerta.' },
  { icono: 'oriente', nombre: 'Oriente', texto: 'Recibe recomendaciones según tu caso y a quién le está pasando.' },
  { icono: 'canalice', nombre: 'Canalice', texto: 'Se sugiere una institución. Tú decides si estás de acuerdo.' },
  { icono: 'seguimiento', nombre: 'Dé seguimiento', texto: 'Consulta con tu folio en qué estado va tu caso y recibe avisos.' },
  { icono: 'indicadores', nombre: 'Indicadores', texto: 'El personal ve cifras agregadas que protegen la privacidad.' },
];

const PRINCIPIOS = [
  { icono: 'mano', titulo: 'Tú decides', texto: 'Ningún caso se canaliza sin que la persona lo confirme. Puedes decir que no y regresar después.' },
  { icono: 'candado', titulo: 'Privacidad primero', texto: 'Las cifras de 1 a 4 casos se muestran como «menos de 5» para que nadie pueda ser identificado.' },
  { icono: 'doc', titulo: 'Datos con fuente', texto: 'Cada teléfono y estadística muestra su fuente y la fecha de consulta. Lo que no está publicado dice «por verificar».' },
];

const LINEAS = [
  { numero: '911', marcar: '911', nombre: 'Emergencias', texto: 'Si tú u otra persona están en peligro ahora.' },
  { numero: '089', marcar: '089', nombre: 'Denuncia anónima', texto: 'Para denunciar sin dar tu nombre.' },
  { numero: '800 911 2000', marcar: '8009112000', nombre: 'Línea de la Vida', texto: 'Para hablar con alguien y recibir orientación.' },
];

export default function PortadaHTML({ llamar }: Props) {
  const router = useRouter();
  const comoFunciona = useRef<HTMLElement>(null);
  const lineas = useRef<HTMLElement>(null);

  const ir = (seccion: RefObject<HTMLElement | null>) =>
    seccion.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="portada">
      <EstiloBase />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
      />
      <style>{alcance('.portada', CSS)}</style>

      {/* Barra superior */}
      <header className="nav">
        <div className="contenedor nav-fila">
          <Logo />
          <nav className="nav-enlaces" aria-label="Secciones">
            <button type="button" onClick={() => ir(comoFunciona)}>Cómo funciona</button>
            <button type="button" onClick={() => ir(lineas)}>Líneas de ayuda</button>
            <button type="button" onClick={() => router.push('/fuentes')}>Fuentes</button>
          </nav>
          <div className="nav-acciones">
            <button type="button" className="b b-fantasma" onClick={() => router.push('/iniciar-sesion')}>Iniciar sesión</button>
            <button type="button" className="b b-claro" onClick={() => router.push('/registro')}>Crear cuenta</button>
          </div>
        </div>
      </header>

      {/* Portada principal */}
      <section className="hero">
        <div className="hero-fondo" aria-hidden="true">
          <span className="luz luz-1" />
          <span className="luz luz-2" />
          <span className="rejilla" />
        </div>

        <div className="contenedor hero-fila">
          <div className="hero-texto">
            <p className="insignia sube">
              <span className="punto" aria-hidden="true" />
              Proyecto escolar de demostración · CECyTEM
            </p>
            <h1 className="sube d1">
              Detectar a tiempo <span className="degradado">también es cuidar.</span>
            </h1>
            <p className="hero-lead sube d2">
              Una guía en 6 pasos para reconocer señales de violencia en Chimalhuacán, saber qué hacer
              y dar seguimiento a cada caso.
            </p>
            <div className="hero-cta sube d3">
              <button type="button" className="b b-principal b-grande" onClick={() => router.push('/registro')}>
                Comenzar ahora <span aria-hidden="true">→</span>
              </button>
              <button type="button" className="b b-contorno b-grande" onClick={() => router.push('/iniciar-sesion')}>
                Ya tengo cuenta
              </button>
            </div>
            <p className="hero-sos sube d4">
              <span className="sos-icono" aria-hidden="true">!</span>
              <span>
                ¿Estás en peligro ahora? Llama al{' '}
                <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>
                {' '}· Denuncia anónima al{' '}
                <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>
              </span>
            </p>
          </div>

          {/* Vista ilustrativa de la app: no son datos reales */}
          <div className="hero-visual sube d2" aria-hidden="true">
            <div className="tarjeta-app">
              <div className="app-cabeza">
                <span>Evalúe</span>
                <span className="etiqueta-ej">Vista de ejemplo</span>
              </div>
              <svg className="medidor" viewBox="0 0 200 116">
                <path d="M20 100 A80 80 0 0 1 56.4 33" className="arco a1" />
                <path d="M62 29.4 A80 80 0 0 1 97 20" className="arco a2" />
                <path d="M103 20 A80 80 0 0 1 138 29.4" className="arco a3" />
                <path d="M143.6 33 A80 80 0 0 1 180 100" className="arco a4" />
                <g className="aguja">
                  <line x1="100" y1="100" x2="100" y2="38" />
                  <circle cx="100" cy="100" r="7" />
                </g>
              </svg>
              <p className="app-nivel">Nivel <strong>medio</strong></p>
              <ol className="app-linea">
                <li className="hecho">Recibido</li>
                <li className="hecho">En revisión</li>
                <li>Canalizado</li>
              </ol>
            </div>
            <div className="flotante f-1">
              <Icono nombre="candado" />
              <span>Cifras menores a 5 se ocultan</span>
            </div>
            <div className="flotante f-2">
              <Icono nombre="mano" />
              <span>Nada se canaliza sin tu permiso</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="seccion" ref={comoFunciona} aria-labelledby="t-pasos">
        <div className="contenedor">
          <p className="antetitulo">Cómo funciona</p>
          <h2 id="t-pasos" className="titulo-seccion">Seis pasos, de la primera señal al seguimiento</h2>
          <p className="sub-seccion">Cada paso te lleva al siguiente. Puedes detenerte cuando quieras.</p>
          <ol className="pasos">
            {PASOS.map((paso, i) => (
              <li key={paso.nombre} className="paso">
                <div className="paso-cabeza">
                  <span className="paso-icono"><Icono nombre={paso.icono} /></span>
                  <span className="paso-num">0{i + 1}</span>
                </div>
                <h3>{paso.nombre}</h3>
                <p>{paso.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Principios */}
      <section className="seccion seccion-alterna" aria-labelledby="t-principios">
        <div className="contenedor principios">
          <div className="principios-intro">
            <p className="antetitulo">Lo que cuidamos</p>
            <h2 id="t-principios" className="titulo-seccion">Hecha con respeto por las personas</h2>
            <p className="sub-seccion">
              Hablar de violencia no es fácil. Por eso la página pide solo lo necesario y te deja decidir en cada paso.
            </p>
          </div>
          <div className="principios-lista">
            {PRINCIPIOS.map((p) => (
              <article key={p.titulo} className="principio">
                <span className="principio-icono"><Icono nombre={p.icono} /></span>
                <div>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Líneas de ayuda */}
      <section className="seccion" ref={lineas} aria-labelledby="t-lineas">
        <div className="contenedor">
          <p className="antetitulo">Líneas de ayuda</p>
          <h2 id="t-lineas" className="titulo-seccion">Si necesitas ayuda ahora, no esperes</h2>
          <div className="lineas">
            {LINEAS.map((l) => (
              <button type="button" key={l.marcar} className="linea" onClick={() => llamar(l.marcar)}>
                <span className="linea-icono"><Icono nombre="tel" /></span>
                <span className="linea-texto">
                  <span className="linea-nombre">{l.nombre}</span>
                  <span className="linea-numero">{l.numero}</span>
                  <span className="linea-desc">{l.texto}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="nota-lineas">
            Los teléfonos pueden cambiar; verifica antes de usarlos.{' '}
            <button type="button" className="enlace" onClick={() => router.push('/fuentes')}>Ver fuentes y avisos</button>
          </p>
        </div>
      </section>

      {/* Llamado final */}
      <section className="seccion seccion-final">
        <div className="contenedor">
          <div className="final">
            <div className="final-fondo" aria-hidden="true" />
            <h2>¿Notaste algo que te preocupa?</h2>
            <p>Crea tu cuenta en un minuto y empieza por el paso 1. Tus datos se usan solo para iniciar sesión y darte seguimiento.</p>
            <div className="hero-cta">
              <button type="button" className="b b-claro b-grande" onClick={() => router.push('/registro')}>Crear cuenta</button>
              <button type="button" className="b b-contorno b-grande" onClick={() => router.push('/iniciar-sesion')}>Iniciar sesión</button>
            </div>
          </div>
        </div>
      </section>

      <footer className="pie">
        <div className="contenedor pie-fila">
          <Logo />
          <p>
            <strong>Proyecto escolar de demostración.</strong> Los casos no llegan a ninguna institución real.
            Si estás en peligro, llama al 911. CECyTEM · Técnico en Programación · Grupo 512.
          </p>
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.portada{
  --font:"Plus Jakarta Sans",var(--sans);
  --noche:#070B1A;--noche-2:#0E1430;--tinta-h:#F4F5FB;--tenue-h:#B9BEDA;
  --violeta:#7C5CFF;--magenta:#E0479E;--ambar:#FFB547;
  --acento:#5536E0;--acento-suave:#EEEAFE;
  height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden;scroll-behavior:smooth;
  background:var(--bg);color:var(--ink);font-family:var(--font)}
@media (prefers-color-scheme:dark){.portada{--acento:#A996FF;--acento-suave:#1E1840}}
.portada h1,.portada h2,.portada h3{font-family:var(--font)}
.contenedor{width:100%;max-width:1180px;margin:0 auto;padding:0 16px}
@media (min-width:720px){.contenedor{padding:0 32px}}
.icono{width:22px;height:22px;flex:none}

/* Botones propios de la portada */
.b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:999px;border:1.5px solid transparent;
  font:700 .95rem/1 var(--font);cursor:pointer;white-space:nowrap;transition:transform .15s ease,box-shadow .2s ease,background-color .2s ease,border-color .2s ease}
.b:active{transform:translateY(1px)}
.b-grande{min-height:54px;padding:14px 26px;font-size:1.02rem}
.b-principal{color:#fff;background:linear-gradient(135deg,var(--violeta),var(--magenta));box-shadow:0 10px 30px -8px rgba(124,92,255,.65)}
.b-principal:hover{box-shadow:0 14px 38px -8px rgba(224,71,158,.7);transform:translateY(-1px)}
.b-principal span{transition:transform .2s ease}
.b-principal:hover span{transform:translateX(3px)}
.b-contorno{color:var(--tinta-h);border-color:rgba(244,245,251,.35);background:rgba(255,255,255,.04)}
.b-contorno:hover{border-color:rgba(244,245,251,.7);background:rgba(255,255,255,.09)}
.b-claro{color:var(--noche);background:#fff}
.b-claro:hover{background:#ECEBFF}
.b-fantasma{color:var(--tinta-h);background:none}
.b-fantasma:hover{background:rgba(255,255,255,.08)}

/* Barra superior */
.nav{position:sticky;top:0;z-index:20;background:rgba(7,11,26,.72);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);
  border-bottom:1px solid rgba(255,255,255,.08);color:var(--tinta-h)}
.nav-fila{display:flex;align-items:center;gap:16px;min-height:68px}
.nav .logo-lema{font-family:var(--font);font-weight:800}
.nav-enlaces{display:none;gap:4px;margin:0 auto}
.nav-enlaces button{background:none;border:0;color:var(--tenue-h);font:600 .92rem var(--font);padding:8px 12px;border-radius:8px;cursor:pointer}
.nav-enlaces button:hover{color:#fff;background:rgba(255,255,255,.06)}
.nav-acciones{display:flex;gap:6px;margin-left:auto}
@media (min-width:900px){.nav-enlaces{display:flex}.nav-acciones{margin-left:0}}
@media (max-width:479px){.nav-acciones .b-fantasma{display:none}.nav-acciones .b{min-height:40px;padding:8px 14px;font-size:.88rem}}

/* Hero */
.hero{position:relative;isolation:isolate;overflow:hidden;background:var(--noche);color:var(--tinta-h);margin-top:-69px;padding:calc(69px + 48px) 0 72px}
@media (min-width:960px){.hero{padding:calc(69px + 88px) 0 112px}}
.hero-fondo{position:absolute;inset:0;z-index:-1}
.luz{position:absolute;border-radius:50%;filter:blur(80px);opacity:.55}
.luz-1{width:620px;height:620px;left:-160px;top:-200px;background:radial-gradient(circle,#5B3DF5,transparent 65%);animation:flotar 14s ease-in-out infinite}
.luz-2{width:560px;height:560px;right:-180px;bottom:-260px;background:radial-gradient(circle,#C2337F,transparent 65%);animation:flotar 18s ease-in-out infinite reverse}
.rejilla{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);
  background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse 80% 70% at 50% 40%,#000 30%,transparent 80%);mask-image:radial-gradient(ellipse 80% 70% at 50% 40%,#000 30%,transparent 80%)}
.hero-fila{display:grid;gap:56px;align-items:center}
@media (min-width:960px){.hero-fila{grid-template-columns:1.1fr .9fr;gap:48px}}
.insignia{display:inline-flex;align-items:center;gap:10px;margin:0 0 22px;padding:6px 14px 6px 10px;border-radius:999px;font-size:.82rem;font-weight:600;color:var(--tinta-h);
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)}
.punto{width:8px;height:8px;border-radius:50%;background:var(--ambar);box-shadow:0 0 0 4px rgba(255,181,71,.2)}
.hero h1{font:800 clamp(2.4rem,1.3rem + 4.6vw,4.6rem)/1.02 var(--font);letter-spacing:-.035em;margin:0 0 22px;color:#fff;max-width:13ch;text-wrap:balance}
.degradado{background:linear-gradient(100deg,#B3A3FF 0%,#F07FC0 55%,#FFC871 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero-lead{font-size:clamp(1.05rem,1rem + .35vw,1.25rem);line-height:1.6;color:var(--tenue-h);max-width:50ch;margin:0 0 32px}
.hero-cta{display:flex;flex-wrap:wrap;gap:12px}
@media (max-width:479px){.hero-cta .b{flex:1 1 100%}}
.hero-sos{display:flex;align-items:center;gap:12px;margin:32px 0 0;padding:12px 16px;max-width:520px;border-radius:14px;font-size:.95rem;
  background:rgba(255,181,71,.08);border:1px solid rgba(255,181,71,.35);color:var(--tinta-h)}
.hero-sos .enlace{color:var(--ambar);font-weight:800}
.sos-icono{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--ambar);color:var(--noche);font-weight:800}

/* Vista ilustrativa */
.hero-visual{position:relative;max-width:420px;width:100%;margin:0 auto;padding:36px 0 52px}
.tarjeta-app{position:relative;border-radius:24px;padding:22px;background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.03));
  border:1px solid rgba(255,255,255,.16);box-shadow:0 40px 80px -30px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.app-cabeza{display:flex;justify-content:space-between;align-items:center;font-weight:700}
.etiqueta-ej{font-size:.7rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--tenue-h);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:3px 9px}
.medidor{display:block;width:100%;margin:18px 0 4px}
.arco{fill:none;stroke-width:14;stroke-linecap:round}
.a1{stroke:#4ED4A0}.a2{stroke:#FFC24B}.a3{stroke:#FF8A5B}.a4{stroke:#FF5C7A}
.aguja{transform-origin:100px 100px;animation:aguja 2.6s cubic-bezier(.3,1.4,.5,1) .3s both}
.aguja line{stroke:#fff;stroke-width:4;stroke-linecap:round}
.aguja circle{fill:#fff}
.app-nivel{text-align:center;margin:0 0 18px;color:var(--tenue-h)}
.app-nivel strong{color:#FFC24B;font-weight:800}
.app-linea{list-style:none;margin:0;padding:14px 0 0;border-top:1px solid rgba(255,255,255,.12);display:flex;justify-content:space-between;gap:8px;font-size:.78rem;color:var(--tenue-h)}
.app-linea li{display:flex;align-items:center;gap:6px}
.app-linea li::before{content:"";width:10px;height:10px;border-radius:50%;border:2px solid rgba(255,255,255,.35)}
.app-linea li.hecho{color:#fff}
.app-linea li.hecho::before{background:var(--violeta);border-color:var(--violeta)}
.flotante{position:absolute;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;font-size:.82rem;font-weight:600;max-width:230px;
  color:var(--noche);background:#fff;box-shadow:0 18px 40px -16px rgba(0,0,0,.6)}
.flotante .icono{color:#5536E0}
.f-1{left:-14px;top:0;animation:vaiven 6s ease-in-out infinite}
.f-2{right:-10px;bottom:0;animation:vaiven 7s ease-in-out 1s infinite}
@media (max-width:479px){.f-1{left:0}.f-2{right:0}}

/* Secciones */
.seccion{padding:80px 0}
@media (min-width:960px){.seccion{padding:112px 0}}
.seccion-alterna{background:var(--surface);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.antetitulo{margin:0 0 12px;font-size:.8rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--acento)}
.titulo-seccion{font:800 clamp(1.8rem,1.2rem + 2.2vw,2.9rem)/1.1 var(--font);letter-spacing:-.025em;margin:0 0 14px;max-width:22ch;text-wrap:balance}
.sub-seccion{font-size:1.08rem;color:var(--muted);max-width:56ch;margin:0}

.pasos{list-style:none;margin:48px 0 0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.paso{position:relative;padding:24px;border-radius:20px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow-1);
  transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
.paso:hover{transform:translateY(-4px);box-shadow:0 24px 48px -24px rgba(85,54,224,.35);border-color:var(--acento)}
.paso-cabeza{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px}
.paso-icono{display:grid;place-items:center;width:48px;height:48px;border-radius:14px;color:var(--acento);background:var(--acento-suave)}
.paso-num{font-size:2rem;font-weight:800;letter-spacing:-.04em;color:var(--line-strong);opacity:.5}
.paso h3{font-size:1.2rem;font-weight:800;margin:0 0 6px}
.paso p{margin:0;color:var(--muted);line-height:1.55}

.principios{display:grid;gap:40px}
@media (min-width:960px){.principios{grid-template-columns:.9fr 1.1fr;gap:64px;align-items:center}}
.principios-lista{display:grid;gap:14px}
.principio{display:flex;gap:18px;padding:22px;border-radius:20px;background:var(--bg);border:1px solid var(--line)}
.principio-icono{flex:none;display:grid;place-items:center;width:48px;height:48px;border-radius:50%;color:#fff;background:linear-gradient(135deg,var(--violeta),var(--magenta))}
.principio h3{font-size:1.1rem;font-weight:800;margin:2px 0 4px}
.principio p{margin:0;color:var(--muted)}

.lineas{display:grid;gap:14px;margin-top:40px;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}
.linea{display:flex;gap:16px;align-items:flex-start;text-align:left;padding:22px;border-radius:20px;cursor:pointer;font:inherit;color:var(--ink);
  background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow-1);transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease}
.linea:hover{transform:translateY(-3px);border-color:var(--acento);box-shadow:0 20px 40px -24px rgba(85,54,224,.4)}
.linea:first-child{background:linear-gradient(135deg,#2B1C70,#6A1D4F);color:#fff;border-color:transparent}
.linea:first-child .linea-desc,.linea:first-child .linea-nombre{color:var(--tenue-h)}
.linea:first-child .linea-icono{background:var(--ambar);color:var(--noche)}
.linea-icono{flex:none;display:grid;place-items:center;width:48px;height:48px;border-radius:50%;color:var(--acento);background:var(--acento-suave)}
.linea-texto{display:grid;gap:2px}
.linea-nombre{font-size:.82rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.linea-numero{font-size:1.7rem;font-weight:800;letter-spacing:-.02em}
.linea-desc{font-size:.92rem;color:var(--muted)}
.nota-lineas{margin:20px 0 0;color:var(--muted);font-size:.92rem}
.nota-lineas .enlace{color:var(--acento)}

.seccion-final{padding-top:0}
.final{position:relative;isolation:isolate;overflow:hidden;border-radius:28px;padding:clamp(36px,6vw,72px);text-align:center;color:#fff;background:var(--noche)}
.final-fondo{position:absolute;inset:0;z-index:-1;background:radial-gradient(600px 300px at 15% 0%,rgba(124,92,255,.55),transparent 70%),radial-gradient(600px 320px at 90% 100%,rgba(224,71,158,.45),transparent 70%)}
.final h2{font:800 clamp(1.8rem,1.2rem + 2.4vw,3rem)/1.1 var(--font);letter-spacing:-.025em;color:#fff;margin:0 auto 14px;max-width:20ch}
.final p{color:var(--tenue-h);max-width:52ch;margin:0 auto 28px;font-size:1.05rem}
.final .hero-cta{justify-content:center}

.pie{border-top:1px solid var(--line);background:var(--surface);color:var(--muted);font-size:.88rem}
.pie-fila{display:flex;flex-wrap:wrap;align-items:center;gap:16px 32px;padding-top:28px;padding-bottom:28px}
.pie .logo{color:var(--ink)}
.pie p{margin:0;flex:1;min-width:240px}

/* Entrada y movimiento */
.sube{animation:subir .7s cubic-bezier(.2,.7,.2,1) both}
.d1{animation-delay:.08s}.d2{animation-delay:.16s}.d3{animation-delay:.24s}.d4{animation-delay:.32s}
/* Solo se desplaza: el contenido nunca queda transparente aunque la animación se pause */
@keyframes subir{from{transform:translateY(18px)}to{transform:none}}
@keyframes flotar{50%{transform:translate(40px,30px) scale(1.08)}}
@keyframes vaiven{50%{transform:translateY(-8px)}}
@keyframes aguja{from{transform:rotate(-80deg)}to{transform:rotate(-22deg)}}
`;
