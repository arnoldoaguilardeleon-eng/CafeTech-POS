// Fondo 3D de Sketchfab (versión web)
import React from 'react';
import { StyleSheet, View } from 'react-native';

export const URL_ESCENA =
  'https://sketchfab.com/models/14ef95fd440449c0b1996a456b538649/embed' +
  '?autostart=1&autospin=0.15&preload=1&dnt=1' +
  '&ui_controls=0&ui_infos=0&ui_inparams=0&ui_stop=0&ui_hint=0&ui_watermark=0';

export default function FondoSketchfab() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {React.createElement('iframe', {
        src: URL_ESCENA,
        title: 'Coffee Shop',
        allow: 'autoplay; fullscreen; xr-spatial-tracking',
        style: { border: 0, width: '100%', height: '100%', pointerEvents: 'none' },
      })}
    </View>
  );
}