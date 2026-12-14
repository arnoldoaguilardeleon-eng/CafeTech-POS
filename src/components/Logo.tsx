// Muestra el logo. Cambia solo según el modo claro u oscuro.
// Uso: <Logo tamano={100} />  o  <Logo tipo="taza" />

import React from 'react';
import { Image } from 'react-native';
import { useTema } from '../theme/TemaContext';

const imagenes = {
  vaso: {
    claro: require('../../assets/logos/logo-vaso-claro.png'),
    oscuro: require('../../assets/logos/logo-vaso-oscuro.png'),
  },
  taza: {
    claro: require('../../assets/logos/logo-taza-claro.png'),
    oscuro: require('../../assets/logos/logo-taza-oscuro.png'),
  },
};

type Props = { tamano?: number; tipo?: 'vaso' | 'taza' };

export default function Logo({ tamano = 96, tipo = 'vaso' }: Props) {
  const { esOscuro } = useTema();
  const imagen = imagenes[tipo][esOscuro ? 'oscuro' : 'claro'];

  return <Image source={imagen} style={{ width: tamano, height: tamano }} />;
}