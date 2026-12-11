// Sistema de diseño compartido de TODA la app (sale de la página de inicio): fondo café casi negro,
// títulos con serifa en crema, texto sans en crema tenue, etiquetas coral, verde agua para acciones
// y coral para emergencias. No lleva 'use dom': se usa DENTRO de los DOM components.
// Es el único CSS global a propósito; el de cada pantalla pasa por alcance() (ver alcance.ts).
// Contraste revisado: todo texto 4.5:1 o más sobre fondo y superficies; bordes de campos 3:1.

export default function EstiloBase() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Figtree:wght@400;500;600;700&display=swap"
      />
      <style>{CSS}</style>
    </>
  );
}

const CSS = `
:root{
  /* Colores */
  --papel:#1D1915;--papel-2:#24201B;--superficie:#2A241E;--superficie-2:#332C25;
  --titulo:#F2E9DC;--tinta:#E3D8C8;--tinta-suave:#B9AB99;
  --linea:#3E362E;--linea-fuerte:#7E7062;
  --principal:#86BDB4;--principal-hover:#9DCBC3;--sobre-principal:#1D1915;--principal-suave:#22332F;
  --acento:#E59C7E;--acento-hover:#EEB39A;--sobre-acento:#1D1915;--acento-suave:#3A2A22;
  --riesgo-1:#9CC4A3;--riesgo-2:#DDB86E;--riesgo-3:#E59C7E;--riesgo-4:#EB8A80;
  --error:#EE9C92;--error-fondo:#3A221E;--bien:#9CC4A3;--bien-fondo:#1F2C22;
  --aviso-fondo:#33291A;--aviso-borde:#B98A3E;--aviso-tinta:#E9C887;
  --foco:#86BDB4;
  /* Brillos y sombras: los mismos verde agua y coral, muy transparentes, para dar profundidad */
  --brillo-principal:rgba(134,189,180,.16);--brillo-acento:rgba(229,156,126,.14);
  --borde-vivo:rgba(134,189,180,.45);
  --sombra-tarjeta:0 1px 0 rgba(242,233,220,.04) inset,0 18px 40px -28px rgba(0,0,0,.85);
  --sombra-alta:0 1px 0 rgba(242,233,220,.06) inset,0 26px 50px -26px rgba(0,0,0,.9),0 0 0 1px var(--borde-vivo);
  --curva:cubic-bezier(.2,.7,.2,1);
  /* Tipografía */
  --letra-titulo:"Fraunces",Georgia,"Times New Roman",serif;
  --letra-texto:"Figtree",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
  /* Espacios, radios, anchos y alto de la barra fija */
  --esp-1:4px;--esp-2:8px;--esp-3:12px;--esp-4:16px;--esp-5:24px;--esp-6:40px;--esp-7:64px;--esp-8:96px;
  --radio:8px;--radio-chico:6px;
  --ancho-lectura:62ch;--ancho-pagina:1120px;
  --alto-barra:116px;
  /* Textura de papel muy tenue */
  --textura:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='r'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .95 0 0 0 0 .9 0 0 0 0 .82 0 0 0 .035 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23r)'/%3E%3C/svg%3E");

  /* Nombres del tema anterior: las pantallas todavía los usan, apuntan al tema actual */
  --bg:var(--papel);--surface:var(--superficie);--surface-2:var(--superficie-2);--ink:var(--tinta);--muted:var(--tinta-suave);
  --line:var(--linea);--line-strong:var(--linea-fuerte);
  --blue:var(--principal);--blue-hover:var(--principal-hover);--on-blue:var(--sobre-principal);--blue-soft:var(--principal-suave);--focus:var(--foco);
  --grad:var(--principal);--grad-sombra:none;
  --help:var(--aviso-borde);--help-ink:var(--aviso-tinta);--helpbg:var(--aviso-fondo);
  --err:var(--error);--errbg:var(--error-fondo);--ok:var(--bien);--okbg:var(--bien-fondo);
  --n1:var(--riesgo-1);--n2:var(--riesgo-2);--n3:var(--riesgo-3);--n4:var(--riesgo-4);
  --hero:var(--papel);--hero-ink:var(--titulo);--hero-muted:var(--tinta-suave);
  --sans:var(--letra-texto);--serif:var(--letra-titulo);
  --radius:var(--radio);--radius-sm:var(--radio-chico);
  --shadow-1:none;--shadow-2:none;
  --space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-5:24px;--space-6:32px;--space-7:48px;
  color-scheme:dark;
}
@media (min-width:720px){:root{--alto-barra:122px}}

*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--papel);color:var(--tinta);font:400 1.0625rem/1.65 var(--letra-texto);-webkit-font-smoothing:antialiased}
/* Raíz de cada pantalla (portada, acceso, proceso, fuentes): fondo con textura y desplazamiento propio */
.tema-natural,.marco-proceso,.acceso,.portada,.p-fuentes{background-color:var(--papel);background-image:var(--textura);color:var(--tinta)}
:focus-visible{outline:3px solid var(--foco);outline-offset:3px;border-radius:var(--radio-chico)}
::selection{background:var(--principal-suave);color:var(--titulo)}
a{color:var(--principal);text-underline-offset:3px}

/* Tipografía: títulos con serifa humanista en crema, texto sans en crema tenue */
h1,h2,h3{font-family:var(--letra-titulo);color:var(--titulo);letter-spacing:-.01em;text-wrap:balance;font-optical-sizing:auto}
h1{font-weight:500;font-size:clamp(2.1rem,1.6rem + 2.1vw,3.1rem);line-height:1.1;margin:0 0 var(--esp-4)}
h2{font-weight:500;font-size:clamp(1.45rem,1.25rem + .8vw,1.9rem);line-height:1.2;margin:0 0 var(--esp-3)}
h3{font-weight:600;font-size:1.15rem;line-height:1.3;margin:0 0 var(--esp-2)}
p{margin:0 0 var(--esp-3)}
.lead{font-size:1.15rem;color:var(--tinta-suave);max-width:var(--ancho-lectura);margin:0 0 var(--esp-4)}
/* Etiqueta pequeña arriba de cada título */
.etiqueta-seccion{font:600 .8rem/1.3 var(--letra-texto);letter-spacing:.12em;text-transform:uppercase;color:var(--acento);margin:0 0 var(--esp-3)}
.nota{color:var(--tinta-suave);font-size:.92rem}

/* Botones: el principal relleno de verde agua; el secundario con borde; el de emergencia en coral */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--esp-2);min-height:52px;padding:12px 24px;
  border:1.5px solid var(--principal);border-radius:var(--radio);background:var(--principal);color:var(--sobre-principal);
  font:600 1.02rem/1.2 var(--letra-texto);text-align:center;text-decoration:none;cursor:pointer;
  transition:background-color .2s ease,border-color .2s ease,color .2s ease,transform .2s var(--curva),box-shadow .2s ease}
.btn:hover{background:var(--principal-hover);border-color:var(--principal-hover);transform:translateY(-2px);box-shadow:0 12px 26px -14px var(--principal)}
.btn:active{transform:translateY(0);box-shadow:none}
.btn.sec{background:transparent;color:var(--principal)}
.btn.sec:hover{background:var(--principal-suave)}
.btn.alerta{background:var(--acento);border-color:var(--acento);color:var(--sobre-acento)}
.btn.sec:hover{box-shadow:0 12px 26px -18px var(--principal)}
.btn.alerta:hover{background:var(--acento-hover);border-color:var(--acento-hover);box-shadow:0 12px 26px -14px var(--acento)}
.btn:disabled,.btn[aria-disabled=true]{opacity:.5;cursor:not-allowed;transform:none;box-shadow:none}
.btn[aria-busy=true]::before{content:"";width:1em;height:1em;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:girar .7s linear infinite}
@media (max-width:519px){.btn{min-height:54px}}
.enlace,.enlace-azul{background:none;border:0;padding:0;font:inherit;font-weight:600;color:var(--principal);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.enlace:hover,.enlace-azul:hover{color:var(--principal-hover)}
.regresar{display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:6px 0;margin:0 0 var(--esp-3);font:600 .95rem var(--letra-texto);color:var(--principal);cursor:pointer}
.regresar:hover{text-decoration:underline;text-underline-offset:3px}
.fin{display:flex;gap:var(--esp-3) var(--esp-4);align-items:center;flex-wrap:wrap}
.fin span{color:var(--tinta-suave);font-size:.92rem}

/* Formularios: campos oscuros, bordes suaves y foco verde agua. Nada de estilos del navegador */
label{font-weight:600;font-size:.95rem;color:var(--tinta)}
input[type=text],input[type=password],input[type=search],input[type=email],select,textarea{width:100%;min-height:50px;font:inherit;color:var(--titulo);
  background:var(--superficie);border:1px solid var(--linea-fuerte);border-radius:var(--radio-chico);padding:10px 14px;
  -webkit-appearance:none;appearance:none;transition:border-color .15s ease,box-shadow .15s ease}
input::placeholder,textarea::placeholder{color:var(--tinta-suave);opacity:1}
select{padding-right:42px;cursor:pointer;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' viewBox='0 0 14 9'%3E%3Cpath d='M1 1l6 6 6-6' fill='none' stroke='%2386BDB4' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 16px center}
select option{background:var(--superficie);color:var(--titulo)}
input[type=text]:hover,input[type=password]:hover,input[type=search]:hover,select:hover,textarea:hover{border-color:var(--tinta-suave)}
input[type=text]:focus,input[type=password]:focus,input[type=search]:focus,input[type=email]:focus,select:focus,textarea:focus{outline:none;border-color:var(--principal);box-shadow:0 0 0 3px var(--principal-suave)}
input:user-invalid,select:user-invalid,input[aria-invalid=true],select[aria-invalid=true]{border-color:var(--error);box-shadow:0 0 0 3px var(--error-fondo)}
input[type=search]::-webkit-search-cancel-button{filter:invert(.8)}
/* Casillas y opciones propias */
input[type=checkbox],input[type=radio]{-webkit-appearance:none;appearance:none;flex:none;width:22px;height:22px;margin:0;display:inline-grid;place-content:center;
  background:var(--superficie);border:1.5px solid var(--linea-fuerte);cursor:pointer;transition:background-color .15s ease,border-color .15s ease}
input[type=checkbox]{border-radius:5px}
input[type=radio]{border-radius:50%}
input[type=checkbox]::before{content:"";width:12px;height:12px;transform:scale(0);transition:transform .12s ease;background:var(--sobre-principal);
  clip-path:polygon(14% 44%,0 65%,50% 100%,100% 16%,80% 0,43% 62%)}
input[type=radio]::before{content:"";width:10px;height:10px;border-radius:50%;transform:scale(0);transition:transform .12s ease;background:var(--sobre-principal)}
input[type=checkbox]:checked,input[type=radio]:checked{background:var(--principal);border-color:var(--principal)}
input[type=checkbox]:checked::before,input[type=radio]:checked::before{transform:scale(1)}
input[type=checkbox]:focus-visible,input[type=radio]:focus-visible{outline:3px solid var(--foco);outline-offset:2px}
.campo{display:grid;gap:6px;margin-bottom:var(--esp-4)}
.pass{position:relative}
.pass input{padding-right:100px}
.pass button{position:absolute;right:6px;top:50%;transform:translateY(-50%);min-height:38px;background:none;border:0;border-radius:var(--radio-chico);color:var(--principal);font:600 .9rem var(--letra-texto);padding:6px 10px;cursor:pointer}
.pass button:hover{background:var(--principal-suave)}
.ayuda{display:block;font-weight:400;color:var(--tinta-suave);font-size:.88rem;margin-top:4px}

/* Tarjetas: superficie con línea fina, un brillo apenas visible arriba y sombra suave */
.card{background:linear-gradient(180deg,rgba(242,233,220,.025),rgba(242,233,220,0) 120px),var(--superficie);border:1px solid var(--linea);border-radius:calc(var(--radio) + 4px);
  padding:clamp(18px,3vw,28px);box-shadow:var(--sombra-tarjeta);transition:border-color .25s ease,box-shadow .25s ease,transform .25s var(--curva)}
.card:hover{border-color:var(--linea-fuerte)}
/* Tarjeta que se puede tocar o que invita a leerla: se levanta un poco al pasar el mouse */
.tarjeta-viva:hover{transform:translateY(-3px);box-shadow:var(--sombra-alta);border-color:transparent}
.card h2{margin-bottom:var(--esp-2)}

/* Avisos. Coral para alertas reales y emergencias; ámbar para apoyo */
.alert{background:var(--error-fondo);color:var(--error);border-left:3px solid var(--error);border-radius:0 var(--radio-chico) var(--radio-chico) 0;padding:12px 16px;margin:0 0 var(--esp-3);font-size:.98rem;font-weight:600}
.alert.ok,.correcto{background:var(--bien-fondo);color:var(--bien);border-left:3px solid var(--bien);border-radius:0 var(--radio-chico) var(--radio-chico) 0;padding:12px 16px;font-weight:600}
.apoyo{background:var(--aviso-fondo);color:var(--tinta);border-left:3px solid var(--aviso-borde);border-radius:0 var(--radio-chico) var(--radio-chico) 0;padding:12px 16px;margin:var(--esp-3) 0 0;font-size:1rem}
/* Aviso de proyecto escolar: solo una línea vertical a la izquierda */
.aviso-escolar{background:none;border:0;border-left:2px solid var(--linea-fuerte);border-radius:0;padding:4px 0 4px 16px;margin:var(--esp-3) 0 var(--esp-5);font-size:.95rem;color:var(--tinta-suave);max-width:var(--ancho-lectura)}
.aviso-escolar strong{color:var(--tinta)}
.inmediato{background:var(--acento-suave);border:1px solid var(--acento);border-left:4px solid var(--acento);border-radius:var(--radio);padding:20px 22px}
.inmediato h2{margin:0 0 6px}
.inmediato p{margin:0 0 16px;font-size:1.04rem}

/* Ilustraciones de línea fina (ver ilustraciones.tsx) */
.ilus{display:block;width:100%;height:auto;fill:none;stroke-linecap:round;stroke-linejoin:round}
.ilus .t-tinta{stroke:var(--tinta-suave);stroke-width:1.6}
.ilus .t-tenue{stroke:var(--linea-fuerte);stroke-width:1.3}
.ilus .t-principal{stroke:var(--principal);stroke-width:1.8}
.ilus .t-punteado{stroke:var(--principal);stroke-width:1.8;stroke-dasharray:2 7}
.ilus .t-titulo{stroke:var(--titulo);stroke-width:1.8}
.ilus .t-acento{stroke:var(--acento);stroke-width:1.6}
.ilus .r-acento{fill:var(--acento);stroke:none}
.ilus .r-sol{fill:var(--acento-suave);stroke:var(--acento);stroke-width:1.5}
.ilus .r-principal{fill:var(--principal-suave);stroke:var(--principal);stroke-width:1.5}

/* Estado vacío: ilustración, título y una acción, centrados */
.vacio-ilustrado{display:grid;justify-items:center;text-align:center;gap:6px;padding:clamp(28px,5vw,48px) clamp(18px,4vw,40px)}
.vacio-ilustrado .ilus{width:min(220px,62%);margin-bottom:8px}
.vacio-ilustrado p{max-width:44ch;color:var(--tinta-suave)}
.vacio-ilustrado .btn{margin-top:10px}

/* Animaciones de las ilustraciones: el camino punteado avanza, el sol respira y el dibujo flota.
   Solo con movimiento permitido; con "reducir movimiento" se quedan quietas. */
@media (prefers-reduced-motion:no-preference){
  .ilus .t-punteado{animation:avanzar 2.6s linear infinite}
  .ilus .r-sol{transform-box:fill-box;transform-origin:center;animation:respirar 5s ease-in-out infinite}
  .flota{animation:flotar 7s ease-in-out infinite}
  /* Secciones que aparecen al desplazarse (sin JavaScript; si el navegador no lo soporta, se ven normal) */
  @supports (animation-timeline:view()){
    .revela{animation:revelar linear both;animation-timeline:view();animation-range:entry 0% entry 55%}
  }
}
@keyframes avanzar{to{stroke-dashoffset:-18}}
@keyframes respirar{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes flotar{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes revelar{from{opacity:.001;transform:translateY(26px)}to{opacity:1;transform:none}}

/* Estados de carga */
.cargando{display:flex;align-items:center;gap:var(--esp-3);color:var(--tinta-suave);padding:var(--esp-4) 0}
.cargando::before{content:"";flex:none;width:20px;height:20px;border-radius:50%;border:3px solid var(--linea);border-top-color:var(--principal);animation:girar .8s linear infinite}
.estado{display:grid;gap:var(--esp-3);justify-items:start;padding-bottom:var(--esp-7)}

/* Contenido de las pantallas */
.contenido{display:grid;gap:var(--esp-5);padding:var(--esp-1) 0 var(--esp-7);min-width:0}
.contenido > *{min-width:0}
.aparece{animation:aparecer .3s ease-out}
.visualmente-oculto{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

@keyframes girar{to{transform:rotate(360deg)}}
/* Solo se desplaza: el contenido nunca queda transparente aunque la animación se pause */
@keyframes aparecer{from{transform:translateY(6px)}to{transform:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
`;
