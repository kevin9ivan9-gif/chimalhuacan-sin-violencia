// Versión para el celular: guarda el token cifrado con expo-secure-store.
// En el navegador, Expo usa token.web.ts en lugar de este archivo.
import * as SecureStore from 'expo-secure-store';

const CLAVE = 'token-sesion';

export function leerToken(): Promise<string | null> {
  return SecureStore.getItemAsync(CLAVE);
}

export function guardarToken(token: string): Promise<void> {
  return SecureStore.setItemAsync(CLAVE, token);
}

export function borrarToken(): Promise<void> {
  return SecureStore.deleteItemAsync(CLAVE);
}
