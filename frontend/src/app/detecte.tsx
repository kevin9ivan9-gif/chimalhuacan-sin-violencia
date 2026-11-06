import DetecteHTML from '@/components/detecte-html';
import { guardarDeteccion, obtenerOpciones } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Detecte() {
  const marco = useMarco();

  return (
    <DetecteHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      cargarOpciones={obtenerOpciones}
      guardar={guardarDeteccion}
    />
  );
}
