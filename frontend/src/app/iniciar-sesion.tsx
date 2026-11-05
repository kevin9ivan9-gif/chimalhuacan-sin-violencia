import { Linking } from 'react-native';

import IniciarSesionHTML from '@/components/iniciar-sesion-html';
import { iniciarSesion } from '@/lib/api';

export default function IniciarSesion() {
  return (
    <IniciarSesionHTML
      dom={{ style: { flex: 1 } }}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      iniciarSesion={iniciarSesion}
    />
  );
}
