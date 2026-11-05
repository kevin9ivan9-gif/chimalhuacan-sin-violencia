// Versión para el navegador: expo-secure-store no funciona en web, así que usa localStorage.
const CLAVE = 'token-sesion';

export async function leerToken(): Promise<string | null> {
  return localStorage.getItem(CLAVE);
}

export async function guardarToken(token: string): Promise<void> {
  localStorage.setItem(CLAVE, token);
}

export async function borrarToken(): Promise<void> {
  localStorage.removeItem(CLAVE);
}
