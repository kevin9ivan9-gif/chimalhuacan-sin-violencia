// Versión para el navegador: expo-secure-store no funciona en web.
// Usa sessionStorage para que la sesión se cierre al cerrar el navegador: es un tema
// sensible y la página se puede usar en computadoras compartidas.
const CLAVE = 'token-sesion';

// Las versiones anteriores guardaban el token en localStorage, que no se borra solo.
// Se elimina para que esa sesión vieja no quede guardada en la computadora.
function borrarTokenViejo() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    // Si el navegador bloquea el almacenamiento, no hay nada que borrar.
  }
}

export async function leerToken(): Promise<string | null> {
  borrarTokenViejo();
  return sessionStorage.getItem(CLAVE);
}

export async function guardarToken(token: string): Promise<void> {
  borrarTokenViejo();
  sessionStorage.setItem(CLAVE, token);
}

export async function borrarToken(): Promise<void> {
  borrarTokenViejo();
  sessionStorage.removeItem(CLAVE);
}
