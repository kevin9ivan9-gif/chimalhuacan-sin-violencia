// Diseño común de iniciar sesión y registro: barra fija (911/089 y logo), texto e ilustración a la
// izquierda y el formulario a la derecha. No lleva 'use dom': se usa DENTRO de los DOM components.
import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';

import { alcance } from './alcance';
import BarraSuperior from './barra-superior';
import EstiloBase from './estilo-base';
import { Puerta } from './ilustraciones';

type Props = {
  titulo: string;
  texto?: string; // párrafo bajo el título; si no se da, no se muestra
  extra?: ReactNode;
  llamar: (numero: string) => Promise<void>;
  children: ReactNode;
};

const GARANTIAS = [
  'Nada se canaliza sin tu permiso.',
  'Si en una colonia hay de 1 a 4 casos, solo se muestra «menos de 5».',
  'Usamos tu cuenta solo para que entres y veas cómo va tu caso.',
];

export default function MarcoAcceso({ titulo, texto, extra, llamar, children }: Props) {
  const router = useRouter();

  return (
    <div className="acceso">
      <EstiloBase />
      <style>{alcance('.acceso', CSS)}</style>

      <BarraSuperior llamar={llamar}>
        <button type="button" className="volver-inicio" onClick={() => router.replace('/')}>← Inicio</button>
      </BarraSuperior>

      <div className="acceso-fondo" aria-hidden="true" />
      <main className="acceso-cuerpo">
        <section className="acceso-info">
          <p className="etiqueta-seccion">Chimalhuacán · proyecto escolar</p>
          <h1>{titulo}</h1>
          {texto && <p className="lead">{texto}</p>}
          {extra}
          <ul className="garantias">
            {GARANTIAS.map((g) => <li key={g}>{g}</li>)}
          </ul>
          <div className="acceso-dibujo"><div className="flota"><Puerta /></div></div>
        </section>

        <section className="acceso-panel">
          <div className="acceso-tarjeta aparece">{children}</div>
          <p className="aviso-escolar">
            <strong>Proyecto escolar de demostración.</strong> Lo que escribas no llega a ninguna institución real.
          </p>
        </section>
      </main>
    </div>
  );
}

const CSS = `
.acceso{height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden;position:relative}
/* Brillos de fondo con los colores del tema */
.acceso-fondo{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.acceso-fondo::before,.acceso-fondo::after{content:"";position:absolute;border-radius:50%}
.acceso-fondo::before{width:700px;height:520px;right:-160px;top:60px;background:radial-gradient(closest-side,var(--brillo-principal),transparent)}
.acceso-fondo::after{width:560px;height:420px;left:-200px;top:180px;background:radial-gradient(closest-side,var(--brillo-acento),transparent)}
.volver-inicio{min-height:44px;padding:8px 14px;background:none;border:1px solid var(--linea-fuerte);border-radius:var(--radio-chico);font:600 .95rem var(--letra-texto);color:var(--titulo);cursor:pointer}
.volver-inicio:hover{background:var(--superficie)}

/* Dos columnas distintas en computadora; una sola en celular, con el formulario arriba de la ilustración */
.acceso-cuerpo{position:relative;width:100%;max-width:var(--ancho-pagina);margin:0 auto;padding:36px 16px 56px;display:grid;gap:32px}
@media (min-width:760px){.acceso-cuerpo{padding:56px 40px 80px}}
@media (min-width:960px){.acceso-cuerpo{grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:72px;align-items:start}}
.acceso-info h1{max-width:16ch;font-size:clamp(2.3rem,1.6rem + 2.6vw,3.5rem);letter-spacing:-.02em}
.garantias{list-style:none;margin:30px 0 0;padding:0;display:grid;gap:10px;max-width:48ch}
.garantias li{padding:12px 16px 12px 52px;position:relative;color:var(--tinta);border:1px solid var(--linea);border-radius:calc(var(--radio) + 4px);background:rgba(42,36,30,.6)}
.garantias li::before{content:"";position:absolute;left:14px;top:50%;width:24px;height:24px;margin-top:-12px;border-radius:50%;background:var(--principal-suave);border:1px solid var(--borde-vivo)}
.garantias li::after{content:"";position:absolute;left:22px;top:50%;width:8px;height:5px;margin-top:-4px;border-left:2px solid var(--principal);border-bottom:2px solid var(--principal);transform:rotate(-45deg)}
.acceso-dibujo{max-width:300px;margin-top:32px}
@media (max-width:959px){.garantias,.acceso-dibujo{display:none}.acceso-info .lead{margin-bottom:0}}

/* Tarjeta del formulario: borde con degradado verde agua a coral y sombra profunda */
.acceso-tarjeta{position:relative;border:1px solid transparent;border-radius:20px;padding:clamp(22px,4vw,36px);
  background:linear-gradient(180deg,var(--superficie),var(--papel-2)) padding-box,linear-gradient(140deg,var(--borde-vivo),var(--linea) 40%,var(--linea) 60%,rgba(229,156,126,.5)) border-box;
  box-shadow:0 30px 60px -34px rgba(0,0,0,.95)}
.acceso-tarjeta h2{font-size:1.9rem;margin:0 0 6px}
.acceso-tarjeta .sub{color:var(--tinta-suave);margin:0 0 22px}
.acceso-tarjeta .btn{width:100%}
.acceso-tarjeta .acciones{display:grid;gap:12px}
.acceso-tarjeta .pie{margin:22px 0 0;font-size:.95rem;color:var(--tinta-suave)}
.acceso-panel .aviso-escolar{margin:20px 0 0}
`;
