// PANTALLA "CAJA CERRADA"
// Se muestra en lugar del punto de venta del cajero cuando el administrador hizo el corte Z.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import { useTema } from '../theme/TemaContext';
import { fuentes } from '../theme/fuentes';

type Props = { alCerrarSesion: () => void };

export default function CajaCerradaScreen({ alCerrarSesion }: Props) {
  const { colores } = useTema();

  return (
    <Pantalla>
      <View style={estilos.contenido}>
        <Text style={estilos.emoji}>🔒</Text>
        <Text style={[estilos.titulo, { color: colores.texto }]}>Caja cerrada</Text>
        <Text style={[estilos.texto, { color: colores.textoSuave }]}>
          Se realizó el corte Z. El punto de venta se desbloquea cuando el administrador inicia la
          siguiente jornada.
        </Text>

        <View style={estilos.boton}>
          <Boton texto="Cerrar sesión" variante="suave" alPresionar={alCerrarSesion} />
        </View>
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  contenido: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  emoji: {
    fontSize: 64,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 30,
  },
  texto: {
    fontFamily: fuentes.normal,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  boton: {
    alignSelf: 'stretch',
    marginTop: 16,
  },
});