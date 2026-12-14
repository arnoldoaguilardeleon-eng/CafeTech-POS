// PANTALLAS DE LA PESTAÑA PERFIL
// Perfil  →  Accesibilidad
//         →  Acerca de

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { PerfilStackParams } from './tipos';
import { Usuario } from '../data/usuarios';
import PerfilScreen from '../screens/PerfilScreen';
import AccesibilidadScreen from '../screens/AccesibilidadScreen';
import AcercaDeScreen from '../screens/AcercaDeScreen';

const Stack = createNativeStackNavigator<PerfilStackParams>();

type Props = { usuario: Usuario; alCerrarSesion: () => void };

export default function PerfilStack({ usuario, alCerrarSesion }: Props) {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();

  // Con "Reducir movimiento" no hay animación al cambiar de pantalla
  let animacion: 'default' | 'none' = 'default';
  if (ajustes.reducirMovimiento) {
    animacion = 'none';
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: animacion,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="MenuPerfil">
        {(props) => <PerfilScreen {...props} usuario={usuario} alCerrarSesion={alCerrarSesion} />}
      </Stack.Screen>
      <Stack.Screen name="Accesibilidad" component={AccesibilidadScreen} />
      <Stack.Screen name="AcercaDe" component={AcercaDeScreen} />
    </Stack.Navigator>
  );
}