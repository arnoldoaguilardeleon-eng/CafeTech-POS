// BOTÓN REDONDO CON UN ICONO (flecha atrás, corazón...)
//
// Uso: <BotonIcono icono={iconoAtras} alPresionar={() => navigation.goBack()} />
// estilo="suave" = fondo beige, estilo="borde" = fondo blanco con borde.

import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet } from 'react-native';
import { useTema } from '../theme/TemaContext';

type Props = {
  icono: ImageSourcePropType;
  alPresionar: () => void;
  estilo?: 'suave' | 'borde';
  colorIcono?: string;
};

export default function BotonIcono({ icono, alPresionar, estilo = 'borde', colorIcono }: Props) {
  const { colores } = useTema();

  // Color del fondo según el estilo
  let colorFondo = colores.tarjeta;
  if (estilo === 'suave') {
    colorFondo = colores.tarjetaSuave;
  }

  // Color del icono: si no nos dan uno, usamos el color de texto
  let colorDelIcono = colores.texto;
  if (colorIcono) {
    colorDelIcono = colorIcono;
  }

  return (
    <Pressable
      onPress={alPresionar}
      style={[estilos.boton, { backgroundColor: colorFondo, borderColor: colores.borde }]}
    >
      <Image source={icono} style={[estilos.icono, { tintColor: colorDelIcono }]} />
    </Pressable>
  );
}

// ---------- Estilos ----------
// Aquí va el tamaño y la forma. Los colores se ponen arriba porque cambian con el tema.

const estilos = StyleSheet.create({
  boton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  icono: {
    width: 24,
    height: 24,
  },
});