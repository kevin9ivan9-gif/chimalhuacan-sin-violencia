'use dom';

import { useCallback, useEffect, useState, type FormEvent } from 'react';

import type { Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Llave } from './ilustraciones';

type Props = PropsMarco & {
  cambiarPassword: (actual: string, nueva: string, confirmar: string) => Promise<Resultado>;
  cargarEstadoPalabra: () => Promise<Resultado & { tiene_palabra?: boolean }>;
  cambiarPalabra: (actual: string, palabra: string, confirmarPalabra: string) => Promise<Resultado & { mensaje?: string }>;
  dom?: import('expo/dom').DOMProps;
};

const normalizar = (valor: string) => valor.trim().split(/\s+/).join(' ').toLowerCase();

// Palabra secreta de recuperación: sirve para cambiar la contraseña en /recuperar sin ayuda del personal.
// Las cuentas creadas antes de esta función no tienen una; aquí la pueden crear.
function FormularioPalabra({ usuario, cargarEstadoPalabra, cambiarPalabra }: Pick<Props, 'usuario' | 'cargarEstadoPalabra' | 'cambiarPalabra'>) {
  const [tiene, setTiene] = useState<boolean | null>(null);
  const [actual, setActual] = useState('');
  const [palabra, setPalabra] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    const resultado = await cargarEstadoPalabra();
    if (resultado.ok) setTiene(Boolean(resultado.tiene_palabra));
  }, [cargarEstadoPalabra]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setExito('');
    // Mismas reglas que /api/cambiar-palabra de Flask
    if (normalizar(palabra).length < 6) {
      setError('La palabra secreta debe tener al menos 6 caracteres.');
    } else if (normalizar(palabra) !== normalizar(confirmar)) {
      setError('Las palabras secretas no coinciden.');
    } else if (normalizar(palabra) === usuario.toLowerCase()) {
      setError('La palabra secreta no puede ser igual a tu nombre de usuario.');
    } else if (normalizar(palabra) === normalizar(actual)) {
      setError('La palabra secreta no puede ser igual a tu contraseña.');
    } else {
      setEnviando(true);
      const resultado = await cambiarPalabra(actual, palabra, confirmar);
      setEnviando(false);
      if (resultado.ok) {
        setActual('');
        setPalabra('');
        setConfirmar('');
        setExito(resultado.mensaje ?? 'Tu palabra secreta quedó guardada.');
        setTiene(true);
      } else {
        setError(resultado.error ?? 'No se pudo guardar la palabra secreta.');
      }
    }
  };

  const tipo = ver ? 'text' : 'password';

  return (
    <form className="card cuenta" onSubmit={enviar} aria-labelledby="t-palabra">
      <h2 id="t-palabra">Palabra secreta de recuperación</h2>
      {tiene === false && (
        <p className="apoyo" role="note">
          <strong>Aún no tienes una.</strong> Créala para poder recuperar tu cuenta tú sola o tú solo si olvidas la contraseña.
        </p>
      )}
      {tiene === true && <p className="estado-palabra">✓ Ya tienes una palabra secreta. Aquí puedes cambiarla.</p>}
      <p className="nota">Elige algo que solo tú sepas; no uses tu fecha de nacimiento ni tu nombre. Mínimo 6 caracteres, distinta de tu usuario y de tu contraseña.</p>

      {error !== '' && <p className="alert" role="alert">{error}</p>}
      {exito !== '' && <p className="alert ok" role="status">{exito}</p>}

      <div className="campo">
        <label htmlFor="actual-palabra">Contraseña actual</label>
        <input type="password" id="actual-palabra" value={actual} onChange={(e) => setActual(e.target.value)} autoComplete="current-password" required />
      </div>
      <div className="campo">
        <label htmlFor="palabra">{tiene ? 'Palabra secreta nueva' : 'Palabra secreta'}</label>
        <input type={tipo} id="palabra" value={palabra} onChange={(e) => setPalabra(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={100} required />
      </div>
      <div className="campo">
        <label htmlFor="confirmar-palabra">Confírmala</label>
        <input type={tipo} id="confirmar-palabra" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={100} required />
      </div>
      <label className="mostrar">
        <input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} />
        Mostrar palabra secreta
      </label>
      <button className="btn" type="submit" disabled={enviando} aria-busy={enviando}>
        {enviando ? 'Guardando...' : tiene ? 'Cambiar palabra secreta' : 'Crear palabra secreta'}
      </button>
    </form>
  );
}

export default function CuentaHTML({ cambiarPassword, cargarEstadoPalabra, cambiarPalabra, ...marco }: Props) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setExito('');
    // Mismas validaciones que la ruta /api/cambiar-password de Flask
    if (nueva.length < 8) {
      setError('La contraseña nueva debe tener al menos 8 caracteres.');
    } else if (nueva !== confirmar) {
      setError('Las contraseñas no coinciden.');
    } else if (nueva === actual) {
      setError('La contraseña nueva debe ser distinta de la actual.');
    } else {
      setEnviando(true);
      const resultado = await cambiarPassword(actual, nueva, confirmar);
      setEnviando(false);
      if (resultado.ok) {
        setActual('');
        setNueva('');
        setConfirmar('');
        setExito('Tu contraseña se cambió. Las sesiones abiertas en otros dispositivos se cerraron.');
      } else {
        setError(resultado.error ?? 'No se pudo cambiar la contraseña.');
      }
    }
  };

  const tipo = verPassword ? 'text' : 'password';

  return (
    <MarcoProceso {...marco} pantalla="s-cuenta" dibujo={<Llave />}>
      <style>{alcance('.s-cuenta', CSS)}</style>

      <p className="etiqueta-seccion">Tu cuenta</p>
      <h1>Cambiar contraseña</h1>
      <p className="lead">Por tu seguridad, primero escribe tu contraseña actual. Aquí también puedes crear o cambiar tu palabra secreta de recuperación.</p>

      {/* El nombre de usuario se muestra solo como texto: no hay ninguna forma de cambiarlo
          (ni aquí ni en la API). Los casos se guardan con este nombre. */}
      <section className="usuario-fijo" aria-labelledby="t-usuario">
        <h2 id="t-usuario">Tu nombre de usuario</h2>
        <p className="usuario-valor">{marco.usuario || '…'}</p>
        <p className="usuario-nota">El nombre de usuario no se puede cambiar. Aquí solo puedes cambiar tu contraseña y tu palabra secreta.</p>
      </section>

      <div className="formularios">
      <form className="card cuenta" onSubmit={enviar} aria-labelledby="t-password">
        <h2 id="t-password">Contraseña</h2>
        {error !== '' && <p className="alert" role="alert">{error}</p>}
        {exito !== '' && <p className="alert ok" role="status">{exito}</p>}

        <div className="campo">
          <label htmlFor="actual">Contraseña actual</label>
          <input
            type={tipo}
            id="actual"
            value={actual}
            onChange={(e) => setActual(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="nueva">
            Contraseña nueva
            <span className="ayuda">Mínimo 8 caracteres.</span>
          </label>
          <input
            type={tipo}
            id="nueva"
            value={nueva}
            onChange={(e) => setNueva(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="confirmar">Confirma la contraseña nueva</label>
          <input
            type={tipo}
            id="confirmar"
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <label className="mostrar">
          <input type="checkbox" checked={verPassword} onChange={(e) => setVerPassword(e.target.checked)} />
          Mostrar contraseñas
        </label>

        <button className="btn" type="submit" disabled={enviando} aria-busy={enviando}>
          {enviando ? 'Guardando...' : 'Cambiar contraseña'}
        </button>
      </form>

      <FormularioPalabra usuario={marco.usuario} cargarEstadoPalabra={cargarEstadoPalabra} cambiarPalabra={cambiarPalabra} />
      </div>
    </MarcoProceso>
  );
}

const CSS = `
.usuario-fijo{display:grid;gap:2px;max-width:940px;margin:8px 0 18px;padding:14px 18px;border:1px solid var(--linea);border-left:3px solid var(--principal);border-radius:0 12px 12px 0;background:var(--papel-2)}
.usuario-fijo h2{margin:0;font:600 .8rem var(--letra-texto);letter-spacing:.08em;text-transform:uppercase;color:var(--tinta-suave)}
.usuario-valor{margin:0;font:600 1.25rem var(--letra-texto);color:var(--titulo);overflow-wrap:anywhere}
.usuario-nota{margin:0;font-size:.88rem;color:var(--tinta-suave)}
.formularios{display:grid;gap:20px;margin:12px 0 var(--space-7);align-items:start}
@media (min-width:900px){.formularios{grid-template-columns:repeat(2,minmax(0,460px))}}
.cuenta{max-width:480px;border-radius:24px;box-shadow:var(--sombra-tarjeta)}
.cuenta h2{font-size:1.45rem;margin:0 0 14px}
.cuenta .apoyo{margin:0 0 12px}
.cuenta .nota{margin:0 0 18px}
.estado-palabra{margin:0 0 10px;color:var(--bien);font-weight:600;font-size:.95rem}
.cuenta .btn{width:100%}
.mostrar{display:flex;gap:10px;align-items:center;margin:0 0 18px;font-size:.92rem;font-weight:400;cursor:pointer}
.mostrar input{width:18px;height:18px}
.cuenta .alert{margin:0 0 18px}
`;
