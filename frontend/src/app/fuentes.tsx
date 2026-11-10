import { Linking } from 'react-native';

import FuentesHTML from '@/components/fuentes-html';
import { obtenerFuentes } from '@/lib/api';

// Pantalla pública «Fuentes y avisos»: se puede abrir con o sin sesión.
export default function Fuentes() {
  return (
    <FuentesHTML
      dom={{ style: { flex: 1 } }}
      cargarDatos={obtenerFuentes}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
    />
  );
}
