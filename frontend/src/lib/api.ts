// Todas las peticiones a Flask salen de aquí. Este código corre del lado nativo;
// los DOM components solo reciben datos serializables y nunca ven el token.
import { borrarToken, guardarToken, leerToken } from './token';

// En la compu, frontend/.env pone la dirección de Flask local. Si al compilar no llega ninguna
// (por ejemplo en Netlify), se usa la API publicada en Render, que es pública y no es secreta.
const API_PUBLICADA = 'https://chimalhuacan-api.onrender.com';
const API_URL = process.env.EXPO_PUBLIC_API_URL || API_PUBLICADA;
const SIN_CONEXION = 'No se pudo conectar con el servidor. Revisa que Flask esté corriendo y que estés en el mismo WiFi.';
// 60 segundos: en el plan gratis de Render la API se duerme y tarda alrededor de medio minuto en despertar.
const TIEMPO_MAXIMO = 60000;

export type Resultado = { ok: boolean; error?: string };

export type OpcionesDetecte = {
  roles: string[];
  lugares: string[];
  sobre: Record<string, string>;
  colonias: { id: number; nombre: string; tipo: string | null; codigo_postal: string | null }[];
  fuente_colonias: { nombre: string; detalle: string; url: string; consultado: string };
  violentometro: {
    nivel: number;
    clave: string;
    titulo: string;
    texto: string;
    preguntas: [string, string][];
  }[];
  cuestionario: { codigo: string; texto: string; apoyo?: string; apoyo_otra?: string }[];
};

export type DatosDeteccion = {
  rol: string;
  lugar: string;
  sobre: string;
  colonia: string;
  v: string[];
  [codigoCuestionario: string]: string | string[];
};

export type Evaluacion = {
  folio: number;
  nivel: number;
  clave: string;
  nombre: string;
  texto: string;
  motivos: string[];
  apoyo: string | null;
  fecha: string;
};

export type Orientacion = {
  folio: number;
  nivel: number;
  nombre: string;
  sobre: string;
  lugar: string;
  apoyo: string | null;
  mensaje: string;
  recomendaciones: string[];
  pasos: string[];
  recursos: { nombre: string; numero: string; marcar: string; texto: string }[];
};

// Una institución o línea de ayuda. Cada campo que no está publicado en la fuente dice "por verificar".
// estado es "sitio oficial" si los datos salen de fuente_url, o "por verificar" si falta la fuente.
export type Institucion = {
  clave: string;
  nombre: string;
  atiende: string | null;
  telefono: string;
  direccion: string;
  horario: string;
  correo: string;
  fuente: string | null;
  fuente_url: string;
  fecha_consulta: string;
  estado: string;
  nota: string | null;
};

export type FuentesYAvisos = {
  fecha_consulta: string;
  instituciones: Institucion[];
  otros: Institucion[];
  lineas: Institucion[];
  fuentes: { nombre: string; url: string }[];
  avisos: string[];
};

export type Canalizacion = {
  institucion: Institucion;
  fecha: string;
  fue_la_sugerida: boolean;
};

export type DatosCanalice = {
  folio: number;
  nivel: number;
  nombre: string;
  sobre: string;
  apoyo: string | null;
  sugerida: Institucion;
  motivo: string;
  instituciones: Institucion[];
  atencion_ciudadana: Institucion;
  canalizacion: Canalizacion | null;
};

export type Caso = {
  folio: number;
  fecha: string;
  lugar: string;
  sobre: string;
  nivel: number;
  nivel_nombre: string;
  institucion: string | null;
  estado: string;
  estado_nombre: string;
  linea: { clave: string; nombre: string; hecho: boolean; actual: boolean; omitido: boolean; fecha: string | null }[];
};

export type CasoPersonal = Caso & {
  usuario: string;
  colonia: string;
  bitacora: { estado: string; autor: string; fecha: string }[];
  notas: NotaInterna[]; // solo llegan en /api/personal/casos; Dé seguimiento nunca las recibe
};

export type NotaInterna = { id: number; autor: string; texto: string; fecha: string };

// valor es null cuando la cifra se oculta por privacidad; texto siempre trae lo que se muestra.
export type Cifra = { etiqueta: string; valor: number | null; texto: string };

export type Indicadores = {
  minimo: number;
  periodo: { clave: string; nombre: string; desde: string | null; opciones: { clave: string; nombre: string }[] };
  tarjetas: Record<'total' | 'este_mes' | 'abiertos' | 'concluidos' | 'alerta' | 'cuentas', { valor: number | null; texto: string }>;
  meses: Cifra[]; // siempre los últimos 12 meses
  niveles: Cifra[];
  estatus: Cifra[];
  colonias: Cifra[];
  colonias_sin_casos: number;
  lugares: Cifra[];
  oficiales: {
    fuente: string;
    archivo: string;
    url: string;
    consultado: string;
    que_cuenta: string;
    municipio: string;
    anios: number[];
    delitos: { nombre: string; subtipos: string[]; valores: number[] }[];
  };
  mapa: { hay_limites_confiables: boolean; nota: string; revisado: { fuente: string; url: string; consultado: string }[] };
};

// Una fila de la tabla de reportes del panel de personal.
export type ReportePersonal = {
  folio: number;
  fecha: string;
  colonia: string;
  nivel: number;
  nivel_nombre: string;
  estado: string;
  estado_nombre: string;
};

export type DatosPersonal = {
  estados: { clave: string; nombre: string }[];
  casos: CasoPersonal[];
  filtro: string | null;
  reportes: ReportePersonal[];
  total: number;
  conteo: Record<string, number>;
};

// Una cuenta en Gestión de usuarios (solo personal). Nunca trae la contraseña.
export type CuentaUsuario = {
  id: number;
  usuario: string;
  rol: string;
  rol_nombre: string;
  creado: string;
  casos: number;
  soy_yo: boolean;
  // Último código de recuperación: quién lo generó, cuándo y su estado. Nunca trae el código.
  ultimo_codigo: { por: string; fecha: string; estado: 'vigente' | 'usado' | 'anulado' | 'caducado' } | null;
};

// Código de recuperación recién generado: solo llega una vez, en esta respuesta.
export type CodigoRecuperacion = { usuario: string; codigo: string; expira: string; minutos: number };

export type DatosUsuarios = {
  buscar: string;
  total_personal: number;
  usuarios: CuentaUsuario[];
};

// Un renglón de la bitácora general: de es null en el primer renglón de un folio (cuando se recibió).
export type CambioBitacora = { id: number; folio: number; autor: string; es_sistema: boolean; fecha: string; de: string | null; a: string };

export type DatosBitacora = { limite: number; total: number; cambios: CambioBitacora[] };

export type Aviso ={ id: number; folio: number; estado: string; fecha: string };

const FOLIO_VALIDO = /^\d+$/;

async function pedir<T extends object = object>(ruta: string, cuerpo?: object): Promise<Resultado & Partial<T>> {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO);
  try {
    const encabezados: Record<string, string> = {};
    const token = await leerToken();
    if (token) encabezados.Authorization = `Bearer ${token}`;
    if (cuerpo) encabezados['Content-Type'] = 'application/json';

    const respuesta = await fetch(`${API_URL}${ruta}`, {
      method: cuerpo ? 'POST' : 'GET',
      headers: encabezados,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      signal: control.signal,
    });
    return await respuesta.json();
  } catch {
    return { ok: false, error: SIN_CONEXION } as Resultado & Partial<T>;
  } finally {
    clearTimeout(temporizador);
  }
}

// Guarda el token si la respuesta trae uno y deja solo { ok, error, rol } para la pantalla.
async function entrar(respuesta: Resultado & { token?: string; rol?: string }): Promise<Resultado & { rol?: string }> {
  if (!respuesta.ok || !respuesta.token) {
    return { ok: false, error: respuesta.error ?? SIN_CONEXION };
  }
  try {
    await guardarToken(respuesta.token);
    return { ok: true, rol: respuesta.rol };
  } catch {
    return { ok: false, error: 'No se pudo guardar tu sesión en este dispositivo.' };
  }
}

export async function iniciarSesion(usuario: string, password: string): Promise<Resultado & { rol?: string }> {
  return entrar(await pedir<{ token: string; rol: string }>('/api/iniciar-sesion', { usuario, password }));
}

export async function registrarse(usuario: string, password: string, confirmar: string, palabra: string): Promise<Resultado> {
  return entrar(await pedir<{ token: string }>('/api/registro', { usuario, password, confirmar, palabra }));
}

export async function cambiarPassword(actual: string, nueva: string, confirmar: string): Promise<Resultado> {
  // Al cambiarla, el token anterior deja de servir: entrar() guarda el nuevo.
  return entrar(await pedir<{ token: string }>('/api/cambiar-password', { actual, nueva, confirmar }));
}

// Pregunta a Flask de quién es el token guardado.
// sesionInvalida indica que no hay sesión; si solo falló la conexión, el token se conserva.
export async function obtenerUsuario(): Promise<{ usuario?: string; rol?: string; error?: string; sesionInvalida?: boolean }> {
  if (!(await leerToken())) return { sesionInvalida: true };
  const respuesta = await pedir<{ usuario: string; rol: string }>('/api/yo');
  if (respuesta.ok) return { usuario: respuesta.usuario, rol: respuesta.rol };
  if (respuesta.error === SIN_CONEXION) return { error: SIN_CONEXION };
  await borrarToken();
  return { sesionInvalida: true };
}

// Solo dice si la cuenta tiene palabra secreta de recuperación; la palabra nunca sale de Flask.
export function obtenerEstadoPalabra() {
  return pedir<{ tiene_palabra: boolean }>('/api/yo');
}

// Crea o cambia la palabra secreta. Pide la contraseña actual y no cierra la sesión.
export function cambiarPalabra(actual: string, palabra: string, confirmarPalabra: string) {
  return pedir<{ mensaje: string }>('/api/cambiar-palabra', { actual, palabra, confirmar_palabra: confirmarPalabra });
}

export function cerrarSesion(): Promise<void> {
  return borrarToken();
}

export function obtenerFuentes() {
  return pedir<FuentesYAvisos>('/api/fuentes');
}

export function obtenerSeguimiento() {
  return pedir<{ casos: Caso[] }>('/api/seguimiento');
}

export function obtenerAvisos() {
  return pedir<{ avisos: Aviso[] }>('/api/avisos');
}

export function marcarAvisoVisto(id: number) {
  return pedir(`/api/avisos/${id}/visto`, {});
}

// El estatus viaja en la dirección (?estado=Recibido) y Flask lo valida.
export function obtenerCasosPersonal(estado = '') {
  const filtro = estado ? `?estado=${encodeURIComponent(estado)}` : '';
  return pedir<DatosPersonal>(`/api/personal/casos${filtro}`);
}

// Descarga la tabla de casos en CSV (solo personal). Devuelve el texto y el nombre del archivo;
// la pantalla arma la descarga. Si Flask responde con error (403, 401...), llega como { ok: false, error }.
export async function descargarCasosCsv(estado = ''): Promise<Resultado & { csv?: string; nombre?: string }> {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO);
  try {
    const token = await leerToken();
    const filtro = estado ? `?estado=${encodeURIComponent(estado)}` : '';
    const respuesta = await fetch(`${API_URL}/api/personal/casos.csv${filtro}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: control.signal,
    });
    if (!respuesta.ok || !(respuesta.headers.get('Content-Type') ?? '').includes('text/csv')) {
      const datos = await respuesta.json().catch(() => ({}));
      return { ok: false, error: datos.error ?? 'No se pudo descargar el archivo.' };
    }
    const nombre = /filename="([^"]+)"/.exec(respuesta.headers.get('Content-Disposition') ?? '')?.[1] ?? 'casos.csv';
    return { ok: true, csv: await respuesta.text(), nombre };
  } catch {
    return { ok: false, error: SIN_CONEXION };
  } finally {
    clearTimeout(temporizador);
  }
}

export function obtenerBitacoraGeneral(limite = 50) {
  return pedir<DatosBitacora>(`/api/personal/bitacora?limite=${limite}`);
}

export function cambiarEstadoCaso(folio: number, estado: string) {
  return pedir<{ estado_nombre: string }>(`/api/personal/casos/${folio}/estado`, { estado });
}

export function agregarNotaCaso(folio: number, texto: string) {
  return pedir<{ id: number }>(`/api/personal/casos/${folio}/notas`, { texto });
}

// La búsqueda viaja en la dirección (?buscar=texto) y Flask la hace con LIKE y parámetros.
export function obtenerUsuarios(buscar = '') {
  const filtro = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : '';
  return pedir<DatosUsuarios>(`/api/personal/usuarios${filtro}`);
}

export function cambiarRolUsuario(id: number, rol: string) {
  return pedir<{ usuario: string; rol: string; rol_nombre: string }>(`/api/personal/usuarios/${id}/rol`, { rol });
}

export function generarCodigoRecuperacion(id: number) {
  return pedir<CodigoRecuperacion>(`/api/personal/usuarios/${id}/codigo`, {});
}

// Pública: cambia la contraseña con la palabra secreta o, como respaldo, con el código que entregó
// el personal (se manda solo uno de los dos). No inicia sesión.
export function recuperarPassword(usuario: string, secreto: { palabra?: string; codigo?: string }, password: string, confirmar: string) {
  return pedir<{ mensaje: string }>('/api/recuperar', { usuario, ...secreto, password, confirmar });
}

// periodo: mes, 6m, anio o todo. Flask lo valida y aplica la regla de privacidad en cada vista.
export function obtenerIndicadores(periodo = 'todo') {
  return pedir<Indicadores>(`/api/indicadores?periodo=${encodeURIComponent(periodo)}`);
}

export function obtenerOpciones() {
  return pedir<OpcionesDetecte>('/api/detecte/opciones');
}

export function guardarDeteccion(datos: DatosDeteccion) {
  return pedir<{ folio: number }>('/api/detecte', datos);
}

export async function obtenerEvaluacion(folio: string) {
  if (!FOLIO_VALIDO.test(folio)) {
    return { ok: false, error: 'No encontramos esa evaluación.' } as Resultado & Partial<Evaluacion>;
  }
  return pedir<Evaluacion>(`/api/evaluacion/${folio}`);
}

export async function obtenerOrientacion(folio: string) {
  if (!FOLIO_VALIDO.test(folio)) {
    return { ok: false, error: 'No encontramos ese caso.' } as Resultado & Partial<Orientacion>;
  }
  return pedir<Orientacion>(`/api/oriente/${folio}`);
}

export async function obtenerCanalizacion(folio: string) {
  if (!FOLIO_VALIDO.test(folio)) {
    return { ok: false, error: 'No encontramos ese caso.' } as Resultado & Partial<DatosCanalice>;
  }
  return pedir<DatosCanalice>(`/api/canalice/${folio}`);
}

export async function confirmarCanalizacion(folio: string, institucion: string, confirmo: boolean) {
  if (!FOLIO_VALIDO.test(folio)) {
    return { ok: false, error: 'No encontramos ese caso.' } as Resultado & { canalizacion?: Canalizacion };
  }
  return pedir<{ canalizacion: Canalizacion }>(`/api/canalice/${folio}`, { institucion, confirmo });
}
