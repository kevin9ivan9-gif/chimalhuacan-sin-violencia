'use dom';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useRouter } from 'expo-router';

import type { Cifra, Indicadores, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Grafica } from './ilustraciones';

type Props = PropsMarco & {
  cargarIndicadores: (periodo?: string) => Promise<Resultado & Partial<Indicadores>>;
  dom?: import('expo/dom').DOMProps;
};

// Colores de las gráficas, revisados con el validador de paletas sobre la superficie oscuro (#2A241E):
// estatus = 5 tonos que se distinguen entre vecinos (también con daltonismo, cerrando el anillo de la dona);
// niveles = una sola escala coral ordenada, más brillante a mayor riesgo. Ver CSS (--est-*, --niv-*).
const CLASE_ESTATUS: Record<string, string> = {
  Recibido: 'est-1', 'En revisión': 'est-2', Canalizado: 'est-3', 'En atención': 'est-4', Concluido: 'est-5',
};
const CLASE_NIVEL: Record<string, string> = { Bajo: 'niv-1', Medio: 'niv-2', Alto: 'niv-3', Alerta: 'niv-4' };

const casos = (cifra: { valor: number | null; texto: string }) =>
  cifra.valor === null ? cifra.texto : `${cifra.valor} ${cifra.valor === 1 ? 'caso' : 'casos'}`;

// Ancho real del contenedor, para dibujar el SVG a su tamaño (el texto no se estira).
function useAncho<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const observador = new ResizeObserver(([entrada]) => setAncho(Math.round(entrada.contentRect.width)));
    observador.observe(ref.current);
    return () => observador.disconnect();
  }, []);
  return [ref, ancho] as const;
}

function pasoBonito(maximo: number) {
  const bruto = Math.max(1, maximo / 4);
  const base = 10 ** Math.floor(Math.log10(bruto));
  return [1, 2, 5, 10].map((m) => m * base).find((p) => p >= bruto) ?? bruto;
}

// ---------------------------------------------------------------- Tarjetas
const TARJETAS: { clave: keyof Indicadores['tarjetas']; nombre: string; detalle: (d: Indicadores) => string }[] = [
  { clave: 'total', nombre: 'Casos en el periodo', detalle: (d) => (d.periodo.desde ? `Desde ${d.periodo.desde}` : 'Todos los registrados') },
  { clave: 'este_mes', nombre: 'Casos este mes', detalle: (d) => d.meses[d.meses.length - 1]?.etiqueta ?? '' },
  { clave: 'abiertos', nombre: 'Casos abiertos', detalle: () => 'Aún no concluidos' },
  { clave: 'concluidos', nombre: 'Casos concluidos', detalle: () => 'Estatus Concluido' },
  { clave: 'alerta', nombre: 'Casos en Alerta', detalle: () => 'Nivel de riesgo más alto' },
  { clave: 'cuentas', nombre: 'Cuentas registradas', detalle: () => 'Todas, no depende del periodo' },
];

function Tarjetas({ datos }: { datos: Indicadores }) {
  return (
    <ul className="tarjetas" aria-label="Resumen">
      {TARJETAS.map((t) => {
        const cifra = datos.tarjetas[t.clave];
        const oculta = cifra.valor === null;
        return (
          <li key={t.clave} className={`card tarjeta-viva tarjeta ${t.clave === 'alerta' ? 'tarjeta-alerta' : ''}`}>
            <span className="tarjeta-nombre">{t.nombre}</span>
            <span className={oculta ? 'tarjeta-valor oculta' : 'tarjeta-valor'} title={oculta ? 'Cifra protegida por privacidad' : undefined}>
              {oculta && <span className="candado" aria-hidden="true" />}
              {cifra.texto}
            </span>
            <span className="tarjeta-detalle">{t.detalle(datos)}</span>
          </li>
        );
      })}
    </ul>
  );
}

// ---------------------------------------------------------------- Gráfica de área por mes
function AreaMeses({ meses, ventana, nombrePeriodo }: { meses: Cifra[]; ventana: number | null; nombrePeriodo: string }) {
  const [caja, ancho] = useAncho<HTMLDivElement>();
  const [activo, setActivo] = useState<number | null>(null);
  const alto = ancho < 520 ? 230 : 300;
  const m = { izq: 34, der: 14, arr: 18, aba: ancho < 520 ? 40 : 30 };
  const anchoPlot = Math.max(10, ancho - m.izq - m.der);
  const altoPlot = alto - m.arr - m.aba;
  const visibles = meses.map((x) => x.valor).filter((v): v is number => v !== null);
  const paso = pasoBonito(Math.max(5, ...visibles));
  const tope = Math.ceil(Math.max(5, ...visibles) / paso) * paso;
  const x = (i: number) => m.izq + (meses.length === 1 ? anchoPlot / 2 : (i / (meses.length - 1)) * anchoPlot);
  const y = (v: number) => m.arr + altoPlot - (v / tope) * altoPlot;
  const marcas = Array.from({ length: Math.round(tope / paso) + 1 }, (_, i) => i * paso);

  // Tramos de meses visibles seguidos: la línea se corta donde hay una cifra oculta (no se dibuja su altura).
  const tramos: number[][] = [];
  meses.forEach((mes, i) => {
    if (mes.valor === null) return;
    const ultimo = tramos[tramos.length - 1];
    if (ultimo && ultimo[ultimo.length - 1] === i - 1) ultimo.push(i);
    else tramos.push([i]);
  });
  const linea = (t: number[]) => t.map((i, k) => `${k ? 'L' : 'M'}${x(i)},${y(meses[i].valor as number)}`).join(' ');
  const area = (t: number[]) => `${linea(t)} L${x(t[t.length - 1])},${y(0)} L${x(t[0])},${y(0)} Z`;
  const ultimoVisible = [...meses.keys()].reverse().find((i) => meses[i].valor !== null);
  const inicioVentana = ventana ? Math.max(0, meses.length - ventana) : null;
  const ancho1 = meses.length > 1 ? anchoPlot / (meses.length - 1) : anchoPlot;

  const mover = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left - m.izq) / anchoPlot) * (meses.length - 1));
    setActivo(Math.min(meses.length - 1, Math.max(0, i)));
  };
  const teclas = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const d = e.key === 'ArrowRight' ? 1 : -1;
      setActivo((a) => Math.min(meses.length - 1, Math.max(0, (a ?? meses.length - 1) + d)));
    }
  };
  const resumen = meses.map((mes) => `${mes.etiqueta}: ${casos(mes)}`).join('; ');

  return (
    <section className="card grafica grafica-area" aria-labelledby="t-meses">
      <div className="grafica-cabeza">
        <h2 id="t-meses">Casos por mes</h2>
        <p className="nota">Últimos 12 meses. {ventana ? <>La franja marca el periodo elegido ({nombrePeriodo.toLowerCase()}).</> : null}</p>
      </div>
      <div className="lienzo" ref={caja}>
        {ancho > 0 && (
          <svg
            width={ancho}
            height={alto}
            role="img"
            aria-label={`Gráfica de área de casos por mes. ${resumen}. Usa las flechas para recorrer los meses.`}
            tabIndex={0}
            onPointerMove={mover}
            onPointerLeave={() => setActivo(null)}
            onFocus={() => setActivo((a) => a ?? meses.length - 1)}
            onBlur={() => setActivo(null)}
            onKeyDown={teclas}
          >
            <defs>
              <linearGradient id="relleno-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style={{ stopColor: 'var(--principal)', stopOpacity: 0.28 }} />
                <stop offset="1" style={{ stopColor: 'var(--principal)', stopOpacity: 0.02 }} />
              </linearGradient>
              <pattern id="rayado-area" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="2" height="8" style={{ fill: 'var(--linea-fuerte)' }} opacity=".35" />
              </pattern>
            </defs>
            {inicioVentana !== null && (
              <rect
                className="ventana"
                x={Math.max(m.izq - 6, x(inicioVentana) - ancho1 / 2)}
                y={m.arr - 6}
                width={Math.min(m.izq + anchoPlot + 6, x(meses.length - 1) + ancho1 / 2) - Math.max(m.izq - 6, x(inicioVentana) - ancho1 / 2)}
                height={altoPlot + 6}
                rx="6"
              />
            )}
            {marcas.map((v) => (
              <g key={v}>
                <line className="rejilla" x1={m.izq} x2={m.izq + anchoPlot} y1={y(v)} y2={y(v)} />
                <text className="eje" x={m.izq - 8} y={y(v) + 4} textAnchor="end">{v}</text>
              </g>
            ))}
            {meses.map((mes, i) =>
              mes.valor === null ? (
                <rect key={`o-${mes.etiqueta}`} x={x(i) - Math.min(14, ancho1 / 3)} y={m.arr} width={Math.min(28, (ancho1 * 2) / 3)} height={altoPlot} fill="url(#rayado-area)" rx="4" />
              ) : null,
            )}
            {tramos.map((t) => <path key={`a-${t[0]}`} className="area" d={area(t)} />)}
            {tramos.map((t) => <path key={`l-${t[0]}`} className="linea" d={linea(t)} />)}
            {meses.map((mes, i) => {
              const mostrar = ancho >= 520 || i % 2 === meses.length % 2 || i === meses.length - 1;
              const [nombreMes, anio] = mes.etiqueta.split(' ');
              return mostrar ? (
                <text key={`x-${mes.etiqueta}`} className="eje" x={x(i)} y={alto - m.aba + 18} textAnchor="middle">
                  {nombreMes}
                  {(i === 0 || nombreMes === 'ene') && <tspan x={x(i)} dy="13">{anio}</tspan>}
                </text>
              ) : null;
            })}
            {ultimoVisible !== undefined && activo === null && (
              <g>
                <circle className="punto" cx={x(ultimoVisible)} cy={y(meses[ultimoVisible].valor as number)} r="5" />
                <text className="valor-final" x={x(ultimoVisible) - 8} y={y(meses[ultimoVisible].valor as number) - 10} textAnchor="end">
                  {meses[ultimoVisible].valor}
                </text>
              </g>
            )}
            {activo !== null && (
              <g>
                <line className="cruz" x1={x(activo)} x2={x(activo)} y1={m.arr} y2={m.arr + altoPlot} />
                {meses[activo].valor !== null && <circle className="punto" cx={x(activo)} cy={y(meses[activo].valor as number)} r="5" />}
              </g>
            )}
          </svg>
        )}
        {activo !== null && ancho > 0 && (
          <div className="globo-dato" style={{ left: Math.min(Math.max(x(activo), 70), ancho - 70) }} role="status">
            <strong>{meses[activo].valor === null ? meses[activo].texto : meses[activo].valor}</strong>
            <span>{meses[activo].etiqueta}{meses[activo].valor === null ? '' : meses[activo].valor === 1 ? ' · caso' : ' · casos'}</span>
          </div>
        )}
      </div>
      <p className="leyenda-oculta"><span className="muestra rayada" aria-hidden="true" /> Mes con cifra oculta por privacidad: no se dibuja su altura.</p>
      <details className="ver-tabla">
        <summary>Ver como tabla</summary>
        <table>
          <thead><tr><th scope="col">Mes</th><th scope="col">Casos</th></tr></thead>
          <tbody>{meses.map((mes) => <tr key={mes.etiqueta}><th scope="row">{mes.etiqueta}</th><td>{mes.texto}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  );
}

// ---------------------------------------------------------------- Dona
function Dona({ datos }: { datos: Indicadores }) {
  const [vista, setVista] = useState<'nivel' | 'estatus'>('nivel');
  const [activo, setActivo] = useState<string | null>(null);
  const cifras = vista === 'nivel' ? datos.niveles : datos.estatus;
  const clases = vista === 'nivel' ? CLASE_NIVEL : CLASE_ESTATUS;
  const total = datos.tarjetas.total;
  const sumaVisible = cifras.reduce((s, c) => s + (c.valor ?? 0), 0);
  // Las cifras ocultas se juntan en un solo segmento rayado: su tamaño es el total menos lo visible,
  // que por la regla de privacidad siempre suma dos o más cifras ocultas (no se puede despejar una).
  const oculto = total.valor !== null ? total.valor - sumaVisible : 0;
  const hayOcultas = cifras.some((c) => c.valor === null);
  const partes = [
    ...cifras.filter((c) => (c.valor ?? 0) > 0).map((c) => ({ etiqueta: c.etiqueta, valor: c.valor as number, clase: clases[c.etiqueta] })),
    ...(oculto > 0 ? [{ etiqueta: 'Ocultas por privacidad', valor: oculto, clase: 'rayada' }] : []),
  ];
  const r = 74;
  const circ = 2 * Math.PI * r;
  const separacion = partes.length > 1 ? 3 : 0;
  let acumulado = 0;
  const seleccion = partes.find((p) => p.etiqueta === activo);

  return (
    <section className="card grafica grafica-dona" aria-labelledby="t-dona">
      <div className="grafica-cabeza">
        <h2 id="t-dona">Casos por {vista === 'nivel' ? 'nivel de riesgo' : 'estatus'}</h2>
        <div className="interruptor" role="group" aria-label="Agrupar la dona">
          <button type="button" aria-pressed={vista === 'nivel'} onClick={() => { setVista('nivel'); setActivo(null); }}>Nivel</button>
          <button type="button" aria-pressed={vista === 'estatus'} onClick={() => { setVista('estatus'); setActivo(null); }}>Estatus</button>
        </div>
      </div>
      {total.valor === null || total.valor === 0 ? (
        <p className="vacio">{total.valor === 0 ? 'No hay casos en este periodo.' : 'Hay menos de 5 casos en este periodo: por privacidad no se muestra cómo se reparten.'}</p>
      ) : (
        <div className="dona-cuerpo">
          <svg viewBox="0 0 200 200" className="dona" role="img"
            aria-label={`Dona de casos por ${vista}: ${cifras.map((c) => `${c.etiqueta} ${casos(c)}`).join('; ')}`}>
            <defs>
              <pattern id="rayado-dona" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="7" height="7" style={{ fill: 'var(--superficie-2)' }} />
                <rect width="3" height="7" style={{ fill: 'var(--linea-fuerte)' }} />
              </pattern>
            </defs>
            <circle cx="100" cy="100" r={r} className="dona-pista" />
            {partes.map((p) => {
              const largo = (p.valor / (total.valor as number)) * circ;
              const desplaz = acumulado;
              acumulado += largo;
              return (
                <circle
                  key={p.etiqueta}
                  cx="100" cy="100" r={r}
                  className={`segmento ${p.clase} ${activo && activo !== p.etiqueta ? 'apagado' : ''}`}
                  strokeDasharray={`${Math.max(0.5, largo - separacion)} ${circ}`}
                  strokeDashoffset={-desplaz}
                  transform="rotate(-90 100 100)"
                  onPointerEnter={() => setActivo(p.etiqueta)}
                  onPointerLeave={() => setActivo(null)}
                >
                  <title>{`${p.etiqueta}: ${p.clase === 'rayada' ? 'cifras ocultas' : `${p.valor} ${p.valor === 1 ? 'caso' : 'casos'}`}`}</title>
                </circle>
              );
            })}
            <text x="100" y="98" textAnchor="middle" className="dona-num">{seleccion && seleccion.clase !== 'rayada' ? seleccion.valor : total.texto}</text>
            <text x="100" y="120" textAnchor="middle" className="dona-txt">{seleccion ? seleccion.etiqueta : 'casos'}</text>
          </svg>
          <ul className="leyenda-dona">
            {cifras.map((c) => (
              <li key={c.etiqueta}>
                <button
                  type="button"
                  className={activo === c.etiqueta ? 'activo' : undefined}
                  onPointerEnter={() => setActivo(c.etiqueta)}
                  onPointerLeave={() => setActivo(null)}
                  onFocus={() => setActivo(c.etiqueta)}
                  onBlur={() => setActivo(null)}
                >
                  <span className={`muestra ${c.valor === null ? 'rayada' : clases[c.etiqueta]}`} aria-hidden="true" />
                  <span className="leyenda-nombre">{c.etiqueta}</span>
                  <span className={c.valor === null ? 'leyenda-valor oculta' : 'leyenda-valor'}>{c.texto}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {hayOcultas && total.valor !== null && total.valor > 0 && (
        <p className="nota">El segmento rayado junta las cifras ocultas; su tamaño no permite saber cuánto vale cada una.</p>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- Barras horizontales
function Barras({ titulo, cifras, limite, nota }: { titulo: string; cifras: Cifra[]; limite?: number; nota?: string }) {
  const lista = limite ? cifras.slice(0, limite) : cifras;
  const resto = limite ? cifras.length - lista.length : 0;
  const maximo = Math.max(1, ...cifras.map((c) => c.valor ?? 0));
  return (
    <section className="card grafica">
      <h2>{titulo}</h2>
      {nota && <p className="nota">{nota}</p>}
      {lista.length === 0 ? (
        <p className="vacio">No hay casos en este periodo.</p>
      ) : (
        <table className="barras">
          <caption className="visualmente-oculto">{titulo}</caption>
          <tbody>
            {lista.map((cifra) => (
              <tr key={cifra.etiqueta} title={`${cifra.etiqueta}: ${casos(cifra)}`} tabIndex={0}>
                <th scope="row">{cifra.etiqueta}</th>
                <td className="pista">
                  {cifra.valor !== null && cifra.valor > 0 && <span className="barra" style={{ width: `${(cifra.valor / maximo) * 100}%` }} />}
                  {cifra.valor === null && <span className="barra sin-cifra" />}
                </td>
                <td className={cifra.valor === null ? 'cifra nota-oculta' : 'cifra'}>{cifra.texto}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {resto > 0 && <p className="nota pie-barras">Y {resto} {resto === 1 ? 'colonia más' : 'colonias más'} con casos.</p>}
    </section>
  );
}

// ---------------------------------------------------------------- Pantalla
export default function IndicadoresHTML({ cargarIndicadores, ...marco }: Props) {
  const router = useRouter();
  const [datos, setDatos] = useState<Indicadores | null>(null);
  const [periodo, setPeriodo] = useState('todo');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Al cambiar el periodo se conserva lo anterior, más tenue, mientras llegan los datos nuevos.
  const cargar = useCallback(async () => {
    setError('');
    setCargando(true);
    const resultado = await cargarIndicadores(periodo);
    setCargando(false);
    if (resultado.ok) setDatos(resultado as Indicadores);
    else setError(resultado.error ?? 'No se pudieron cargar los indicadores.');
  }, [cargarIndicadores, periodo]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const ventana = { mes: 1, '6m': 6, anio: 12, todo: null }[periodo as 'mes' | '6m' | 'anio' | 'todo'] ?? null;
  const opciones = datos?.periodo.opciones ?? [
    { clave: 'mes', nombre: 'Último mes' }, { clave: '6m', nombre: 'Últimos 6 meses' },
    { clave: 'anio', nombre: 'Último año' }, { clave: 'todo', nombre: 'Todo' },
  ];

  return (
    <MarcoProceso {...marco} pantalla="s-indicadores" dibujo={<Grafica />} paso={6}>
      <style>{alcance('.s-indicadores', CSS)}</style>

      <p className="etiqueta-seccion">Paso 6 de 6 · Indicadores</p>
      <h1>Indicadores</h1>
      <p className="lead">Tablero con cifras agregadas de todos los casos, sin nombres, usuarios ni folios.</p>
      <p className="aviso-escolar" role="note">
        <strong>Privacidad:</strong> las cifras de 1 a 4 se muestran como «menos de 5», y si en una gráfica solo
        quedaría una cifra escondida, también se oculta otra, para que no se pueda calcular restando. Comparar
        dos periodos sí puede dejar ver diferencias pequeñas: compártelo solo con el personal. Son datos de una
        simulación escolar.
      </p>

      <div className="filtro-periodo" role="group" aria-label="Periodo">
        {opciones.map((o) => (
          <button key={o.clave} type="button" aria-pressed={periodo === o.clave} onClick={() => setPeriodo(o.clave)} disabled={cargando && periodo === o.clave}>
            {o.nombre}
          </button>
        ))}
        {datos && <span className="filtro-desde" aria-live="polite">{cargando ? 'Actualizando...' : datos.periodo.desde ? `Desde ${datos.periodo.desde}` : 'Desde el primer caso'}</span>}
      </div>

      {error !== '' && (
        <div className="contenido">
          <p className="alert" role="alert">{error}</p>
          <div className="fin">
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
          </div>
        </div>
      )}
      {!datos && error === '' && <p className="cargando" role="status">Cargando indicadores...</p>}

      {datos && (
        <div className={cargando ? 'contenido tablero recargando' : 'contenido tablero'} aria-busy={cargando}>
          <Tarjetas datos={datos} />

          <div className="fila-graficas">
            <AreaMeses meses={datos.meses} ventana={ventana} nombrePeriodo={datos.periodo.nombre} />
            <Dona datos={datos} />
          </div>

          <div className="fila-barras">
            <Barras
              titulo="Colonias con más casos"
              cifras={datos.colonias}
              limite={8}
              nota={`Solo colonias con casos en el periodo. ${datos.colonias_sin_casos} de la lista oficial no tienen casos.`}
            />
            <Barras titulo="Dónde ocurre" cifras={datos.lugares} />
          </div>

          <section className="card bitacora-enlace">
            <div>
              <h2>Últimos cambios de estatus</h2>
              <p className="nota">Para cuidar la privacidad, este tablero solo muestra totales. La lista de cambios por folio está en la bitácora general del Panel de personal.</p>
            </div>
            <button type="button" className="btn sec" onClick={() => router.replace('/personal')}>Ver la bitácora general</button>
          </section>

          <details className="card por-que">
            <summary>¿Por qué no hay un mapa de colonias?</summary>
            <p>{datos.mapa.nota}</p>
            <ul>
              {datos.mapa.revisado.map((r) => (
                <li key={r.url}>{r.fuente} ({r.url}), consultado el {r.consultado}.</li>
              ))}
            </ul>
          </details>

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

const CSS = `
/* Colores de las gráficas (validados en modo oscuro sobre la superficie de las tarjetas) */
:root{--est-1:#9887ef;--est-2:#d28e05;--est-3:#2a9d8f;--est-4:#e0663a;--est-5:#3f9c4c;
  --niv-1:#7d6655;--niv-2:#ad7652;--niv-3:#dc7b4c;--niv-4:#f8a37a}

/* Filtro de periodo: una fila arriba de todo el tablero */
.filtro-periodo{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 20px;padding:6px;border:1px solid var(--linea);border-radius:999px;background:var(--papel-2);width:fit-content;max-width:100%}
.filtro-periodo button{min-height:40px;padding:6px 16px;border:0;border-radius:999px;background:none;color:var(--tinta);font:600 .92rem var(--letra-texto);cursor:pointer;transition:background-color .2s ease,color .2s ease}
.filtro-periodo button:hover{background:var(--superficie)}
.filtro-periodo button[aria-pressed=true]{background:var(--principal);color:var(--sobre-principal)}
.filtro-desde{padding:0 12px 0 6px;font-size:.85rem;color:var(--tinta-suave)}
@media (max-width:519px){.filtro-periodo{border-radius:16px;width:100%}.filtro-periodo button{flex:1 1 40%}.filtro-desde{width:100%;padding:4px 10px}}

.tablero{transition:opacity .2s ease}
.tablero.recargando{opacity:.55}

/* Tarjetas de resumen: número grande en la letra de texto (Figtree) */
.tarjetas{list-style:none;margin:0;padding:0;display:grid;gap:14px;grid-template-columns:repeat(3,minmax(0,1fr))}
@media (min-width:1100px){.tarjetas{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media (max-width:639px){.tarjetas{grid-template-columns:1fr 1fr;gap:10px}}
.tarjeta{display:grid;gap:4px;align-content:start;padding:18px 20px;position:relative;overflow:hidden}
.tarjeta::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--principal);opacity:.8}
.tarjeta-alerta::before{background:var(--acento)}
.tarjeta-nombre{font-size:.86rem;color:var(--tinta-suave);font-weight:600}
.tarjeta-valor{font:600 clamp(2rem,1.6rem + 1.4vw,2.6rem)/1.1 var(--letra-texto);color:var(--titulo);letter-spacing:-.02em}
.tarjeta-valor.oculta{display:flex;align-items:center;gap:8px;font-size:1.15rem;line-height:1.3;color:var(--tinta);padding:10px 0 6px}
.candado{flex:none;width:14px;height:12px;border:2px solid var(--tinta-suave);border-radius:3px;position:relative;margin-top:4px}
.candado::before{content:"";position:absolute;left:1px;top:-8px;width:8px;height:7px;border:2px solid var(--tinta-suave);border-bottom:0;border-radius:6px 6px 0 0}
.tarjeta-detalle{font-size:.8rem;color:var(--tinta-suave)}

/* Filas de gráficas */
.fila-graficas,.fila-barras{display:grid;gap:var(--space-5)}
@media (min-width:980px){.fila-graficas{grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);align-items:stretch}.fila-barras{grid-template-columns:1fr 1fr;align-items:start}}
.grafica h2{margin-bottom:4px;font-size:1.35rem}
.grafica-cabeza{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:8px 16px;margin-bottom:10px}
.grafica-cabeza .nota{margin:0;flex-basis:100%}
.nota,.vacio{margin:4px 0 14px}
.vacio{color:var(--tinta-suave)}

/* Área por mes */
.lienzo{position:relative;width:100%}
.lienzo svg{display:block;overflow:visible;outline:none;cursor:crosshair}
.lienzo svg:focus-visible{outline:3px solid var(--foco);outline-offset:4px;border-radius:6px}
.rejilla{stroke:var(--linea);stroke-width:1}
.eje{fill:var(--tinta-suave);font:500 11px var(--letra-texto);font-variant-numeric:tabular-nums}
.ventana{fill:var(--brillo-principal)}
.area{fill:url(#relleno-area)}
.linea{fill:none;stroke:var(--principal);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.punto{fill:var(--principal);stroke:var(--superficie);stroke-width:2}
.cruz{stroke:var(--tinta-suave);stroke-width:1}
.valor-final{fill:var(--titulo);font:600 13px var(--letra-texto)}
.globo-dato{position:absolute;top:0;transform:translateX(-50%);display:grid;gap:0;padding:6px 12px;border-radius:10px;background:var(--papel);border:1px solid var(--linea-fuerte);
  box-shadow:0 12px 24px -14px rgba(0,0,0,.9);pointer-events:none;text-align:center;white-space:nowrap}
.globo-dato strong{font:600 1.05rem var(--letra-texto);color:var(--titulo)}
.globo-dato span{font-size:.78rem;color:var(--tinta-suave)}
.leyenda-oculta{display:flex;align-items:center;gap:8px;margin:10px 0 0;font-size:.8rem;color:var(--tinta-suave)}
.muestra{display:inline-block;width:14px;height:14px;border-radius:4px;flex:none}
.muestra.rayada{background:repeating-linear-gradient(45deg,var(--linea-fuerte) 0 3px,var(--superficie-2) 3px 7px)}
.ver-tabla{margin-top:10px;font-size:.86rem;color:var(--tinta-suave)}
.ver-tabla summary{cursor:pointer;color:var(--principal);font-weight:600}
.ver-tabla table{margin-top:8px;border-collapse:collapse;font-variant-numeric:tabular-nums}
.ver-tabla th,.ver-tabla td{padding:3px 14px 3px 0;text-align:left;font-weight:400}

/* Dona */
.interruptor{display:inline-flex;padding:4px;border:1px solid var(--linea);border-radius:999px;background:var(--papel-2)}
.interruptor button{min-height:34px;padding:4px 14px;border:0;border-radius:999px;background:none;color:var(--tinta);font:600 .85rem var(--letra-texto);cursor:pointer}
.interruptor button[aria-pressed=true]{background:var(--superficie-2);color:var(--titulo);box-shadow:inset 0 0 0 1px var(--linea-fuerte)}
.dona-cuerpo{display:grid;gap:16px;align-items:center;justify-items:center}
@media (min-width:520px) and (max-width:979px){.dona-cuerpo{grid-template-columns:200px 1fr}}
.dona{width:min(210px,100%);height:auto}
.dona-pista{fill:none;stroke:var(--superficie-2);stroke-width:24}
.segmento{fill:none;stroke-width:24;cursor:pointer;transition:opacity .2s ease,stroke-width .2s ease}
.segmento:hover{stroke-width:28}
.segmento.apagado{opacity:.35}
.segmento.rayada{stroke:url(#rayado-dona)}
.dona-num{fill:var(--titulo);font:600 30px var(--letra-texto)}
.dona-txt{fill:var(--tinta-suave);font:500 12px var(--letra-texto)}
.leyenda-dona{list-style:none;margin:0;padding:0;display:grid;gap:4px;width:100%}
.leyenda-dona button{width:100%;display:flex;align-items:center;gap:10px;min-height:38px;padding:6px 10px;border:0;border-radius:8px;background:none;color:var(--tinta);font:500 .92rem var(--letra-texto);cursor:pointer;text-align:left}
.leyenda-dona button:hover,.leyenda-dona button.activo{background:var(--superficie-2)}
.leyenda-nombre{flex:1}
.leyenda-valor{font-weight:600;color:var(--titulo);font-variant-numeric:tabular-nums}
.leyenda-valor.oculta{font-weight:400;font-size:.82rem;color:var(--tinta-suave)}
.est-1{stroke:var(--est-1);background:var(--est-1)}.est-2{stroke:var(--est-2);background:var(--est-2)}.est-3{stroke:var(--est-3);background:var(--est-3)}
.est-4{stroke:var(--est-4);background:var(--est-4)}.est-5{stroke:var(--est-5);background:var(--est-5)}
.niv-1{stroke:var(--niv-1);background:var(--niv-1)}.niv-2{stroke:var(--niv-2);background:var(--niv-2)}.niv-3{stroke:var(--niv-3);background:var(--niv-3)}.niv-4{stroke:var(--niv-4);background:var(--niv-4)}

/* Barras horizontales: delgadas, punta redondeada, una sola serie en verde agua */
.barras{width:100%;border-collapse:collapse;font-size:.9rem}
.barras tr{outline:none}
.barras tr:focus-visible th{outline:2px solid var(--foco);outline-offset:2px;border-radius:4px}
.barras th{text-align:left;font-weight:400;padding:7px 10px 7px 0;width:42%;vertical-align:middle;color:var(--tinta)}
.barras .pista{padding:7px 0;vertical-align:middle}
.barra{display:block;height:12px;min-width:4px;background:var(--principal);border-radius:0 4px 4px 0;transition:filter .2s ease}
.barras tr:hover .barra{filter:brightness(1.15)}
.barra.sin-cifra{width:26px;height:12px;border-radius:0 4px 4px 0;background:repeating-linear-gradient(45deg,var(--linea-fuerte) 0 3px,var(--superficie-2) 3px 7px)}
.barras .cifra{text-align:right;padding:7px 0 7px 10px;white-space:nowrap;font-weight:600;width:1%;font-variant-numeric:tabular-nums;color:var(--titulo)}
.barras .nota-oculta{font-weight:400;color:var(--tinta-suave);font-size:.8rem}
.barras tr:hover th{color:var(--titulo)}
.pie-barras{margin:10px 0 0}

.bitacora-enlace{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 24px}
.bitacora-enlace h2{margin:0 0 4px;font-size:1.25rem}
.bitacora-enlace .nota{margin:0;max-width:62ch}

.por-que{font-size:.88rem;color:var(--tinta-suave)}
.por-que summary{cursor:pointer;color:var(--principal);font-weight:600}
.por-que p{margin:10px 0 6px}
.por-que ul{margin:6px 0 0;padding-left:20px;overflow-wrap:anywhere}

.oficiales{position:relative;overflow:hidden}
.oficiales::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--principal),var(--acento))}
.tabla-desplazable{overflow-x:auto;margin:8px 0 12px;border:1px solid var(--linea);border-radius:var(--radius-sm)}
.tabla-oficial{width:100%;min-width:560px;border-collapse:collapse;font-size:.88rem;font-variant-numeric:tabular-nums}
.tabla-oficial th,.tabla-oficial td{padding:8px 10px;border-bottom:1px solid var(--linea);text-align:right}
.tabla-oficial tbody tr:last-child th,.tabla-oficial tbody tr:last-child td{border-bottom:0}
.tabla-oficial tbody tr:nth-child(even){background:var(--superficie-2)}
.tabla-oficial th[scope=row],.tabla-oficial thead th:first-child{text-align:left;font-weight:400}
.tabla-oficial thead th{font-weight:600;color:var(--tinta-suave);background:var(--superficie-2)}
.fuente-oficial{margin:0;font-size:.82rem;color:var(--tinta-suave);overflow-wrap:anywhere}
.fuente-oficial a{color:var(--principal)}
`;
