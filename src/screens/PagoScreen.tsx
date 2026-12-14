// PANTALLA "MÉTODO DE PAGO"
// Se elige efectivo o tarjeta. En efectivo se escribe el monto recibido y se calcula el cambio.
// Al confirmar, se guarda la venta y se abre el ticket.
//
// Botones de monto rápido: "Exacto" pone el total justo; los demás ponen
// $50, $100, $200 o $500 como monto recibido (el cajero puede corregirlo).

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import BotonIcono from '../components/BotonIcono';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { fuentes } from '../theme/fuentes';
import { usePedido } from '../context/PedidoContext';
import { dinero, redondear } from '../utils/formato';
import { PedidoStackParams } from '../navigation/tipos';

const iconoAtras = require('../../assets/iconos/btn-atras-claro.png');

type Metodo = 'efectivo' | 'tarjeta';

// Montos rápidos que se pueden tocar
const MONTOS_RAPIDOS = [50, 100, 200, 500];

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

// ---------- Contenedor con animación de entrada ----------
// Aparece con un pequeño desplazamiento hacia arriba. Si el usuario
// activó "Reducir movimiento", se muestra directo, sin animar.

type EntradaProps = {
  indice: number;
  reducirMovimiento: boolean;
  children: React.ReactNode;
};

function Entrada({ indice, reducirMovimiento, children }: EntradaProps) {
  const opacidad = useRef(new Animated.Value(reducirMovimiento ? 1 : 0)).current;
  const subida = useRef(new Animated.Value(reducirMovimiento ? 0 : 10)).current;

  useEffect(() => {
    if (reducirMovimiento) {
      return;
    }
    const retraso = indice * 60;
    const usarNativo = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(opacidad, { toValue: 1, duration: 240, delay: retraso, easing: CURVA, useNativeDriver: usarNativo }),
      Animated.timing(subida, { toValue: 0, duration: 240, delay: retraso, easing: CURVA, useNativeDriver: usarNativo }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: opacidad, transform: [{ translateY: subida }] }}>
      {children}
    </Animated.View>
  );
}

// ---------- Tarjeta para elegir efectivo o tarjeta ----------

type OpcionProps = {
  emoji: string;
  texto: string;
  elegida: boolean;
  alPresionar: () => void;
};

function OpcionPago({ emoji, texto, elegida, alPresionar }: OpcionProps) {
  const { colores } = useTema();

  // La opción elegida se ve con borde grueso de acento
  let colorFondo = colores.tarjeta;
  let colorBorde = colores.borde;
  let grosorBorde = 1;
  if (elegida) {
    colorFondo = colores.tarjetaSuave;
    colorBorde = colores.acento;
    grosorBorde = 2;
  }

  return (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={{ selected: elegida }}
      style={({ pressed }) => [
        estilos.opcion,
        {
          backgroundColor: colorFondo,
          borderColor: colorBorde,
          borderWidth: grosorBorde,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <View style={[estilos.circuloEmoji, { backgroundColor: colores.tarjeta }]}>
        <Text style={estilos.emojiOpcion}>{emoji}</Text>
      </View>
      <Text style={[estilos.textoOpcion, { color: colores.texto }]}>{texto}</Text>
    </Pressable>
  );
}

// ---------- Botón de monto rápido ----------

type RapidoProps = {
  texto: string;
  etiqueta: string;
  alPresionar: () => void;
};

function BotonRapido({ texto, etiqueta, alPresionar }: RapidoProps) {
  const { colores } = useTema();

  return (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={({ pressed }) => [
        estilos.rapido,
        {
          backgroundColor: colores.tarjeta,
          borderColor: colores.borde,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <Text style={[estilos.textoRapido, { color: colores.texto }]}>{texto}</Text>
    </Pressable>
  );
}

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<PedidoStackParams, 'Pago'>;

export default function PagoScreen({ navigation }: Props) {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { total, registrarVenta } = usePedido();

  const [metodo, setMetodo] = useState<Metodo>('efectivo');
  const [recibido, setRecibido] = useState(''); // lo que se escribe, como texto

  // Monto recibido como número (si está vacío o mal escrito, es 0)
  let monto = parseFloat(recibido);
  if (isNaN(monto)) {
    monto = 0;
  }

  const faltan = redondear(total - monto);
  const cambio = redondear(monto - total);

  // En efectivo, el monto debe cubrir el total
  let puedeConfirmar = true;
  if (metodo === 'efectivo' && monto < total) {
    puedeConfirmar = false;
  }

  // Solo permite números y un punto decimal
  const cambiarMonto = (texto: string) => {
    let limpio = texto.replace(/[^0-9.]/g, '');
    const partes = limpio.split('.');
    if (partes.length > 2) {
      limpio = partes[0] + '.' + partes.slice(1).join('');
    }
    setRecibido(limpio);
  };

  const confirmarPago = () => {
    if (!puedeConfirmar) {
      return;
    }
    registrarVenta(metodo, monto);
    navigation.navigate('Ticket');
  };

  // Caja de abajo: "Cambio a entregar" (verde) o "Faltan por cobrar" (rojo)
  let textoCaja = 'Cambio a entregar';
  let valorCaja = dinero(cambio);
  let colorFondoCaja = colores.verdeFondo;
  let colorTextoCaja = colores.verde;
  if (monto < total) {
    textoCaja = 'Faltan por cobrar';
    valorCaja = dinero(faltan);
    colorFondoCaja = colores.rojoFondo;
    colorTextoCaja = colores.rojo;
  }

  const reducir = ajustes.reducirMovimiento;

  return (
    <Pantalla ancho="normal">
      <ScrollView style={estilos.zonaScroll} contentContainerStyle={estilos.contenido}>
        {/* Encabezado */}
        <View style={estilos.encabezado}>
          <BotonIcono icono={iconoAtras} estilo="suave" alPresionar={() => navigation.goBack()} />
          <View>
            <Text style={[estilos.titulo, { color: colores.texto }]}>Método de pago</Text>
            <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>Seleccione forma de cobro</Text>
          </View>
        </View>

        {/* Efectivo o tarjeta */}
        <Entrada indice={0} reducirMovimiento={reducir}>
          <View style={estilos.filaOpciones}>
            <OpcionPago
              emoji="💵"
              texto="Efectivo"
              elegida={metodo === 'efectivo'}
              alPresionar={() => setMetodo('efectivo')}
            />
            <OpcionPago
              emoji="💳"
              texto="Tarjeta"
              elegida={metodo === 'tarjeta'}
              alPresionar={() => setMetodo('tarjeta')}
            />
          </View>
        </Entrada>

        {/* Detalle del cobro */}
        <Entrada indice={1} reducirMovimiento={reducir}>
          <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
            <View style={estilos.filaTotal}>
              <Text style={[estilos.etiquetaTotal, { color: colores.textoSuave }]}>Total a pagar</Text>
              <Text style={[estilos.valorTotal, { color: colores.acento }]}>{dinero(total)}</Text>
            </View>

            <View style={[estilos.linea, { backgroundColor: colores.borde }]} />

            {metodo === 'efectivo' ? (
              <>
                <Text style={[estilos.etiquetaMonto, { color: colores.textoSuave }]}>Monto recibido</Text>

                {/* Caja donde se escribe el monto */}
                <View style={[estilos.cajaMonto, { backgroundColor: colores.fondo, borderColor: colores.borde }]}>
                  <Text style={[estilos.signoPesos, { color: colores.acento }]}>$</Text>
                  <TextInput
                    value={recibido}
                    onChangeText={cambiarMonto}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    placeholderTextColor={colores.textoSuave}
                    accessibilityLabel="Monto recibido"
                    style={[estilos.campoMonto, { color: colores.texto }]}
                  />
                  <Pressable
                    onPress={() => setRecibido('')}
                    accessibilityRole="button"
                    accessibilityLabel="Borrar monto"
                    style={({ pressed }) => [
                      estilos.botonBorrar,
                      { backgroundColor: colores.acento, transform: [{ scale: pressed ? 0.97 : 1 }] },
                    ]}
                  >
                    <Text style={[estilos.textoBorrar, { color: colores.sobrePrincipal }]}>Borrar</Text>
                  </Pressable>
                </View>

                {/* Montos rápidos */}
                <View style={estilos.filaRapidos}>
                  <BotonRapido
                    texto="Exacto"
                    etiqueta="Monto exacto"
                    alPresionar={() => setRecibido(String(total))}
                  />
                  {MONTOS_RAPIDOS.map((valor) => (
                    <BotonRapido
                      key={valor}
                      texto={'$' + valor}
                      etiqueta={'Recibido ' + valor + ' pesos'}
                      alPresionar={() => setRecibido(String(valor))}
                    />
                  ))}
                </View>

                {/* Cambio o lo que falta */}
                <View style={[estilos.cajaCambio, { backgroundColor: colorFondoCaja }]}>
                  <Text style={[estilos.textoCambio, { color: colorTextoCaja }]}>{textoCaja}</Text>
                  <Text style={[estilos.valorCambio, { color: colorTextoCaja }]}>{valorCaja}</Text>
                </View>
              </>
            ) : (
              <Text style={[estilos.avisoTarjeta, { color: colores.textoSuave }]}>
                Cobra el total en la terminal de tarjetas.
              </Text>
            )}
          </View>
        </Entrada>
      </ScrollView>

      {/* Botón fijo abajo */}
      <View style={[estilos.zonaInferior, { backgroundColor: colores.tarjeta, borderTopColor: colores.borde }]}>
        <Boton texto="Confirmar pago y ticket" alPresionar={confirmarPago} desactivado={!puedeConfirmar} />
      </View>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  zonaScroll: {
    flex: 1,
  },
  contenido: {
    padding: 20,
    gap: 16,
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
  filaOpciones: {
    flexDirection: 'row',
    gap: 12,
  },
  opcion: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: 22,
    gap: 10,
  },
  circuloEmoji: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiOpcion: {
    fontSize: 32,
  },
  textoOpcion: {
    fontFamily: fuentes.negrita,
    fontSize: 17,
  },
  tarjeta: {
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
  },
  filaTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  etiquetaTotal: {
    fontFamily: fuentes.seminegrita,
    fontSize: 16,
  },
  valorTotal: {
    fontFamily: fuentes.titulo,
    fontSize: 32,
  },
  linea: {
    height: 1,
  },
  etiquetaMonto: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  cajaMonto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
  },
  signoPesos: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
  campoMonto: {
    flex: 1,
    fontFamily: fuentes.negrita,
    fontSize: 28,
    paddingVertical: 6,
  },
  botonBorrar: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  textoBorrar: {
    fontFamily: fuentes.negrita,
    fontSize: 14,
  },
  filaRapidos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rapido: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
  },
  textoRapido: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  cajaCambio: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
  },
  textoCambio: {
    fontFamily: fuentes.negrita,
    fontSize: 17,
  },
  valorCambio: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
  avisoTarjeta: {
    fontFamily: fuentes.normal,
    fontSize: 15,
  },
  zonaInferior: {
    padding: 20,
    borderTopWidth: 1,
  },
});