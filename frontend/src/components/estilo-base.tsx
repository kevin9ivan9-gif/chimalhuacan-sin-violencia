// Sistema de diseño compartido: colores, tipografía, botones, campos, tarjetas, avisos y estados.
// No lleva 'use dom': se usa DENTRO de los DOM components (en marco-acceso y marco-proceso).
// Todos los colores cumplen contraste AA en modo claro y oscuro (texto 4.5:1, bordes 3:1).

export default function EstiloBase() {
  return <style>{CSS}</style>;
}

const CSS = `
:root{
  --bg:#F4F6F9;--surface:#FFFFFF;--surface-2:#EDF1F5;--ink:#172231;--muted:#4F5D6E;
  --line:#D3DBE4;--line-strong:#7E8C9C;
  --blue:#24456B;--blue-hover:#1B3655;--on-blue:#FFFFFF;--blue-soft:#E4ECF6;--focus:#2E6FD8;
  --help:#B9821C;--help-ink:#6E4708;--helpbg:#FFF4DE;
  --err:#A12B2B;--errbg:#FBEBEB;--ok:#24653F;--okbg:#E6F2EA;
  --hero:#1B3350;--hero-ink:#F3F6FA;--hero-muted:#C3D0E0;
  --n1:#2C6E49;--n2:#8A5A0C;--n3:#B2461F;--n4:#A12B2B;
  --serif:Georgia,"Times New Roman",serif;
  --sans:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --radius:12px;--radius-sm:8px;
  --shadow-1:0 1px 2px rgba(23,34,49,.06),0 1px 3px rgba(23,34,49,.08);
  --shadow-2:0 4px 16px rgba(23,34,49,.10);
  --space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-5:24px;--space-6:32px;--space-7:48px;
  color-scheme:light;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#0E141C;--surface:#16202B;--surface-2:#1D2935;--ink:#E7ECF2;--muted:#A9B5C3;
  --line:#2C3947;--line-strong:#6B7B8D;
  --blue:#8FB4E0;--blue-hover:#A9C6EA;--on-blue:#0E141C;--blue-soft:#1C2C40;--focus:#9CC2F0;
  --help:#C9993C;--help-ink:#F0C46B;--helpbg:#2A2112;
  --err:#F29A9A;--errbg:#341A1C;--ok:#74C69A;--okbg:#12261B;
  --hero:#0A1119;--hero-ink:#E7ECF2;--hero-muted:#A9B5C3;
  --n1:#74C69A;--n2:#EDB960;--n3:#F0997A;--n4:#F29A9A;
  --shadow-1:0 1px 2px rgba(0,0,0,.4);--shadow-2:0 4px 16px rgba(0,0,0,.45);
  color-scheme:dark;
}}

*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 1rem/1.6 var(--sans);-webkit-font-smoothing:antialiased}
:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
::selection{background:var(--blue-soft)}

/* Tipografía: títulos con serifa, texto y acciones con la fuente del sistema */
h1{font:600 clamp(1.75rem,1.15rem + 2.4vw,2.5rem)/1.15 var(--serif);letter-spacing:-.01em;margin:var(--space-2) 0 var(--space-2);color:var(--ink);text-wrap:balance}
h2{font:600 1.3rem/1.3 var(--serif);margin:0 0 var(--space-2);color:var(--ink)}
h3{font:600 1.05rem/1.35 var(--sans);margin:0 0 var(--space-2)}
p{margin:0 0 var(--space-3)}
.lead{color:var(--muted);font-size:1.05rem;max-width:62ch;margin:0 0 var(--space-3)}
.etiqueta-seccion{margin:0 0 var(--space-1);font-size:.78rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.nota{color:var(--muted);font-size:.9rem}

/* Botones: una acción principal y una secundaria por bloque */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--space-2);min-height:46px;padding:10px 20px;
  border:1.5px solid var(--blue);border-radius:var(--radius-sm);background:var(--blue);color:var(--on-blue);
  font:600 1rem/1.2 var(--sans);text-align:center;text-decoration:none;cursor:pointer;
  transition:background-color .15s ease,border-color .15s ease,color .15s ease,box-shadow .15s ease,transform .05s ease}
.btn:hover{background:var(--blue-hover);border-color:var(--blue-hover)}
.btn:active{transform:translateY(1px)}
.btn.sec{background:transparent;color:var(--blue)}
.btn.sec:hover{background:var(--blue-soft)}
.btn:disabled,.btn[aria-disabled=true]{opacity:.55;cursor:not-allowed;transform:none}
.btn[aria-busy=true]::before{content:"";width:1em;height:1em;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:girar .7s linear infinite}
.enlace,.enlace-azul{background:none;border:0;padding:0;font:inherit;font-weight:600;color:var(--blue);text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.regresar{display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:6px 0;margin:0 0 var(--space-2);font:600 .92rem var(--sans);color:var(--blue);cursor:pointer}
.regresar:hover{text-decoration:underline;text-underline-offset:2px}
.fin{display:flex;gap:var(--space-3) var(--space-4);align-items:center;flex-wrap:wrap}
.fin span{color:var(--muted);font-size:.9rem}

/* Campos de formulario */
label{font-weight:600;font-size:.92rem}
input[type=text],input[type=password],input[type=search],select{width:100%;min-height:46px;font:inherit;color:var(--ink);
  background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--radius-sm);padding:10px 12px;
  transition:border-color .15s ease,box-shadow .15s ease}
input[type=text]:focus,input[type=password]:focus,input[type=search]:focus,select:focus{border-color:var(--blue);box-shadow:0 0 0 3px var(--blue-soft)}
input:user-invalid,select:user-invalid,input[aria-invalid=true],select[aria-invalid=true]{border-color:var(--err);box-shadow:0 0 0 3px var(--errbg)}
.campo{display:grid;gap:6px;margin-bottom:var(--space-4)}
.pass{position:relative}
.pass input{padding-right:96px}
.pass button{position:absolute;right:4px;top:50%;transform:translateY(-50%);min-height:38px;background:none;border:0;border-radius:6px;color:var(--blue);font:600 .88rem var(--sans);padding:6px 10px;cursor:pointer}
.pass button:hover{background:var(--blue-soft)}
input[type=checkbox],input[type=radio]{accent-color:var(--blue)}
.ayuda{display:block;font-weight:400;color:var(--muted);font-size:.85rem;margin-top:4px}

/* Tarjetas */
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:clamp(16px,3vw,24px);box-shadow:var(--shadow-1)}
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
