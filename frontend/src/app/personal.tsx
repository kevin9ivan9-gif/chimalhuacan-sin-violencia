import PersonalHTML from '@/components/personal-html';
import { cambiarEstadoCaso, obtenerCasosPersonal } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Personal() {
  const marco = useMarco();

  return (
    <PersonalHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      cargarCasos={obtenerCasosPersonal}
      cambiarEstado={cambiarEstadoCaso}
    />
  );
}
