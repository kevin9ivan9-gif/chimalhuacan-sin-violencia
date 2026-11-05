// Todas las peticiones a Flask salen de aquí. Este código corre del lado nativo;
// los DOM components solo reciben el resultado { ok, error } y nunca ven el token.
import { borrarToken, guardarToken, leerToken } from './token';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const SIN_CONEXION = 'No se pudo conectar con el servidor. Revisa que Flask esté corriendo y que estés en el mismo WiFi.';
const TIEMPO_MAXIMO = 10000; // 10 segundos

export type Resultado = { ok: boolean; error?: string };
type RespuestaApi = Resultado & { token?: string; usuario?: string };

async function pedir(ruta: string, cuerpo?: object): Promise<RespuestaApi> {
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
    return { ok: false, error: SIN_CONEXION };
  } finally {
    clearTimeout(temporizador);
  }
}

// Guarda el token si la respuesta trae uno y deja solo { ok, error } para la pantalla.
async function entrar(respuesta: RespuestaApi): Promise<Resultado> {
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
  return entrar(await pedir('/api/iniciar-sesion', { usuario, password }));
}

export async function registrarse(usuario: string, password: string, confirmar: string): Promise<Resultado> {
  return entrar(await pedir('/api/registro', { usuario, password, confirmar }));
}

// Pregunta a Flask de quién es el token guardado.
// sesionInvalida indica que no hay sesión; si solo falló la conexión, el token se conserva.
export async function obtenerUsuario(): Promise<{ usuario?: string; error?: string; sesionInvalida?: boolean }> {
  if (!(await leerToken())) return { sesionInvalida: true };
  const respuesta = await pedir('/api/yo');
  if (respuesta.ok) return { usuario: respuesta.usuario };
  if (respuesta.error === SIN_CONEXION) return { error: SIN_CONEXION };
  await borrarToken();
  return { sesionInvalida: true };
}

export function cerrarSesion(): Promise<void> {
  return borrarToken();
}
