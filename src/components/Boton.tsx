// Botón grande de la app.
// Uso: <Boton texto="Iniciar sesión" alPresionar={hacerAlgo} />
// variante="suave" lo muestra blanco con borde.

import React from 'react';
import { Pressable, Text } from 'react-native';
import { useTema } from '../theme/TemaContext';
import { fuentes } from '../theme/fuentes';

type Props = {
  texto: string;
  alPresionar: () => void;
  variante?: 'principal' | 'suave';
  desactivado?: boolean;
};

export default function Boton({
  texto,
  alPresionar,
  variante = 'principal',
  desactivado = false,
}: Props) {
  const { colores } = useTema();
  const esPrincipal = variante === 'principal';

  return (
    <Pressable
      onPress={alPresionar}
      disabled={desactivado}
      style={{
        height: 56,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: esPrincipal ? colores.principal : colores.tarjeta,
        borderWidth: esPrincipal ? 0 : 1,
        borderColor: colores.borde,
        opacity: desactivado ? 0.4 : 1, // apagado si no se puede usar
      }}
    >
      <Text
        style={{
          fontFamily: fuentes.seminegrita,
          fontSize: 17,
          color: esPrincipal ? colores.sobrePrincipal : colores.texto,
        }}
      >
        {texto}
      </Text>
    </Pressable>
  );
}