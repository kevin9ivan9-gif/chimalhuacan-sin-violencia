// Sistema de diseño compartido (el mismo de la portada): colores, tipografía, botones, campos,
// tarjetas, avisos y estados. No lleva 'use dom': se usa DENTRO de los DOM components.
// Todos los colores cumplen contraste AA en modo claro y oscuro (texto 4.5:1, bordes 3:1).
// Es el único CSS global a propósito; el de cada pantalla pasa por alcance() (ver alcance.ts).

export default function EstiloBase() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Figtree:wght@400;500;600;700&display=swap" />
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

/* =====================================================================
   TEMA NATURAL (rediseno-natural). Papel cálido, tinta, verde azulado y terracota.
   Por ahora solo lo usan la portada y Fuentes (clase .tema-natural en su raíz). Además de
   sus propias variables, redefine las del tema anterior (--bg, --blue, --grad...) para que
   las piezas compartidas, como las fichas de institución, se vean igual.
   Contraste revisado: todo texto 4.5:1 o más sobre papel y superficie, en claro y oscuro.
   ===================================================================== */
.tema-natural{
  /* Colores */
  --papel:#F6F0E6;--papel-2:#EEE5D6;--superficie:#FBF7F0;
  --tinta:#2A2420;--tinta-suave:#5C5148;
  --linea:#DCCFBE;--linea-fuerte:#8E7E6C;
  --principal:#1E5A57;--principal-hover:#174644;--sobre-principal:#FFFFFF;--principal-suave:#DCE8E4;
  --acento:#A4492D;--acento-suave:#F2DDD2;--sobre-acento:#FFFFFF;
  --riesgo-1:#3F6B4B;--riesgo-2:#7D5A1C;--riesgo-3:#A4492D;--riesgo-4:#8A3434;
  --error:#8E3229;--error-fondo:#F5E1DA;--bien:#3A6447;--bien-fondo:#E2ECE1;
  --aviso-fondo:#F3E6CF;--aviso-borde:#B98A3E;--aviso-tinta:#5E4313;
  --foco:#1E5A57;
  /* Tipografía */
  --letra-titulo:"Fraunces",Georgia,"Times New Roman",serif;
  --letra-texto:"Figtree",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
  /* Espacios, radios y anchos */
  --esp-1:4px;--esp-2:8px;--esp-3:12px;--esp-4:16px;--esp-5:24px;--esp-6:40px;--esp-7:64px;--esp-8:96px;
  --radio:6px;--radio-chico:4px;
  --ancho-lectura:62ch;--ancho-pagina:1120px;
  /* Textura de papel: ruido muy tenue dibujado en SVG */
  --textura:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='r'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .2 0 0 0 .05 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23r)'/%3E%3C/svg%3E");

  /* Variables del tema anterior, apuntando al tema natural */
  --bg:var(--papel);--surface:var(--superficie);--surface-2:var(--papel-2);--ink:var(--tinta);--muted:var(--tinta-suave);
  --line:var(--linea);--line-strong:var(--linea-fuerte);
  --blue:var(--principal);--blue-hover:var(--principal-hover);--on-blue:var(--sobre-principal);--blue-soft:var(--principal-suave);--focus:var(--foco);
  --grad:var(--principal);--grad-sombra:none;
  --help:var(--aviso-borde);--help-ink:var(--aviso-tinta);--helpbg:var(--aviso-fondo);
  --err:var(--error);--errbg:var(--error-fondo);--ok:var(--bien);--okbg:var(--bien-fondo);
  --n1:var(--riesgo-1);--n2:var(--riesgo-2);--n3:var(--riesgo-3);--n4:var(--riesgo-4);
  --sans:var(--letra-texto);--serif:var(--letra-titulo);
  --radius:var(--radio);--radius-sm:var(--radio-chico);
  --shadow-1:none;--shadow-2:none;

  color-scheme:light;
  background-color:var(--papel);background-image:var(--textura);color:var(--tinta);
  font:400 1.0625rem/1.65 var(--letra-texto);
}
/* Modo oscuro cálido (sigue la preferencia del sistema): café oscuro, nada de azul neón */
@media (prefers-color-scheme:dark){.tema-natural{
  --papel:#1D1915;--papel-2:#25201B;--superficie:#2A241E;
  --tinta:#EFE7DB;--tinta-suave:#BFB2A2;
  --linea:#3E362E;--linea-fuerte:#7E7062;
  --principal:#86BDB4;--principal-hover:#9DCBC3;--sobre-principal:#1D1915;--principal-suave:#22332F;
  --acento:#E59C7E;--acento-suave:#3A2A22;--sobre-acento:#1D1915;
  --riesgo-1:#9CC4A3;--riesgo-2:#DDB86E;--riesgo-3:#E59C7E;--riesgo-4:#E3948C;
  --error:#EE9C92;--error-fondo:#3A221E;--bien:#9CC4A3;--bien-fondo:#1F2C22;
  --aviso-fondo:#33291A;--aviso-borde:#B98A3E;--aviso-tinta:#E9C887;
  --foco:#86BDB4;
  color-scheme:dark;
}}

/* Tipografía del tema: títulos con serifa humanista, tamaños moderados */
.tema-natural h1,.tema-natural h2,.tema-natural h3{font-family:var(--letra-titulo);color:var(--tinta);letter-spacing:-.01em;text-wrap:balance;font-optical-sizing:auto}
.tema-natural h1{font-weight:500;font-size:clamp(2rem,1.55rem + 1.9vw,2.85rem);line-height:1.12;margin:0 0 var(--esp-4)}
.tema-natural h2{font-weight:500;font-size:clamp(1.45rem,1.25rem + .8vw,1.85rem);line-height:1.2;margin:0 0 var(--esp-3)}
.tema-natural h3{font-weight:600;font-size:1.15rem;line-height:1.3;margin:0 0 var(--esp-2)}
.tema-natural p{max-width:var(--ancho-lectura)}
.tema-natural .lead{font-size:1.15rem;color:var(--tinta-suave);max-width:var(--ancho-lectura)}
.tema-natural .etiqueta-seccion{font:600 .8rem/1.3 var(--letra-texto);letter-spacing:.08em;text-transform:uppercase;color:var(--acento);margin:0 0 var(--esp-3)}
.tema-natural a{color:var(--principal);text-underline-offset:3px}
.tema-natural :focus-visible{outline:3px solid var(--foco);outline-offset:3px;border-radius:var(--radio-chico)}
.tema-natural ::selection{background:var(--principal-suave)}

/* Botones: rectangulares, color sólido, sin sombra ni brillo */
.tema-natural .btn{min-height:52px;padding:12px 24px;border-radius:var(--radio);border:1.5px solid var(--principal);
  background:var(--principal);color:var(--sobre-principal);box-shadow:none;font:600 1.02rem/1.2 var(--letra-texto);transform:none}
.tema-natural .btn:hover{background:var(--principal-hover);border-color:var(--principal-hover);box-shadow:none;transform:none}
.tema-natural .btn:active{transform:translateY(1px)}
.tema-natural .btn.sec{background:transparent;color:var(--principal);border-color:var(--principal)}
.tema-natural .btn.sec:hover{background:var(--principal-suave)}
.tema-natural .enlace,.tema-natural .enlace-azul{color:var(--principal);text-underline-offset:3px}

/* Tarjetas: sin sombra, línea fina */
.tema-natural .card{background:var(--superficie);border:1px solid var(--linea);border-radius:var(--radio);box-shadow:none}
.tema-natural .aviso-escolar{background:var(--aviso-fondo);border:1px solid var(--aviso-borde);border-left-width:4px;border-radius:var(--radio-chico);color:var(--tinta)}
.tema-natural .aviso-escolar strong{color:var(--aviso-tinta)}

@media (prefers-reduced-motion:reduce){.tema-natural *{scroll-behavior:auto!important}}
`;
