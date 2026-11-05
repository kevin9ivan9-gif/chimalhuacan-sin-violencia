// PANTALLA PROVISIONAL: solo comprueba que el token funciona.
// En la Parte 3 se reemplaza por el DOM component detecte-html.tsx.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { cerrarSesion, obtenerUsuario } from '@/lib/api';

export default function Detecte() {
  const router = useRouter();
  const [mensaje, setMensaje] = useState('Revisando tu sesión...');

  useEffect(() => {
    obtenerUsuario().then(({ usuario, error, sesionInvalida }) => {
      if (sesionInvalida) router.replace('/');
      else setMensaje(usuario ? `Sesión iniciada como ${usuario}. Aquí irá el paso 1: Detecte.` : (error ?? ''));
    });
  }, [router]);

  const salir = async () => {
    await cerrarSesion();
    router.replace('/');
  };

  return (
    <View style={styles.fondo}>
      <Text style={styles.texto}>{mensaje}</Text>
      <Pressable style={styles.boton} onPress={salir}>
        <Text style={styles.textoBoton}>Salir</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#F4F6F8' },
  texto: { color: '#1F2A37', fontSize: 16, textAlign: 'center', marginBottom: 20 },
  boton: { backgroundColor: '#2C4A6E', borderRadius: 6, paddingVertical: 12, paddingHorizontal: 24 },
  textoBoton: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
