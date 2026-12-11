'use dom';

import { useCallback, useEffect, useState, type FormEvent } from 'react';

import type { CodigoRecuperacion, CuentaUsuario, DatosUsuarios, Resultado } from '@/lib/api';
import MarcoProceso, { type PropsMarco } from './marco-proceso';
import { alcance } from './alcance';
import { Llave } from './ilustraciones';

type Props = PropsMarco & {
  cargarUsuarios: (buscar?: string) => Promise<Resultado & Partial<DatosUsuarios>>;
  cambiarRol: (id: number, rol: string) => Promise<Resultado & { usuario?: string; rol_nombre?: string }>;
  generarCodigo: (id: number) => Promise<Resultado & Partial<CodigoRecuperacion>>;
  dom?: import('expo/dom').DOMProps;
};

// Gestión de usuarios: solo personal. Si una cuenta común entra a esta dirección, Flask responde 403
// y la pantalla solo muestra ese aviso; aquí no se decide quién puede ver la lista.
const ESTADO_CODIGO = { vigente: 'Vigente', usado: 'Ya se usó', anulado: 'Anulado', caducado: 'Caducó' };

export default function UsuariosHTML({ cargarUsuarios, cambiarRol, generarCodigo, ...marco }: Props) {
  const [usuarios, setUsuarios] = useState<CuentaUsuario[] | null>(null);
  const [totalPersonal, setTotalPersonal] = useState(0);
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [consultando, setConsultando] = useState(false);
  const [error, setError] = useState('');
  const [confirmando, setConfirmando] = useState<number | null>(null);
  const [guardando, setGuardando] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState<{ texto: string; esError: boolean } | null>(null);
  const [pidiendoCodigo, setPidiendoCodigo] = useState<number | null>(null);
  const [generando, setGenerando] = useState<number | null>(null);
  // El código solo vive aquí, en memoria, hasta que el personal lo cierra: no se guarda en ningún lado.
  const [codigo, setCodigo] = useState<CodigoRecuperacion | null>(null);

  const cargar = useCallback(async () => {
    setError('');
    setConsultando(true);
    const resultado = await cargarUsuarios(buscado);
    setConsultando(false);
    if (resultado.ok) {
      setUsuarios(resultado.usuarios ?? []);
      setTotalPersonal(resultado.total_personal ?? 0);
    } else {
      setError(resultado.error ?? 'No se pudieron cargar las cuentas.');
    }
  }, [cargarUsuarios, buscado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const buscar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensaje(null);
    setConfirmando(null);
    setBuscado(texto.trim());
  };

  const limpiar = () => {
    setTexto('');
    setBuscado('');
    setMensaje(null);
    setConfirmando(null);
  };

  const guardar = async (cuenta: CuentaUsuario) => {
    const nuevo = cuenta.rol === 'personal' ? 'comun' : 'personal';
    setGuardando(cuenta.id);
    const resultado = await cambiarRol(cuenta.id, nuevo);
    setGuardando(null);
    setConfirmando(null);
    if (resultado.ok) {
      setMensaje({ texto: `${cuenta.usuario} ahora tiene el rol ${resultado.rol_nombre ?? nuevo}.`, esError: false });
      await cargar();
    } else {
      setMensaje({ texto: resultado.error ?? 'No se pudo cambiar el rol.', esError: true });
    }
  };

  const crearCodigo = async (cuenta: CuentaUsuario) => {
    setGenerando(cuenta.id);
    const resultado = await generarCodigo(cuenta.id);
    setGenerando(null);
    setPidiendoCodigo(null);
    if (resultado.ok && resultado.codigo) {
      setMensaje(null);
      setCodigo(resultado as CodigoRecuperacion);
      await cargar();
      document.getElementById('codigo-generado')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      setMensaje({ texto: resultado.error ?? 'No se pudo generar el código.', esError: true });
    }
  };

  // Mismas reglas que Flask, solo para no ofrecer un botón que la API va a rechazar.
  const motivoBloqueo = (cuenta: CuentaUsuario) => {
    if (cuenta.rol !== 'personal') return '';
    if (cuenta.soy_yo) return 'No puedes quitarte tu propio rol.';
    if (totalPersonal <= 1) return 'Es el único usuario de personal.';
    return '';
  };

  return (
    <MarcoProceso {...marco} pantalla="s-usuarios" dibujo={<Llave />}>
      <style>{alcance('.s-usuarios', CSS)}</style>

      <p className="etiqueta-seccion">Solo personal</p>
      <h1>Gestión de usuarios</h1>
      <p className="lead">Cuentas registradas, su rol y cuántos casos han hecho. Aquí puedes dar o quitar el rol de personal.</p>
      <p className="aviso-escolar" role="note">
        <strong>Con cuidado.</strong> El personal puede ver todos los casos. Nadie puede quitarse su propio rol, y siempre debe quedar al menos un usuario de personal.
        El código de recuperación es solo un respaldo para quien no tiene palabra secreta o la olvidó; se entrega <strong>solo en persona</strong>, después de confirmar que la cuenta es de quien lo pide.
      </p>

      {error !== '' && (
        <div className="contenido">
          <p className="alert" role="alert">{error}</p>
          <div className="fin">
            <button type="button" className="btn" onClick={cargar}>Reintentar</button>
          </div>
        </div>
      )}
      {!usuarios && error === '' && <p className="cargando" role="status">Cargando cuentas...</p>}

      {usuarios && error === '' && (
        <div className="contenido">
          <form className="buscador" role="search" onSubmit={buscar}>
            <label htmlFor="buscar">Buscar por nombre de usuario</label>
            <div className="buscador-fila">
              <input
                type="search"
                id="buscar"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                maxLength={40}
                autoCapitalize="none"
                placeholder="Por ejemplo: ana"
              />
              <button type="submit" className="btn" disabled={consultando}>Buscar</button>
              {buscado !== '' && <button type="button" className="btn sec" onClick={limpiar}>Ver todas</button>}
            </div>
          </form>

          <div className="cabeza">
            <h2>Cuentas</h2>
            <p className="contador" role="status" aria-live="polite">
              {consultando
                ? 'Consultando...'
                : `${usuarios.length} ${usuarios.length === 1 ? 'cuenta' : 'cuentas'}${buscado ? ` con «${buscado}»` : ''} · ${totalPersonal} de personal en total`}
            </p>
          </div>
          {mensaje && <p className={mensaje.esError ? 'alert' : 'alert ok'} role="status">{mensaje.texto}</p>}

          {codigo && (
            <section className="codigo-caja" id="codigo-generado" role="status" aria-live="polite">
              <p className="etiqueta-seccion">Código de recuperación para {codigo.usuario}</p>
              <p className="codigo-valor">{codigo.codigo}</p>
              <p>Caduca a las {codigo.expira.split(' ')[1]} ({codigo.minutos} minutos) y sirve una sola vez. Después de 5 intentos equivocados deja de servir.</p>
              <p className="codigo-aviso">
                <strong>Entrégalo solo en persona</strong>, después de confirmar que la cuenta es de quien lo pide. No se volverá a mostrar:
                si se pierde, genera otro (el anterior deja de servir).
              </p>
              <p>La persona lo escribe en «¿Olvidaste tu contraseña?», en Iniciar sesión.</p>
              <button type="button" className="btn" onClick={() => setCodigo(null)}>Ya lo entregué, ocultar</button>
            </section>
          )}

          <div className="tabla-desplazable">
            <table className="tabla-usuarios">
              <caption className="visualmente-oculto">Cuentas registradas</caption>
              <thead>
                <tr>
                  <th scope="col">Usuario</th>
                  <th scope="col">Rol</th>
                  <th scope="col">Cuenta creada</th>
                  <th scope="col">Casos</th>
                  <th scope="col">Cambiar rol</th>
                  <th scope="col">Recuperar contraseña</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((cuenta) => {
                  const bloqueo = motivoBloqueo(cuenta);
                  const accion = cuenta.rol === 'personal' ? 'Quitar rol de personal' : 'Hacer personal';
                  return (
                    <tr key={cuenta.id}>
                      <th scope="row">
                        {cuenta.usuario}
                        {cuenta.soy_yo && <span className="tu"> (tú)</span>}
                      </th>
                      <td data-etiqueta="Rol"><span className={cuenta.rol === 'personal' ? 'rol personal' : 'rol'}>{cuenta.rol_nombre}</span></td>
                      <td data-etiqueta="Cuenta creada">{cuenta.creado}</td>
                      <td data-etiqueta="Casos">{cuenta.casos}</td>
                      <td className="celda-accion">
                        {bloqueo !== '' ? (
                          <span className="bloqueo">{bloqueo}</span>
                        ) : confirmando === cuenta.id ? (
                          <span className="confirmar">
                            <span>¿{accion.toLowerCase()} a {cuenta.usuario}?</span>
                            <button type="button" className="mini" disabled={guardando === cuenta.id} onClick={() => guardar(cuenta)}>
                              {guardando === cuenta.id ? 'Guardando...' : 'Sí, cambiar'}
                            </button>
                            <button type="button" className="mini sec" onClick={() => setConfirmando(null)}>Cancelar</button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="mini sec"
                            onClick={() => {
                              setMensaje(null);
                              setConfirmando(cuenta.id);
                            }}
                          >
                            {accion}
                          </button>
                        )}
                      </td>
                      <td className="celda-accion" data-etiqueta="Recuperar contraseña">
                        {cuenta.ultimo_codigo && (
                          <span className="codigo-estado">
                            {ESTADO_CODIGO[cuenta.ultimo_codigo.estado]} · lo generó {cuenta.ultimo_codigo.por} el {cuenta.ultimo_codigo.fecha}
                          </span>
                        )}
                        {cuenta.soy_yo ? (
                          <span className="bloqueo">Usa «Contraseña» en el menú.</span>
                        ) : pidiendoCodigo === cuenta.id ? (
                          <span className="confirmar">
                            <span>¿Generar un código para {cuenta.usuario}?{cuenta.ultimo_codigo?.estado === 'vigente' ? ' El anterior dejará de servir.' : ''}</span>
                            <button type="button" className="mini" disabled={generando === cuenta.id} onClick={() => crearCodigo(cuenta)}>
                              {generando === cuenta.id ? 'Generando...' : 'Sí, generar'}
                            </button>
                            <button type="button" className="mini sec" onClick={() => setPidiendoCodigo(null)}>Cancelar</button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="mini sec"
                            onClick={() => {
                              setMensaje(null);
                              setPidiendoCodigo(cuenta.id);
                            }}
                          >
                            Generar código de recuperación
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {usuarios.length === 0 && (
                  <tr><td colSpan={6} className="vacio">No hay cuentas con ese nombre.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </MarcoProceso>
  );
}

const CSS = `
.buscador{display:grid;gap:8px;padding:16px 20px;background:var(--superficie);border:1px solid var(--linea);border-radius:var(--radio)}
.buscador-fila{display:flex;flex-wrap:wrap;gap:10px 12px;align-items:center}
.buscador-fila input{flex:1;min-width:200px;width:auto}
.cabeza{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px}
.cabeza h2{margin:0}
.contador{margin:0;font:600 .95rem var(--letra-texto);color:var(--acento)}
.tabla-desplazable{overflow-x:auto;border:1px solid var(--linea);border-radius:var(--radio)}
.tabla-usuarios{width:100%;min-width:900px;border-collapse:collapse;font-size:.98rem}
.tabla-usuarios thead th{text-align:left;font:600 .8rem/1.3 var(--letra-texto);letter-spacing:.08em;text-transform:uppercase;color:var(--tinta-suave);background:var(--papel-2);padding:12px 16px;border-bottom:1px solid var(--linea)}
.tabla-usuarios td,.tabla-usuarios tbody th{padding:12px 16px;border-bottom:1px solid var(--linea);color:var(--tinta);vertical-align:middle;text-align:left}
.tabla-usuarios tbody th{font-weight:600;color:var(--titulo);overflow-wrap:anywhere}
.tabla-usuarios tbody tr:last-child td,.tabla-usuarios tbody tr:last-child th{border-bottom:0}
.tabla-usuarios tbody tr:hover td,.tabla-usuarios tbody tr:hover th{background:var(--superficie)}
.tu{font-weight:400;color:var(--tinta-suave)}
.rol{display:inline-block;padding:2px 10px;border:1px solid var(--linea-fuerte);border-radius:var(--radio-chico);font-size:.88rem;font-weight:600;color:var(--tinta)}
.rol.personal{border-color:var(--acento);color:var(--acento)}
.bloqueo{font-size:.88rem;color:var(--tinta-suave)}
.confirmar{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:.92rem}
.mini{min-height:40px;padding:6px 14px;border:1.5px solid var(--principal);border-radius:var(--radio-chico);background:var(--principal);color:var(--sobre-principal);font:600 .92rem var(--letra-texto);cursor:pointer}
.mini.sec{background:transparent;color:var(--principal)}
.mini:hover{background:var(--principal-hover);border-color:var(--principal-hover);color:var(--sobre-principal)}
.mini:disabled{opacity:.5;cursor:not-allowed}
.vacio{text-align:center;color:var(--tinta-suave);padding:24px}
/* Estado del último código arriba del botón; en celular cada celda ya es una rejilla */
.codigo-estado{display:block;margin-bottom:6px;font-size:.82rem;color:var(--tinta-suave);max-width:30ch}
/* Código recién generado: grande, con letras separadas y el aviso de entregarlo en persona */
.codigo-caja{display:grid;gap:8px;justify-items:start;padding:clamp(20px,4vw,28px);border-radius:16px;border:1px solid transparent;
  background:linear-gradient(160deg,var(--principal-suave),var(--superficie) 70%) padding-box,linear-gradient(120deg,var(--principal),var(--acento)) border-box;box-shadow:var(--sombra-tarjeta)}
.codigo-caja p{margin:0}
.codigo-caja .etiqueta-seccion{margin:0}
.codigo-valor{font:600 clamp(2rem,1.4rem + 2.6vw,3rem)/1.1 ui-monospace,"Cascadia Mono",Consolas,monospace;letter-spacing:.14em;color:var(--titulo);
  padding:10px 18px;border-radius:var(--radio);background:var(--papel);border:1px dashed var(--borde-vivo);user-select:all}
.codigo-aviso{padding:10px 14px;border-left:3px solid var(--aviso-borde);background:var(--aviso-fondo);border-radius:0 var(--radio-chico) var(--radio-chico) 0;color:var(--tinta)}
.codigo-caja .btn{margin-top:6px}
/* En celular cada cuenta es una tarjeta en vez de una fila que se sale de la pantalla */
@media (max-width:639px){
  .tabla-desplazable{border:0;overflow:visible}
  .tabla-usuarios{min-width:0}
  .tabla-usuarios thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .tabla-usuarios tbody{display:grid;gap:12px}
  .tabla-usuarios tr{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;padding:16px;border:1px solid var(--linea);border-radius:calc(var(--radio) + 4px);background:var(--superficie)}
  .tabla-usuarios tbody th{grid-column:1 / -1;padding:0;border:0;font-size:1.05rem}
  .tabla-usuarios td{padding:0;border:0;display:grid;gap:4px;justify-items:start}
  .tabla-usuarios td[data-etiqueta]::before{content:attr(data-etiqueta);font:600 .72rem/1.3 var(--letra-texto);letter-spacing:.08em;text-transform:uppercase;color:var(--tinta-suave)}
  .tabla-usuarios .celda-accion{grid-column:1 / -1;padding-top:10px;border-top:1px solid var(--linea)}
  .tabla-usuarios tbody tr:hover td,.tabla-usuarios tbody tr:hover th{background:none}
  .tabla-usuarios .vacio{grid-column:1 / -1}
}
.contenido > .alert{margin:0}
`;
