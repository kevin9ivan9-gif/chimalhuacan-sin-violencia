import { useLocalSearchParams } from 'expo-router';

import CanaliceHTML from '@/components/canalice-html';
import { confirmarCanalizacion, obtenerCanalizacion } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Canalice() {
  const marco = useMarco();
  const { folio } = useLocalSearchParams<{ folio?: string }>();

  return (
    <CanaliceHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      folio={folio ?? ''}
      cargarDatos={obtenerCanalizacion}
      confirmar={confirmarCanalizacion}
    />
  );
}
