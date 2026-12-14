// LÍNEA PUNTEADA ( - - - - - ) para separar partes del resumen y del ticket

import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTema } from '../theme/TemaContext';

export default function LineaPunteada() {
  const { colores } = useTema();

  return (
    <Text numberOfLines={1} style={[estilos.linea, { color: colores.borde }]}>
      {'- '.repeat(80)}
    </Text>
  );
}

const estilos = StyleSheet.create({
  linea: {
    fontSize: 14,
  },
});