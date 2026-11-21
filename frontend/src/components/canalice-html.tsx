'use dom';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'expo-router';

import type { Canalizacion, DatosCanalice, Institucion, Resultado } from '@/lib/api';
import FichaInstitucion from './ficha-institucion';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Puente } from './ilustraciones';

type Props = PropsMarco & {
  folio: string;
  cargarDatos: (folio: string) => Promise<Resultado & Partial<DatosCanalice>>;
  confirmar: (folio: string, institucion: string, confirmo: boolean) => Promise<Resultado & { canalizacion?: Canalizacion }>;
  dom?: import('expo/dom').DOMProps;
};

// Datos de la institución elegida, más el contacto general del municipio (que no la sustituye).
function DatosDeContacto({ institucion, general, verFuentes }: { institucion: Institucion; general?: Institucion; verFuentes: () => void }) {
  return (
    <div className="contacto">
      <FichaInstitucion institucion={institucion} />
      {general && institucion.clave !== 'escuela' && <FichaInstitucion institucion={general} />}
      <p className="ver-fuentes">
        <a href="/fuentes" onClick={(e) => { e.preventDefault(); verFuentes(); }}>Ver todas las fuentes y avisos</a>
      </p>
    </div>
  );
}

export default function CanaliceHTML({ folio, cargarDatos, confirmar, ...marco }: Props) {
  const router = useRouter();
  const { llamar } = marco;
  const verFuentes = () => router.push('/fuentes');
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
    <MarcoProceso {...marco} pantalla="s-canalice" dibujo={<Puente />} paso={4}>
      <style>{alcance('.s-canalice', CSS)}</style>

      <button type="button" className="regresar" onClick={() => router.replace(`/oriente?folio=${folio}`)}>
        ← Volver a Oriente
      </button>
      <p className="etiqueta-seccion">Paso 4 de 6 · Canalice</p>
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
      {!datos && error === '' && <p className="cargando" role="status">Cargando información...</p>}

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
              <DatosDeContacto institucion={canalizacion.institucion} general={datos.atencion_ciudadana} verFuentes={verFuentes} />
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
                <fieldset className="lista-instituciones">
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
                {institucionElegida && <DatosDeContacto institucion={institucionElegida} general={datos.atencion_ciudadana} verFuentes={verFuentes} />}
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
                  <button className="btn" type="submit" disabled={enviando} aria-busy={enviando}>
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
.formulario{display:grid;gap:var(--space-5);min-width:0}
.motivo{margin:6px 0}
.datos{margin:0;color:var(--muted);font-size:.92rem}
fieldset.lista-instituciones{border:0;margin:0;padding:0;min-width:0}
fieldset.lista-instituciones legend{padding:0;margin-bottom:10px;font-weight:800;font-size:1.05rem}
.opcion{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;margin:8px 0;border:1px solid var(--line);border-radius:var(--radius-sm);cursor:pointer;line-height:1.4;font-weight:400;transition:background-color .15s ease,border-color .15s ease}
.opcion:hover{background:var(--surface-2)}
.opcion:has(input:checked){background:var(--blue-soft);border-color:var(--blue)}
.opcion input{width:20px;height:20px;margin:1px 0 0;flex:none}
.opcion em{display:inline-block;margin-left:6px;padding:1px 10px;border-radius:999px;font-style:normal;color:var(--sobre-principal);background:var(--grad);font-size:.75rem;font-weight:700;vertical-align:1px}
.opcion small{display:block;color:var(--muted);font-size:.88rem;margin-top:2px}
.confirmar{border-style:dashed;border-color:var(--line-strong)}
.contacto{margin:0}
.ver-fuentes{margin:12px 0 0;font-size:.9rem}
.ver-fuentes a{color:var(--blue);font-weight:600}
.acciones{margin-top:16px}
.card .alert{margin-top:12px}
.hecho{border-color:var(--ok);background:linear-gradient(180deg,var(--okbg),var(--surface) 140px)}
.hecho h2{display:flex;align-items:center;gap:10px}
.hecho h2::before{content:"✓";flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--ok);color:var(--surface);font-size:.9rem}
.hecho p{margin:8px 0}
.fecha{color:var(--muted);font-size:.9rem}
.hecho .fin{margin-top:16px}
`;
