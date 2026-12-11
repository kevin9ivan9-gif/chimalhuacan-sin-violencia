import { useEffect } from 'react';
import { useRouter, type Href } from 'expo-router';

import { obtenerUsuario } from './api';

// Primera pantalla después de entrar: el personal va al Panel de personal y los demás a Detecte.
// Solo decide a dónde se navega; lo que cada quien puede ver lo revisa Flask en cada petición.
export function rutaDeInicio(rol?: string): Href {
  return rol === 'personal' ? '/personal' : '/detecte';
}

// En la portada y en el registro: si ya hay sesión, manda a la pantalla de inicio de su rol.
export function useIrAlInicioConSesion() {
  const router = useRouter();

  useEffect(() => {
    obtenerUsuario().then(({ usuario, rol }) => {
      if (usuario) router.replace(rutaDeInicio(rol));
    });
  }, [router]);
}
