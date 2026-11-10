'use dom';

import { useRouter } from 'expo-router';

import MarcoAcceso from './marco-acceso';

type Props = {
  llamar: (numero: string) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

const PASOS = ['Detecte', 'Evalúe', 'Oriente', 'Canalice', 'Seguimiento', 'Indicadores'];

export default function PortadaHTML({ llamar }: Props) {
  const router = useRouter();

  return (
    <MarcoAcceso
      titulo="Datos, reportes y ayuda para una comunidad más segura"
      texto="Detecta señales de violencia, recibe orientación y da seguimiento a tu caso."
      llamar={llamar}
      extra={
        <ol className="flujo" aria-label="Pasos del proceso">
          {PASOS.map((paso) => <li key={paso}>{paso}</li>)}
          <style>{CSS}</style>
        </ol>
      }
    >
      <h2>Te damos la bienvenida</h2>
      <p className="sub">Para comenzar, inicia sesión o crea tu cuenta.</p>

      <p className="aviso-escolar" role="note">
        <strong>Proyecto escolar de demostración.</strong> Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.
      </p>

      <div className="acciones">
        <button type="button" className="btn" onClick={() => router.push('/iniciar-sesion')}>Iniciar sesión</button>
        <button type="button" className="btn sec" onClick={() => router.push('/registro')}>Registrarse</button>
      </div>

      <p className="pie">
        Tus datos se usan solo para iniciar sesión y darte seguimiento.{' '}
        <button type="button" className="enlace" onClick={() => router.push('/fuentes')}>Fuentes y avisos</button>
      </p>
    </MarcoAcceso>
  );
}

const CSS = `
.flujo{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px;counter-reset:p}
.flujo li{counter-increment:p;font-size:.85rem;color:var(--hero-ink);border:1px solid rgba(243,246,250,.35);border-radius:999px;padding:4px 12px}
.flujo li::before{content:counter(p) ". ";opacity:.75}
`;
