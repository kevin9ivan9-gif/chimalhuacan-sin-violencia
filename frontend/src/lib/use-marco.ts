import { Linking } from 'react-native';

import { cerrarSesion, marcarAvisoVisto, obtenerAvisos } from './api';
import { useUsuario } from './use-usuario';

// Datos y acciones nativas que necesita la barra del proceso (marco-proceso.tsx) en cada pantalla.
export function useMarco() {
  const { usuario, rol } = useUsuario();

  return {
    usuario,
    rol,
    llamar: async (numero: string) => Linking.openURL(`tel:${numero}`),
    salir: cerrarSesion,
    cargarAvisos: obtenerAvisos,
    marcarAviso: marcarAvisoVisto,
  };
}
