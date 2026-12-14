// NAVEGACIÓN DEL ADMINISTRADOR
// 5 pestañas: Inicio (cierre de caja), Métricas, Inventario, Alertas y Usuarios.
// La pestaña Inventario tiene un botón para administrar los productos (CRUD).

import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import BarraInferior from '../components/BarraInferior';
import InicioAdminScreen from '../screens/InicioAdminScreen';
import DashboardScreen from '../screens/DashboardScreen';
import InventarioScreen from '../screens/InventarioScreen';
import ProductosAdminScreen from '../screens/ProductosAdminScreen';
import NotificacionesScreen from '../screens/NotificacionesScreen';
import UsuariosScreen from '../screens/UsuariosScreen';

const Tab = createBottomTabNavigator();

// Muestra el inventario, o la administración de productos si se pulsa el botón
function InventarioYProductos() {
  const [verProductos, setVerProductos] = useState(false);

  if (verProductos) {
    return <ProductosAdminScreen alVolver={() => setVerProductos(false)} />;
  }
  return <InventarioScreen puedeAjustar={true} alAdministrarProductos={() => setVerProductos(true)} />;
}

type Props = { alCerrarSesion: () => void };

export default function NavegacionAdmin({ alCerrarSesion }: Props) {
  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBar={(props) => <BarraInferior {...props} tipo="administrador" />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="InicioAdmin">
          {() => <InicioAdminScreen alCerrarSesion={alCerrarSesion} />}
        </Tab.Screen>

        <Tab.Screen name="Metricas" component={DashboardScreen} />

        <Tab.Screen name="InventarioAdmin">{() => <InventarioYProductos />}</Tab.Screen>

        <Tab.Screen name="Alertas" component={NotificacionesScreen} />

        <Tab.Screen name="Usuarios" component={UsuariosScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}