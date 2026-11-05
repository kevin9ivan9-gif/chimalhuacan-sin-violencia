import { Linking } from 'react-native';

import RegistroHTML from '@/components/registro-html';
import { registrarse } from '@/lib/api';
import { useIrADetecteConSesion } from '@/lib/use-ir-a-detecte-con-sesion';

export default function Registro() {
  useIrADetecteConSesion();

  return (
    <RegistroHTML
      dom={{ style: { flex: 1 } }}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      registrarse={registrarse}
    />
  );
}
