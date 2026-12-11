'use dom';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'expo-router';

import { alcance } from './alcance';
import MarcoAcceso from './marco-acceso';

type Props = {
  llamar: (numero: string) => Promise<void>;
  recuperar: (usuario: string, secreto: { palabra?: string; codigo?: string }, password: string, confirmar: string) => Promise<{ ok: boolean; error?: string; mensaje?: string }>;
  dom?: import('expo/dom').DOMProps;
};

type Campo = '' | 'password' | 'confirmar' | 'todos';

// Recuperar contraseña sin correo. Camino normal: la palabra secreta que la persona eligió.
// Respaldo: el código que genera el personal en Gestión de usuarios (para quien no tiene palabra
// secreta o la olvidó). Flask revisa todo y, si algo no coincide, responde con un mensaje general.
export default function RecuperarHTML({ llamar, recuperar }: Props) {
  const router = useRouter();
  const [usuario, setUsuario] = useState('');
  const [modo, setModo] = useState<'palabra' | 'codigo'>('palabra');
  const [palabra, setPalabra] = useState('');
  const [codigo, setCodigo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [campoConError, setCampoConError] = useState<Campo>('');
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState('');

  const mostrarError = (texto: string, campo: Campo) => {
    setMensaje(texto);
    setCampoConError(campo);
  };

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const secreto = modo === 'palabra' ? palabra : codigo;
    if (usuario.trim() === '' || secreto.trim() === '') {
      mostrarError(modo === 'palabra' ? 'Escribe tu nombre de usuario y tu palabra secreta.' : 'Escribe tu nombre de usuario y el código que te dio el personal.', 'todos');
    } else if (password.length < 8) {
      mostrarError('La contraseña nueva debe tener al menos 8 caracteres.', 'password');
    } else if (password !== confirmar) {
      mostrarError('Las contraseñas no coinciden.', 'confirmar');
    } else {
      mostrarError('', '');
      setEnviando(true);
      const resultado = await recuperar(usuario.trim(), modo === 'palabra' ? { palabra } : { codigo }, password, confirmar);
      setEnviando(false);
      if (resultado.ok) {
        setPassword('');
        setConfirmar('');
        setCodigo('');
        setPalabra('');
        setListo(resultado.mensaje ?? 'Listo: tu contraseña cambió. Ya puedes iniciar sesión con la nueva.');
      } else {
        mostrarError(resultado.error ?? 'No se pudo cambiar la contraseña.', 'todos');
      }
    }
  };

  const invalido = (campo: Campo) =>
    campoConError === campo || campoConError === 'todos'
      ? { 'aria-invalid': true as const, 'aria-describedby': 'error-recuperar' }
      : {};

  return (
    <MarcoAcceso
      titulo="Recupera tu cuenta."
      texto="Como las cuentas no usan correo, recupera tu contraseña con tu palabra secreta. Si no tienes una o la olvidaste, el personal del sistema te puede dar un código."
      llamar={llamar}
    >
      <style>{alcance('.acceso', CSS)}</style>
      {listo !== '' ? (
        <div className="recuperado">
          <h2>Contraseña cambiada</h2>
          <p className="alert ok" role="status">{listo}</p>
          <p className="sub">Por seguridad, se cerraron las sesiones que tenías abiertas en otros dispositivos.</p>
          <button type="button" className="btn" onClick={() => router.replace('/iniciar-sesion')}>Iniciar sesión</button>
        </div>
      ) : (
        <form onSubmit={enviar}>
          <button type="button" className="regresar" onClick={() => router.replace('/iniciar-sesion')}>
            ← Volver
          </button>
          <h2>¿Olvidaste tu contraseña?</h2>
          {modo === 'palabra' ? (
            <div className="pasos-codigo">
              <p><strong>Escribe tu palabra secreta de recuperación.</strong></p>
              <p>Es la que elegiste al crear tu cuenta o en Cambiar contraseña. No importan las mayúsculas.</p>
            </div>
          ) : (
            <div className="pasos-codigo">
              <p><strong>Pide a tu escuela (personal del sistema) un código de recuperación.</strong></p>
              <p>Te lo entregan en persona. Dura 30 minutos y sirve una sola vez.</p>
            </div>
          )}

          {mensaje !== '' && <p className="alert" role="alert" id="error-recuperar">{mensaje}</p>}

          <div className="campo">
            <label htmlFor="usuario">Nombre de usuario</label>
            <input
              type="text"
              id="usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              maxLength={40}
              {...invalido('todos')}
            />
          </div>

          {modo === 'palabra' ? (
          <div className="campo">
            <label htmlFor="palabra">Palabra secreta</label>
            <input
              type={verPassword ? 'text' : 'password'}
              id="palabra"
              value={palabra}
              onChange={(e) => setPalabra(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={100}
              {...invalido('todos')}
            />
          </div>
          ) : (
          <div className="campo">
            <label htmlFor="codigo">
              Código de recuperación
              <span className="ayuda">8 letras y números, por ejemplo ABCD-2345. Puedes escribirlo con o sin guion.</span>
            </label>
            <input
              type="text"
              id="codigo"
              className="entrada-codigo"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              autoComplete="one-time-code"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={12}
              {...invalido('todos')}
            />
          </div>
          )}

          <div className="campo">
            <label htmlFor="password">
              Contraseña nueva
              <span className="ayuda">Mínimo 8 caracteres.</span>
            </label>
            <div className="pass">
              <input
                type={verPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                {...invalido('password')}
              />
              <button type="button" aria-controls="password confirmar" onClick={() => setVerPassword(!verPassword)}>
                {verPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          <div className="campo">
            <label htmlFor="confirmar">Confirma tu contraseña nueva</label>
            <input
              type={verPassword ? 'text' : 'password'}
              id="confirmar"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              autoComplete="new-password"
              {...invalido('confirmar')}
            />
          </div>

          <button className="btn" type="submit" disabled={enviando} aria-busy={enviando}>
            {enviando ? 'Cambiando...' : 'Cambiar contraseña'}
          </button>

          <div className="otro-camino">
            {modo === 'palabra' ? (
              <>
                <p>¿No tienes palabra secreta o la olvidaste? Pide a tu escuela (personal del sistema) un código de recuperación.</p>
                <button type="button" className="enlace-azul" onClick={() => { setModo('codigo'); mostrarError('', ''); }}>
                  Tengo un código del personal
                </button>
              </>
            ) : (
              <button type="button" className="enlace-azul" onClick={() => { setModo('palabra'); mostrarError('', ''); }}>
                Usar mi palabra secreta
              </button>
            )}
          </div>
        </form>
      )}
    </MarcoAcceso>
  );
}

const CSS = `
.pasos-codigo{display:grid;gap:4px;margin:0 0 20px;padding:12px 16px;border-left:3px solid var(--principal);background:var(--principal-suave);border-radius:0 var(--radio-chico) var(--radio-chico) 0}
.pasos-codigo p{margin:0;font-size:.95rem}
.pasos-codigo p + p{color:var(--tinta-suave)}
.entrada-codigo{font-family:ui-monospace,"Cascadia Mono",Consolas,monospace;letter-spacing:.14em;text-transform:uppercase}
.otro-camino{margin:20px 0 0;padding-top:16px;border-top:1px solid var(--linea);font-size:.95rem;color:var(--tinta-suave)}
.otro-camino p{margin:0 0 6px}
.recuperado{display:grid;gap:12px}
.recuperado .sub{margin:0}
`;
