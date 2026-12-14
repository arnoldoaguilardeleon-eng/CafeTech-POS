// BARRA DE NAVEGACIÓN DE ABAJO
//
// Muestra las pestañas con su icono y marca la elegida con un óvalo.
// Sirve para cajero y administrador. La única diferencia es el indicador de abajo:
//   cajero = puntito, administrador = rayita.
// Los iconos son una sola imagen que se pinta del color que necesitemos (tintColor).

import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../theme/TemaContext';
import { fuentes } from '../theme/fuentes';

// Texto e icono de cada pestaña. La clave es el nombre de la pestaña en la navegación.
const pestanas: Record<string, { texto: string; icono: ImageSourcePropType }> = {
  // ----- Cajero -----
  Inicio: {
    texto: 'Inicio',
    icono: require('../../assets/iconos/tab-inicio-cajero-claro.png'),
  },
  Pedido: {
    texto: 'Pedido',
    icono: require('../../assets/iconos/tab-pedido-claro.png'),
  },
  Inventario: {
    texto: 'Inventario',
    icono: require('../../assets/iconos/tab-inventario-cajero-claro.png'),
  },
  Noti: {
    texto: 'Noti',
    icono: require('../../assets/iconos/tab-noti-claro.png'),
  },
  Perfil: {
    texto: 'Perfil',
    icono: require('../../assets/iconos/tab-perfil-claro.png'),
  },

  // ----- Administrador -----
  InicioAdmin: {
    texto: 'Inicio',
    icono: require('../../assets/iconos/tab-inicio-admin-claro.png'),
  },
  Metricas: {
    texto: 'Métricas',
    icono: require('../../assets/iconos/tab-metricas-claro.png'),
  },
  InventarioAdmin: {
    texto: 'Inventario',
    icono: require('../../assets/iconos/tab-inventario-admin-claro.png'),
  },
  Alertas: {
    texto: 'Alertas',
    icono: require('../../assets/iconos/tab-alertas-claro.png'),
  },
  Usuarios: {
    texto: 'Usuarios',
    icono: require('../../assets/iconos/tab-usuarios-claro.png'),
  },
};

type Props = BottomTabBarProps & { tipo: 'cajero' | 'administrador' };

export default function BarraInferior({ state, navigation, tipo }: Props) {
  const { colores } = useTema();
  const { bottom } = useSafeAreaInsets(); // espacio que deja el celular abajo

  // En el detalle del producto la barra se esconde (como en el PDF)
  const pestanaActual = state.routes[state.index];
  if (getFocusedRouteNameFromRoute(pestanaActual) === 'Detalle') {
    return null;
  }

  // El indicador de abajo: puntito (cajero) o rayita (administrador)
  let anchoIndicador = 20;
  if (tipo === 'cajero') {
    anchoIndicador = 4;
  }

  return (
    <View
      style={[
        estilos.barra,
        { backgroundColor: colores.tarjeta, borderTopColor: colores.borde, paddingBottom: bottom },
      ]}
    >
      <View style={estilos.fila}>
        {state.routes.map((ruta, indice) => {
          const estaElegida = state.index === indice;
          const datos = pestanas[ruta.name];

          // Colores y letra: cambian si la pestaña está elegida
          let colorOvalo = 'transparent';
          let colorContenido = colores.textoSuave;
          let letra = fuentes.media;
          let colorIndicador = 'transparent';

          if (estaElegida) {
            colorOvalo = colores.ovalo;
            colorContenido = colores.texto;
            letra = fuentes.negrita;
            colorIndicador = colores.acento;
          }

          return (
            <Pressable
              key={ruta.key}
              onPress={() => navigation.navigate(ruta.name)}
              style={estilos.pestana}
            >
              {/* Icono dentro del óvalo */}
              <View style={[estilos.ovalo, { backgroundColor: colorOvalo }]}>
                <Image source={datos.icono} style={[estilos.icono, { tintColor: colorContenido }]} />
              </View>

              {/* Nombre de la pestaña */}
              <Text style={[estilos.texto, { fontFamily: letra, color: colorContenido }]}>
                {datos.texto}
              </Text>

              {/* Puntito o rayita de abajo */}
              <View
                style={[estilos.indicador, { width: anchoIndicador, backgroundColor: colorIndicador }]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ---------- Estilos ----------
// Aquí va el tamaño y la forma. Los colores se ponen arriba porque cambian con el tema.

const estilos = StyleSheet.create({
  barra: {
    borderTopWidth: 1,
  },
  fila: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingTop: 8,
    paddingBottom: 6,
  },
  pestana: {
    flex: 1,
    alignItems: 'center',
  },
  ovalo: {
    width: 64,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icono: {
    width: 24,
    height: 24,
  },
  texto: {
    fontSize: 12,
    marginTop: 4,
  },
  indicador: {
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
});