import { Linking } from 'react-native';

import PortadaHTML from '@/components/portada-html';
import { useIrADetecteConSesion } from '@/lib/use-ir-a-detecte-con-sesion';

export default function Portada() {
  useIrADetecteConSesion();

  return (
    <PortadaHTML
      dom={{ style: { flex: 1 } }}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
    />
  );
}
