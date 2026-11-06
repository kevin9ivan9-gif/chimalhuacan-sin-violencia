import { useLocalSearchParams } from 'expo-router';

import EvalueHTML from '@/components/evalue-html';
import { obtenerEvaluacion } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Evalua() {
  const marco = useMarco();
  // Los parámetros de la dirección se leen aquí: los DOM components no pueden usar este hook.
  const { folio } = useLocalSearchParams<{ folio?: string }>();

  return (
    <EvalueHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      folio={folio ?? ''}
      cargarEvaluacion={obtenerEvaluacion}
    />
  );
}
