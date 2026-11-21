'use dom';

import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import { useRouter } from 'expo-router';

import type { DatosDeteccion, OpcionesDetecte, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Libreta } from './ilustraciones';

type Props = PropsMarco & {
  cargarOpciones: () => Promise<Resultado & Partial<OpcionesDetecte>>;
  guardar: (datos: DatosDeteccion) => Promise<Resultado & { folio?: number }>;
  dom?: import('expo/dom').DOMProps;
};

const TEXTOS: Record<number, string> = {
  0: 'Marca lo que has vivido o visto para ver el nivel.',
  1: 'Riesgo bajo: ten cuidado, la violencia puede aumentar.',
  2: 'Riesgo medio: reacciona y busca el apoyo de alguien de confianza.',
  3: 'Riesgo alto: necesitas ayuda profesional.',
  4: 'ALERTA: tu seguridad puede estar en peligro. Llama al 911 ahora.',
};

const colorDeNivel = (nivel: number) => ({ '--c': `var(--n${nivel})` }) as CSSProperties;

type Colonia = OpcionesDetecte['colonias'][number];

// Quita acentos y mayúsculas para que "santa maria" encuentre "Santa María".
const normalizar = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const etiquetaColonia = (c: Colonia) =>
  c.tipo && c.codigo_postal ? `${c.nombre} (${c.tipo}, CP ${c.codigo_postal})` : c.nombre;

export default function DetecteHTML({ cargarOpciones, guardar, ...marco }: Props) {
  const router = useRouter();
  const [opciones, setOpciones] = useState<OpcionesDetecte | null>(null);
  const [errorCarga, setErrorCarga] = useState('');
  const [rol, setRol] = useState('');
  const [sobre, setSobre] = useState('');
  const [lugar, setLugar] = useState('');
  const [colonia, setColonia] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    setErrorCarga('');
    const resultado = await cargarOpciones();
    if (resultado.ok) {
      setOpciones(resultado as OpcionesDetecte);
    } else {
      setErrorCarga(resultado.error ?? 'No se pudieron cargar las preguntas.');
    }
  }, [cargarOpciones]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const alternarMarca = (codigo: string, marcada: boolean) => {
    setMarcadas((actuales) => (marcada ? [...actuales, codigo] : actuales.filter((c) => c !== codigo)));
  };

  // El violentómetro se calcula en cada cambio: es el nivel más alto marcado.
  // El buscador filtra por nombre o código postal. La colonia ya elegida y "Otra / no sé"
  // siempre quedan en la lista, para no perder la selección al seguir escribiendo.
  const coloniasFiltradas = (opciones?.colonias ?? []).filter((c) => {
    const buscado = normalizar(busqueda);
    return (
      buscado === '' ||
      String(c.id) === colonia ||
      c.codigo_postal === null ||
      normalizar(c.nombre).includes(buscado) ||
      (c.codigo_postal ?? '').startsWith(buscado)
    );
  });

  const nivelActual = Math.max(
    0,
    ...(opciones?.violentometro ?? [])
      .filter((g) => g.preguntas.some(([codigo]) => marcadas.includes(codigo)))
      .map((g) => g.nivel)
  );

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensaje('');
    setEnviando(true);
    const resultado = await guardar({ ...respuestas, rol, sobre, lugar, colonia, v: marcadas });
    setEnviando(false);
    if (resultado.ok && resultado.folio) {
      router.replace(`/evalua?folio=${resultado.folio}`);
    } else {
      setMensaje(resultado.error ?? 'No se pudieron guardar tus respuestas.');
    }
  };

  return (
    <MarcoProceso {...marco} pantalla="s-detecte" dibujo={<Libreta />} paso={1}>
      <style>{alcance('.s-detecte', CSS)}</style>

      <p className="etiqueta-seccion">Paso 1 de 6 · Detecte</p>
      <h1>Detecte señales de violencia</h1>
      <p className="lead">Responde con calma. Marca solo lo que has vivido o visto, y deja en blanco lo que no quieras contestar.</p>
      <p className="priv">Tus respuestas se guardan con tu usuario para poder darte seguimiento. En las estadísticas solo se usan cifras, sin nombres.</p>

      {errorCarga !== '' && (
        <div className="estado">
          <p className="alert" role="alert">{errorCarga}</p>
          <button type="button" className="btn" onClick={cargar}>Reintentar</button>
        </div>
      )}
      {!opciones && errorCarga === '' && <p className="cargando" role="status">Cargando preguntas...</p>}

      {opciones && (
        <div className="layout">
          <aside className="gauge" aria-live="polite">
            <h2>Violentómetro</h2>
            <ol className="niveles">
              {[...opciones.violentometro].reverse().map((g) => (
                <li key={g.nivel} className={g.nivel === nivelActual ? 'on' : undefined} style={colorDeNivel(g.nivel)}>
                  {g.clave.charAt(0).toUpperCase() + g.clave.slice(1)}
                </li>
              ))}
            </ol>
            <p className="gtxt">{TEXTOS[nivelActual]}</p>
            <p className="gnota">Es una guía visual. La evaluación completa se hace en el siguiente paso.</p>
          </aside>

          <form className="formulario" onSubmit={enviar}>
            <section className="card">
              <h2>1. Cuéntanos un poco</h2>
              <p className="hint">Estos datos ayudan a saber dónde se necesita más apoyo. No pedimos direcciones exactas.</p>
              <div className="campos">
                <div>
                  <label className="t" htmlFor="rol">¿Quién responde?</label>
                  <select id="rol" value={rol} onChange={(e) => setRol(e.target.value)} required>
                    <option value="">Elige una opción</option>
                    {opciones.roles.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="t" htmlFor="sobre">¿A quién le está pasando?</label>
                  <select id="sobre" value={sobre} onChange={(e) => setSobre(e.target.value)} required>
                    <option value="">Elige una opción</option>
                    {Object.entries(opciones.sobre).map(([clave, texto]) => (
                      <option key={clave} value={clave}>{texto}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="t" htmlFor="lugar">¿Dónde ocurre?</label>
                  <select id="lugar" value={lugar} onChange={(e) => setLugar(e.target.value)} required>
                    <option value="">Elige una opción</option>
                    {opciones.lugares.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div className="campo-colonia">
                  <label className="t" htmlFor="buscar-colonia">Colonia</label>
                  <input
                    type="search"
                    id="buscar-colonia"
                    className="buscador"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Escribe el nombre o el código postal"
                    autoComplete="off"
                    aria-describedby="ayuda-colonia"
                  />
                  <select
                    id="colonia"
                    aria-label="Elige tu colonia de la lista"
                    value={colonia}
                    onChange={(e) => setColonia(e.target.value)}
                    required
                  >
                    <option value="">
                      {coloniasFiltradas.length === 0 ? 'No hay coincidencias' : `Elige una opción (${coloniasFiltradas.length})`}
                    </option>
                    {coloniasFiltradas.map((c) => (
                      <option key={c.id} value={c.id}>{etiquetaColonia(c)}</option>
                    ))}
                  </select>
                  <small id="ayuda-colonia" className="fuente">
                    Lista oficial de {opciones.fuente_colonias.nombre}, consultada el {opciones.fuente_colonias.consultado}.
                    Si no encuentras la tuya, elige "Otra / no sé".
                  </small>
                </div>
              </div>
            </section>

            <section className="card">
              <h2>2. Violentómetro</h2>
              <p className="hint">Marca lo que ha ocurrido. Si algo te hace sentir mal, aunque no esté en la lista, también cuenta.</p>
              {opciones.violentometro.map((g) => (
                <fieldset className="grupo-nivel" key={g.nivel} style={colorDeNivel(g.nivel)}>
                  <legend>{g.titulo}<small>{g.texto}</small></legend>
                  {g.preguntas.map(([codigo, texto]) => (
                    <label className="chk" key={codigo}>
                      <input
                        type="checkbox"
                        checked={marcadas.includes(codigo)}
                        onChange={(e) => alternarMarca(codigo, e.target.checked)}
                      />
                      <span>{texto}</span>
                    </label>
                  ))}
                </fieldset>
              ))}
            </section>

            <section className="card">
              <h2>3. Señales de riesgo</h2>
              <p className="hint">Contesta Sí o No. Puedes dejar sin responder lo que prefieras.</p>
              {opciones.cuestionario.map((p) => (
                <div className="preg" key={p.codigo}>
                  <p>{p.texto}</p>
                  {['si', 'no'].map((valor) => (
                    <label className="op" key={valor}>
                      <input
                        type="radio"
                        name={p.codigo}
                        value={valor}
                        checked={respuestas[p.codigo] === valor}
                        onChange={() => setRespuestas({ ...respuestas, [p.codigo]: valor })}
                      />
                      {' '}{valor === 'si' ? 'Sí' : 'No'}
                    </label>
                  ))}
                  {/* Mensaje de apoyo inmediato si responden Sí a la pregunta sobre hacerse daño. */}
                  {p.apoyo && respuestas[p.codigo] === 'si' && (
                    <p className="apoyo" role="alert">{sobre === 'otra' && p.apoyo_otra ? p.apoyo_otra : p.apoyo}</p>
                  )}
                </div>
              ))}
            </section>

            {mensaje !== '' && <p className="alert" role="alert">{mensaje}</p>}

            <div className="fin">
              <button className="btn" type="submit" disabled={enviando} aria-busy={enviando}>
                {enviando ? 'Guardando...' : 'Guardar y continuar'}
              </button>
              <span>Siguiente paso: Evalúe</span>
            </div>
          </form>
        </div>
      )}
    </MarcoProceso>
  );
}

const CSS = `
.priv{font-size:.9rem;color:var(--muted);max-width:66ch;margin:0 0 var(--space-5)}
.layout{display:grid;gap:var(--space-5);padding-bottom:var(--space-7)}
.gauge{order:0;position:sticky;top:var(--alto-barra);z-index:5;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:14px 16px;box-shadow:var(--shadow-2)}
.gauge::before{content:"";display:block;height:4px;margin:-14px -16px 12px;border-radius:var(--radius) var(--radius) 0 0;background:var(--grad)}
@media (min-width:900px){.layout{grid-template-columns:minmax(0,1fr) 280px;align-items:start}.gauge{order:2;top:calc(var(--alto-barra) + 16px)}}
.gauge h2{font-size:1.05rem;margin:0 0 12px}
.niveles{list-style:none;margin:0;padding:0;display:flex;flex-direction:row-reverse;gap:6px}
@media (min-width:900px){.niveles{flex-direction:column;gap:8px}}
.niveles li{flex:1;border-left:6px solid var(--c);background:var(--surface-2);border-radius:10px;padding:8px 12px;font-size:.85rem;font-weight:600;color:var(--muted);transition:background-color .25s ease,color .25s ease}
.niveles li.on{background:var(--c);color:var(--surface)}
.gtxt{font-size:.92rem;margin:10px 0 0;font-weight:600}
.gnota{display:none;font-size:.82rem;color:var(--muted);margin:8px 0 0}
@media (min-width:900px){.gnota{display:block}}

.formulario{display:grid;gap:var(--space-5);min-width:0}
.card .hint{color:var(--muted);font-size:.92rem;margin:0 0 18px}
.campos{display:grid;gap:var(--space-4);grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}
label.t{display:block;margin-bottom:6px}
.campo-colonia{display:grid;gap:8px;grid-column:1/-1}
.fuente{color:var(--muted);font-size:.82rem;line-height:1.45}

fieldset.grupo-nivel{border:0;border-left:5px solid var(--c);margin:0 0 var(--space-5);padding:2px 0 2px 14px;min-width:0}
fieldset.grupo-nivel:last-child{margin-bottom:0}
fieldset.grupo-nivel legend{padding:0;font-weight:800;margin-bottom:6px}
fieldset.grupo-nivel legend small{display:block;font-weight:400;color:var(--muted);font-size:.88rem}
.chk{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;margin:6px 0;border:1px solid var(--line);border-radius:var(--radius-sm);cursor:pointer;line-height:1.45;font-weight:400;transition:background-color .15s ease,border-color .15s ease}
.chk:hover{background:var(--surface-2)}
.chk:has(input:checked){background:var(--blue-soft);border-color:var(--blue)}
.chk input{width:20px;height:20px;margin:2px 0 0;flex:none}

.preg{padding:16px 0;border-top:1px solid var(--line)}
.preg:first-of-type{border-top:0;padding-top:0}
.preg p{margin:0 0 10px}
.preg .apoyo{margin:12px 0 0}
.op{display:inline-flex;gap:8px;align-items:center;min-height:44px;margin:0 10px 8px 0;padding:8px 18px;border:1px solid var(--line-strong);border-radius:999px;cursor:pointer;font-weight:400;transition:background-color .15s ease,border-color .15s ease}
.op:hover{background:var(--surface-2)}
.op:has(input:checked){background:var(--blue-soft);border-color:var(--blue);font-weight:600}
.op input{width:18px;height:18px;margin:0}
`;
