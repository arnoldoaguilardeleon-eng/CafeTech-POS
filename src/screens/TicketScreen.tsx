// PANTALLA "VENTA EXITOSA" (el ticket digital)
// Muestra el ticket de la última venta, con botones para imprimir, compartir y empezar otra venta.
//
// Diseño: una marca de éxito arriba y el ticket como "papel" con borde.
// Ya no usa shadow* (daba un aviso en consola): el papel se separa del fondo con un borde.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import IconoSvg, { NombreIcono } from '../components/IconoSvg';
import LineaPunteada from '../components/LineaPunteada';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { fuentes } from '../theme/fuentes';
import { Venta, usePedido } from '../context/PedidoContext';
import { dinero, fechaTicket, numeroTicket, redondear } from '../utils/formato';
import { PedidoStackParams } from '../navigation/tipos';

// El ticket usa letra de máquina de escribir
const letraTicket = Platform.OS === 'ios' ? 'Courier' : 'monospace';

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

// Arma el texto del ticket para compartirlo
function armarTexto(venta: Venta): string {
  let texto = 'CAFÉTECH MÓVIL\nCafetería ITNL\n';
  texto = texto + 'Pedido ' + numeroTicket(venta.numero) + '\n';
  texto = texto + 'Fecha: ' + fechaTicket(venta.fecha) + '\n\n';

  venta.items.forEach((item) => {
    texto = texto + item.cantidad + 'x ' + item.nombre + '  ' + dinero(item.precioUnitario * item.cantidad) + '\n';
  });

  texto = texto + '\nSubtotal: ' + dinero(venta.subtotal);
  texto = texto + '\nIVA 16%: ' + dinero(venta.iva);
  texto = texto + '\nTOTAL: ' + dinero(venta.total);
  texto = texto + '\n\n¡Gracias por tu compra!';
  return texto;
}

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
  const subida = useRef(new Animated.Value(reducirMovimiento ? 0 : 12)).current;

  useEffect(() => {
    if (reducirMovimiento) {
      return;
    }
    const retraso = indice * 80;
    const usarNativo = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(opacidad, { toValue: 1, duration: 280, delay: retraso, easing: CURVA, useNativeDriver: usarNativo }),
      Animated.timing(subida, { toValue: 0, duration: 280, delay: retraso, easing: CURVA, useNativeDriver: usarNativo }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: opacidad, transform: [{ translateY: subida }] }}>
      {children}
    </Animated.View>
  );
}

// ---------- Marca de éxito ----------
// Un círculo verde con palomita que aparece un poco más chico y crece a su tamaño.

function MarcaExito({ reducirMovimiento }: { reducirMovimiento: boolean }) {
  const { colores } = useTema();
  const escala = useRef(new Animated.Value(reducirMovimiento ? 1 : 0.9)).current;
  const opacidad = useRef(new Animated.Value(reducirMovimiento ? 1 : 0)).current;

  useEffect(() => {
    if (reducirMovimiento) {
      return;
    }
    const usarNativo = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(escala, { toValue: 1, duration: 320, easing: CURVA, useNativeDriver: usarNativo }),
      Animated.timing(opacidad, { toValue: 1, duration: 240, easing: CURVA, useNativeDriver: usarNativo }),
    ]).start();
  }, []);

  return (
    <Animated.View
      accessibilityLabel="Venta exitosa"
      style={[
        estilos.marcaExito,
        { backgroundColor: colores.verdeFondo, borderColor: colores.verde, opacity: opacidad, transform: [{ scale: escala }] },
      ]}
    >
      <Text style={[estilos.palomita, { color: colores.verde }]}>✓</Text>
    </Animated.View>
  );
}

// ---------- Botón con borde e icono (Imprimir, Compartir) ----------

type BotonIconoProps = {
  texto: string;
  icono: NombreIcono;
  alPresionar: () => void;
};

function BotonConIcono({ texto, icono, alPresionar }: BotonIconoProps) {
  const { colores } = useTema();

  return (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={texto}
      style={({ pressed }) => [
        estilos.botonConIcono,
        {
          backgroundColor: colores.tarjeta,
          borderColor: pressed ? colores.acento : colores.principal,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <IconoSvg nombre={icono} color={colores.texto} />
      <Text style={[estilos.textoBotonConIcono, { color: colores.texto }]}>{texto}</Text>
    </Pressable>
  );
}

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<PedidoStackParams, 'Ticket'>;

export default function TicketScreen({ navigation }: Props) {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { ultimaVenta } = usePedido();
  const [mensaje, setMensaje] = useState('');

  // Si no hay venta, no mostramos nada
  if (ultimaVenta === null) {
    return null;
  }

  const venta = ultimaVenta;
  const reducir = ajustes.reducirMovimiento;

  // Cambio entregado (solo cuando se pagó en efectivo)
  const cambio = redondear(venta.recibido - venta.total);

  const imprimir = () => {
    setMensaje('La impresión se conectará a una impresora en una versión futura.');
  };

  const compartir = () => {
    Share.share({ message: armarTexto(venta) }).catch(() => {
      // Si el dispositivo no puede compartir, no pasa nada
    });
  };

  const nuevaVenta = () => {
    navigation.popToTop(); // Mi pedido vuelve a quedar listo (vacío)
    navigation.getParent()?.navigate('Inicio'); // y abrimos el menú
  };

  return (
    <Pantalla ancho="normal">
      <ScrollView style={estilos.zonaScroll} contentContainerStyle={estilos.contenido}>
        {/* Encabezado con la marca de éxito */}
        <View style={estilos.encabezado}>
          <MarcaExito reducirMovimiento={reducir} />
          <View style={estilos.textosEncabezado}>
            <Text style={[estilos.titulo, { color: colores.texto }]}>Venta exitosa</Text>
            <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>Ticket digital generado</Text>
          </View>
        </View>

        {/* El ticket */}
        <Entrada indice={1} reducirMovimiento={reducir}>
          <View style={[estilos.ticket, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
            <Text style={[estilos.marca, { color: colores.texto }]}>CAFÉTECH MÓVIL</Text>
            <Text style={[estilos.cafeteria, { color: colores.acento }]}>Cafetería ITNL</Text>
            <Text style={[estilos.escuela, { color: colores.textoSuave }]}>Inst. Tecnológico de Nuevo León</Text>

            <Text style={[estilos.pedido, { color: colores.texto }]}>Pedido {numeroTicket(venta.numero)}</Text>
            <Text style={[estilos.fecha, { color: colores.textoSuave }]}>Fecha: {fechaTicket(venta.fecha)}</Text>

            <LineaPunteada />

            {/* Productos */}
            {venta.items.map((item) => (
              <View key={item.id}>
                <View style={estilos.fila}>
                  <Text style={[estilos.textoFila, estilos.textoProducto, { color: colores.texto }]}>
                    {item.cantidad}x {item.nombre}
                  </Text>
                  <Text style={[estilos.textoFila, { color: colores.texto }]}>
                    {dinero(item.precioUnitario * item.cantidad)}
                  </Text>
                </View>
                {item.extras.length > 0 && (
                  <Text style={[estilos.extras, { color: colores.textoSuave }]}>+ {item.extras.join(', ')}</Text>
                )}
              </View>
            ))}

            <LineaPunteada />

            {/* Totales */}
            <View style={estilos.fila}>
              <Text style={[estilos.textoFila, { color: colores.textoSuave }]}>Subtotal:</Text>
              <Text style={[estilos.textoFila, { color: colores.textoSuave }]}>{dinero(venta.subtotal)}</Text>
            </View>
            <View style={estilos.fila}>
              <Text style={[estilos.textoFila, { color: colores.textoSuave }]}>IVA 16%:</Text>
              <Text style={[estilos.textoFila, { color: colores.textoSuave }]}>{dinero(venta.iva)}</Text>
            </View>
            <View style={estilos.fila}>
              <Text style={[estilos.textoTotal, { color: colores.texto }]}>TOTAL:</Text>
              <Text style={[estilos.textoTotal, { color: colores.acento }]}>{dinero(venta.total)}</Text>
            </View>

            {/* Forma de pago */}
            <View style={estilos.fila}>
              <Text style={[estilos.textoPago, { color: colores.textoSuave }]}>
                Pago: {venta.metodo === 'efectivo' ? 'Efectivo' : 'Tarjeta'}
              </Text>
              {venta.metodo === 'efectivo' && (
                <Text style={[estilos.textoPago, { color: colores.textoSuave }]}>
                  Recibido: {dinero(venta.recibido)}
                </Text>
              )}
            </View>
            {venta.metodo === 'efectivo' && (
              <View style={estilos.fila}>
                <Text style={[estilos.textoPago, { color: colores.textoSuave }]}>Cambio:</Text>
                <Text style={[estilos.textoPago, { color: colores.textoSuave }]}>{dinero(cambio)}</Text>
              </View>
            )}

            <LineaPunteada />

            <Text style={[estilos.gracias, { color: colores.texto }]}>¡Gracias por tu compra!</Text>
          </View>
        </Entrada>

        {mensaje !== '' && <Text style={[estilos.mensaje, { color: colores.textoSuave }]}>{mensaje}</Text>}
      </ScrollView>

      {/* Botones fijos abajo */}
      <View style={[estilos.zonaInferior, { backgroundColor: colores.tarjeta, borderTopColor: colores.borde }]}>
        <View style={estilos.filaBotones}>
          <BotonConIcono texto="Imprimir" icono="imprimir" alPresionar={imprimir} />
          <BotonConIcono texto="Compartir" icono="compartir" alPresionar={compartir} />
        </View>
        <Boton texto="Nueva venta" alPresionar={nuevaVenta} />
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
  textosEncabezado: {
    flex: 1,
  },
  marcaExito: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  palomita: {
    fontFamily: fuentes.negrita,
    fontSize: 28,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 30,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    marginTop: 2,
  },
  ticket: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    gap: 6,
  },
  marca: {
    fontFamily: fuentes.marca,
    fontSize: 24,
    textAlign: 'center',
  },
  cafeteria: {
    fontFamily: fuentes.negrita,
    fontSize: 16,
    textAlign: 'center',
  },
  escuela: {
    fontFamily: letraTicket,
    fontSize: 13,
    textAlign: 'center',
  },
  pedido: {
    fontFamily: letraTicket,
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 12,
  },
  fecha: {
    fontFamily: letraTicket,
    fontSize: 12,
    textAlign: 'center',
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  textoFila: {
    fontFamily: letraTicket,
    fontSize: 14,
  },
  textoProducto: {
    flex: 1,
  },
  extras: {
    fontFamily: letraTicket,
    fontSize: 12,
    marginLeft: 12,
  },
  textoTotal: {
    fontFamily: letraTicket,
    fontWeight: 'bold',
    fontSize: 18,
  },
  textoPago: {
    fontFamily: letraTicket,
    fontSize: 13,
  },
  gracias: {
    fontFamily: fuentes.titulo,
    fontSize: 17,
    textAlign: 'center',
    marginTop: 4,
  },
  mensaje: {
    fontFamily: fuentes.normal,
    fontSize: 14,
    textAlign: 'center',
  },
  zonaInferior: {
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
  },
  filaBotones: {
    flexDirection: 'row',
    gap: 12,
  },
  botonConIcono: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 26,
    borderWidth: 1.5,
  },
  textoBotonConIcono: {
    fontFamily: fuentes.seminegrita,
    fontSize: 16,
  },
});