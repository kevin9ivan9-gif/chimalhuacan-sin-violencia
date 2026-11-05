'use dom';

import { useRouter } from 'expo-router';

type Props = {
  llamar: (numero: string) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

export default function PortadaHTML({ llamar }: Props) {
  const router = useRouter();

  return (
    <main className="login">
      <style>{CSS}</style>

      <section className="login-info">
        <span className="brand">Chimalhuacán sin violencia</span>
        <div>
          <h1>Datos, reportes y ayuda para una comunidad más segura</h1>
          <p>Detecta señales de violencia, recibe orientación y da seguimiento a tu caso.</p>
          <ol className="flujo" aria-label="Pasos del proceso">
            <li>Detecte</li><li>Evalúe</li><li>Oriente</li><li>Canalice</li><li>Seguimiento</li><li>Indicadores</li>
          </ol>
        </div>
        <p className="sos-mini">
          Si estás en peligro, llama al{' '}
          <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>{' '}
          o denuncia de forma anónima al{' '}
          <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>.
        </p>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <h2>Te damos la bienvenida</h2>
          <p className="sub">Para comenzar, inicia sesión o crea tu cuenta.</p>

          <p className="aviso-escolar" role="note">
            <strong>Proyecto escolar de demostración.</strong> Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.
          </p>

          <div className="acciones">
            <button type="button" className="btn" onClick={() => router.push('/iniciar-sesion')}>Iniciar sesión</button>
            <button type="button" className="btn sec" onClick={() => router.push('/registro')}>Registrarse</button>
          </div>

          <p className="privacy">Tus datos se usan solo para iniciar sesión y darte seguimiento.</p>
        </div>
      </section>
    </main>
  );
}

const CSS = `
:root{--bg:#F4F6F8;--surface:#FFFFFF;--ink:#1F2A37;--muted:#566272;--line:#D5DBE2;--blue:#2C4A6E;--help:#B7791F;--aviso-bg:#FFF6E5;--hero:#1E3550;--hero-ink:#F4F6F8;
--serif:Georgia,"Times New Roman",serif;--sans:system-ui,-apple-system,"Segoe UI",sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#141A22;--surface:#1D2630;--ink:#E7ECF2;--muted:#9AA7B6;--line:#33404E;--blue:#8DB0DA;--help:#E3A94B;--aviso-bg:#2A2214;--hero:#0E1621}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:400 1rem/1.6 var(--sans)}
:focus-visible{outline:3px solid var(--help);outline-offset:2px}

.login{height:100vh;height:100dvh;overflow-y:auto;display:grid;background:var(--bg)}
@media (min-width:860px){.login{grid-template-columns:1.1fr 1fr}}

.login-info{background:var(--hero);color:var(--hero-ink);padding:32px 28px;display:flex;flex-direction:column;justify-content:space-between;gap:40px}
@media (min-width:860px){.login-info{padding:48px 56px}}
.brand{font:600 1.2rem var(--serif);color:var(--hero-ink)}
.login-info h1{font:600 clamp(1.9rem,4.5vw,3rem)/1.12 var(--serif);margin:0 0 14px;letter-spacing:-.01em;max-width:16ch}
.login-info p{margin:0;opacity:.88;max-width:44ch}
.flujo{list-style:none;margin:22px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px;counter-reset:p}
.flujo li{counter-increment:p;font-size:.82rem;border:1px solid rgba(244,246,248,.4);border-radius:999px;padding:3px 12px}
.flujo li::before{content:counter(p) ". "}
.login-info .sos-mini{border-left:4px solid var(--help);padding-left:14px;font-size:.92rem;opacity:1}
.enlace{background:none;border:0;padding:0;font:inherit;color:var(--hero-ink);font-weight:600;text-decoration:underline;cursor:pointer}

.login-panel{display:flex;align-items:center;justify-content:center;padding:32px 20px}
.login-card{width:100%;max-width:400px}
.login-card h2{font:600 1.8rem/1.2 var(--serif);margin:0 0 6px}
.sub{color:var(--muted);margin:0 0 24px}

.btn{display:block;width:100%;text-align:center;background:var(--blue);color:var(--surface);border:0;border-radius:6px;padding:13px 20px;font:600 1rem var(--sans);cursor:pointer}
.btn:hover{filter:brightness(1.1)}
.acciones{display:grid;gap:12px}
.btn.sec{background:transparent;color:var(--blue);box-shadow:inset 0 0 0 2px var(--blue)}
.privacy{margin:18px 0 0;font-size:.85rem;color:var(--muted)}
.aviso-escolar{background:var(--aviso-bg);border-left:4px solid var(--help);border-radius:0 6px 6px 0;padding:10px 14px;margin:0 0 20px;font-size:.92rem}
`;
