import { useEffect } from 'react';
import { useRouter } from 'expo-router';

import { obtenerUsuario } from './api';

// Igual que las rutas /login y /registro de Flask: si ya hay sesión, manda a Detecte.
export function useIrADetecteConSesion() {
  const router = useRouter();

  useEffect(() => {
    obtenerUsuario().then(({ usuario }) => {
      if (usuario) router.replace('/detecte');
    });
  }, [router]);
}
