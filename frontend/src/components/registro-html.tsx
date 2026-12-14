'use dom';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'expo-router';

import { alcance } from './alcance';
import MarcoAcceso from './marco-acceso';

type Props = {
  llamar: (numero: string) => Promise<void>;
  registrarse: (usuario: string, password: string, confirmar: string, palabra: string) => Promise<{ ok: boolean; error?: string }>;
  dom?: import('expo/dom').DOMProps;
};

// La misma regla que USUARIO_RE en tu app.py
const USUARIO_RE = /^[A-Za-z0-9_.-]{3,40}$/;

type Campo = '' | 'usuario' | 'password' | 'confirmar' | 'palabra' | 'todos';

// Mismas reglas que Flask: la palabra secreta no distingue mayúsculas ni espacios de más.
const normalizar = (valor: string) => valor.trim().split(/\s+/).join(' ').toLowerCase();

export default function RegistroHTML({ llamar, registrarse }: Props) {
  const router = useRouter();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [palabra, setPalabra] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [campoConError, setCampoConError] = useState<Campo>('');
  const [enviando, setEnviando] = useState(false);

  const mostrarError = (texto: string, campo: Campo) => {
    setMensaje(texto);
    setCampoConError(campo);
  };

  const crearCuenta = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Mismas validaciones que la ruta /api/registro de Flask
    if (!USUARIO_RE.test(usuario.trim())) {
      mostrarError('El usuario debe tener de 3 a 40 caracteres: letras, números, punto, guion o guion bajo.', 'usuario');
    } else if (password.length < 8) {
      mostrarError('La contraseña debe tener al menos 8 caracteres.', 'password');
    } else if (password !== confirmar) {
      mostrarError('Las contraseñas no coinciden.', 'confirmar');
    } else if (normalizar(palabra).length < 6) {
      mostrarError('La palabra secreta debe tener al menos 6 caracteres.', 'palabra');
    } else if (normalizar(palabra) === usuario.trim().toLowerCase()) {
      mostrarError('La palabra secreta no puede ser igual a tu nombre de usuario.', 'palabra');
    } else if (normalizar(palabra) === normalizar(password)) {
      mostrarError('La palabra secreta no puede ser igual a tu contraseña.', 'palabra');
    } else {
      mostrarError('', '');
      setEnviando(true);
      const resultado = await registrarse(usuario, password, confirmar, palabra);
      setEnviando(false);
      if (resultado.ok) {
        router.replace('/detecte');
      } else {
        mostrarError(resultado.error ?? 'No se pudo crear la cuenta.', 'usuario');
      }
    }
  };

  // Marca en rojo solo el campo que tiene el problema y lo conecta con el mensaje.
  const invalido = (campo: Campo) =>
    campoConError === campo || campoConError === 'todos'
      ? { 'aria-invalid': true as const, 'aria-describedby': 'error-registro' }
      : {};

  return (
    <MarcoAcceso
      titulo="Crea tu cuenta y empieza a tu ritmo."
      texto="Con tu cuenta puedes responder las preguntas, recibir orientación y ver cómo va tu caso. Toma un minuto."
      llamar={llamar}
    >
      <form onSubmit={crearCuenta}>
        <button type="button" className="regresar" onClick={() => router.replace('/')}>
          ← Volver
        </button>
        <h2>Registrarse</h2>
        <p className="sub">Elige un nombre de usuario y una contraseña.</p>

        {mensaje !== '' && <p className="alert" role="alert" id="error-registro">{mensaje}</p>}

        <div className="campo">
          <label htmlFor="usuario">
            Nombre de usuario
            <span className="ayuda">De 3 a 40 caracteres: letras, números, punto, guion o guion bajo. Puedes usar un apodo; no necesitas tu nombre completo.</span>
            <span className="ayuda aviso-usuario">Elige bien tu nombre de usuario; después no se podrá cambiar.</span>
          </label>
          <input
            type="text"
            id="usuario"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            maxLength={40}
            {...invalido('usuario')}
          />
        </div>

        <div className="campo">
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
              {...invalido('password')}
            />
            <button type="button" aria-controls="password confirmar" onClick={() => setVerPassword(!verPassword)}>
              {verPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
        </div>

        <div className="campo">
          <label htmlFor="confirmar">Confirma tu contraseña</label>
          <input
            type={verPassword ? 'text' : 'password'}
            id="confirmar"
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            autoComplete="new-password"
            {...invalido('confirmar')}
          />
        </div>

        <div className="campo campo-palabra">
          <label htmlFor="palabra">
            Palabra secreta de recuperación
            <span className="ayuda">
              Te sirve para recuperar tu cuenta si olvidas la contraseña. Elige algo que solo tú sepas;
              no uses tu fecha de nacimiento ni tu nombre. Mínimo 6 caracteres, distinta de tu usuario y
              de tu contraseña. No importan las mayúsculas.
            </span>
          </label>
          <input
            type={verPassword ? 'text' : 'password'}
            id="palabra"
            value={palabra}
            onChange={(e) => setPalabra(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={100}
            {...invalido('palabra')}
          />
        </div>

        <button className="btn" type="submit" disabled={enviando} aria-busy={enviando}>
          {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>

        <style>{alcance('.acceso', '.campo-palabra{padding-top:16px;border-top:1px solid var(--linea)}.aviso-usuario{color:var(--aviso-tinta);font-weight:600}')}</style>
        <p className="pie">
          ¿Ya tienes cuenta?{' '}
          <button type="button" className="enlace-azul" onClick={() => router.replace('/iniciar-sesion')}>
            Inicia sesión
          </button>
        </p>
      </form>
    </MarcoAcceso>
  );
}
