// Marco de las pantallas con sesión: barra fija (911/089 y menú; Panel, Indicadores y Usuarios solo
// se muestran al personal, pero quien protege los datos es Flask con @personal_requerido), avisos del caso, barra de pasos,
// ilustración opcional y pie de página. No lleva 'use dom' porque se usa DENTRO de los DOM components.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter, type Href } from 'expo-router';

import type { Aviso, Resultado } from '@/lib/api';
import { alcance } from './alcance';
import BarraSuperior from './barra-superior';
import EstiloBase from './estilo-base';
import Logo from './logo';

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
  dibujo?: ReactNode; // ilustración de línea arriba a la derecha (solo en pantallas anchas)
  children: ReactNode;
};

export default function MarcoProceso({ usuario, rol, paso, pantalla, dibujo, llamar, salir, cargarAvisos, marcarAviso, children }: Props) {
  const router = useRouter();
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [menuAbierto, setMenuAbierto] = useState(false);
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

  // En celular la barra de pasos se desplaza de lado: muestra el paso actual. Se mueve solo la barra
  // (scrollIntoView también movería de lado la página entera cuando algo decorativo sobresale).
  useEffect(() => {
    const li = pasoActual.current;
    const barra = li?.parentElement;
    if (li && barra) barra.scrollLeft = li.offsetLeft - barra.offsetLeft - (barra.clientWidth - li.clientWidth) / 2;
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

  const ir = (ruta: Href) => {
    setMenuAbierto(false);
    router.replace(ruta);
  };

  return (
    <div className={`marco-proceso ${pantalla}`}>
      <EstiloBase />
      <style>{alcance('.marco-proceso', CSS)}</style>

      <BarraSuperior llamar={llamar}>
        <button
          type="button"
          className="menu-boton"
          aria-expanded={menuAbierto}
          aria-controls="menu-principal"
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          {menuAbierto ? 'Cerrar' : 'Menú'}
        </button>
        <nav id="menu-principal" className={menuAbierto ? 'menu abierto' : 'menu'} aria-label="Menú principal">
          <button type="button" onClick={() => ir('/detecte')}>Nuevo caso</button>
          <button type="button" onClick={() => ir('/seguimiento')}>Mis casos</button>
          {rol === 'personal' && <button type="button" onClick={() => ir('/personal')}>Panel de personal</button>}
          {rol === 'personal' && <button type="button" onClick={() => ir('/indicadores')}>Indicadores</button>}
          {rol === 'personal' && <button type="button" onClick={() => ir('/usuarios')}>Usuarios</button>}
          <button type="button" onClick={() => ir('/cuenta')}>Contraseña</button>
          <span className="nombre" title="Sesión iniciada">{usuario}</span>
          <button type="button" className="salir" onClick={cerrarSesion}>Salir</button>
        </nav>
      </BarraSuperior>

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

      <div className="wrap">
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

      <main className="wrap principal">
        <div className="resplandor" aria-hidden="true" />
        {dibujo && <div className="dibujo-pantalla" aria-hidden="true"><div className="flota">{dibujo}</div></div>}
        <div className="aparece">{children}</div>
      </main>

      <footer className="pie-pagina">
        <div className="wrap pie-fila">
          <Logo />
          <p>
            Proyecto escolar de demostración del CECyTEM. Los casos no llegan a ninguna institución real.
            Si estás en peligro, llama al 911.{' '}
            <button type="button" className="enlace" onClick={() => router.push('/fuentes')}>Fuentes y avisos</button>
          </p>
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.marco-proceso{height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column}
/* El marco tiene alto fijo y desplaza su contenido: sus partes no se encogen */
.marco-proceso > *{flex-shrink:0}
.wrap{width:100%;max-width:var(--ancho-pagina);margin:0 auto;padding:0 16px}
@media (min-width:760px){.wrap{padding:0 40px}}

/* Menú: en línea en pantallas anchas; en celular se abre con el botón "Menú" */
.menu-boton{display:none;min-height:44px;padding:8px 16px;border:1px solid var(--linea-fuerte);border-radius:var(--radio-chico);background:none;
  color:var(--titulo);font:600 .98rem var(--letra-texto);cursor:pointer}
.menu{display:flex;align-items:center;gap:2px}
.menu button{min-height:44px;background:none;border:0;border-radius:var(--radio-chico);padding:8px 12px;font:500 .98rem var(--letra-texto);color:var(--tinta);cursor:pointer;white-space:nowrap}
.menu button:hover{color:var(--titulo);text-decoration:underline;text-underline-offset:4px}
.menu .nombre{font-size:.92rem;color:var(--tinta-suave);padding:0 8px 0 14px;margin-left:6px;border-left:1px solid var(--linea);white-space:nowrap}
.menu .salir{border:1px solid var(--linea-fuerte);margin-left:4px}
@media (max-width:1023px){
  .menu-boton{display:inline-flex;align-items:center}
  .menu{display:none;position:absolute;right:0;top:100%;z-index:50;flex-direction:column;align-items:stretch;gap:0;min-width:240px;
    padding:8px;background:var(--superficie);border:1px solid var(--linea);border-radius:var(--radio)}
  .menu.abierto{display:flex}
  .menu button{text-align:left}
  .menu .nombre{border:0;border-top:1px solid var(--linea);margin:6px 0 0;padding:10px 12px 4px}
  .menu .salir{margin:4px 0 0}
}

.avisos{border-bottom:1px solid var(--linea);background:var(--papel-2)}
.aviso-caso{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:12px 0;padding:10px 14px;font-size:.98rem;
  border-left:3px solid var(--principal);background:var(--principal-suave);border-radius:0 var(--radio-chico) var(--radio-chico) 0;max-width:none}
.aviso-caso span{flex:1;min-width:200px}
.aviso-caso button{min-height:40px;background:none;border:0;padding:4px 6px;font:600 .95rem var(--letra-texto);color:var(--principal);text-decoration:underline;text-underline-offset:3px;cursor:pointer}

/* Barra de pasos: sencilla, con línea inferior en el paso actual */
.pasos{list-style:none;margin:0;padding:18px 0 0;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--linea)}
.pasos li{flex:1 0 auto;display:flex;align-items:center;gap:8px;padding:10px 12px 12px;color:var(--tinta-suave);font-size:.92rem;white-space:nowrap;border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .2s ease}
.pasos .numero{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1.5px solid var(--linea-fuerte);font:500 .85rem var(--letra-titulo);transition:background-color .25s ease,border-color .25s ease,box-shadow .25s ease}
.pasos li.hecho{color:var(--tinta)}
.pasos li.hecho .numero{border-color:var(--principal);color:var(--principal)}
.pasos li.on{color:var(--titulo);font-weight:600;border-bottom-color:var(--principal)}
.pasos li.on .numero{background:var(--principal);border-color:var(--principal);color:var(--sobre-principal);box-shadow:0 0 0 5px var(--brillo-principal)}
.pasos li.hecho .numero{background:var(--principal-suave)}
/* La línea bajo el paso actual crece desde el centro al abrir la pantalla */
.pasos li.on{position:relative;border-bottom-color:transparent}
.pasos li.on::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;border-radius:2px;background:linear-gradient(90deg,var(--principal),var(--acento));transform-origin:center}
@media (prefers-reduced-motion:no-preference){.pasos li.on::after{animation:crecer .6s var(--curva) both}}
@keyframes crecer{from{transform:scaleX(0)}to{transform:scaleX(1)}}

.principal{flex:1 0 auto;position:relative;padding-top:40px;padding-bottom:24px}
/* Brillo suave detrás del título y la ilustración, con los mismos colores del tema */
.resplandor{position:absolute;inset:0;pointer-events:none;z-index:0}
@media (max-width:759px){.resplandor{overflow:hidden}}
.resplandor::before,.resplandor::after{content:"";position:absolute;border-radius:50%}
.resplandor::before{right:-40px;top:0;width:560px;height:380px;background:radial-gradient(closest-side,var(--brillo-principal),transparent)}
.resplandor::after{left:-120px;top:-10px;width:460px;height:300px;background:radial-gradient(closest-side,var(--brillo-acento),transparent)}
.principal > .aparece{position:relative;z-index:1}
@media (min-width:960px){.principal{padding-top:56px}}
/* Ilustración de la pantalla: arriba a la derecha, sin tapar el título (que mide como máximo ~60ch) */
.dibujo-pantalla{display:none}
@media (min-width:1080px){.dibujo-pantalla{display:block;position:absolute;right:40px;top:48px;width:210px;opacity:.95;pointer-events:none;z-index:1}}
@media (min-width:1080px){.principal h1,.principal .lead{max-width:min(var(--ancho-lectura),calc(100% - 240px))}}

.pie-pagina{margin-top:40px;border-top:1px solid var(--linea);color:var(--tinta-suave);font-size:.92rem;background:linear-gradient(180deg,var(--papel-2),var(--papel))}
.pie-fila{display:flex;flex-wrap:wrap;align-items:flex-start;gap:12px 40px;padding-top:26px;padding-bottom:32px}
.pie-fila p{margin:0;flex:1;min-width:240px}
`;
