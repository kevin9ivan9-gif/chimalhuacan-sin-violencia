import { Linking } from 'react-native';

import PortadaHTML from '@/components/portada-html';
import { useIrAlInicioConSesion } from '@/lib/use-ir-al-inicio-con-sesion';

export default function Portada() {
  useIrAlInicioConSesion();

  return (
    <PortadaHTML
      dom={{ style: { flex: 1 } }}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
    />
  );
}
