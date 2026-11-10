// Sistema de diseño compartido (el mismo de la portada): colores, tipografía, botones, campos,
// tarjetas, avisos y estados. No lleva 'use dom': se usa DENTRO de los DOM components.
// Todos los colores cumplen contraste AA en modo claro y oscuro (texto 4.5:1, bordes 3:1).
// Es el único CSS global a propósito; el de cada pantalla pasa por alcance() (ver alcance.ts).

export default function EstiloBase() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" />
      <style>{CSS}</style>
    </>
  );
}

const CSS = `
:root{
  --bg:#F6F6FB;--surface:#FFFFFF;--surface-2:#F0EFF8;--ink:#14142B;--muted:#55566E;
  --line:#E2E1EE;--line-strong:#8A8AA3;
  --blue:#5536E0;--blue-hover:#4527C8;--on-blue:#FFFFFF;--blue-soft:#EEEAFE;--focus:#7C5CFF;
  --grad:linear-gradient(135deg,#5B3DF5,#C2337F);--grad-sombra:0 10px 28px -10px rgba(91,61,245,.6);
  --help:#B9821C;--help-ink:#6E4708;--helpbg:#FFF4DE;
  --err:#A12B2B;--errbg:#FBEBEB;--ok:#24653F;--okbg:#E6F2EA;
  --hero:#070B1A;--hero-2:#0E1430;--hero-ink:#F4F5FB;--hero-muted:#B9BEDA;
  --n1:#2C6E49;--n2:#8A5A0C;--n3:#B2461F;--n4:#A12B2B;
  --sans:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --serif:var(--sans);
  --radius:20px;--radius-sm:12px;
  --shadow-1:0 1px 2px rgba(20,20,43,.05),0 2px 8px rgba(20,20,43,.05);
  --shadow-2:0 24px 48px -24px rgba(20,20,43,.25);
  --space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-5:24px;--space-6:32px;--space-7:48px;
  color-scheme:light;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#0A0D1C;--surface:#121629;--surface-2:#1A1F36;--ink:#ECECF7;--muted:#A9ABC6;
  --line:#262B45;--line-strong:#6C7092;
  --blue:#A996FF;--blue-hover:#BBACFF;--on-blue:#0A0D1C;--blue-soft:#1E1840;--focus:#B9A9FF;
  --grad-sombra:0 10px 28px -10px rgba(124,92,255,.55);
  --help:#C9993C;--help-ink:#F0C46B;--helpbg:#2A2112;
  --err:#F29A9A;--errbg:#341A1C;--ok:#74C69A;--okbg:#12261B;
  --hero:#070B1A;--hero-2:#0E1430;--hero-ink:#F4F5FB;--hero-muted:#B9BEDA;
  --n1:#74C69A;--n2:#EDB960;--n3:#F0997A;--n4:#F29A9A;
  --shadow-1:0 1px 2px rgba(0,0,0,.4);--shadow-2:0 24px 48px -24px rgba(0,0,0,.7);
  color-scheme:dark;
}}

*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 1rem/1.6 var(--sans);-webkit-font-smoothing:antialiased}
:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
::selection{background:var(--blue-soft)}

/* Tipografía: títulos con serifa, texto y acciones con la fuente del sistema */
h1{font:800 clamp(1.9rem,1.2rem + 2.6vw,2.9rem)/1.08 var(--sans);letter-spacing:-.03em;margin:var(--space-2) 0 var(--space-3);color:var(--ink);text-wrap:balance}
h2{font:800 1.35rem/1.25 var(--sans);letter-spacing:-.015em;margin:0 0 var(--space-2);color:var(--ink)}
h3{font:700 1.05rem/1.35 var(--sans);margin:0 0 var(--space-2)}
p{margin:0 0 var(--space-3)}
.lead{color:var(--muted);font-size:1.05rem;max-width:62ch;margin:0 0 var(--space-3)}
.etiqueta-seccion{margin:0 0 var(--space-2);font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--blue)}
.nota{color:var(--muted);font-size:.9rem}

/* Botones: una acción principal y una secundaria por bloque */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--space-2);min-height:48px;padding:12px 24px;
  border:0;border-radius:999px;background:var(--grad);color:#fff;box-shadow:var(--grad-sombra);
  font:700 1rem/1.2 var(--sans);text-align:center;text-decoration:none;cursor:pointer;
  transition:box-shadow .2s ease,transform .15s ease,background-color .15s ease,border-color .15s ease,color .15s ease}
.btn:hover{transform:translateY(-1px);box-shadow:0 14px 34px -10px rgba(194,51,127,.6)}
.btn:active{transform:translateY(1px)}
.btn.sec{background:transparent;color:var(--blue);border:1.5px solid var(--blue);box-shadow:none}
.btn.sec:hover{background:var(--blue-soft);box-shadow:none}
.btn:disabled,.btn[aria-disabled=true]{opacity:.55;cursor:not-allowed;transform:none}
.btn[aria-busy=true]::before{content:"";width:1em;height:1em;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:girar .7s linear infinite}
.enlace,.enlace-azul{background:none;border:0;padding:0;font:inherit;font-weight:600;color:var(--blue);text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.regresar{display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:6px 0;margin:0 0 var(--space-2);font:600 .92rem var(--sans);color:var(--blue);cursor:pointer}
.regresar:hover{text-decoration:underline;text-underline-offset:2px}
.fin{display:flex;gap:var(--space-3) var(--space-4);align-items:center;flex-wrap:wrap}
.fin span{color:var(--muted);font-size:.9rem}

/* Campos de formulario */
label{font-weight:600;font-size:.92rem}
input[type=text],input[type=password],input[type=search],select{width:100%;min-height:48px;font:inherit;color:var(--ink);
  background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--radius-sm);padding:10px 14px;
  transition:border-color .15s ease,box-shadow .15s ease}
input[type=text]:focus,input[type=password]:focus,input[type=search]:focus,select:focus{border-color:var(--blue);box-shadow:0 0 0 4px var(--blue-soft)}
input:user-invalid,select:user-invalid,input[aria-invalid=true],select[aria-invalid=true]{border-color:var(--err);box-shadow:0 0 0 3px var(--errbg)}
.campo{display:grid;gap:6px;margin-bottom:var(--space-4)}
.pass{position:relative}
.pass input{padding-right:96px}
.pass button{position:absolute;right:4px;top:50%;transform:translateY(-50%);min-height:38px;background:none;border:0;border-radius:6px;color:var(--blue);font:600 .88rem var(--sans);padding:6px 10px;cursor:pointer}
.pass button:hover{background:var(--blue-soft)}
input[type=checkbox],input[type=radio]{accent-color:var(--blue)}
.ayuda{display:block;font-weight:400;color:var(--muted);font-size:.85rem;margin-top:4px}

/* Tarjetas */
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:clamp(18px,3vw,28px);box-shadow:var(--shadow-1)}
.card h2{margin-bottom:var(--space-1)}

/* Avisos. El rojo solo se usa para errores y alertas reales; el ámbar para apoyo y avisos importantes */
.alert{background:var(--errbg);color:var(--err);border-left:4px solid var(--err);border-radius:0 var(--radius-sm) var(--radius-sm) 0;padding:12px 14px;margin:0 0 var(--space-3);font-size:.95rem;font-weight:600}
.alert.ok,.correcto{background:var(--okbg);color:var(--ok);border-left:4px solid var(--ok);border-radius:0 var(--radius-sm) var(--radius-sm) 0;padding:12px 14px;font-weight:600}
.apoyo{background:var(--helpbg);color:var(--ink);border-left:4px solid var(--help);border-radius:0 var(--radius-sm) var(--radius-sm) 0;padding:12px 14px;margin:var(--space-3) 0 0;font-size:.97rem}
.aviso-escolar{background:var(--helpbg);color:var(--ink);border:1px solid var(--help);border-left-width:4px;border-radius:var(--radius-sm);padding:12px 14px;margin:var(--space-3) 0 var(--space-4);font-size:.95rem}
.aviso-escolar strong{color:var(--help-ink)}
.inmediato{background:var(--helpbg);border:1px solid var(--n4);border-left:6px solid var(--n4);border-radius:var(--radius-sm);padding:18px 20px;box-shadow:var(--shadow-1)}
.inmediato h2{margin:0 0 6px}
.inmediato p{margin:0 0 14px;font-size:1.02rem}

/* Estados de carga */
.cargando{display:flex;align-items:center;gap:var(--space-3);color:var(--muted);padding:var(--space-4) 0}
.cargando::before{content:"";flex:none;width:20px;height:20px;border-radius:50%;border:3px solid var(--line);border-top-color:var(--blue);animation:girar .8s linear infinite}
.estado{display:grid;gap:var(--space-3);justify-items:start;padding-bottom:var(--space-7)}

/* Contenido de las pantallas */
.contenido{display:grid;gap:var(--space-5);padding:var(--space-1) 0 var(--space-7);min-width:0}
.contenido > *{min-width:0}
.aparece{animation:aparecer .25s ease-out}
.visualmente-oculto{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

@keyframes girar{to{transform:rotate(360deg)}}
/* Solo se desplaza: el contenido nunca queda transparente aunque la animación se pause */
@keyframes aparecer{from{transform:translateY(6px)}to{transform:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
`;
