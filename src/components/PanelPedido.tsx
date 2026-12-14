// PANEL "MI PEDIDO" (para laptop)
//
// Muestra los productos del pedido, subtotal, IVA y total, y un botón para ver el pedido.
// Se usa en las pantallas del menú cuando la ventana es de laptop (1024 px o más).

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Text from './Texto';
import Boton from './Boton';
import ImagenProducto from './ImagenProducto';
import { useTema } from '../theme/TemaContext';
import { fuentes } from '../theme/fuentes';
import { usePedido } from '../context/PedidoContext';
import { dinero } from '../utils/formato';

type Props = {
  alVerPedido: () => void;
};

export default function PanelPedido({ alVerPedido }: Props) {
  const { colores } = useTema();
  const { items, subtotal, iva, total, numeroPedido } = usePedido();

  return (
    <View style={[estilos.panel, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
      <Text style={[estilos.titulo, { color: colores.texto }]}>Mi pedido</Text>
      <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
        {'Mesa #4 · Ticket #' + numeroPedido}
      </Text>

      <View style={estilos.lista}>
        {items.length === 0 && (
          <Text style={[estilos.vacio, { color: colores.textoSuave }]}>
            Aún no hay productos. Elige uno del menú para empezar.
          </Text>
        )}

        {items.map((item) => (
          <View key={item.id} style={estilos.fila}>
            <View style={[estilos.imagen, { backgroundColor: colores.tarjetaSuave }]}>
              <ImagenProducto imagen={item.imagen} emoji={item.emoji} tamano={48} tamanoEmoji={26} />
            </View>
            <View style={estilos.textos}>
              <Text style={[estilos.nombre, { color: colores.texto }]} numberOfLines={1}>
                {item.nombre}
              </Text>
              <Text style={[estilos.cantidad, { color: colores.textoSuave }]}>{'x' + item.cantidad}</Text>
            </View>
            <Text style={[estilos.precio, { color: colores.acento }]}>
              {dinero(item.precioUnitario * item.cantidad)}
            </Text>
          </View>
        ))}
      </View>

      <View style={[estilos.totales, { backgroundColor: colores.tarjetaSuave, borderColor: colores.borde }]}>
        <View style={estilos.filaTotal}>
          <Text style={[estilos.etiqueta, { color: colores.textoSuave }]}>Subtotal</Text>
          <Text style={[estilos.valor, { color: colores.texto }]}>{dinero(subtotal)}</Text>
        </View>
        <View style={estilos.filaTotal}>
          <Text style={[estilos.etiqueta, { color: colores.textoSuave }]}>IVA (16%)</Text>
          <Text style={[estilos.valor, { color: colores.texto }]}>{dinero(iva)}</Text>
        </View>
        <View style={[estilos.filaTotal, estilos.filaTotalGrande]}>
          <Text style={[estilos.textoTotal, { color: colores.texto }]}>Total</Text>
          <Text style={[estilos.montoTotal, { color: colores.acento }]}>{dinero(total)}</Text>
        </View>
        <Boton texto="Ver pedido" alPresionar={alVerPedido} desactivado={items.length === 0} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  panel: {
    width: 320,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 24,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 2,
  },
  lista: {
    marginTop: 16,
    gap: 12,
  },
  vacio: {
    fontFamily: fuentes.normal,
    fontSize: 14,
    lineHeight: 20,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  imagen: {
    width: 48,
    height: 48,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
  },
  nombre: {
    fontFamily: fuentes.seminegrita,
    fontSize: 14,
  },
  cantidad: {
    fontFamily: fuentes.normal,
    fontSize: 12,
  },
  precio: {
    fontFamily: fuentes.titulo,
    fontSize: 17,
  },
  totales: {
    marginTop: 20,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  filaTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  filaTotalGrande: {
    marginTop: 6,
    marginBottom: 10,
  },
  etiqueta: {
    fontFamily: fuentes.normal,
    fontSize: 13,
  },
  valor: {
    fontFamily: fuentes.seminegrita,
    fontSize: 13,
  },
  textoTotal: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  montoTotal: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
});