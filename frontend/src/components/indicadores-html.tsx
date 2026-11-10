'use dom';

import { useCallback, useEffect, useState } from 'react';

import type { Cifra, Indicadores, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';

type Props = PropsMarco & {
  cargarIndicadores: () => Promise<Resultado & Partial<Indicadores>>;
  dom?: import('expo/dom').DOMProps;
};

const casos = (cifra: Cifra) =>
  cifra.valor === null ? cifra.texto : `${cifra.valor} ${cifra.valor === 1 ? 'caso' : 'casos'}`;

// Escala de un solo color (azul) en 4 pasos: los colores están en el CSS (--calor1 a --calor4),
// con su propia versión para modo oscuro. El 0 y las cifras ocultas no usan esta escala,
// para que el color no revele una cifra escondida.
const PASOS_DE_CALOR = 4;

function claseDeCalor(valor: number | null, maximo: number) {
  if (valor === null) return 'mosaico oculto';
  if (valor === 0 || maximo === 0) return 'mosaico cero';
  const paso = Math.min(PASOS_DE_CALOR, Math.ceil((valor / maximo) * PASOS_DE_CALOR));
  return `mosaico calor-${paso}`;
}

function Barras({ titulo, cifras }: { titulo: string; cifras: Cifra[] }) {
  const maximo = Math.max(0, ...cifras.map((c) => c.valor ?? 0));
  return (
    <section className="card grafica">
      <h2>{titulo}</h2>
      {cifras.length === 0 ? (
        <p className="vacio">Todavía no hay casos.</p>
      ) : (
        <table className="barras">
          <tbody>
            {cifras.map((cifra) => (
              <tr key={cifra.etiqueta} title={`${cifra.etiqueta}: ${casos(cifra)}`}>
                <th scope="row">{cifra.etiqueta}</th>
                <td className="pista">
                  {cifra.valor !== null && cifra.valor > 0 && (
                    <span className="barra" style={{ width: `${(cifra.valor / maximo) * 100}%` }} />
                  )}
                  {cifra.valor === null && <span className="barra sin-cifra" />}
                </td>
                <td className={cifra.valor === null ? 'cifra nota-oculta' : 'cifra'}>{cifra.texto}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default function IndicadoresHTML({ cargarIndicadores, ...marco }: Props) {
  const [datos, setDatos] = useState<Indicadores | null>(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    const resultado = await cargarIndicadores();
    if (resultado.ok) {
      setDatos(resultado as Indicadores);
    } else {
      setError(resultado.error ?? 'No se pudieron cargar los indicadores.');
    }
  }, [cargarIndicadores]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const maximoColonia = Math.max(0, ...(datos?.colonias ?? []).map((c) => c.valor ?? 0));

  return (
    <MarcoProceso {...marco} pantalla="s-indicadores" paso={6}>
      <style>{alcance('.s-indicadores', CSS)}</style>

      <p className="etiqueta-seccion">Paso 6 de 6 · Indicadores</p>
      <h1>Indicadores</h1>
      <p className="lead">Cifras agregadas de todos los casos, sin nombres ni usuarios.</p>
      <p className="aviso-escolar" role="note">
        <strong>Privacidad:</strong> las cifras de 1 a 4 se muestran como "menos de 5". Si en una gráfica solo
        quedaría una cifra escondida, también se oculta otra, para que no se pueda calcular restando.
        Son datos de una simulación escolar.
      </p>

      {error !== '' && (
        <div className="contenido">
          <p className="alert" role="alert">{error}</p>
          <div className="fin">
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
          </div>
        </div>
      )}
      {!datos && error === '' && <p className="cargando" role="status">Cargando indicadores...</p>}

      {datos && error === '' && (
        <div className="contenido">
          <p className="etiqueta-seccion">Casos registrados en esta página</p>
          <section className="card total">
            <span className="total-numero">{datos.total.texto}</span>
            <span className="total-texto">casos registrados en total</span>
          </section>

          <section className="card">
            <h2>Mapa de calor por colonia</h2>
            <p className="nota">No es un mapa geográfico: cada cuadro es una colonia, y su color sigue la escala de la leyenda.</p>
            <details className="por-que">
              <summary>¿Por qué no hay un mapa real?</summary>
              <p>{datos.mapa.nota}</p>
              <ul>
                {datos.mapa.revisado.map((r) => (
                  <li key={r.url}>{r.fuente} ({r.url}), consultado el {r.consultado}.</li>
                ))}
              </ul>
            </details>
            <p className="nota">
              Solo aparecen las colonias con casos registrados. {datos.colonias_sin_casos} de la lista oficial no tienen casos.
            </p>
            {datos.colonias.length === 0 && <p className="vacio">Todavía no hay casos.</p>}
            <div className="mosaicos">
              {datos.colonias.map((cifra) => (
                <div
                  key={cifra.etiqueta}
                  className={claseDeCalor(cifra.valor, maximoColonia)}
                  title={`${cifra.etiqueta}: ${casos(cifra)}`}
                >
                  <span className="mosaico-nombre">{cifra.etiqueta}</span>
                  <span className="mosaico-cifra">{cifra.texto}</span>
                </div>
              ))}
            </div>
            <ul className="leyenda" aria-label="Leyenda del mapa de calor">
              <li><span className="muestra cero" /> 0 casos</li>
              <li>
                <span className="escala">
                  {[1, 2, 3, 4].map((paso) => <span key={paso} className={`calor-${paso}`} />)}
                </span>
                {' '}Menos casos → más casos
              </li>
              <li><span className="muestra oculto" /> Cifra oculta por privacidad</li>
            </ul>
          </section>

          <div className="graficas">
            <Barras titulo="Casos por colonia" cifras={datos.colonias} />
            <Barras titulo="Casos por nivel de riesgo" cifras={datos.niveles} />
            <Barras titulo="Casos por lugar" cifras={datos.lugares} />
            <Barras titulo="Casos por mes" cifras={datos.meses} />
          </div>

          <section className="card oficiales" aria-labelledby="titulo-oficiales">
            <p className="etiqueta-seccion">Datos públicos oficiales · no son casos de esta página</p>
            <h2 id="titulo-oficiales">Delitos relacionados con violencia en {datos.oficiales.municipio}</h2>
            <p className="nota">{datos.oficiales.que_cuenta}</p>
            <div className="tabla-desplazable" role="region" aria-label="Tabla de delitos por año" tabIndex={0}>
              <table className="tabla-oficial">
                <thead>
                  <tr>
                    <th scope="col">Delito</th>
                    {datos.oficiales.anios.map((anio) => <th scope="col" key={anio}>{anio}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {datos.oficiales.delitos.map((delito) => (
                    <tr key={delito.nombre}>
                      <th scope="row">{delito.nombre}</th>
                      {delito.valores.map((valor, i) => (
                        <td key={datos.oficiales.anios[i]}>{valor.toLocaleString('es-MX')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="fuente-oficial">
              Fuente:{' '}
              <a href={datos.oficiales.url} target="_blank" rel="noopener noreferrer">{datos.oficiales.fuente}</a>.
              {' '}Archivo {datos.oficiales.archivo}. Consultado el {datos.oficiales.consultado}.
            </p>
          </section>
        </div>
      )}
    </MarcoProceso>
  );
}

// Escala revisada con el validador de colores: en cada modo el paso más tenue se distingue del fondo,
// y cada paso tiene un color de texto con contraste suficiente.
const CSS = `
/* Escala del mapa de calor, revisada con el validador de colores para cada modo */
:root{--calor1:#CFC5FF;--calor2:#9A82FF;--calor3:#5B3DF5;--calor4:#2E1C8C;
--tinta1:#14142B;--tinta2:#14142B;--tinta3:#FFFFFF;--tinta4:#FFFFFF}
@media (prefers-color-scheme:dark){:root{--calor1:#2B2170;--calor2:#5B3DF5;--calor3:#9A82FF;--calor4:#CFC5FF;
--tinta1:#FFFFFF;--tinta2:#FFFFFF;--tinta3:#0A0D1C;--tinta4:#0A0D1C}}
/* Texto sobre cada tono: 6:1 o más en los dos modos. El tono más claro lleva borde porque se parece al fondo. */
.calor-1{box-shadow:inset 0 0 0 1px var(--line-strong)}
.calor-1{background:var(--calor1);color:var(--tinta1)}
.calor-2{background:var(--calor2);color:var(--tinta2)}
.calor-3{background:var(--calor3);color:var(--tinta3)}
.calor-4{background:var(--calor4);color:var(--tinta4)}

.total{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.total-numero{font:800 clamp(2.8rem,2rem + 3vw,4rem)/1 var(--sans);letter-spacing:-.04em;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.total-texto{color:var(--muted)}
@media (prefers-color-scheme:dark){.total-numero{background-image:linear-gradient(135deg,#A996FF,#F07FC0)}}
.nota,.vacio{margin:4px 0 14px}
.vacio{color:var(--muted)}

.mosaicos{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.mosaico{display:flex;flex-direction:column;justify-content:space-between;gap:10px;min-height:100px;padding:14px;border-radius:14px}
.mosaico.cero,.mosaico.oculto{color:var(--ink)}
.mosaico.cero{background:var(--surface-2);border:1px solid var(--line)}
.mosaico.oculto,.muestra.oculto,.barra.sin-cifra{background:repeating-linear-gradient(45deg,var(--line) 0 6px,transparent 6px 12px);border:1px solid var(--line-strong)}
.mosaico-nombre{font-weight:700;font-size:.92rem;line-height:1.3}
.mosaico-cifra{font:800 1.5rem var(--sans);letter-spacing:-.02em}
.mosaico.oculto .mosaico-cifra{font:600 .9rem var(--sans)}
.leyenda{list-style:none;margin:16px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 20px;font-size:.85rem;color:var(--muted)}
.leyenda li{display:flex;align-items:center;gap:6px}
.muestra{display:inline-block;width:16px;height:16px;border-radius:3px}
.muestra.cero{background:var(--surface-2);border:1px solid var(--line)}
.escala{display:inline-flex;gap:2px}
.escala span{width:16px;height:16px;border-radius:3px}
.por-que{margin:0 0 14px;font-size:.88rem;color:var(--muted)}
.por-que summary{cursor:pointer;color:var(--blue);font-weight:600}
.por-que ul{margin:6px 0 0;padding-left:20px;overflow-wrap:anywhere}

.graficas{display:grid;gap:var(--space-5)}
@media (min-width:860px){.graficas{grid-template-columns:1fr 1fr;align-items:start}}
.grafica h2{margin-bottom:12px}
.barras{width:100%;border-collapse:collapse;font-size:.9rem}
.barras th{text-align:left;font-weight:400;padding:6px 10px 6px 0;width:40%;vertical-align:middle}
.barras .pista{padding:6px 0;vertical-align:middle}
.barra{display:block;height:14px;min-width:2px;background:var(--grad);border-radius:999px}
.barra.sin-cifra{width:100%;height:12px;border-radius:2px}
.barras .cifra{text-align:right;padding:6px 0 6px 10px;white-space:nowrap;font-weight:600;width:1%;font-variant-numeric:tabular-nums}
.barras .nota-oculta{font-weight:400;color:var(--muted);font-size:.82rem}
.barras tr:hover th,.barras tr:hover .cifra{color:var(--blue)}

.oficiales{position:relative;overflow:hidden}
.oficiales::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--grad)}
.tabla-desplazable{overflow-x:auto;margin:8px 0 12px;border:1px solid var(--line);border-radius:var(--radius-sm)}
.tabla-oficial{width:100%;min-width:560px;border-collapse:collapse;font-size:.88rem;font-variant-numeric:tabular-nums}
.tabla-oficial th,.tabla-oficial td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:right}
.tabla-oficial tbody tr:last-child th,.tabla-oficial tbody tr:last-child td{border-bottom:0}
.tabla-oficial tbody tr:nth-child(even){background:var(--surface-2)}
.tabla-oficial th[scope=row],.tabla-oficial thead th:first-child{text-align:left;font-weight:400}
.tabla-oficial thead th{font-weight:600;color:var(--muted);background:var(--surface-2)}
.fuente-oficial{margin:0;font-size:.82rem;color:var(--muted);overflow-wrap:anywhere}
.fuente-oficial a{color:var(--blue)}
`;
