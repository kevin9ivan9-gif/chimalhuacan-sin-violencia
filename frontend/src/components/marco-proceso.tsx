// Barra superior, aviso de 911 y 089, avisos del caso, barra de pasos y pie de página
// de las pantallas del proceso. No lleva 'use dom' porque se usa DENTRO de los DOM components.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'expo-router';

import type { Aviso, Resultado } from '@/lib/api';
import EstiloBase from './estilo-base';
import Logo from './logo';
import { alcance } from './alcance';

const PASOS = ['Detecte', 'Evalúe', 'Oriente', 'Canalice', 'Dé seguimiento', 'Indicadores'];
const REVISAR_AVISOS_CADA = 30000; // 30 segundos

// Lo que cada DOM component recibe de useMarco() y le pasa a este marco.
export type PropsMarco = {
  usuario: string;
  rol: string;
  llamar: (numero: string) => Promise<void>;
  salir: () => Promise<void>;
  cargarAvisos: () => Promise<Resultado & { avisos?: Aviso[] }>;
  marcarAviso: (id: number) => Promise<Resultado>;
};

type Props = PropsMarco & {
  paso?: number; // de 1 a 6; se omite en pantallas fuera del proceso, como Cuenta
  pantalla: string; // clase raíz de la pantalla: su CSS solo aplica dentro de ella (ver alcance.ts)
  children: ReactNode;
};

export default function MarcoProceso({ usuario, rol, paso, pantalla, llamar, salir, cargarAvisos, marcarAviso, children }: Props) {
  const router = useRouter();
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const pasoActual = useRef<HTMLLIElement>(null);

  // Avisos dentro de la página: se revisan al abrir la pantalla y cada 30 segundos.
  useEffect(() => {
    const revisar = async () => {
      const resultado = await cargarAvisos();
      if (resultado.ok) setAvisos(resultado.avisos ?? []);
    };
    revisar();
    const temporizador = setInterval(revisar, REVISAR_AVISOS_CADA);
    return () => clearInterval(temporizador);
  }, [cargarAvisos]);

  // En celular la barra de pasos se desplaza de lado: muestra el paso actual.
  useEffect(() => {
    pasoActual.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [paso]);

  const cerrarAviso = async (id: number) => {
    await marcarAviso(id);
    setAvisos((actuales) => actuales.filter((aviso) => aviso.id !== id));
  };

  const verAviso = async (aviso: Aviso) => {
    await cerrarAviso(aviso.id);
    router.replace(`/seguimiento?folio=${aviso.folio}`);
  };

  const cerrarSesion = async () => {
    await salir();
    router.replace('/');
  };

  return (
    <div className={`marco-proceso ${pantalla}`}>
      <EstiloBase />
      <style>{alcance('.marco-proceso', CSS)}</style>

      <header className="top">
        <div className="wrap top-fila">
          <Logo />
          <nav className="menu" aria-label="Menú principal">
            <button type="button" onClick={() => router.replace('/detecte')}>Nuevo caso</button>
            <button type="button" onClick={() => router.replace('/seguimiento')}>Mis casos</button>
            {rol === 'personal' && (
              <button type="button" onClick={() => router.replace('/personal')}>Panel de personal</button>
            )}
            {rol === 'personal' && (
              <button type="button" onClick={() => router.replace('/indicadores')}>Indicadores</button>
            )}
            <button type="button" onClick={() => router.replace('/cuenta')}>Cambiar contraseña</button>
            <span className="nombre" title="Sesión iniciada">
              <span className="avatar" aria-hidden="true">{usuario.slice(0, 1).toUpperCase()}</span>
              {usuario}
            </span>
            <button type="button" className="salir" onClick={cerrarSesion}>Salir</button>
          </nav>
        </div>
      </header>

      <div className="banda">
        <div className="banda-fondo" aria-hidden="true" />
        <div className="wrap">
          <p className="sos">
            <span className="sos-icono" aria-hidden="true">!</span>
            <span>
              Si estás en peligro ahora, llama al{' '}
              <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>.
              {' '}Para denunciar sin dar tu nombre:{' '}
              <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>.
            </span>
          </p>
          <ol className="pasos" aria-label="Pasos del proceso">
            {PASOS.map((nombre, i) => {
              const numero = i + 1;
              const estado = numero === paso ? 'on' : paso && numero < paso ? 'hecho' : undefined;
              return (
                <li key={nombre} ref={numero === paso ? pasoActual : undefined} className={estado} aria-current={numero === paso ? 'step' : undefined}>
                  <span className="numero" aria-hidden="true">{estado === 'hecho' ? '✓' : numero}</span>
                  <span className="nombre-paso">{nombre}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {avisos.length > 0 && (
        <div className="avisos" role="status">
          <div className="wrap">
            {avisos.map((aviso) => (
              <p className="aviso-caso aparece" key={aviso.id}>
                <span>Tu caso con folio {aviso.folio} cambió a <strong>{aviso.estado}</strong>.</span>
                <button type="button" onClick={() => verAviso(aviso)}>Ver</button>
                <button type="button" onClick={() => cerrarAviso(aviso.id)}>Entendido</button>
              </p>
            ))}
          </div>
        </div>
      )}

      <main className="wrap principal">
        <div className="aparece">{children}</div>
      </main>

      <footer className="pie-pagina">
        <div className="wrap pie-fila">
          <Logo />
          <p>
            <strong>Proyecto escolar de demostración.</strong> Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.
            {' '}<button type="button" className="enlace" onClick={() => router.push('/fuentes')}>Fuentes y avisos</button>
          </p>
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.marco-proceso{height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}
/* El marco tiene alto fijo y desplaza su contenido: sus partes no se encogen (la banda tiene overflow:hidden) */
.marco-proceso > *{flex-shrink:0}
.wrap{width:100%;max-width:1180px;margin:0 auto;padding:0 16px}
@media (min-width:720px){.wrap{padding:0 32px}}

/* La barra solo queda fija en pantallas anchas (una sola fila de 64px). En celular ocupa dos filas
   y taparía el contenido, como el violentómetro fijo de Detecte. */
header.top{position:relative;z-index:20;background:rgba(7,11,26,.92);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);
  border-bottom:1px solid rgba(255,255,255,.08);color:var(--hero-ink)}
.top-fila{display:flex;align-items:center;justify-content:space-between;gap:8px 24px;flex-wrap:wrap;min-height:64px;padding-top:8px;padding-bottom:8px}
.menu{display:flex;align-items:center;gap:2px;overflow-x:auto;max-width:100%;scrollbar-width:none}
@media (max-width:1099px){.menu{flex-basis:100%;margin:0 -8px;padding:2px 8px 4px}}
@media (min-width:1100px){header.top{position:sticky;top:0}.top-fila{flex-wrap:nowrap}}
.top .logo{flex:none;white-space:nowrap}
.menu button{flex:none;min-height:40px;background:none;border:0;border-radius:999px;padding:8px 14px;font:600 .9rem var(--sans);color:var(--hero-muted);cursor:pointer;white-space:nowrap;transition:background-color .15s ease,color .15s ease}
.menu button:hover{background:rgba(255,255,255,.08);color:#fff}
.menu .nombre{flex:none;display:inline-flex;align-items:center;gap:8px;font-size:.88rem;font-weight:600;color:var(--hero-ink);padding:0 6px 0 12px;border-left:1px solid rgba(255,255,255,.18);margin-left:6px;white-space:nowrap}
.avatar{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--grad);color:#fff;font-size:.8rem;font-weight:800}
.menu .salir{color:var(--hero-ink);border:1px solid rgba(255,255,255,.25)}

.banda{position:relative;isolation:isolate;overflow:hidden;background:var(--hero);color:var(--hero-ink)}
.banda-fondo{position:absolute;inset:0;z-index:-1;background:
  radial-gradient(520px 260px at 8% 0%,rgba(91,61,245,.5),transparent 70%),
  radial-gradient(480px 240px at 95% 120%,rgba(194,51,127,.4),transparent 70%)}
.sos{display:flex;align-items:center;gap:12px;margin:0;padding:16px 0 4px;font-size:.93rem;color:var(--hero-ink)}
.sos .enlace{color:#FFB547;font-weight:800}
.sos-icono{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#FFB547;color:#070B1A;font-weight:800;font-size:.85rem}

.pasos{list-style:none;margin:0;padding:16px 0 20px;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}
.pasos li{flex:1 0 132px;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;color:var(--hero-muted);font-size:.86rem;font-weight:600;white-space:nowrap;
  border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03)}
.pasos .numero{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;border:1.5px solid rgba(255,255,255,.3);font-weight:800;font-size:.8rem}
.pasos li.hecho{color:var(--hero-ink)}
.pasos li.hecho .numero{border-color:#A996FF;color:#A996FF}
.pasos li.on{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.28);color:#fff;box-shadow:0 10px 30px -12px rgba(91,61,245,.8)}
.pasos li.on .numero{background:var(--grad);border-color:transparent;color:#fff}

.avisos{background:var(--surface);border-bottom:1px solid var(--line)}
.aviso-caso{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:12px 0;padding:10px 14px;font-size:.95rem;border:1px solid var(--blue);background:var(--blue-soft);border-radius:var(--radius-sm)}
.aviso-caso span{flex:1;min-width:200px}
.aviso-caso button{min-height:36px;background:none;border:0;padding:4px 6px;font:700 .92rem var(--sans);color:var(--blue);text-decoration:underline;text-underline-offset:2px;cursor:pointer}

.principal{flex:1 0 auto;padding-top:32px;padding-bottom:16px}
@media (min-width:960px){.principal{padding-top:44px}}

.pie-pagina{margin-top:32px;border-top:1px solid var(--line);background:var(--surface);color:var(--muted);font-size:.88rem}
.pie-fila{display:flex;flex-wrap:wrap;align-items:center;gap:12px 32px;padding-top:22px;padding-bottom:22px}
.pie-fila .logo{color:var(--ink)}
.pie-fila p{margin:0;flex:1;min-width:240px}
`;
