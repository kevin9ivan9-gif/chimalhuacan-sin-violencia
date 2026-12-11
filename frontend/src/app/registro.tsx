import { Linking } from 'react-native';

import RegistroHTML from '@/components/registro-html';
import { registrarse } from '@/lib/api';
import { useIrAlInicioConSesion } from '@/lib/use-ir-al-inicio-con-sesion';

export default function Registro() {
  useIrAlInicioConSesion();

  return (
    <RegistroHTML
      dom={{ style: { flex: 1 } }}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      registrarse={registrarse}
    />
  );
}
