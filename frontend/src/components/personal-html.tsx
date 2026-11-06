'use dom';

import { useCallback, useEffect, useState } from 'react';

import type { CasoPersonal, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';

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
    <MarcoProceso {...marco} paso={5}>
      <style>{CSS}</style>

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
      {!casos && error === '' && <p className="lead">Cargando casos...</p>}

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
                {mensaje && <p className={mensaje.esError ? 'alert' : 'apoyo'} role="status">{mensaje.texto}</p>}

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
.aviso-escolar{background:var(--helpbg);border-left:4px solid var(--help);border-radius:0 6px 6px 0;padding:10px 14px;margin:12px 0 16px;font-size:.95rem}
.contenido{display:grid;gap:20px;padding:4px 0 48px;min-width:0}
.filtro,.cambio{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}
.filtro label,.cambio label{font-weight:600;font-size:.92rem}
.filtro select,.cambio select{font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:9px 12px}
.caso-titulo{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.estado-actual{background:var(--blue);color:var(--surface);border-radius:999px;padding:2px 12px;font-size:.85rem;font-weight:600}
.detalles{display:grid;gap:10px 16px;margin:12px 0 16px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.detalles dt{font-size:.82rem;color:var(--muted)}
.detalles dd{margin:0;font-weight:600;font-size:.95rem;overflow-wrap:anywhere}
.pagina .cambio .btn{padding:9px 18px}
.card .alert,.card .apoyo{margin:12px 0 0;font-size:.93rem}
details{margin-top:14px}
summary{cursor:pointer;color:var(--blue);font-weight:600;font-size:.92rem}
.bitacora{margin:8px 0 0;padding-left:20px;font-size:.9rem}
.bitacora li{margin:4px 0;overflow-wrap:anywhere}
`;
