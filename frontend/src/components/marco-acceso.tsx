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
  texto: string;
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

      <main className="acceso-cuerpo">
        <section className="acceso-info">
          <p className="etiqueta-seccion">Chimalhuacán · proyecto escolar</p>
          <h1>{titulo}</h1>
          <p className="lead">{texto}</p>
          {extra}
          <ul className="garantias">
            {GARANTIAS.map((g) => <li key={g}>{g}</li>)}
          </ul>
          <div className="acceso-dibujo"><Puerta /></div>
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
.acceso{height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden}
.volver-inicio{min-height:44px;padding:8px 14px;background:none;border:1px solid var(--linea-fuerte);border-radius:var(--radio-chico);font:600 .95rem var(--letra-texto);color:var(--titulo);cursor:pointer}
.volver-inicio:hover{background:var(--superficie)}

/* Dos columnas distintas en computadora; una sola en celular, con el formulario arriba de la ilustración */
.acceso-cuerpo{width:100%;max-width:var(--ancho-pagina);margin:0 auto;padding:36px 16px 56px;display:grid;gap:32px}
@media (min-width:760px){.acceso-cuerpo{padding:56px 40px 80px}}
@media (min-width:960px){.acceso-cuerpo{grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:72px;align-items:start}}
.acceso-info h1{max-width:16ch}
.garantias{list-style:none;margin:28px 0 0;padding:0;border-top:1px solid var(--linea);max-width:46ch}
.garantias li{padding:12px 0 12px 28px;border-bottom:1px solid var(--linea);position:relative;color:var(--tinta-suave)}
.garantias li::before{content:"";position:absolute;left:4px;top:1.15em;width:10px;height:6px;border-left:2px solid var(--principal);border-bottom:2px solid var(--principal);transform:rotate(-45deg)}
.acceso-dibujo{max-width:300px;margin-top:32px}
@media (max-width:959px){.garantias,.acceso-dibujo{display:none}.acceso-info .lead{margin-bottom:0}}

.acceso-tarjeta{background:var(--superficie);border:1px solid var(--linea);border-radius:var(--radio);padding:clamp(22px,4vw,34px)}
.acceso-tarjeta h2{font-size:1.9rem;margin:0 0 6px}
.acceso-tarjeta .sub{color:var(--tinta-suave);margin:0 0 22px}
.acceso-tarjeta .btn{width:100%}
.acceso-tarjeta .acciones{display:grid;gap:12px}
.acceso-tarjeta .pie{margin:22px 0 0;font-size:.95rem;color:var(--tinta-suave)}
.acceso-panel .aviso-escolar{margin:20px 0 0}
`;
