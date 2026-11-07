// Barra superior, aviso de 911 y 089 y barra de pasos de las 6 pantallas del proceso.
// No lleva 'use dom' porque se usa DENTRO de los DOM components, no desde una ruta.
import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'expo-router';

import type { Aviso, Resultado } from '@/lib/api';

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
  children: ReactNode;
};

export default function MarcoProceso({ usuario, rol, paso, llamar, salir, cargarAvisos, marcarAviso, children }: Props) {
  const router = useRouter();
  const [avisos, setAvisos] = useState<Aviso[]>([]);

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
    <div className="pagina">
      <style>{CSS}</style>

      <header className="top">
        <div className="wrap">
          <span className="brand">Chimalhuacán sin violencia</span>
          <span className="quien">
            <button type="button" onClick={() => router.replace('/detecte')}>Nuevo caso</button>
            <button type="button" onClick={() => router.replace('/seguimiento')}>Mis casos</button>
            {rol === 'personal' && (
              <button type="button" onClick={() => router.replace('/personal')}>Panel de personal</button>
            )}
            {rol === 'personal' && (
              <button type="button" onClick={() => router.replace('/indicadores')}>Indicadores</button>
            )}
            <button type="button" onClick={() => router.replace('/cuenta')}>Cambiar contraseña</button>
            <span className="nombre">{usuario}</span>
            <button type="button" onClick={cerrarSesion}>Salir</button>
          </span>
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
              <p className="aviso-caso" key={aviso.id}>
                <span>Tu caso con folio {aviso.folio} cambió a <strong>{aviso.estado}</strong>.</span>
                <button type="button" onClick={() => verAviso(aviso)}>Ver</button>
                <button type="button" onClick={() => cerrarAviso(aviso.id)}>Entendido</button>
              </p>
            ))}
          </div>
        </div>
      )}

      <main className="wrap">
        <ol className="pasos" aria-label="Pasos del proceso">
          {PASOS.map((nombre, i) => (
            <li key={nombre} className={i + 1 === paso ? 'on' : undefined} aria-current={i + 1 === paso ? 'step' : undefined}>
              {nombre}
            </li>
          ))}
        </ol>
        {children}
      </main>
    </div>
  );
}

const CSS = `
:root{--bg:#F4F6F8;--surface:#FFFFFF;--ink:#1F2A37;--muted:#566272;--line:#D5DBE2;--blue:#2C4A6E;--help:#B7791F;--helpbg:#FFF6E5;--err:#A12B2B;--errbg:#FBEAEA;--hero:#1E3550;--hero-ink:#F4F6F8;
--n1:#3C7A57;--n2:#B7791F;--n3:#C2542D;--n4:#A12B2B;
--serif:Georgia,"Times New Roman",serif;--sans:system-ui,-apple-system,"Segoe UI",sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#141A22;--surface:#1D2630;--ink:#E7ECF2;--muted:#9AA7B6;--line:#33404E;--blue:#8DB0DA;--help:#E3A94B;--helpbg:#2A2214;--err:#F08A8A;--errbg:#34191B;--hero:#0E1621;--n1:#6BBF8F;--n2:#E3A94B;--n3:#EE8F69;--n4:#F08A8A}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:400 1rem/1.6 var(--sans)}
:focus-visible{outline:3px solid var(--help);outline-offset:2px}

.pagina{height:100vh;height:100dvh;overflow-y:auto;background:var(--bg);color:var(--ink)}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}

header.top{background:var(--hero);color:var(--hero-ink)}
header.top .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:56px;flex-wrap:wrap}
.top .brand{font:600 1.15rem var(--serif);color:var(--hero-ink)}
.quien{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:.9rem;padding:6px 0}
.quien .nombre{opacity:.85}
.quien button{background:none;border:0;padding:0;font:inherit;color:var(--hero-ink);text-decoration:underline;cursor:pointer}
.avisos{background:var(--surface);border-bottom:1px solid var(--line)}
.aviso-caso{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:0;padding:10px 0;font-size:.92rem;border-left:4px solid var(--blue);padding-left:12px}
.aviso-caso span{flex:1;min-width:200px}
.aviso-caso button{background:none;border:0;padding:0;font:inherit;font-weight:600;color:var(--blue);text-decoration:underline;cursor:pointer}
.sos{background:var(--helpbg);border-bottom:2px solid var(--help);font-size:.92rem}
.sos .wrap{padding-top:8px;padding-bottom:8px}
.sos .enlace{background:none;border:0;padding:0;font:inherit;color:var(--ink);font-weight:600;text-decoration:underline;cursor:pointer}
.pasos{list-style:none;margin:0;padding:18px 0;display:flex;gap:6px;overflow-x:auto;counter-reset:p}
.pasos li{counter-increment:p;flex:1;min-width:96px;font-size:.82rem;color:var(--muted);border-top:4px solid var(--line);padding-top:6px;white-space:nowrap}
.pasos li::before{content:counter(p) ". "}
.pasos li.on{color:var(--ink);font-weight:600;border-top-color:var(--blue)}

h1{font:600 clamp(1.8rem,5vw,2.5rem)/1.15 var(--serif);margin:8px 0 8px}
.lead{color:var(--muted);max-width:60ch;margin:0 0 8px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:20px}
.card h2{font:600 1.35rem/1.25 var(--serif);margin:0 0 4px}
.apoyo{background:var(--helpbg);border-left:4px solid var(--help);border-radius:0 6px 6px 0;padding:10px 14px;margin:10px 0 0;font-size:.93rem}
.pagina .alert{background:var(--errbg);color:var(--err);border-left:4px solid var(--err);border-radius:0 6px 6px 0;padding:10px 14px;margin:0 0 4px;font-size:1rem}
.pagina .btn{display:inline-block;width:auto;background:var(--blue);color:var(--surface);border:0;border-radius:6px;padding:13px 24px;font:600 1rem var(--sans);cursor:pointer;box-shadow:none;text-align:center}
.pagina .btn:hover{filter:brightness(1.1)}
.pagina .btn:disabled{opacity:.7;cursor:default}
.pagina .btn.sec{background:transparent;color:var(--blue);box-shadow:inset 0 0 0 2px var(--blue)}
.fin{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.fin span{color:var(--muted);font-size:.9rem}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;
