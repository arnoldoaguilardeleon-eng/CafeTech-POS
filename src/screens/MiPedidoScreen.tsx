// PANTALLA "MI PEDIDO"
// Lista de productos agregados, con cantidad, botón de quitar y el resumen con IVA y total.
// El botón + se apaga cuando ya no quedan piezas en el inventario.
//
// Diseño: en celular y tablet el resumen va fijo abajo.
// En laptop la lista queda a la izquierda y el resumen en una tarjeta a la derecha.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import IconoSvg from '../components/IconoSvg';
import ImagenProducto from '../components/ImagenProducto';
import LineaPunteada from '../components/LineaPunteada';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { useInventario } from '../context/InventarioContext';
import { ItemPedido, usePedido } from '../context/PedidoContext';
import { dinero, numeroTicket } from '../utils/formato';
import { PedidoStackParams } from '../navigation/tipos';

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

// ---------- Botón redondo (− y +) ----------

type BotonCantidadProps = {
  signo: string;
  etiqueta: string;
  desactivado: boolean;
  alPresionar: () => void;
};

function BotonCantidad({ signo, etiqueta, desactivado, alPresionar }: BotonCantidadProps) {
  const { colores } = useTema();

  return (
    <Pressable
      onPress={alPresionar}
      disabled={desactivado}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: desactivado }}
      style={({ pressed }) => [
        estilos.botonCantidad,
        {
          backgroundColor: colores.tarjeta,
          opacity: desactivado ? 0.4 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <Text style={[estilos.signo, { color: colores.texto }]}>{signo}</Text>
    </Pressable>
  );
}

// ---------- Tarjeta de un renglón del pedido ----------

type TarjetaProps = {
  item: ItemPedido;
  indice: number;
  reducirMovimiento: boolean;
  puedeSubir: boolean; // false cuando ya no quedan piezas
  alSubir: () => void;
  alBajar: () => void;
  alQuitar: () => void;
};

function TarjetaItem({ item, indice, reducirMovimiento, puedeSubir, alSubir, alBajar, alQuitar }: TarjetaProps) {
  const { colores } = useTema();

  // Entrada: aparece con un pequeño desplazamiento, una tarjeta tras otra
  const opacidad = useRef(new Animated.Value(reducirMovimiento ? 1 : 0)).current;
  const subida = useRef(new Animated.Value(reducirMovimiento ? 0 : 10)).current;

  useEffect(() => {
    if (reducirMovimiento) {
      return;
    }
    const retraso = Math.min(indice, 10) * 40;
    const usarNativo = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(opacidad, { toValue: 1, duration: 240, delay: retraso, easing: CURVA, useNativeDriver: usarNativo }),
      Animated.timing(subida, { toValue: 0, duration: 240, delay: retraso, easing: CURVA, useNativeDriver: usarNativo }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        estilos.tarjeta,
        {
          backgroundColor: colores.tarjeta,
          borderColor: colores.borde,
          opacity: opacidad,
          transform: [{ translateY: subida }],
        },
      ]}
    >
      {/* Foto del producto (si falla, se muestra el emoji) */}
      <View style={[estilos.imagen, { backgroundColor: colores.tarjetaSuave }]}>
        <ImagenProducto imagen={item.imagen} emoji={item.emoji} tamano={72} tamanoEmoji={36} />
      </View>

      {/* Nombre, extras y precio */}
      <View style={estilos.info}>
        <Text style={[estilos.nombre, { color: colores.texto }]} numberOfLines={2}>
          {item.nombre}
        </Text>
        {item.extras.length > 0 && (
          <Text style={[estilos.extras, { color: colores.textoSuave }]} numberOfLines={2}>
            + {item.extras.join(', ')}
          </Text>
        )}
        <Text style={[estilos.precio, { color: colores.acento }]}>{dinero(item.precioUnitario)}</Text>
      </View>

      {/* Basura y cantidad */}
      <View style={estilos.derecha}>
        <Pressable
          onPress={alQuitar}
          accessibilityRole="button"
          accessibilityLabel={'Quitar ' + item.nombre}
          style={({ pressed }) => [estilos.botonBasura, { transform: [{ scale: pressed ? 0.9 : 1 }] }]}
        >
          <IconoSvg nombre="basura" color={colores.textoSuave} />
        </Pressable>

        <View style={[estilos.selector, { backgroundColor: colores.tarjetaSuave }]}>
          <BotonCantidad
            signo="−"
            etiqueta={'Quitar uno de ' + item.nombre}
            desactivado={false}
            alPresionar={alBajar}
          />

          <Text style={[estilos.numero, { color: colores.texto }]}>{item.cantidad}</Text>

          <BotonCantidad
            signo="+"
            etiqueta={'Agregar uno de ' + item.nombre}
            desactivado={!puedeSubir}
            alPresionar={alSubir}
          />
        </View>
      </View>
    </Animated.View>
  );
}

// ---------- Resumen: subtotal, IVA, total y botón de pago ----------

type ResumenProps = {
  enTarjeta: boolean; // true en laptop (tarjeta a la derecha), false abajo fijo
  subtotal: number;
  iva: number;
  total: number;
  estaVacio: boolean;
  alContinuar: () => void;
};

function Resumen({ enTarjeta, subtotal, iva, total, estaVacio, alContinuar }: ResumenProps) {
  const { colores } = useTema();

  return (
    <View
      style={[
        enTarjeta ? estilos.resumenTarjeta : estilos.resumenAbajo,
        { backgroundColor: colores.tarjeta, borderColor: colores.borde },
      ]}
    >
      <View style={estilos.filaResumen}>
        <Text style={[estilos.textoResumen, { color: colores.textoSuave }]}>Subtotal</Text>
        <Text style={[estilos.valorResumen, { color: colores.texto }]}>{dinero(subtotal)}</Text>
      </View>

      <View style={estilos.filaResumen}>
        <Text style={[estilos.textoResumen, { color: colores.textoSuave }]}>IVA (16%)</Text>
        <Text style={[estilos.valorResumen, { color: colores.texto }]}>{dinero(iva)}</Text>
      </View>

      <LineaPunteada />

      <View style={estilos.filaResumen}>
        <Text style={[estilos.textoTotal, { color: colores.texto }]}>Total</Text>
        <Text style={[estilos.valorTotal, { color: colores.acento }]}>{dinero(total)}</Text>
      </View>

      <Boton texto="Continuar al pago" alPresionar={alContinuar} desactivado={estaVacio} />
    </View>
  );
}

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<PedidoStackParams, 'MiPedido'>;

export default function MiPedidoScreen({ navigation }: Props) {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { elegir } = useDiseno();
  const { stockDe } = useInventario();
  const {
    items,
    subtotal,
    iva,
    total,
    numeroPedido,
    cantidadEnPedido,
    cambiarCantidad,
    quitarItem,
  } = usePedido();

  const estaVacio = items.length === 0;

  // En laptop el resumen va a la derecha; en los demás, fijo abajo
  const esLaptop = elegir(0, 0, 1) === 1;

  const continuar = () => navigation.navigate('Pago');

  // Texto de cuántos productos lleva el pedido (suma de cantidades)
  let piezas = 0;
  items.forEach((item) => {
    piezas = piezas + item.cantidad;
  });
  let textoPiezas = piezas + ' piezas';
  if (piezas === 1) {
    textoPiezas = '1 pieza';
  }

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <View style={estilos.cuerpo}>
        <ScrollView style={estilos.zonaScroll} contentContainerStyle={estilos.contenido}>
          <View style={estilos.filaPrincipal}>
            {/* Columna de la lista */}
            <View style={estilos.columnaLista}>
              {/* Encabezado */}
              <View>
                <Text style={[estilos.titulo, { color: colores.texto }]}>Mi pedido</Text>
                <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
                  {'Mesa #4 / Ticket ' + numeroTicket(numeroPedido)}
                  {estaVacio ? '' : ' · ' + textoPiezas}
                </Text>
              </View>

              {/* Mensaje si todavía no hay productos */}
              {estaVacio && (
                <Text style={[estilos.vacio, { color: colores.textoSuave }]}>
                  Aún no hay productos en el pedido. Agrégalos desde Inicio.
                </Text>
              )}

              {/* Un renglón por producto */}
              {items.map((item, indice) => {
                // ¿Quedan piezas para pedir una más?
                const piezasLibres = stockDe(item.productoId) - cantidadEnPedido(item.productoId);

                return (
                  <TarjetaItem
                    key={item.id}
                    item={item}
                    indice={indice}
                    reducirMovimiento={ajustes.reducirMovimiento}
                    puedeSubir={piezasLibres > 0}
                    alSubir={() => cambiarCantidad(item.id, 1)}
                    alBajar={() => cambiarCantidad(item.id, -1)}
                    alQuitar={() => quitarItem(item.id)}
                  />
                );
              })}
            </View>

            {/* Resumen a la derecha: solo en laptop */}
            {esLaptop && (
              <Resumen
                enTarjeta
                subtotal={subtotal}
                iva={iva}
                total={total}
                estaVacio={estaVacio}
                alContinuar={continuar}
              />
            )}
          </View>
        </ScrollView>

        {/* Resumen fijo abajo: celular y tablet */}
        {!esLaptop && (
          <Resumen
            enTarjeta={false}
            subtotal={subtotal}
            iva={iva}
            total={total}
            estaVacio={estaVacio}
            alContinuar={continuar}
          />
        )}
      </View>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  cuerpo: {
    flex: 1,
  },
  zonaScroll: {
    flex: 1,
  },
  contenido: {
    padding: 20,
  },
  filaPrincipal: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  columnaLista: {
    flex: 1,
    gap: 14,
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
  vacio: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    marginTop: 20,
    textAlign: 'center',
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 22,
    borderWidth: 1,
  },
  imagen: {
    width: 72,
    height: 72,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  nombre: {
    fontFamily: fuentes.negrita,
    fontSize: 16,
  },
  extras: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 2,
  },
  precio: {
    fontFamily: fuentes.titulo,
    fontSize: 20,
    marginTop: 4,
  },
  derecha: {
    alignItems: 'flex-end',
    gap: 6,
  },
  botonBasura: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: 26,
  },
  botonCantidad: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signo: {
    fontFamily: fuentes.negrita,
    fontSize: 22,
  },
  numero: {
    minWidth: 28,
    textAlign: 'center',
    fontFamily: fuentes.negrita,
    fontSize: 15,
  },
  resumenAbajo: {
    padding: 20,
    gap: 8,
    borderTopWidth: 1,
  },
  resumenTarjeta: {
    width: 340,
    padding: 20,
    gap: 10,
    borderRadius: 24,
    borderWidth: 1,
  },
  filaResumen: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textoResumen: {
    fontFamily: fuentes.media,
    fontSize: 16,
  },
  valorResumen: {
    fontFamily: fuentes.negrita,
    fontSize: 16,
  },
  textoTotal: {
    fontFamily: fuentes.negrita,
    fontSize: 22,
  },
  valorTotal: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
});