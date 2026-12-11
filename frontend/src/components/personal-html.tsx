'use dom';

import { useCallback, useEffect, useState } from 'react';

import type { CasoPersonal, DatosBitacora, DatosPersonal, ReportePersonal, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Portapapeles } from './ilustraciones';

type Estado = { clave: string; nombre: string };

type Props = PropsMarco & {
  cargarCasos: (estado?: string) => Promise<Resultado & Partial<DatosPersonal>>;
  cambiarEstado: (folio: number, estado: string) => Promise<Resultado>;
  agregarNota: (folio: number, texto: string) => Promise<Resultado>;
  descargarCsv: (estado?: string) => Promise<Resultado & { csv?: string; nombre?: string }>;
  cargarBitacora: (limite?: number) => Promise<Resultado & Partial<DatosBitacora>>;
  dom?: import('expo/dom').DOMProps;
};

const LARGO_MAXIMO_NOTA = 1000;
const BITACORA_CORTA = 50;
const BITACORA_LARGA = 200;

// Bitácora general: últimos cambios de estatus de todos los casos (quién, cuándo, de qué a qué).
// recarga cambia cada vez que el panel guarda un estado, para que el cambio aparezca aquí.
function BitacoraGeneral({ cargarBitacora, recarga, verCaso }: {
  cargarBitacora: Props['cargarBitacora'];
  recarga: number;
  verCaso: (folio: number) => void;
}) {
  const [datos, setDatos] = useState<DatosBitacora | null>(null);
  const [error, setError] = useState('');
  const [limite, setLimite] = useState(BITACORA_CORTA);
  const [ocultarSistema, setOcultarSistema] = useState(false);

  const cargar = useCallback(async () => {
    setError('');
    const resultado = await cargarBitacora(limite);
    if (resultado.ok) setDatos(resultado as DatosBitacora);
    else setError(resultado.error ?? 'No se pudo cargar la bitácora.');
  }, [cargarBitacora, limite]);

  useEffect(() => {
    cargar();
  }, [cargar, recarga]);

  const cambios = (datos?.cambios ?? []).filter((c) => !ocultarSistema || !c.es_sistema);

  return (
    <section className="reportes" aria-labelledby="t-bitacora">
      <div className="reportes-cabeza">
        <h2 id="t-bitacora">Bitácora general</h2>
        {datos && (
          <p className="contador">
            Últimos {Math.min(datos.limite, datos.total)} de {datos.total} {datos.total === 1 ? 'cambio' : 'cambios'}
          </p>
        )}
      </div>
      <p className="nota bitacora-nota">Cada cambio de estatus de todos los casos, del más nuevo al más antiguo. «sistema» son los cambios automáticos (caso recibido o canalizado por la persona).</p>
      <label className="casilla">
        <input type="checkbox" checked={ocultarSistema} onChange={(e) => setOcultarSistema(e.target.checked)} />
        Ver solo los cambios hechos por el personal
      </label>
      {error !== '' && <p className="alert" role="alert">{error}</p>}
      {!datos && error === '' && <p className="cargando" role="status">Cargando bitácora...</p>}
      {datos && (
        <div className="tabla-desplazable bitacora-tabla">
          <table className="tabla-reportes">
            <caption className="visualmente-oculto">Últimos cambios de estatus de todos los casos</caption>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Folio</th>
                <th scope="col">De</th>
                <th scope="col">A</th>
                <th scope="col">Quién</th>
              </tr>
            </thead>
            <tbody>
              {cambios.map((c) => (
                <tr key={c.id}>
                  <td>{c.fecha}</td>
                  <td><button type="button" className="enlace" onClick={() => verCaso(c.folio)}>{c.folio}</button></td>
                  <td>{c.de ?? <span className="sin-dato">Nuevo caso</span>}</td>
                  <td><span className="estatus">{c.a}</span></td>
                  <td className={c.es_sistema ? 'sin-dato' : undefined}>{c.autor}</td>
                </tr>
              ))}
              {cambios.length === 0 && (
                <tr><td colSpan={5} className="vacio">No hay cambios que mostrar.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {datos && datos.total > datos.limite && limite < BITACORA_LARGA && (
        <div className="fin">
          <button type="button" className="btn sec" onClick={() => setLimite(BITACORA_LARGA)}>Ver los últimos {BITACORA_LARGA}</button>
        </div>
      )}
    </section>
  );
}

export default function PersonalHTML({ cargarCasos, cambiarEstado, agregarNota, descargarCsv, cargarBitacora, ...marco }: Props) {
  const [casos, setCasos] = useState<CasoPersonal[] | null>(null);
  const [estados, setEstados] = useState<Estado[]>([]);
  const [reportes, setReportes] = useState<ReportePersonal[]>([]);
  const [conteo, setConteo] = useState<Record<string, number>>({});
  const [consultando, setConsultando] = useState(false);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('');
  const [elegidos, setElegidos] = useState<Record<number, string>>({});
  const [mensajes, setMensajes] = useState<Record<number, { texto: string; esError: boolean }>>({});
  const [guardando, setGuardando] = useState<number | null>(null);
  const [borradores, setBorradores] = useState<Record<number, string>>({});
  const [guardandoNota, setGuardandoNota] = useState<number | null>(null);
  const [recargaBitacora, setRecargaBitacora] = useState(0);
  const [descargando, setDescargando] = useState(false);
  const [mensajeCsv, setMensajeCsv] = useState<{ texto: string; esError: boolean } | null>(null);
  const [mensajesNota, setMensajesNota] = useState<Record<number, { texto: string; esError: boolean }>>({});

  // El filtro se aplica en el servidor (SELECT ... WHERE estado = %s), no en el navegador.
  const cargar = useCallback(async () => {
    setError('');
    setConsultando(true);
    const resultado = await cargarCasos(filtro);
    setConsultando(false);
    if (resultado.ok) {
      setCasos(resultado.casos ?? []);
      setEstados(resultado.estados ?? []);
      setReportes(resultado.reportes ?? []);
      setConteo(resultado.conteo ?? {});
    } else {
      setError(resultado.error ?? 'No se pudieron cargar los casos.');
    }
  }, [cargarCasos, filtro]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const totalGeneral = Object.values(conteo).reduce((suma, n) => suma + n, 0);
  const verCaso = (folio: number) =>
    document.getElementById(`caso-${folio}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const guardar = async (caso: CasoPersonal) => {
    const estado = elegidos[caso.folio] ?? caso.estado;
    setGuardando(caso.folio);
    const resultado = await cambiarEstado(caso.folio, estado);
    setGuardando(null);
    if (resultado.ok) {
      setMensajes((actuales) => ({ ...actuales, [caso.folio]: { texto: 'Estado guardado en la bitácora.', esError: false } }));
      setRecargaBitacora((n) => n + 1);
      await cargar();
    } else {
      setMensajes((actuales) => ({
        ...actuales,
        [caso.folio]: { texto: resultado.error ?? 'No se pudo guardar.', esError: true },
      }));
    }
  };

  const guardarNota = async (folio: number) => {
    const texto = (borradores[folio] ?? '').trim();
    if (!texto) {
      setMensajesNota((actuales) => ({ ...actuales, [folio]: { texto: 'Escribe la nota antes de guardarla.', esError: true } }));
      return;
    }
    setGuardandoNota(folio);
    const resultado = await agregarNota(folio, texto);
    setGuardandoNota(null);
    if (resultado.ok) {
      setBorradores((actuales) => ({ ...actuales, [folio]: '' }));
      setMensajesNota((actuales) => ({ ...actuales, [folio]: { texto: 'Nota guardada. Solo la ve el personal.', esError: false } }));
      await cargar();
    } else {
      setMensajesNota((actuales) => ({ ...actuales, [folio]: { texto: resultado.error ?? 'No se pudo guardar la nota.', esError: true } }));
    }
  };

  // Flask arma el CSV (solo personal); aquí solo se guarda como archivo con el filtro elegido.
  const descargar = async () => {
    setMensajeCsv(null);
    setDescargando(true);
    const resultado = await descargarCsv(filtro);
    setDescargando(false);
    if (!resultado.ok || resultado.csv === undefined) {
      setMensajeCsv({ texto: resultado.error ?? 'No se pudo descargar el archivo.', esError: true });
      return;
    }
    const url = URL.createObjectURL(new Blob([resultado.csv], { type: 'text/csv;charset=utf-8' }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = resultado.nombre ?? 'casos.csv';
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMensajeCsv({ texto: `Se descargó ${enlace.download}.`, esError: false });
  };

  const visibles = casos ?? [];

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
          <section className="reportes" aria-labelledby="t-reportes">
            <div className="reportes-cabeza">
              <h2 id="t-reportes">Reportes por estatus</h2>
              <p className="contador" role="status" aria-live="polite">
                {consultando ? 'Consultando...' : `${reportes.length} ${reportes.length === 1 ? 'resultado' : 'resultados'}`}
              </p>
            </div>
            <div className="filtro">
              <label htmlFor="filtro">Filtrar por estatus</label>
              <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value)} disabled={consultando}>
                <option value="">Todos ({totalGeneral})</option>
                {estados.map((estado) => (
                  <option key={estado.clave} value={estado.nombre}>
                    {estado.nombre} ({conteo[estado.clave] ?? 0})
                  </option>
                ))}
              </select>
              <button type="button" className="btn sec descargar" onClick={descargar} disabled={descargando || consultando} aria-busy={descargando}>
                {descargando ? 'Preparando...' : 'Descargar CSV'}
              </button>
            </div>
            <p className="nota csv-nota">El CSV trae solo lo que muestra la tabla (folio, fecha, colonia, nivel y estatus) con el filtro elegido; no incluye usuarios, respuestas ni notas.</p>
            {mensajeCsv && <p className={mensajeCsv.esError ? 'alert' : 'alert ok'} role="status">{mensajeCsv.texto}</p>}
            <div className="tabla-desplazable">
              <table className="tabla-reportes">
                <caption className="visualmente-oculto">Reportes {filtro ? `con estatus ${filtro}` : 'de todos los estatus'}</caption>
                <thead>
                  <tr>
                    <th scope="col">Folio</th>
                    <th scope="col">Fecha</th>
                    <th scope="col">Colonia</th>
                    <th scope="col">Nivel de riesgo</th>
                    <th scope="col">Estatus</th>
                  </tr>
                </thead>
                <tbody>
                  {reportes.map((r) => (
                    <tr key={r.folio}>
                      <td><button type="button" className="enlace" onClick={() => verCaso(r.folio)}>{r.folio}</button></td>
                      <td>{r.fecha}</td>
                      <td>{r.colonia}</td>
                      <td><span className={`nivel n-${r.nivel}`}>{r.nivel_nombre}</span></td>
                      <td><span className="estatus">{r.estado_nombre}</span></td>
                    </tr>
                  ))}
                  {reportes.length === 0 && (
                    <tr><td colSpan={5} className="vacio">No hay reportes con este estatus.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <BitacoraGeneral cargarBitacora={cargarBitacora} recarga={recargaBitacora} verCaso={verCaso} />

          {visibles.map((caso) => {
            const mensaje = mensajes[caso.folio];
            const elegido = elegidos[caso.folio] ?? caso.estado;
            return (
              <article className="card" key={caso.folio} id={`caso-${caso.folio}`}>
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

                <section className="notas" aria-labelledby={`notas-${caso.folio}`}>
                  <h3 id={`notas-${caso.folio}`}>Notas internas <span>· solo personal</span></h3>
                  <p className="nota">La persona que hizo el reporte no ve estas notas. Se guardan con autor y fecha, y no se pueden borrar.</p>
                  {caso.notas.length > 0 && (
                    <ul className="lista-notas">
                      {caso.notas.map((nota) => (
                        <li key={nota.id}>
                          <p className="nota-texto">{nota.texto}</p>
                          <p className="nota-dato">{nota.autor} · {nota.fecha}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <label htmlFor={`nota-${caso.folio}`} className="visualmente-oculto">Nueva nota para el folio {caso.folio}</label>
                  <textarea
                    id={`nota-${caso.folio}`}
                    rows={3}
                    maxLength={LARGO_MAXIMO_NOTA}
                    placeholder="Escribe una nota interna..."
                    value={borradores[caso.folio] ?? ''}
                    onChange={(e) => setBorradores({ ...borradores, [caso.folio]: e.target.value })}
                  />
                  <div className="nota-acciones">
                    <span className="nota">{(borradores[caso.folio] ?? '').length}/{LARGO_MAXIMO_NOTA}</span>
                    <button
                      type="button"
                      className="btn sec"
                      disabled={guardandoNota === caso.folio || (borradores[caso.folio] ?? '').trim() === ''}
                      onClick={() => guardarNota(caso.folio)}
                    >
                      {guardandoNota === caso.folio ? 'Guardando...' : 'Guardar nota'}
                    </button>
                  </div>
                  {mensajesNota[caso.folio] && (
                    <p className={mensajesNota[caso.folio].esError ? 'alert' : 'alert ok'} role="status">{mensajesNota[caso.folio].texto}</p>
                  )}
                </section>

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
/* Tabla de reportes */
.reportes{display:grid;gap:16px}
.reportes-cabeza{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px}
.reportes-cabeza h2{margin:0}
.contador{margin:0;font:600 .95rem var(--letra-texto);color:var(--acento)}
.tabla-desplazable{overflow-x:auto;border:1px solid var(--linea);border-radius:var(--radio)}
.tabla-reportes{width:100%;min-width:560px;border-collapse:collapse;font-size:.98rem}
.tabla-reportes th{text-align:left;font:600 .8rem/1.3 var(--letra-texto);letter-spacing:.08em;text-transform:uppercase;color:var(--tinta-suave);background:var(--papel-2);padding:12px 16px;border-bottom:1px solid var(--linea)}
.tabla-reportes td{padding:12px 16px;border-bottom:1px solid var(--linea);color:var(--tinta);vertical-align:middle}
.tabla-reportes tbody tr:last-child td{border-bottom:0}
.tabla-reportes tbody tr:hover td{background:var(--superficie)}
.tabla-reportes .nivel{font-weight:600}
.nivel.n-1{color:var(--riesgo-1)}.nivel.n-2{color:var(--riesgo-2)}.nivel.n-3{color:var(--riesgo-3)}.nivel.n-4{color:var(--riesgo-4)}
.tabla-reportes .estatus{display:inline-block;padding:2px 10px;border:1px solid var(--principal);border-radius:var(--radio-chico);color:var(--principal);font-size:.88rem;font-weight:600}
.tabla-reportes .vacio{text-align:center;color:var(--tinta-suave);padding:24px}
.card{scroll-margin-top:calc(var(--alto-barra) + 16px)}
.filtro,.cambio{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}
.filtro select,.cambio select{width:auto;min-width:200px}
.filtro .descargar{min-height:50px;margin-left:auto}
.csv-nota,.bitacora-nota{margin:0}
.casilla{display:flex;align-items:center;gap:10px;font-weight:500;cursor:pointer;width:fit-content}
.bitacora-tabla{max-height:420px;overflow-y:auto}
.bitacora-tabla thead th{position:sticky;top:0;z-index:1}
.sin-dato{color:var(--tinta-suave)}
.reportes > .alert{margin:0}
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
/* Notas internas */
.notas{margin-top:20px;padding-top:16px;border-top:1px solid var(--line);display:grid;gap:10px}
.notas h3{margin:0}
.notas h3 span{font:600 .8rem var(--letra-texto);letter-spacing:.08em;text-transform:uppercase;color:var(--acento)}
.notas > .nota{margin:0}
.lista-notas{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.lista-notas li{padding:10px 14px;background:var(--surface-2);border-left:3px solid var(--acento);border-radius:0 var(--radio-chico) var(--radio-chico) 0}
.nota-texto{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--titulo)}
.nota-dato{margin:4px 0 0;font-size:.85rem;color:var(--tinta-suave)}
.notas textarea{min-height:90px;resize:vertical}
.nota-acciones{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.nota-acciones .btn{min-height:44px}
.notas .alert{margin:0}
`;
