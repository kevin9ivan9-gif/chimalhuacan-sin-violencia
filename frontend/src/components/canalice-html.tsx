'use dom';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'expo-router';

import type { Canalizacion, DatoConFuente, DatosCanalice, Institucion, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';

const POR_VERIFICAR = 'POR VERIFICAR';

// Muestra un dato de contacto con su fuente oficial, o que falta verificarlo.
function Dato({ titulo, dato }: { titulo: string; dato: DatoConFuente }) {
  const pendiente = dato.valor === POR_VERIFICAR;
  return (
    <div>
      <dt>{titulo}</dt>
      <dd className={pendiente ? 'pendiente' : undefined}>{dato.valor}</dd>
      {dato.nota && <dd className="nota-dato">{dato.nota}</dd>}
      {dato.url && (
        <dd className="fuente-dato">
          Fuente:{' '}
          <a href={dato.url} target="_blank" rel="noopener noreferrer">{dato.fuente}</a>
          , consultada el {dato.consultado}.
        </dd>
      )}
    </div>
  );
}

type Props = PropsMarco & {
  folio: string;
  cargarDatos: (folio: string) => Promise<Resultado & Partial<DatosCanalice>>;
  confirmar: (folio: string, institucion: string, confirmo: boolean) => Promise<Resultado & { canalizacion?: Canalizacion }>;
  dom?: import('expo/dom').DOMProps;
};

function DatosDeContacto({ institucion, general }: { institucion: Institucion; general?: DatoConFuente }) {
  return (
    <div className="contacto">
      {institucion.nombre_oficial && <p className="oficial">{institucion.nombre_oficial}</p>}
      <dl>
        <Dato titulo="Teléfono" dato={institucion.telefono} />
        <Dato titulo="Dirección" dato={institucion.direccion} />
        <Dato titulo="Horario" dato={institucion.horario} />
        {general && institucion.clave !== 'escuela' && (
          <Dato titulo="Atención Ciudadana del Ayuntamiento" dato={general} />
        )}
      </dl>
    </div>
  );
}

export default function CanaliceHTML({ folio, cargarDatos, confirmar, ...marco }: Props) {
  const router = useRouter();
  const { llamar } = marco;
  const [datos, setDatos] = useState<DatosCanalice | null>(null);
  const [error, setError] = useState('');
  const [elegida, setElegida] = useState('');
  const [deAcuerdo, setDeAcuerdo] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [noCanalizar, setNoCanalizar] = useState(false);

  const cargar = useCallback(async () => {
    setError('');
    const resultado = await cargarDatos(folio);
    if (resultado.ok) {
      const respuesta = resultado as DatosCanalice;
      setDatos(respuesta);
      setElegida(respuesta.sugerida.clave);
    } else {
      setError(resultado.error ?? 'No se pudo cargar la información.');
    }
  }, [cargarDatos, folio]);

  useEffect(() => {
    if (folio) cargar();
    else router.replace('/detecte');
  }, [cargar, folio, router]);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensaje('');
    setEnviando(true);
    const resultado = await confirmar(folio, elegida, deAcuerdo);
    setEnviando(false);
    if (resultado.ok && resultado.canalizacion) {
      const canalizacion = resultado.canalizacion;
      setDatos((actuales) => (actuales ? { ...actuales, canalizacion } : actuales));
    } else {
      setMensaje(resultado.error ?? 'No se pudo guardar la canalización.');
    }
  };

  const institucionElegida = datos?.instituciones.find((i) => i.clave === elegida);
  const canalizacion = datos?.canalizacion;

  return (
    <MarcoProceso {...marco} paso={4}>
      <style>{CSS}</style>

      <button type="button" className="regresar" onClick={() => router.replace(`/oriente?folio=${folio}`)}>
        ← Volver a Oriente
      </button>
      <h1>Canalizar el caso</h1>

      <p className="aviso-escolar" role="note">
        <strong>Proyecto escolar de demostración.</strong> Los casos no llegan a ninguna institución real. Si estás en peligro, llama al 911.
      </p>

      {error !== '' && (
        <div className="contenido">
          <p className="alert" role="alert">{error}</p>
          <div className="fin">
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
            <button type="button" className="btn sec" onClick={() => router.replace('/detecte')}>Ir a Detecte</button>
          </div>
        </div>
      )}
      {!datos && error === '' && <p className="lead">Cargando información...</p>}

      {datos && error === '' && (
        <div className="contenido">
          {datos.apoyo && (
            <section className="inmediato" role="alert">
              <h2>Apoyo inmediato</h2>
              <p>{datos.apoyo}</p>
              <div className="fin">
                <button type="button" className="btn" onClick={() => llamar('911')}>Llamar al 911</button>
                <button type="button" className="btn sec" onClick={() => llamar('8009112000')}>
                  Línea de la Vida: 800 911 2000
                </button>
              </div>
            </section>
          )}

          {canalizacion ? (
            <section className="card hecho" role="status">
              <h2>Canalización registrada (simulación)</h2>
              <p>
                El folio {datos.folio} quedó registrado para <strong>{canalizacion.institucion.nombre}</strong>.
                {' '}No se envió nada a ninguna institución real.
              </p>
              <DatosDeContacto institucion={canalizacion.institucion} general={datos.atencion_ciudadana} />
              <p className="fecha">Fecha de registro: {canalizacion.fecha}</p>
              <div className="fin">
                <button type="button" className="btn" onClick={() => router.replace(`/seguimiento?folio=${folio}`)}>
                  Continuar a Dé seguimiento
                </button>
              </div>
            </section>
          ) : (
            <form className="formulario" onSubmit={enviar}>
              <section className="card">
                <h2>Institución sugerida: {datos.sugerida.nombre}</h2>
                <p className="motivo">{datos.motivo}</p>
                <p className="datos">
                  Folio {datos.folio} · Nivel de riesgo:{' '}
                  <strong style={{ color: `var(--n${datos.nivel})` }}>{datos.nombre}</strong>
                </p>
              </section>

              <section className="card">
                <fieldset>
                  <legend>Puedes aceptar la sugerencia o elegir otra institución</legend>
                  {datos.instituciones.map((institucion) => (
                    <label className="opcion" key={institucion.clave}>
                      <input
                        type="radio"
                        name="institucion"
                        value={institucion.clave}
                        checked={elegida === institucion.clave}
                        onChange={() => {
                          setElegida(institucion.clave);
                          setDeAcuerdo(false);
                          setNoCanalizar(false);
                        }}
                      />
                      <span>
                        <strong>{institucion.nombre}</strong>
                        {institucion.clave === datos.sugerida.clave && <em> (sugerida)</em>}
                        <small>{institucion.atiende}</small>
                      </span>
                    </label>
                  ))}
                </fieldset>
                {institucionElegida && <DatosDeContacto institucion={institucionElegida} general={datos.atencion_ciudadana} />}
              </section>

              <section className="card">
                <label className="opcion confirmar">
                  <input
                    type="checkbox"
                    checked={deAcuerdo}
                    onChange={(e) => {
                      setDeAcuerdo(e.target.checked);
                      setNoCanalizar(false);
                    }}
                    required
                  />
                  <span>Estoy de acuerdo con canalizar este caso a <strong>{institucionElegida?.nombre}</strong>. Entiendo que es una simulación.</span>
                </label>

                {mensaje !== '' && <p className="alert" role="alert">{mensaje}</p>}
                {noCanalizar && (
                  <p className="apoyo" role="status">
                    No se canalizó el caso y no se guardó nada. Puedes regresar a esta pantalla cuando quieras.
                  </p>
                )}

                <div className="fin acciones">
                  <button className="btn" type="submit" disabled={enviando}>
                    {enviando ? 'Guardando...' : 'Confirmar canalización'}
                  </button>
                  <button
                    type="button"
                    className="btn sec"
                    onClick={() => {
                      setDeAcuerdo(false);
                      setNoCanalizar(true);
                    }}
                  >
                    No canalizar por ahora
                  </button>
                </div>
              </section>
            </form>
          )}
        </div>
      )}
    </MarcoProceso>
  );
}

const CSS = `
.regresar{background:none;border:0;padding:0;margin:0 0 8px;font-size:.92rem;color:var(--blue);cursor:pointer}
.regresar:hover{text-decoration:underline}
.aviso-escolar{background:var(--helpbg);border-left:4px solid var(--help);border-radius:0 6px 6px 0;padding:10px 14px;margin:8px 0 16px;font-size:.95rem}
.contenido{display:grid;gap:20px;padding:4px 0 48px}
.formulario{display:grid;gap:20px;min-width:0}
.inmediato{background:var(--helpbg);border-left:6px solid var(--n4);border-radius:0 8px 8px 0;padding:18px 20px}
.inmediato h2{font:600 1.35rem/1.25 var(--serif);margin:0 0 6px}
.inmediato p{margin:0 0 14px}
.motivo{margin:6px 0}
.datos{margin:0;color:var(--muted);font-size:.92rem}
fieldset{border:0;margin:0;padding:0;min-width:0}
legend{padding:0;margin-bottom:8px;font-weight:600}
.opcion{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;margin:4px 0;border-radius:6px;cursor:pointer;line-height:1.4}
.opcion:hover{background:var(--bg)}
.opcion input{width:20px;height:20px;margin:1px 0 0;accent-color:var(--blue);flex:none}
.opcion em{font-style:normal;color:var(--muted);font-size:.88rem}
.opcion small{display:block;color:var(--muted);font-size:.88rem}
.confirmar{padding-left:0}
.contacto{margin:14px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:6px}
.contacto .oficial{margin:0 0 10px;font-weight:600}
.contacto dl{display:grid;gap:14px;margin:0;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.contacto dt{font-size:.82rem;color:var(--muted)}
.contacto dd{margin:0;font-weight:600;font-size:.92rem;overflow-wrap:anywhere}
.contacto dd.pendiente{color:var(--muted);font-weight:600}
.contacto dd.nota-dato,.contacto dd.fuente-dato{font-weight:400;font-size:.8rem;color:var(--muted);margin-top:3px}
.contacto a{color:var(--blue)}
.acciones{margin-top:14px}
.card .alert{margin-top:12px}
.hecho p{margin:8px 0}
.fecha{color:var(--muted);font-size:.9rem}
.hecho .fin{margin-top:14px}
`;
