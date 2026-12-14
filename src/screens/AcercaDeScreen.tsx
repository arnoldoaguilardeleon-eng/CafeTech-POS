// PANTALLA "ACERCA DE"
// Información de la app, del desarrollador y el CONTACTO.
// Al tocar el correo, el teléfono o el sitio web, se abre la app correspondiente.

import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import BotonIcono from '../components/BotonIcono';
import Logo from '../components/Logo';
import { useTema } from '../theme/TemaContext';
import { fuentes } from '../theme/fuentes';
import { PerfilStackParams } from '../navigation/tipos';

const iconoAtras = require('../../assets/iconos/btn-atras-claro.png');

// ---------- Un dato de contacto que se puede tocar ----------

type ContactoProps = {
  texto: string;
  direccion: string; // mailto:..., tel:... o https://...
  suave?: boolean; // true = color más claro
};

function DatoContacto({ texto, direccion, suave = false }: ContactoProps) {
  const { colores } = useTema();

  let colorTexto = colores.texto;
  if (suave) {
    colorTexto = colores.textoSuave;
  }

  // Abre el correo, el teléfono o la página web
  const abrir = () => {
    Linking.openURL(direccion).catch(() => {
      // Si el dispositivo no tiene una app para abrirlo, no pasa nada
    });
  };

  return (
    <Pressable onPress={abrir} accessibilityRole="link" accessibilityLabel={texto}>
      <Text style={[estilos.dato, { color: colorTexto }]}>{texto}</Text>
    </Pressable>
  );
}

// ---------- Una fila de la lista de documentos ----------

function FilaDocumento({ texto, conLinea }: { texto: string; conLinea: boolean }) {
  const { colores } = useTema();

  let anchoLinea = 0;
  if (conLinea) {
    anchoLinea = 1;
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={[estilos.filaDocumento, { borderBottomWidth: anchoLinea, borderBottomColor: colores.borde }]}
    >
      <Text style={[estilos.textoDocumento, { color: colores.texto }]}>{texto}</Text>
      <Text style={[estilos.flecha, { color: colores.textoSuave }]}>›</Text>
    </Pressable>
  );
}

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<PerfilStackParams, 'AcercaDe'>;

export default function AcercaDeScreen({ navigation }: Props) {
  const { colores } = useTema();

  return (
    <Pantalla conBarraInferior>
      <ScrollView contentContainerStyle={estilos.contenido}>
        {/* Encabezado */}
        <View style={estilos.encabezado}>
          <BotonIcono icono={iconoAtras} alPresionar={() => navigation.goBack()} />
          <View>
            <Text style={[estilos.titulo, { color: colores.texto }]}>Acerca de</Text>
            <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
              Información de la aplicación
            </Text>
          </View>
        </View>

        {/* Logo, nombre y versión */}
        <View style={estilos.zonaLogo}>
          <Logo tipo="taza" tamano={120} />
          <Text style={[estilos.nombreApp, { color: colores.texto }]}>CaféTech Móvil</Text>
          <Text style={[estilos.version, { color: colores.acento }]}>Versión 1.0.0</Text>
        </View>

        {/* Desarrollador */}
        <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
          <Text style={[estilos.etiqueta, { color: colores.acento }]}>DESARROLLADOR</Text>
          <Text style={[estilos.dato, { color: colores.texto }]}>Instituto Tecnológico de Nuevo León</Text>
          <Text style={[estilos.datoSuave, { color: colores.textoSuave }]}>
            Ingeniería en Sistemas Computacionales
          </Text>
        </View>

        {/* Contacto */}
        <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
          <Text style={[estilos.etiqueta, { color: colores.acento }]}>CONTACTO</Text>
          <DatoContacto texto="soporte@cafetech.mx" direccion="mailto:soporte@cafetech.mx" />
          <DatoContacto texto="+52 (81) 1234-5678" direccion="tel:+528112345678" />
          <DatoContacto texto="www.cafetech.mx" direccion="https://www.cafetech.mx" suave />
        </View>

       

        <Text style={[estilos.derechos, { color: colores.textoSuave }]}>© 2026 CaféTech Móvil</Text>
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
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 15,
  },
  zonaLogo: {
    alignItems: 'center',
    marginVertical: 10,
  },
  nombreApp: {
    fontFamily: fuentes.marca,
    fontSize: 30,
    marginTop: 16,
  },
  version: {
    fontFamily: fuentes.negrita,
    fontSize: 16,
    marginTop: 4,
  },
  tarjeta: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  etiqueta: {
    fontFamily: fuentes.negrita,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  dato: {
    fontFamily: fuentes.negrita,
    fontSize: 17,
  },
  datoSuave: {
    fontFamily: fuentes.normal,
    fontSize: 15,
  },
  menu: {
    borderRadius: 20,
    borderWidth: 1,
  },
  filaDocumento: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
  },
  textoDocumento: {
    fontFamily: fuentes.seminegrita,
    fontSize: 16,
  },
  flecha: {
    fontFamily: fuentes.normal,
    fontSize: 24,
  },
  derechos: {
    fontFamily: fuentes.normal,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
  },
});