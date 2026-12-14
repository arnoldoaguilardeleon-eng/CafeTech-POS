// PANTALLA DE RELLENO
// Se usa para las pantallas que todavía no hacemos. Se reemplaza conforme las vayamos haciendo.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import { useTema } from '../theme/TemaContext';
import { fuentes } from '../theme/fuentes';

type Props = {
  titulo: string;
  conBarra?: boolean; // true si la pantalla está dentro de la barra inferior
  alCerrarSesion?: () => void;
};

export default function Temporal({ titulo, conBarra = true, alCerrarSesion }: Props) {
  const { colores } = useTema();

  return (
    <Pantalla conBarraInferior={conBarra}>
      <View style={estilos.contenido}>
        <Text style={[estilos.titulo, { color: colores.texto }]}>{titulo}</Text>
        <Text style={[estilos.aviso, { color: colores.textoSuave }]}>Pantalla pendiente</Text>

        {alCerrarSesion && <Boton texto="Cerrar sesión" alPresionar={alCerrarSesion} />}
      </View>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  contenido: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 26,
  },
  aviso: {
    fontFamily: fuentes.normal,
    fontSize: 15,
  },
});