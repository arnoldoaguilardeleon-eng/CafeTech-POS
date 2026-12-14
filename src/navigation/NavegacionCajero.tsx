// NAVEGACIÓN DEL CAJERO
// 5 pestañas (Inicio, Pedido, Inventario, Noti, Perfil) con la barra de abajo personalizada.
// Si el administrador hizo el corte Z, en lugar de las pestañas se muestra "Caja cerrada".

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import BarraInferior from '../components/BarraInferior';
import InicioStack from './InicioStack';
import PedidoStack from './PedidoStack';
import PerfilStack from './PerfilStack';
import InventarioScreen from '../screens/InventarioScreen';
import NotificacionesScreen from '../screens/NotificacionesScreen';
import CajaCerradaScreen from '../screens/CajaCerradaScreen';
import { usePedido } from '../context/PedidoContext';
import { Usuario } from '../data/usuarios';

const Tab = createBottomTabNavigator();

type Props = { usuario: Usuario; alCerrarSesion: () => void };

export default function NavegacionCajero({ usuario, alCerrarSesion }: Props) {
  const { cajaCerrada } = usePedido();

  // Caja cerrada: el punto de venta queda bloqueado
  if (cajaCerrada) {
    return <CajaCerradaScreen alCerrarSesion={alCerrarSesion} />;
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBar={(props) => <BarraInferior {...props} tipo="cajero" />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="Inicio" component={InicioStack} />
        <Tab.Screen name="Pedido" component={PedidoStack} />

        {/* El cajero solo consulta el inventario, no lo ajusta */}
        <Tab.Screen name="Inventario">{() => <InventarioScreen puedeAjustar={false} />}</Tab.Screen>

        <Tab.Screen name="Noti" component={NotificacionesScreen} />

        <Tab.Screen name="Perfil">
          {() => <PerfilStack usuario={usuario} alCerrarSesion={alCerrarSesion} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}