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
            <span className="nombre" title="Sesión iniciada">{usuario}</span>
            <button type="button" className="salir" onClick={cerrarSesion}>Salir</button>
          </nav>
        </div>
      </header>

      <div className="sos">
        <div className="wrap">
          Si estás en peligro ahora, llama al{' '}
          <button type="button" className="enlace" onClick={() => llamar('911')}>911</button>.
          {' '}Para denunciar sin dar tu nombre:{' '}
          <button type="button" className="enlace" onClick={() => llamar('089')}>089</button>.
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
        <ol className="pasos" aria-label="Pasos del proceso">
          {PASOS.map((nombre, i) => {
            const numero = i + 1;
            const estado = numero === paso ? 'on' : paso && numero < paso ? 'hecho' : undefined;
            return (
              <li key={nombre} ref={numero === paso ? pasoActual : undefined} className={estado} aria-current={numero === paso ? 'step' : undefined}>
                <span className="numero" aria-hidden="true">{numero}</span>
                <span className="nombre-paso">{nombre}</span>
              </li>
            );
          })}
        </ol>
        <div className="aparece">{children}</div>
      </main>

      <footer className="pie-pagina">
        <div className="wrap">
          Proyecto escolar de demostración. Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.
          {' '}<button type="button" className="enlace" onClick={() => router.push('/fuentes')}>Fuentes y avisos</button>
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.marco-proceso{height:100vh;height:100dvh;overflow-y:auto;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}
.wrap{width:100%;max-width:1080px;margin:0 auto;padding:0 16px}
@media (min-width:720px){.wrap{padding:0 24px}}

header.top{background:var(--hero);color:var(--hero-ink)}
.top-fila{display:flex;align-items:center;justify-content:space-between;gap:8px 24px;flex-wrap:wrap;padding-top:12px;padding-bottom:12px}
.menu{display:flex;align-items:center;gap:4px;overflow-x:auto;max-width:100%;scrollbar-width:thin}
@media (max-width:719px){.menu{flex-basis:100%;margin:0 -8px;padding:2px 8px}}
.menu button{flex:none;min-height:40px;background:none;border:0;border-radius:6px;padding:8px 10px;font:600 .9rem var(--sans);color:var(--hero-ink);cursor:pointer;white-space:nowrap;transition:background-color .15s ease}
.menu button:hover{background:rgba(255,255,255,.1)}
.menu .nombre{flex:none;font-size:.85rem;color:var(--hero-muted);padding:0 6px 0 10px;border-left:1px solid rgba(255,255,255,.25);margin-left:4px;white-space:nowrap}
.menu .salir{text-decoration:underline;text-underline-offset:2px}

.sos{background:var(--helpbg);border-bottom:2px solid var(--help);font-size:.95rem;color:var(--ink)}
.sos .wrap{padding-top:10px;padding-bottom:10px}
.sos .enlace{color:var(--ink)}

.avisos{background:var(--surface);border-bottom:1px solid var(--line)}
.aviso-caso{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:10px 0;padding:8px 12px;font-size:.95rem;border-left:4px solid var(--blue);background:var(--blue-soft);border-radius:0 var(--radius-sm) var(--radius-sm) 0}
.aviso-caso span{flex:1;min-width:200px}
.aviso-caso button{min-height:36px;background:none;border:0;padding:4px 6px;font:600 .92rem var(--sans);color:var(--blue);text-decoration:underline;text-underline-offset:2px;cursor:pointer}

.principal{flex:1}
.pasos{list-style:none;margin:0 0 8px;padding:20px 0 12px;display:flex;gap:8px;overflow-x:auto;scrollbar-width:thin}
.pasos li{flex:1 0 118px;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:var(--radius-sm);color:var(--muted);font-size:.85rem;white-space:nowrap;border:1px solid transparent}
.pasos .numero{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1.5px solid var(--line-strong);font-weight:600;font-size:.8rem;background:var(--surface)}
.pasos li.hecho .numero{border-color:var(--blue);color:var(--blue)}
.pasos li.on{background:var(--surface);border-color:var(--line);box-shadow:var(--shadow-1);color:var(--ink);font-weight:600}
.pasos li.on .numero{background:var(--blue);border-color:var(--blue);color:var(--on-blue)}

.pie-pagina{border-top:1px solid var(--line);background:var(--surface);color:var(--muted);font-size:.85rem}
.pie-pagina .wrap{padding-top:14px;padding-bottom:14px}
`;
