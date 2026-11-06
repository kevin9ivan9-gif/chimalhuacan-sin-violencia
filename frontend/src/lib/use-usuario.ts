import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import { obtenerUsuario } from './api';

// Para pantallas que requieren sesión: da el usuario y su rol, o manda a la portada.
export function useUsuario() {
  const router = useRouter();
  const [sesion, setSesion] = useState({ usuario: '', rol: '' });

  useEffect(() => {
    obtenerUsuario().then((resultado) => {
      if (resultado.sesionInvalida) router.replace('/');
      else if (resultado.usuario) setSesion({ usuario: resultado.usuario, rol: resultado.rol ?? '' });
    });
  }, [router]);

  return sesion;
}
