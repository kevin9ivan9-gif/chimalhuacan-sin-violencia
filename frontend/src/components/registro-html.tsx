'use dom';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'expo-router';

type Props = {
  llamar: (numero: string) => Promise<void>;
  registrarse: (usuario: string, password: string, confirmar: string) => Promise<{ ok: boolean; error?: string }>;
  dom?: import('expo/dom').DOMProps;
};

// La misma regla que USUARIO_RE en tu app.py
const USUARIO_RE = /^[A-Za-z0-9_.-]{3,40}$/;

export default function RegistroHTML({ llamar, registrarse }: Props) {
  const router = useRouter();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);

  const crearCuenta = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Mismas validaciones que la ruta /api/registro de Flask
    if (!USUARIO_RE.test(usuario.trim())) {
      setMensaje('El usuario debe tener de 3 a 40 caracteres: letras, números, punto, guion o guion bajo.');
    } else if (password.length < 8) {
      setMensaje('La contraseña debe tener al menos 8 caracteres.');
    } else if (password !== confirmar) {
      setMensaje('Las contraseñas no coinciden.');
    } else {
      setMensaje('');
      setEnviando(true);
      const resultado = await registrarse(usuario, password, confirmar);
      setEnviando(false);
      if (resultado.ok) {
        router.replace('/detecte');
      } else {
        setMensaje(resultado.error ?? 'No se pudo crear la cuenta.');
      }
    }
  };

  return (
    <main className="login">
      <style>{CSS}</style>

      <section className="login-info">
        <span className="brand">Chimalhuacán sin violencia</span>
        <div>
          <h1>Crea tu cuenta para comenzar</h1>
          <p>Con tu cuenta podrás responder el cuestionario, recibir orientación y consultar el seguimiento de tu caso.</p>
        </div>
        <p className="sos-mini">
          Si estás en peligro, llama al{' '}
          <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>{' '}
          o denuncia de forma anónima al{' '}
          <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>.
        </p>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={crearCuenta}>
          <button type="button" className="volver" onClick={() => router.replace('/')}>
            ← Volver
          </button>
          <h2>Registrarse</h2>
          <p className="sub">Elige un nombre de usuario y una contraseña.</p>

          {mensaje !== '' && <p className="alert" role="alert">{mensaje}</p>}

          <div className="field">
            <label htmlFor="usuario">
              Nombre de usuario
              <span className="ayuda">De 3 a 40 caracteres: letras, números, punto, guion o guion bajo. Puedes usar un apodo; no necesitas tu nombre completo.</span>
            </label>
            <input
              type="text"
              id="usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              maxLength={40}
            />
          </div>

          <div className="field">
            <label htmlFor="password">
              Contraseña
              <span className="ayuda">Mínimo 8 caracteres.</span>
            </label>
            <div className="pass">
              <input
                type={verPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
              <button type="button" onClick={() => setVerPassword(!verPassword)}>
                {verPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="confirmar">Confirma tu contraseña</label>
            <input
              type={verPassword ? 'text' : 'password'}
              id="confirmar"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          <button className="btn" type="submit" disabled={enviando}>
            {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>

          <p className="privacy">
            ¿Ya tienes cuenta?{' '}
            <button type="button" className="enlace-azul" onClick={() => router.replace('/iniciar-sesion')}>
              Inicia sesión
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}

const CSS = `
:root{--bg:#F4F6F8;--surface:#FFFFFF;--ink:#1F2A37;--muted:#566272;--line:#D5DBE2;--blue:#2C4A6E;--help:#B7791F;--err:#A12B2B;--errbg:#FBEAEA;--ok:#3C7A57;--okbg:#E8F3EC;--hero:#1E3550;--hero-ink:#F4F6F8;
--serif:Georgia,"Times New Roman",serif;--sans:system-ui,-apple-system,"Segoe UI",sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#141A22;--surface:#1D2630;--ink:#E7ECF2;--muted:#9AA7B6;--line:#33404E;--blue:#8DB0DA;--help:#E3A94B;--err:#F08A8A;--errbg:#34191B;--ok:#6BBF8F;--okbg:#17291F;--hero:#0E1621}}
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
.login-info .sos-mini{border-left:4px solid var(--help);padding-left:14px;font-size:.92rem;opacity:1}
.enlace{background:none;border:0;padding:0;font:inherit;color:var(--hero-ink);font-weight:600;text-decoration:underline;cursor:pointer}

.login-panel{display:flex;align-items:center;justify-content:center;padding:32px 20px}
.login-card{width:100%;max-width:400px}
.volver{display:inline-block;margin-bottom:20px;font-size:.92rem;background:none;border:0;padding:0;color:var(--blue);cursor:pointer}
.volver:hover{text-decoration:underline}
.login-card h2{font:600 1.8rem/1.2 var(--serif);margin:0 0 6px}
.sub{color:var(--muted);margin:0 0 24px}

.field{margin-bottom:18px}
label{display:block;font-weight:600;font-size:.92rem;margin-bottom:6px}
.ayuda{display:block;font-weight:400;color:var(--muted);font-size:.83rem;margin-top:5px}
input[type=text],input[type=password]{width:100%;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:11px 12px}
input:focus{border-color:var(--blue)}
.pass{position:relative}
.pass input{padding-right:84px}
.pass button{position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:0;color:var(--blue);font:600 .85rem var(--sans);padding:6px 8px;cursor:pointer}

.btn{display:block;width:100%;background:var(--blue);color:var(--surface);border:0;border-radius:6px;padding:12px 20px;font:600 1rem var(--sans);cursor:pointer}
.btn:hover{filter:brightness(1.1)}
.btn:disabled{opacity:.7;cursor:default}
.alert{background:var(--errbg);color:var(--err);border-left:4px solid var(--err);border-radius:0 6px 6px 0;padding:10px 14px;margin:0 0 18px;font-size:.93rem}
.alert.ok{background:var(--okbg);color:var(--ok);border-left-color:var(--ok)}
.privacy{margin:18px 0 0;font-size:.85rem;color:var(--muted)}
.enlace-azul{background:none;border:0;padding:0;font:inherit;color:var(--blue);font-weight:600;text-decoration:underline;cursor:pointer}
`;