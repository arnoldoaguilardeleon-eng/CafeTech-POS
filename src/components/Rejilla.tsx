// REJILLA (columnas)
//
// Acomoda sus hijos en el número de columnas que se le pida, con espacio entre ellos.
// Uso:
//   <Rejilla columnas={3}>
//     <Tarjeta />
//     <Tarjeta />
//   </Rejilla>

import React from 'react';
import { View } from 'react-native';

type Props = {
  columnas: number;
  separacion?: number; // espacio entre tarjetas
  children: React.ReactNode;
};

export default function Rejilla({ columnas, separacion = 12, children }: Props) {
  const mitad = separacion / 2;

  // Ancho de cada columna en porcentaje (se redondea hacia abajo para que siempre quepan)
  const ancho = Math.floor(10000 / columnas) / 100;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -mitad }}>
      {React.Children.map(children, (hijo) => (
        <View style={{ width: `${ancho}%`, padding: mitad }}>{hijo}</View>
      ))}
    </View>
  );
}