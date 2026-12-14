// PANTALLA DE ACCESIBILIDAD
// Interruptores y un slider para ajustar la app. Los cambios se aplican en toda la app y se guardan.

import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import BotonIcono from '../components/BotonIcono';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { fuentes } from '../theme/fuentes';
import { PerfilStackParams } from '../navigation/tipos';

const iconoAtras = require('../../assets/iconos/btn-atras-claro.png');

// Las 4 primeras opciones (el orden es el del prototipo)
const opciones = [
  { clave: 'textoGrande', titulo: 'Texto grande', descripcion: 'Aumenta el tamaño de la letra para facilitar la lectura.' },
  { clave: 'altoContraste', titulo: 'Alto contraste', descripcion: 'Ajusta los colores para mayor distinción visual.' },
  { clave: 'lectorPantalla', titulo: 'Lector de pantalla', descripcion: 'Lee en voz alta los elementos interactivos.' },
  { clave: 'reducirMovimiento', titulo: 'Reducir movimiento', descripcion: 'Disminuye animaciones y efectos visuales.' },
] as const;

// ---------- Tarjeta con un interruptor ----------

type FilaProps = {
  titulo: string;
  descripcion: string;
  valor: boolean;
  alCambiar: (nuevo: boolean) => void;
};

function FilaInterruptor({ titulo, descripcion, valor, alCambiar }: FilaProps) {
  const { colores } = useTema();

  return (
    <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
      <View style={estilos.textos}>
        <Text style={[estilos.tituloTarjeta, { color: colores.texto }]}>{titulo}</Text>
        <Text style={[estilos.descripcion, { color: colores.textoSuave }]}>{descripcion}</Text>
      </View>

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

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<PerfilStackParams, 'Accesibilidad'>;

export default function AccesibilidadScreen({ navigation }: Props) {
  const { colores } = useTema();
  const { ajustes, cambiarAjuste } = useAccesibilidad();

  return (
    <Pantalla conBarraInferior>
      <ScrollView contentContainerStyle={estilos.contenido}>
        {/* Encabezado */}
        <View style={estilos.encabezado}>
          <BotonIcono icono={iconoAtras} alPresionar={() => navigation.goBack()} />
          <View>
            <Text style={[estilos.titulo, { color: colores.texto }]}>Accesibilidad</Text>
            <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>Opciones de accesibilidad</Text>
          </View>
        </View>

        {/* Las 4 primeras opciones */}
        {opciones.map((opcion) => (
          <FilaInterruptor
            key={opcion.clave}
            titulo={opcion.titulo}
            descripcion={opcion.descripcion}
            valor={ajustes[opcion.clave]}
            alCambiar={(nuevo) => cambiarAjuste(opcion.clave, nuevo)}
          />
        ))}

        {/* Slider del tamaño del texto */}
        <View style={[estilos.tarjeta, estilos.tarjetaSlider, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
          <Text style={[estilos.tituloTarjeta, { color: colores.texto }]}>Tamaño del texto</Text>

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

      </ScrollView>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  contenido: {
    padding: 20,
    gap: 14,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 15,
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  tarjetaSlider: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 4,
  },
  textos: {
    flex: 1,
  },
  tituloTarjeta: {
    fontFamily: fuentes.negrita,
    fontSize: 17,
  },
  descripcion: {
    fontFamily: fuentes.normal,
    fontSize: 14,
    marginTop: 4,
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