import CuentaHTML from '@/components/cuenta-html';
import { cambiarPalabra, cambiarPassword, obtenerEstadoPalabra } from '@/lib/api';
import { useMarco } from '@/lib/use-marco';

export default function Cuenta() {
  const marco = useMarco();

  return (
    <CuentaHTML
      dom={{ style: { flex: 1 } }}
      {...marco}
      cambiarPassword={cambiarPassword}
      cargarEstadoPalabra={obtenerEstadoPalabra}
      cambiarPalabra={cambiarPalabra}
    />
  );
}
