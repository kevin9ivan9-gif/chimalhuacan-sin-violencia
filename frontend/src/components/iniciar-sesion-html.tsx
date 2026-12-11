'use dom';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'expo-router';

import { alcance } from './alcance';
import MarcoAcceso from './marco-acceso';

type Props = {
  llamar: (numero: string) => Promise<void>;
  iniciarSesion: (usuario: string, password: string) => Promise<{ ok: boolean; error?: string; inicio?: string }>;
  dom?: import('expo/dom').DOMProps;
};

export default function IniciarSesionHTML({ llamar, iniciarSesion }: Props) {
  const router = useRouter();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);

  const entrar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensaje('');
    setEnviando(true);
    const resultado = await iniciarSesion(usuario, password);
    setEnviando(false);
    if (resultado.ok) {
      router.replace(resultado.inicio === '/personal' ? '/personal' : '/detecte');
    } else {
      setMensaje(resultado.error ?? 'No se pudo iniciar sesión.');
    }
  };

  const hayError = mensaje !== '';

  return (
    <MarcoAcceso
      titulo="Qué bueno que regresas."
      texto="Entra para seguir donde te quedaste: ver tu resultado, la orientación o en qué va tu caso."
      llamar={llamar}
    >
      <style>{alcance('.acceso', '.olvide{margin:-6px 0 18px;text-align:right;font-size:.95rem}')}</style>
      <form onSubmit={entrar} noValidate={false}>
        <button type="button" className="regresar" onClick={() => router.replace('/')}>
          ← Volver
        </button>
        <h2>Iniciar sesión</h2>
        <p className="sub">Escribe tu nombre de usuario y tu contraseña.</p>

        {hayError && <p className="alert" role="alert" id="error-acceso">{mensaje}</p>}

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
            required
            autoFocus
            aria-invalid={hayError || undefined}
            aria-describedby={hayError ? 'error-acceso' : undefined}
          />
        </div>

        <div className="campo">
          <label htmlFor="password">Contraseña</label>
          <div className="pass">
            <input
              type={verPassword ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              aria-invalid={hayError || undefined}
              aria-describedby={hayError ? 'error-acceso' : undefined}
            />
            <button type="button" aria-controls="password" onClick={() => setVerPassword(!verPassword)}>
              {verPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
        </div>

        <p className="olvide">
          <button type="button" className="enlace-azul" onClick={() => router.push('/recuperar')}>
            ¿Olvidaste tu contraseña?
          </button>
        </p>

        <button className="btn" type="submit" disabled={enviando} aria-busy={enviando}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
        <p className="pie">
          ¿No tienes cuenta?{' '}
          <button type="button" className="enlace-azul" onClick={() => router.replace('/registro')}>
            Regístrate
          </button>
        </p>
      </form>
    </MarcoAcceso>
  );
}
