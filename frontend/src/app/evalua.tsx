import { Linking } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import EvalueHTML from '@/components/evalue-html';
import { cerrarSesion, obtenerEvaluacion } from '@/lib/api';
import { useUsuario } from '@/lib/use-usuario';

export default function Evalua() {
  const usuario = useUsuario();
  // Los parámetros de la dirección se leen aquí: los DOM components no pueden usar este hook.
  const { folio } = useLocalSearchParams<{ folio?: string }>();

  return (
    <EvalueHTML
      dom={{ style: { flex: 1 } }}
      usuario={usuario}
      folio={folio ?? ''}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      salir={cerrarSesion}
      cargarEvaluacion={obtenerEvaluacion}
    />
  );
}
