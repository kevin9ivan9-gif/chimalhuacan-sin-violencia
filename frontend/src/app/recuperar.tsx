import { Linking } from 'react-native';

import RecuperarHTML from '@/components/recuperar-html';
import { recuperarPassword } from '@/lib/api';

export default function Recuperar() {
  return (
    <RecuperarHTML
      dom={{ style: { flex: 1 } }}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      recuperar={recuperarPassword}
    />
  );
}
