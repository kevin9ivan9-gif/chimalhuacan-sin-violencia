import { useLocalSearchParams } from 'expo-router';

import SeguimientoHTML from '@/components/seguimiento-html';
import { obtenerSeguimiento } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Seguimiento() {
  const marco = useMarco();
  const { folio } = useLocalSearchParams<{ folio?: string }>();

  return (
    <SeguimientoHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      folio={folio ?? ''}
      cargarCasos={obtenerSeguimiento}
    />
  );
}
