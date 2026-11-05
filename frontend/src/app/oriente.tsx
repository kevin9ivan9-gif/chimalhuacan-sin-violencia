import { Linking } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import OrienteHTML from '@/components/oriente-html';
import { cerrarSesion, obtenerOrientacion } from '@/lib/api';
import { useUsuario } from '@/lib/use-usuario';

export default function Oriente() {
  const usuario = useUsuario();
  const { folio } = useLocalSearchParams<{ folio?: string }>();

  return (
    <OrienteHTML
      dom={{ style: { flex: 1 } }}
      usuario={usuario}
      folio={folio ?? ''}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      salir={cerrarSesion}
      cargarOrientacion={obtenerOrientacion}
    />
  );
}
