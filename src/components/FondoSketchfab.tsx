// Fondo 3D de Sketchfab (versión celular)
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

const URL_ESCENA =
  'https://sketchfab.com/models/14ef95fd440449c0b1996a456b538649/embed' +
  '?autostart=1&autospin=0.15&preload=1&dnt=1' +
  '&ui_controls=0&ui_infos=0&ui_inparams=0&ui_stop=0&ui_hint=0&ui_watermark=0';

export default function FondoSketchfab() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <WebView
        source={{ uri: URL_ESCENA }}
        style={{ flex: 1, backgroundColor: '#1A110C' }}
        scrollEnabled={false}
        javaScriptEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
      />
    </View>
  );
}