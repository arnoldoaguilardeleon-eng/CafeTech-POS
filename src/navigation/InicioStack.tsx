// PANTALLAS DE LA PESTAÑA INICIO
//
// Se van abriendo una encima de otra:
//   Categorías  →  Productos  →  Detalle
// La flecha de regreso vuelve a la pantalla anterior.

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTema } from '../theme/TemaContext';
import { InicioStackParams } from './tipos';
import InicioCajeroScreen from '../screens/InicioCajeroScreen';
import ProductosScreen from '../screens/ProductosScreen';
import DetalleProductoScreen from '../screens/DetalleProductoScreen';

const Stack = createNativeStackNavigator<InicioStackParams>();

export default function InicioStack() {
  const { colores } = useTema();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // no usamos la barra de título que trae por defecto
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="Categorias" component={InicioCajeroScreen} />
      <Stack.Screen name="Productos" component={ProductosScreen} />
      <Stack.Screen name="Detalle" component={DetalleProductoScreen} />
    </Stack.Navigator>
  );
}