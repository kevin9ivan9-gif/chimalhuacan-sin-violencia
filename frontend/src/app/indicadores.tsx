import IndicadoresHTML from '@/components/indicadores-html';
import { obtenerIndicadores } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Indicadores() {
  const marco = useMarco();

  return (
    <IndicadoresHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      cargarIndicadores={obtenerIndicadores}
    />
  );
}
