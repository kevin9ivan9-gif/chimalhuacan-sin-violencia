import { Linking } from 'react-native';

import DetecteHTML from '@/components/detecte-html';
import { cerrarSesion, guardarDeteccion, obtenerOpciones } from '@/lib/api';
import { useUsuario } from '@/lib/use-usuario';

export default function Detecte() {
  const usuario = useUsuario();

  return (
    <DetecteHTML
      dom={{ style: { flex: 1 } }}
      usuario={usuario}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      salir={cerrarSesion}
      cargarOpciones={obtenerOpciones}
      guardar={guardarDeteccion}
    />
  );
}
