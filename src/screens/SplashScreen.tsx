// PANTALLA SPLASH
//
// Es lo primero que se ve al abrir la app, mientras se leen los datos
// (Supabase y AsyncStorage). Muestra el logo, el nombre y el equipo.
// Entra con un fade suave; si en Accesibilidad se activó "Reducir movimiento",
// aparece sin animación.

import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Platform, StyleSheet, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { fuentes } from '../theme/fuentes';
import ImagenProducto from '../components/ImagenProducto';

// URL del logo (si no carga, se ve el café de siempre)
const LOGO_URL =
  'https://imgs.search.brave.com/2a7agJwpRA9jfcNEymqFZWUG76-TPYwLgVRomON9hIU/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9jZG5p/Lmljb25zY291dC5j/b20vaWxsdXN0cmF0/aW9uL3ByZW1pdW0v/dGh1bWIvY2hpY2Fz/LXRvbWFuZG8tY2Fm/ZS1qdW50YXMtaWxs/dXN0cmF0aW9uLXN2/Zy1kb3dubG9hZC1w/bmctNjcwMjE1Ny5w/bmc';

export default function SplashScreen() {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();

  // Opacidad (0 = invisible, 1 = visible) y desplazamiento hacia arriba
  const opacidad = useRef(new Animated.Value(0)).current;
  const subida = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    // Con "Reducir movimiento" se muestra todo de una vez
    if (ajustes.reducirMovimiento) {
      opacidad.setValue(1);
      subida.setValue(0);
      return;
    }

    const usarNativo = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(opacidad, { toValue: 1, duration: 1000, useNativeDriver: usarNativo }),
      Animated.timing(subida, { toValue: 0, duration: 1000, useNativeDriver: usarNativo }),
    ]).start();
  }, [ajustes.reducirMovimiento, opacidad, subida]);

  return (
    <Pantalla>
      <View
        style={estilos.contenedor}
        accessible={true}
        accessibilityLabel="CaféTech Móvil. Cargando la aplicación."
        accessibilityLiveRegion="polite"
      >
        <Animated.View
          style={[estilos.centro, { opacity: opacidad, transform: [{ translateY: subida }] }]}
        >
          {/* Logo */}
          <View style={[estilos.circulo, { backgroundColor: colores.tarjeta, borderColor: colores.acento }]}>
          <ImagenProducto imagen={LOGO_URL} emoji="☕" tamano={100} tamanoEmoji={72} />
          </View>

          {/* Nombre y lema */}
          <Text style={[estilos.titulo, { color: colores.texto }]}>CaféTech Móvil</Text>
          <Text style={[estilos.lema, { color: colores.textoSuave }]}>
            Tu cafetería, sin filas ni errores en la caja
          </Text>

          <ActivityIndicator size="small" color={colores.acento} style={estilos.cargando} />
        </Animated.View>

        {/* Datos del proyecto */}
        <Animated.View style={[estilos.pie, { opacity: opacidad }]}>
          <Text style={[estilos.textoPie, { color: colores.textoSuave }]}>
            Instituto Tecnológico de Nuevo León
          </Text>
          <Text style={[estilos.textoPie, { color: colores.textoSuave }]}>Diseño de Apps Móviles</Text>
          <Text style={[estilos.textoPie, { color: colores.textoSuave }]}>
            Alejandro Francisco · Arnoldo Aguilar · Mario Guillermo
          </Text>
        </Animated.View>
      </View>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  circulo: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 72,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 34,
    textAlign: 'center',
    marginTop: 10,
  },
  lema: {
    fontFamily: fuentes.normal,
    fontSize: 16,
    textAlign: 'center',
    maxWidth: 320,
  },
  cargando: {
    marginTop: 18,
  },
  pie: {
    alignItems: 'center',
    gap: 2,
  },
  textoPie: {
    fontFamily: fuentes.normal,
    fontSize: 12,
    textAlign: 'center',
  },
});