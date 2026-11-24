'use dom';

import { useCallback, useEffect, useState } from 'react';

import type { CasoPersonal, DatosPersonal, ReportePersonal, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Portapapeles } from './ilustraciones';

type Estado = { clave: string; nombre: string };

type Props = PropsMarco & {
  cargarCasos: (estado?: string) => Promise<Resultado & Partial<DatosPersonal>>;
  cambiarEstado: (folio: number, estado: string) => Promise<Resultado>;
  dom?: import('expo/dom').DOMProps;
};

export default function PersonalHTML({ cargarCasos, cambiarEstado, ...marco }: Props) {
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

  // Práctica 9: el filtro se aplica en el servidor (SELECT ... WHERE estado = %s), no en el navegador.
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
      await cargar();
    } else {
      setMensajes((actuales) => ({
        ...actuales,
        [caso.folio]: { texto: resultado.error ?? 'No se pudo guardar.', esError: true },
      }));
    }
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
            </div>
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
/* Tabla de reportes (Práctica 9) */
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
