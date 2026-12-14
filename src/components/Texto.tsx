// TEXTO QUE RESPETA LA ACCESIBILIDAD
// Igual que <Text>, pero cambia el tamaño de letra según los ajustes de Accesibilidad.

import React from 'react';
import { StyleSheet, Text as TextoNativo, TextProps } from 'react-native';
import { useAccesibilidad } from '../theme/AccesibilidadContext';

export default function Texto({ style, ...resto }: TextProps) {
  const { escalaTexto } = useAccesibilidad();

  // Leemos el tamaño de letra que ya trae el estilo
  const estiloActual = StyleSheet.flatten(style);

  let tamano = 14;
  if (estiloActual && estiloActual.fontSize) {
    tamano = estiloActual.fontSize;
  }

  const estiloNuevo: { fontSize: number; lineHeight?: number } = { fontSize: tamano * escalaTexto };
  if (estiloActual && estiloActual.lineHeight) {
    estiloNuevo.lineHeight = estiloActual.lineHeight * escalaTexto;
  }

  return <TextoNativo {...resto} style={[style, estiloNuevo]} />;
}