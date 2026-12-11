import UsuariosHTML from '@/components/usuarios-html';
import { cambiarRolUsuario, obtenerUsuarios } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Usuarios() {
  const marco = useMarco();

  return (
    <UsuariosHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      cargarUsuarios={obtenerUsuarios}
      cambiarRol={cambiarRolUsuario}
    />
  );
}
