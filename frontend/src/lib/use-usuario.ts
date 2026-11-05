import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import { obtenerUsuario } from './api';

// Para pantallas que requieren sesión: da el nombre del usuario o manda a la portada.
export function useUsuario() {
  const router = useRouter();
  const [usuario, setUsuario] = useState('');

  useEffect(() => {
    obtenerUsuario().then((resultado) => {
      if (resultado.sesionInvalida) router.replace('/');
      else if (resultado.usuario) setUsuario(resultado.usuario);
    });
  }, [router]);

  return usuario;
}
