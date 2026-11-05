import { Linking } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import CanaliceHTML from '@/components/canalice-html';
import { cerrarSesion, confirmarCanalizacion, obtenerCanalizacion } from '@/lib/api';
import { useUsuario } from '@/lib/use-usuario';

export default function Canalice() {
  const usuario = useUsuario();
  const { folio } = useLocalSearchParams<{ folio?: string }>();

  return (
    <CanaliceHTML
      dom={{ style: { flex: 1 } }}
      usuario={usuario}
      folio={folio ?? ''}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      salir={cerrarSesion}
      cargarDatos={obtenerCanalizacion}
      confirmar={confirmarCanalizacion}
    />
  );
}
