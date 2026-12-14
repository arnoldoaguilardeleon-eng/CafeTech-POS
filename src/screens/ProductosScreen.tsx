// LISTA DE PRODUCTOS DE UNA CATEGORÍA
//
// Sirve para todas las categorías: recibe el id de la categoría
// y muestra los productos que le tocan (vienen de Supabase, con useProductos).
// Cada producto es una tarjeta con foto grande, nombre, precio y botón +.
// Se acomodan en 2 o 3 columnas según el tamaño de la pantalla.
// En laptop aparece a la derecha el panel "Mi pedido".
// La etiqueta "Agotado" aparece cuando ya no quedan piezas en el inventario.
// Al tocar un producto se abre su detalle.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import BotonIcono from '../components/BotonIcono';
import Rejilla from '../components/Rejilla';
import ImagenProducto from '../components/ImagenProducto';
import PanelPedido from '../components/PanelPedido';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { categorias } from '../data/categorias';
import { Producto } from '../data/productos';
import { useProductos } from '../context/ProductosContext';
import { useInventario } from '../context/InventarioContext';
import { InicioStackParams } from '../navigation/tipos';

const iconoAtras = require('../../assets/iconos/btn-atras-claro.png');

// Nombre de la pestaña del pedido en NavegacionCajero (el mismo que usaste en Inicio)
const PESTANA_PEDIDO = 'Pedido';

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

// ---------- Tarjeta de un producto ----------

type TarjetaProps = {
  producto: Producto;
  stock: number; // piezas que quedan en el inventario
  indice: number;
  alto: number; // alto de la zona de la foto
  reducirMovimiento: boolean;
  alPresionar: () => void;
};

function TarjetaProducto({ producto, stock, indice, alto, reducirMovimiento, alPresionar }: TarjetaProps) {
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

  // Etiqueta: verde si quedan piezas, roja si está agotado
  let textoEtiqueta = 'Disponible';
  let colorFondoEtiqueta = colores.verdeFondo;
  let colorTextoEtiqueta = colores.verde;
  let opacidadTarjeta = 1;

  if (stock <= 0) {
    textoEtiqueta = 'Agotado';
    colorFondoEtiqueta = colores.rojoFondo;
    colorTextoEtiqueta = colores.rojo;
    opacidadTarjeta = 0.7;
  }

  return (
    <Animated.View style={{ opacity: opacidad, transform: [{ translateY: subida }] }}>
      <Pressable
        onPress={alPresionar}
        accessibilityRole="button"
        accessibilityLabel={producto.nombre + ', $' + producto.precio + ', ' + textoEtiqueta}
        style={({ pressed }) => [
          estilos.tarjeta,
          {
            backgroundColor: colores.tarjeta,
            borderColor: pressed ? colores.acento : colores.borde,
            opacity: opacidadTarjeta,
            // Al presionar: se hunde un poco
            transform: [{ scale: pressed ? 0.97 : 1 }],
          },
        ]}
      >
        {/* Foto grande con la etiqueta encima */}
        <View style={[estilos.zonaFoto, { height: alto, backgroundColor: colores.tarjetaSuave }]}>
          <ImagenProducto imagen={producto.imagen} emoji={producto.emoji} tamano={alto - 20} tamanoEmoji={alto / 2} />
          <View style={[estilos.etiqueta, { backgroundColor: colorFondoEtiqueta }]}>
            <Text style={[estilos.textoEtiqueta, { color: colorTextoEtiqueta }]}>{textoEtiqueta}</Text>
          </View>
        </View>

        <View style={estilos.info}>
          <Text style={[estilos.nombre, { color: colores.texto }]} numberOfLines={2}>
            {producto.nombre}
          </Text>
          <Text style={[estilos.descripcion, { color: colores.textoSuave }]} numberOfLines={2}>
            {producto.descripcion}
          </Text>

          {/* Precio y botón + */}
          <View style={estilos.filaPrecio}>
            <Text style={[estilos.precio, { color: colores.acento }]}>${producto.precio}</Text>
            <View style={[estilos.botonMas, { backgroundColor: colores.acento }]}>
              <Text style={[estilos.textoMas, { color: colores.sobrePrincipal }]}>+</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<InicioStackParams, 'Productos'>;

export default function ProductosScreen({ route, navigation }: Props) {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { stockDe } = useInventario();
  const { productosDeCategoria } = useProductos();
  const { elegir } = useDiseno();

  // Columnas: 2 en celular, 3 en tablet y laptop
  const columnas = elegir(2, 3, 3);

  // Alto de la zona de la foto
  const altoFoto = elegir(130, 150, 150);

  // En laptop va el panel del pedido a la derecha
  const esLaptop = elegir(0, 0, 1) === 1;

  // Datos de la categoría que nos pidieron abrir
  const categoriaId = route.params.categoriaId;
  const categoria = categorias.find((c) => c.id === categoriaId);
  const lista = productosDeCategoria(categoriaId);

  // Texto de cuántos productos hay
  let textoCantidad = lista.length + ' productos';
  if (lista.length === 1) {
    textoCantidad = '1 producto';
  }

  // Ir a la pestaña del pedido (esta pantalla está dentro de otra pila)
  const verPedido = () => {
    const padre: any = navigation.getParent();
    if (padre) {
      padre.navigate(PESTANA_PEDIDO);
    }
  };

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.filaPrincipal}>
          {/* Columna principal */}
          <View style={estilos.columnaPrincipal}>
            {/* Encabezado: flecha y nombre de la categoría */}
            <View style={estilos.encabezado}>
              <BotonIcono icono={iconoAtras} estilo="suave" alPresionar={() => navigation.goBack()} />
              <View>
                <Text style={[estilos.titulo, { color: colores.texto }]}>{categoria?.nombre}</Text>
                <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>
                  {'Menú Cafetería ITNL · ' + textoCantidad}
                </Text>
              </View>
            </View>

            {/* Aviso si la categoría no tiene productos */}
            {lista.length === 0 && (
              <Text style={[estilos.vacio, { color: colores.textoSuave }]}>
                Esta categoría todavía no tiene productos.
              </Text>
            )}

            {/* Una tarjeta por cada producto */}
            <Rejilla columnas={columnas} separacion={14}>
              {lista.map((producto, indice) => (
                <TarjetaProducto
                  key={producto.id}
                  producto={producto}
                  stock={stockDe(producto.id)}
                  indice={indice}
                  alto={altoFoto}
                  reducirMovimiento={ajustes.reducirMovimiento}
                  alPresionar={() => navigation.navigate('Detalle', { productoId: producto.id })}
                />
              ))}
            </Rejilla>
          </View>

          {/* Panel del pedido: solo en laptop */}
          {esLaptop && <PanelPedido alVerPedido={verPedido} />}
        </View>
      </ScrollView>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  contenido: {
    padding: 20,
  },
  filaPrincipal: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  columnaPrincipal: {
    flex: 1,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 30,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 14,
  },
  vacio: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    marginTop: 10,
  },
  tarjeta: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
  zonaFoto: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  etiqueta: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  textoEtiqueta: {
    fontFamily: fuentes.negrita,
    fontSize: 12,
  },
  info: {
    padding: 14,
  },
  nombre: {
    fontFamily: fuentes.negrita,
    fontSize: 16,
  },
  descripcion: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 3,
  },
  filaPrecio: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  precio: {
    fontFamily: fuentes.titulo,
    fontSize: 24,
  },
  botonMas: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoMas: {
    fontFamily: fuentes.negrita,
    fontSize: 24,
  },
});