import { useLocalSearchParams } from 'expo-router';

import OrienteHTML from '@/components/oriente-html';
import { obtenerOrientacion } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Oriente() {
  const marco = useMarco();
  const { folio } = useLocalSearchParams<{ folio?: string }>();

  return (
    <OrienteHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      folio={folio ?? ''}
      cargarOrientacion={obtenerOrientacion}
    />
  );
}
