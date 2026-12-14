// PANTALLAS DE LA PESTAÑA PEDIDO
// Mi pedido  →  Método de pago  →  Venta exitosa (ticket)

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { PedidoStackParams } from './tipos';
import MiPedidoScreen from '../screens/MiPedidoScreen';
import PagoScreen from '../screens/PagoScreen';
import TicketScreen from '../screens/TicketScreen';

const Stack = createNativeStackNavigator<PedidoStackParams>();

export default function PedidoStack() {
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
      <Stack.Screen name="MiPedido" component={MiPedidoScreen} />
      <Stack.Screen name="Pago" component={PagoScreen} />
      <Stack.Screen name="Ticket" component={TicketScreen} />
    </Stack.Navigator>
  );
}