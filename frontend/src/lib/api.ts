// Todas las peticiones a Flask salen de aquí. Este código corre del lado nativo;
// los DOM components solo reciben datos serializables y nunca ven el token.
import { borrarToken, guardarToken, leerToken } from './token';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const SIN_CONEXION = 'No se pudo conectar con el servidor. Revisa que Flask esté corriendo y que estés en el mismo WiFi.';
const TIEMPO_MAXIMO = 10000; // 10 segundos

export type Resultado = { ok: boolean; error?: string };

export type OpcionesDetecte = {
  roles: string[];
  lugares: string[];
  sobre: Record<string, string>;
  colonias: { id: number; nombre: string }[];
  violentometro: {
    nivel: number;
    clave: string;
    titulo: string;
    texto: string;
    preguntas: [string, string][];
  }[];
  cuestionario: { codigo: string; texto: string; apoyo?: string }[];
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

export type Institucion = {
  clave: string;
  nombre: string;
  atiende: string;
  telefono: string;
  direccion: string;
  horario: string;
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
  canalizacion: Canalizacion | null;
};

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

// Guarda el token si la respuesta trae uno y deja solo { ok, error } para la pantalla.
async function entrar(respuesta: Resultado & { token?: string }): Promise<Resultado> {
  if (!respuesta.ok || !respuesta.token) {
    return { ok: false, error: respuesta.error ?? SIN_CONEXION };
  }
  try {
    await guardarToken(respuesta.token);
    return { ok: true };
  } catch {
    return { ok: false, error: 'No se pudo guardar tu sesión en este dispositivo.' };
  }
}

export async function iniciarSesion(usuario: string, password: string): Promise<Resultado> {
  return entrar(await pedir<{ token: string }>('/api/iniciar-sesion', { usuario, password }));
}

export async function registrarse(usuario: string, password: string, confirmar: string): Promise<Resultado> {
  return entrar(await pedir<{ token: string }>('/api/registro', { usuario, password, confirmar }));
}

// Pregunta a Flask de quién es el token guardado.
// sesionInvalida indica que no hay sesión; si solo falló la conexión, el token se conserva.
export async function obtenerUsuario(): Promise<{ usuario?: string; error?: string; sesionInvalida?: boolean }> {
  if (!(await leerToken())) return { sesionInvalida: true };
  const respuesta = await pedir<{ usuario: string }>('/api/yo');
  if (respuesta.ok) return { usuario: respuesta.usuario };
  if (respuesta.error === SIN_CONEXION) return { error: SIN_CONEXION };
  await borrarToken();
  return { sesionInvalida: true };
}

export function cerrarSesion(): Promise<void> {
  return borrarToken();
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
