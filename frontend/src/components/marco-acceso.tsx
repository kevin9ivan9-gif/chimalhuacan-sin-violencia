// Diseño común de iniciar sesión y registro: panel oscuro con el logotipo, el mensaje y el aviso
// de 911 y 089 (como la portada), y una tarjeta con el formulario.
// No lleva 'use dom': se usa DENTRO de los DOM components.
import type { ReactNode } from 'react';

import { alcance } from './alcance';
import EstiloBase from './estilo-base';
import Logo from './logo';

type Props = {
  titulo: string;
  texto: string;
  extra?: ReactNode;
  llamar: (numero: string) => Promise<void>;
  children: ReactNode;
};

const GARANTIAS = [
  'Nada se canaliza sin tu permiso.',
  'Las cifras pequeñas se ocultan para proteger tu privacidad.',
  'Proyecto escolar de demostración: los casos no llegan a instituciones reales.',
];

export default function MarcoAcceso({ titulo, texto, extra, llamar, children }: Props) {
  return (
    <main className="acceso">
      <EstiloBase />
      <style>{alcance('.acceso', CSS)}</style>

      <section className="acceso-info">
        <div className="acceso-fondo" aria-hidden="true">
          <span className="luz luz-1" />
          <span className="luz luz-2" />
          <span className="cuadricula" />
        </div>
        <Logo tamano="grande" />
        <div className="acceso-mensaje">
          <h1>{titulo}</h1>
          <p>{texto}</p>
          {extra}
          <ul className="garantias">
            {GARANTIAS.map((g) => (
              <li key={g}>
                <span className="check" aria-hidden="true">✓</span>
                {g}
              </li>
            ))}
          </ul>
        </div>
        <p className="sos-mini">
          <span className="sos-icono" aria-hidden="true">!</span>
          <span>
            Si estás en peligro, llama al{' '}
            <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>{' '}
            o denuncia de forma anónima al{' '}
            <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>.
          </span>
        </p>
      </section>

      <section className="acceso-panel">
        <div className="acceso-tarjeta aparece">{children}</div>
      </section>
    </main>
  );
}

const CSS = `
.acceso{height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden;display:block;background:var(--bg)}
/* En celular el panel y la tarjeta van uno debajo del otro en flujo normal. Como rejilla de alto fijo,
   el panel (con overflow:hidden) se recortaba y ocultaba el aviso de 911. */
@media (min-width:960px){.acceso{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr)}}

.acceso-info{position:relative;isolation:isolate;overflow:hidden;background:var(--hero);color:var(--hero-ink);padding:24px 20px 28px;display:flex;flex-direction:column;gap:28px}
@media (min-width:960px){.acceso-info{padding:44px clamp(32px,5vw,72px);justify-content:space-between;min-height:100%}}
.acceso-fondo{position:absolute;inset:0;z-index:-1}
.luz{position:absolute;border-radius:50%;filter:blur(80px);opacity:.55}
.luz-1{width:520px;height:520px;left:-180px;top:-200px;background:radial-gradient(circle,#5B3DF5,transparent 65%)}
.luz-2{width:480px;height:480px;right:-200px;bottom:-220px;background:radial-gradient(circle,#C2337F,transparent 65%)}
.cuadricula{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);
  background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse 80% 70% at 40% 40%,#000 30%,transparent 80%);mask-image:radial-gradient(ellipse 80% 70% at 40% 40%,#000 30%,transparent 80%)}
.acceso-info h1{color:#fff;font-size:clamp(1.9rem,1.1rem + 2.8vw,3.3rem);line-height:1.05;letter-spacing:-.035em;max-width:16ch;margin:0 0 14px}
.acceso-info p{color:var(--hero-muted);max-width:46ch;margin:0;font-size:1.05rem}
.garantias{list-style:none;margin:24px 0 0;padding:0;display:none;gap:12px}
@media (min-width:960px){.garantias{display:grid}}
.garantias li{display:flex;gap:12px;align-items:flex-start;color:var(--hero-ink);font-size:.95rem}
.check{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(169,150,255,.18);color:#C9BEFF;font-size:.75rem;font-weight:800}
.sos-mini{display:flex;align-items:center;gap:12px;margin:0;padding:12px 16px;max-width:480px;border-radius:14px;font-size:.93rem;
  background:rgba(255,181,71,.08);border:1px solid rgba(255,181,71,.35);color:var(--hero-ink)}
.sos-mini .enlace{color:#FFB547;font-weight:800}
.sos-icono{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#FFB547;color:#070B1A;font-weight:800;font-size:.85rem}

.acceso-panel{display:flex;align-items:flex-start;justify-content:center;padding:28px 16px 48px}
@media (min-width:960px){.acceso-panel{align-items:center;padding:48px 32px}}
.acceso-tarjeta{width:100%;max-width:440px;background:var(--surface);border:1px solid var(--line);border-radius:24px;padding:clamp(22px,4vw,36px);box-shadow:var(--shadow-2)}
.acceso-tarjeta h2{font-size:1.9rem;letter-spacing:-.03em;margin:0 0 6px}
.acceso-tarjeta .sub{color:var(--muted);margin:0 0 22px}
.acceso-tarjeta .btn{width:100%}
.acceso-tarjeta .acciones{display:grid;gap:12px}
.acceso-tarjeta .pie{margin:22px 0 0;font-size:.92rem;color:var(--muted);text-align:center}
`;
