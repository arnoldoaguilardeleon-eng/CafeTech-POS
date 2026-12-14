// CONFIGURACIÓN DEL ADMINISTRADOR
//
// Tarjeta con el tema oscuro y los ajustes de accesibilidad.
// Se usa dentro de InicioAdminScreen, porque el administrador no tiene pestaña de Perfil.

import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import Slider from '@react-native-community/slider';
import Text from './Texto';
import LineaPunteada from './LineaPunteada';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { fuentes } from '../theme/fuentes';

// Los ajustes con interruptor
const opciones = [
  { clave: 'textoGrande', titulo: 'Texto grande' },
  { clave: 'altoContraste', titulo: 'Alto contraste' },
  { clave: 'reducirMovimiento', titulo: 'Reducir movimiento' },
] as const;

// ---------- Una fila con interruptor ----------

type FilaProps = {
  titulo: string;
  valor: boolean;
  alCambiar: (nuevo: boolean) => void;
};

function FilaInterruptor({ titulo, valor, alCambiar }: FilaProps) {
  const { colores } = useTema();

  return (
    <View style={estilos.fila}>
      <Text style={[estilos.textoFila, { color: colores.texto }]}>{titulo}</Text>
      <Switch
        value={valor}
        onValueChange={alCambiar}
        trackColor={{ false: colores.borde, true: colores.principal }}
        thumbColor={valor ? colores.sobrePrincipal : colores.textoSuave}
        accessibilityLabel={titulo}
      />
    </View>
  );
}

// ---------- Tarjeta ----------

export default function ConfiguracionAdmin() {
  const { colores, esOscuro, cambiarTema } = useTema();
  const { ajustes, cambiarAjuste } = useAccesibilidad();

  return (
    <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
      <Text style={[estilos.titulo, { color: colores.texto }]}>Configuración</Text>
      <LineaPunteada />

      {/* Tema */}
      <FilaInterruptor titulo="Tema oscuro" valor={esOscuro} alCambiar={() => cambiarTema()} />

      {/* Accesibilidad */}
      {opciones.map((opcion) => (
        <FilaInterruptor
          key={opcion.clave}
          titulo={opcion.titulo}
          valor={ajustes[opcion.clave]}
          alCambiar={(nuevo) => cambiarAjuste(opcion.clave, nuevo)}
        />
      ))}

      {/* Tamaño del texto */}
      <Text style={[estilos.textoFila, { color: colores.texto }]}>Tamaño del texto</Text>
      <View style={estilos.filaSlider}>
        <Text style={[estilos.letraChica, { color: colores.texto }]}>A</Text>
        <Slider
          style={estilos.slider}
          minimumValue={0.8}
          maximumValue={1.3}
          step={0.05}
          value={ajustes.tamanoTexto}
          onSlidingComplete={(valor) => cambiarAjuste('tamanoTexto', valor)}
          minimumTrackTintColor={colores.principal}
          maximumTrackTintColor={colores.tarjetaSuave}
          thumbTintColor={colores.principal}
        />
        <Text style={[estilos.letraGrande, { color: colores.texto }]}>A</Text>
      </View>
    </View>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  tarjeta: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    gap: 10,
  },
  titulo: {
    fontFamily: fuentes.negrita,
    fontSize: 20,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  textoFila: {
    flex: 1,
    fontFamily: fuentes.seminegrita,
    fontSize: 16,
  },
  filaSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  letraChica: {
    fontFamily: fuentes.negrita,
    fontSize: 14,
  },
  letraGrande: {
    fontFamily: fuentes.negrita,
    fontSize: 24,
  },
});