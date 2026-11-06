'use dom';

import { useState, type FormEvent } from 'react';

import type { Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';

type Props = PropsMarco & {
  cambiarPassword: (actual: string, nueva: string, confirmar: string) => Promise<Resultado>;
  dom?: import('expo/dom').DOMProps;
};

export default function CuentaHTML({ cambiarPassword, ...marco }: Props) {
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
    <MarcoProceso {...marco}>
      <style>{CSS}</style>

      <h1>Cambiar contraseña</h1>
      <p className="lead">Por tu seguridad, primero escribe tu contraseña actual.</p>

      <form className="card cuenta" onSubmit={enviar}>
        {error !== '' && <p className="alert" role="alert">{error}</p>}
        {exito !== '' && <p className="apoyo correcto" role="status">{exito}</p>}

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

        <button className="btn" type="submit" disabled={enviando}>
          {enviando ? 'Guardando...' : 'Cambiar contraseña'}
        </button>
      </form>
    </MarcoProceso>
  );
}

const CSS = `
.cuenta{max-width:440px;margin:14px 0 48px}
.campo{margin-bottom:18px}
.campo label{display:block;font-weight:600;font-size:.92rem;margin-bottom:6px}
.ayuda{display:block;font-weight:400;color:var(--muted);font-size:.83rem;margin-top:3px}
.campo input{width:100%;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:11px 12px}
.campo input:focus{border-color:var(--blue)}
.mostrar{display:flex;gap:8px;align-items:center;margin:0 0 18px;font-size:.92rem;cursor:pointer}
.mostrar input{width:18px;height:18px;accent-color:var(--blue)}
.cuenta .alert,.cuenta .apoyo{margin:0 0 18px}
`;
