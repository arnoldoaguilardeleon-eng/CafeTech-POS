// MODELO 3D (components/Modelo3D.tsx)
//
// Muestra un modelo .glb que gira solo, con <model-viewer> de Google.
// - En la web se dibuja dentro de un <iframe>.
// - En el celular se dibuja dentro de un WebView (react-native-webview).
// Los dos usan exactamente el mismo HTML.
// Mientras carga (o si falla) el círculo se ve vacío, sin romper nada.
//
// Instalación (una vez):   npx expo install react-native-webview

import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useAccesibilidad } from '../theme/AccesibilidadContext';

type Modelo3DProps = {
  url: string; // URL pública del archivo .glb (por ejemplo, de Supabase Storage)
  tamano: number; // ancho y alto en píxeles
};

function armarHtml(url: string, girar: boolean): string {
  return `<!doctype html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<script type="module" src="https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js"></script>
<style>
  html, body { margin: 0; height: 100%; background: transparent; overflow: hidden; }
  model-viewer { width: 100%; height: 100%; background: transparent; --poster-color: transparent; }
</style>
</head><body>
<model-viewer
  src="${url}"
  ${girar ? 'auto-rotate auto-rotate-delay="0" rotation-per-second="28deg"' : ''}
  camera-orbit="25deg 78deg auto"
  field-of-view="28deg"
  exposure="1.1"
  shadow-intensity="0"
  interaction-prompt="none"
  disable-zoom
  disable-pan
  loading="eager">
</model-viewer>
</body></html>`;
}

export default function Modelo3D({ url, tamano }: Modelo3DProps) {
  const { ajustes } = useAccesibilidad();
  // Con "reducir movimiento" el modelo se queda quieto
  const html = armarHtml(url, !ajustes.reducirMovimiento);

  const contenedor = { width: tamano, height: tamano };
  // El toque pasa de largo para que no estorbe al hacer scroll en la pantalla
  const sinToque = { pointerEvents: 'none' } as any;

  let visor: React.ReactNode;
  if (Platform.OS === 'web') {
    visor = React.createElement('iframe', {
      srcDoc: html,
      title: 'Modelo 3D de la taza de café',
      style: { width: '100%', height: '100%', border: 0, background: 'transparent' },
    } as any);
  } else {
    visor = (
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://localhost' }}
        style={estilos.transparente}
        scrollEnabled={false}
        bounces={false}
        javaScriptEnabled
        androidLayerType="hardware"
      />
    );
  }

  return (
    <View
      style={[contenedor, sinToque]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Modelo 3D de una taza de café"
    >
      {visor}
    </View>
  );
}

const estilos = StyleSheet.create({
  transparente: { flex: 1, backgroundColor: 'transparent' },
});
