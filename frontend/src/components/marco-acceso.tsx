// Diseño común de la portada, iniciar sesión y registro: panel informativo con el logotipo,
// el aviso de 911 y 089, y una tarjeta con el contenido de cada pantalla.
// No lleva 'use dom': se usa DENTRO de los DOM components.
import type { ReactNode } from 'react';

import EstiloBase from './estilo-base';
import Logo from './logo';
import { alcance } from './alcance';

type Props = {
  titulo: string;
  texto: string;
  extra?: ReactNode;
  llamar: (numero: string) => Promise<void>;
  children: ReactNode;
};

export default function MarcoAcceso({ titulo, texto, extra, llamar, children }: Props) {
  return (
    <main className="acceso">
      <EstiloBase />
      <style>{alcance('.acceso', CSS)}</style>

      <section className="acceso-info">
        <Logo tamano="grande" />
        <div className="acceso-mensaje">
          <h1>{titulo}</h1>
          <p>{texto}</p>
          {extra}
        </div>
        <p className="sos-mini">
          Si estás en peligro, llama al{' '}
          <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>{' '}
          o denuncia de forma anónima al{' '}
          <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>.
        </p>
      </section>

      <section className="acceso-panel">
        <div className="acceso-tarjeta aparece">{children}</div>
      </section>
    </main>
  );
}

const CSS = `
.acceso{height:100vh;height:100dvh;overflow-y:auto;display:grid;grid-template-rows:auto 1fr;background:var(--bg)}
@media (min-width:880px){.acceso{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);grid-template-rows:none}}

.acceso-info{background:var(--hero);color:var(--hero-ink);padding:28px 20px 24px;display:flex;flex-direction:column;gap:24px}
@media (min-width:880px){.acceso-info{padding:48px clamp(32px,5vw,64px);justify-content:space-between;min-height:100%}}
.acceso-info h1{color:var(--hero-ink);font-size:clamp(1.6rem,1.1rem + 2.2vw,2.75rem);max-width:18ch;margin:0 0 12px}
.acceso-info p{color:var(--hero-muted);max-width:46ch;margin:0}
.acceso-info .sos-mini{color:var(--hero-ink);border-left:4px solid var(--help);padding:4px 0 4px 14px;font-size:.95rem}
.acceso-info .enlace{color:var(--hero-ink)}

.acceso-panel{display:flex;align-items:flex-start;justify-content:center;padding:24px 16px 48px}
@media (min-width:880px){.acceso-panel{align-items:center;padding:48px 32px}}
.acceso-tarjeta{width:100%;max-width:420px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:clamp(20px,4vw,32px);box-shadow:var(--shadow-2)}
.acceso-tarjeta h2{font-size:1.75rem;margin:0 0 6px}
.acceso-tarjeta .sub{color:var(--muted);margin:0 0 20px}
.acceso-tarjeta .btn{width:100%}
.acceso-tarjeta .acciones{display:grid;gap:12px}
.acceso-tarjeta .pie{margin:20px 0 0;font-size:.9rem;color:var(--muted)}
`;
