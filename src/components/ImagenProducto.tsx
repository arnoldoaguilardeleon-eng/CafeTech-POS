// Muestra la foto del producto (URL). Si no hay URL o no carga, muestra el emoji.

import React, { useState } from 'react';
import { Image } from 'react-native';
import Text from './Texto';

type Props = {
  imagen?: string;
  emoji: string;
  tamano: number;       // ancho y alto de la foto
  tamanoEmoji: number;  // tamaño del emoji de respaldo
};

export default function ImagenProducto({ imagen, emoji, tamano, tamanoEmoji }: Props) {
  const [fallo, setFallo] = useState(false);

  if (imagen && !fallo) {
    return (
      <Image
        source={{ uri: imagen }}
        onError={() => setFallo(true)}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
        style={{ width: tamano, height: tamano }}
      />
    );
  }

  return <Text style={{ fontSize: tamanoEmoji }}>{emoji}</Text>;
}