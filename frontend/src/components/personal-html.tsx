'use dom';

import { useCallback, useEffect, useState } from 'react';

import type { CasoPersonal, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Portapapeles } from './ilustraciones';

type Estado = { clave: string; nombre: string };

type Props = PropsMarco & {
  cargarCasos: () => Promise<Resultado & { estados?: Estado[]; casos?: CasoPersonal[] }>;
  cambiarEstado: (folio: number, estado: string) => Promise<Resultado>;
  dom?: import('expo/dom').DOMProps;
};

export default function PersonalHTML({ cargarCasos, cambiarEstado, ...marco }: Props) {
  const [casos, setCasos] = useState<CasoPersonal[] | null>(null);
  const [estados, setEstados] = useState<Estado[]>([]);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('');
  const [elegidos, setElegidos] = useState<Record<number, string>>({});
  const [mensajes, setMensajes] = useState<Record<number, { texto: string; esError: boolean }>>({});
  const [guardando, setGuardando] = useState<number | null>(null);

  const cargar = useCallback(async () => {
    setError('');
    const resultado = await cargarCasos();
    if (resultado.ok) {
      setCasos(resultado.casos ?? []);
      setEstados(resultado.estados ?? []);
    } else {
      setError(resultado.error ?? 'No se pudieron cargar los casos.');
    }
  }, [cargarCasos]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const guardar = async (caso: CasoPersonal) => {
    const estado = elegidos[caso.folio] ?? caso.estado;
    setGuardando(caso.folio);
    const resultado = await cambiarEstado(caso.folio, estado);
    setGuardando(null);
    if (resultado.ok) {
      setMensajes((actuales) => ({ ...actuales, [caso.folio]: { texto: 'Estado guardado en la bitácora.', esError: false } }));
      await cargar();
    } else {
      setMensajes((actuales) => ({
        ...actuales,
        [caso.folio]: { texto: resultado.error ?? 'No se pudo guardar.', esError: true },
      }));
    }
  };

  const visibles = (casos ?? []).filter((caso) => filtro === '' || caso.estado === filtro);

  return (
    <MarcoProceso {...marco} pantalla="s-personal" dibujo={<Portapapeles />} paso={5}>
      <style>{alcance('.s-personal', CSS)}</style>

      <p className="etiqueta-seccion">Solo personal</p>
      <h1>Panel de personal</h1>
      <p className="lead">Todos los casos. Cada cambio de estado se guarda con fecha en la bitácora y le llega como aviso a la persona.</p>
      <p className="aviso-escolar" role="note">
        <strong>Simulación escolar.</strong> Ninguna institución real recibe estos casos. Trata esta información con cuidado: es privada.
      </p>

      {error !== '' && (
        <div className="contenido">
          <p className="alert" role="alert">{error}</p>
          <div className="fin">
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
          </div>
        </div>
      )}
      {!casos && error === '' && <p className="cargando" role="status">Cargando casos...</p>}

      {casos && error === '' && (
        <div className="contenido">
          <div className="filtro">
            <label htmlFor="filtro">Filtrar por estado</label>
            <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              <option value="">Todos ({casos.length})</option>
              {estados.map((estado) => (
                <option key={estado.clave} value={estado.clave}>
                  {estado.nombre} ({casos.filter((caso) => caso.estado === estado.clave).length})
                </option>
              ))}
            </select>
          </div>

          {visibles.length === 0 && <p className="lead">No hay casos en este estado.</p>}

          {visibles.map((caso) => {
            const mensaje = mensajes[caso.folio];
            const elegido = elegidos[caso.folio] ?? caso.estado;
            return (
              <article className="card" key={caso.folio}>
                <header className="caso-titulo">
                  <h2>Folio {caso.folio}</h2>
                  <span className="estado-actual">{caso.estado_nombre}</span>
                </header>
                <dl className="detalles">
                  <div><dt>Persona</dt><dd>{caso.usuario}</dd></div>
                  <div><dt>Nivel de riesgo</dt><dd style={{ color: `var(--n${caso.nivel})` }}>{caso.nivel_nombre}</dd></div>
                  <div><dt>Institución</dt><dd>{caso.institucion ?? 'Sin canalizar'}</dd></div>
                  <div><dt>Colonia</dt><dd>{caso.colonia}</dd></div>
                  <div><dt>Lugar</dt><dd>{caso.lugar}</dd></div>
                  <div><dt>A quién le pasa</dt><dd>{caso.sobre}</dd></div>
                  <div><dt>Fecha</dt><dd>{caso.fecha}</dd></div>
                </dl>

                <div className="cambio">
                  <label htmlFor={`estado-${caso.folio}`}>Cambiar estado</label>
                  <select
                    id={`estado-${caso.folio}`}
                    value={elegido}
                    onChange={(e) => setElegidos({ ...elegidos, [caso.folio]: e.target.value })}
                  >
                    {estados.map((estado) => <option key={estado.clave} value={estado.clave}>{estado.nombre}</option>)}
                  </select>
                  <button
                    type="button"
                    className="btn"
                    disabled={guardando === caso.folio || elegido === caso.estado}
                    onClick={() => guardar(caso)}
                  >
                    {guardando === caso.folio ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
                {mensaje && <p className={mensaje.esError ? 'alert' : 'alert ok'} role="status">{mensaje.texto}</p>}

                <details>
                  <summary>Bitácora ({caso.bitacora.length})</summary>
                  <ul className="bitacora">
                    {[...caso.bitacora].reverse().map((renglon, i) => (
                      <li key={`${renglon.fecha}-${renglon.estado}-${i}`}>
                        <strong>{renglon.estado}</strong> · {renglon.fecha} · {renglon.autor}
                      </li>
                    ))}
                  </ul>
                </details>
              </article>
            );
          })}
        </div>
      )}
    </MarcoProceso>
  );
}

const CSS = `
.filtro,.cambio{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}
.filtro select,.cambio select{width:auto;min-width:200px}
.filtro{padding:16px 20px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow-1)}
.caso-titulo{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.caso-titulo h2{margin:0;font-size:1.5rem;letter-spacing:-.025em}
.estado-actual{background:var(--grad);color:var(--sobre-principal);border-radius:999px;padding:4px 14px;font-size:.82rem;font-weight:700}
.detalles{display:grid;gap:14px 20px;margin:16px 0 20px;padding:18px;background:var(--surface-2);border-radius:16px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
.detalles dt{font-size:.78rem;color:var(--muted);font-weight:600;letter-spacing:.03em;text-transform:uppercase}
.detalles dd{margin:2px 0 0;font-weight:600;font-size:.95rem;overflow-wrap:anywhere}
.cambio .btn{min-height:48px}
.card .alert{margin:12px 0 0;font-size:.93rem}
details{margin-top:16px;border-top:1px solid var(--line);padding-top:12px}
summary{cursor:pointer;color:var(--blue);font-weight:700;font-size:.92rem}
.bitacora{margin:10px 0 0;padding-left:20px;font-size:.9rem}
.bitacora li{margin:6px 0;overflow-wrap:anywhere}
`;
