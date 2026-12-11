import { Linking } from 'react-native';

import IniciarSesionHTML from '@/components/iniciar-sesion-html';
import { iniciarSesion } from '@/lib/api';
import { rutaDeInicio } from '@/lib/use-ir-al-inicio-con-sesion';

export default function IniciarSesion() {
  return (
    <IniciarSesionHTML
      dom={{ style: { flex: 1 } }}
      llamar={async (numero) => Linking.openURL(`tel:${numero}`)}
      // Además de entrar, dice a qué pantalla ir: el personal al Panel y los demás a Detecte.
      iniciarSesion={async (usuario, password) => {
        const resultado = await iniciarSesion(usuario, password);
        return { ok: resultado.ok, error: resultado.error, inicio: String(rutaDeInicio(resultado.rol)) };
      }}
    />
  );
}
