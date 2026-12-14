// DETALLE DE UN PRODUCTO
//
// Muestra la información del producto, los extras que se pueden agregar,
// la cantidad y el botón para agregar al pedido.
// El total se calcula así: (precio + extras elegidos) x cantidad.
// La cantidad no puede pasar de las piezas que quedan en el inventario.
// Si el producto tiene URL de imagen se muestra la foto; si no, el emoji.
//
// Diseño: en celular todo va en una columna; en tablet y laptop la foto
// queda a la izquierda y la información a la derecha.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import BotonIcono from '../components/BotonIcono';
import Boton from '../components/Boton';
import ImagenProducto from '../components/ImagenProducto';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { useProductos } from '../context/ProductosContext';
import { useInventario } from '../context/InventarioContext';
import { usePedido } from '../context/PedidoContext';
import { InicioStackParams } from '../navigation/tipos';

const iconoAtras = require('../../assets/iconos/btn-atras-claro.png');

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

// ---------- Contenedor con animación de entrada ----------
// Aparece con un pequeño desplazamiento hacia arriba. Si el usuario
// activó "Reducir movimiento", se muestra directo, sin animar.

type EntradaProps = {
  indice: number;
  reducirMovimiento: boolean;
  estilo?: any;
  children: React.ReactNode;
};

function Entrada({ indice, reducirMovimiento, estilo, children }: EntradaProps) {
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
    <Animated.View style={[estilo, { opacity: opacidad, transform: [{ translateY: subida }] }]}>
      {children}
    </Animated.View>
  );
}

// ---------- Botón redondo de cantidad (− y +) ----------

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

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<InicioStackParams, 'Detalle'>;

export default function DetalleProductoScreen({ route, navigation }: Props) {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { elegir } = useDiseno();
  const { stockDe } = useInventario();
  const { agregarProducto, cantidadEnPedido } = usePedido();
  const { buscarProducto } = useProductos();
  const producto = buscarProducto(route.params.productoId);

  // Lo que el cajero va eligiendo en esta pantalla
  const [cantidad, setCantidad] = useState(1);
  const [extrasElegidos, setExtrasElegidos] = useState<string[]>([]); // ids de los extras

  // Si no existe el producto, no mostramos nada
  if (producto === undefined) {
    return null;
  }

  // Tablet y laptop: foto a la izquierda, información a la derecha
  const dosColumnas = elegir(0, 1, 1) === 1;

  // Tamaño de la foto según la pantalla
  const tamanoFoto = elegir(210, 250, 320);

  // Piezas que todavía se pueden pedir = lo que hay en inventario - lo que ya está en el pedido
  const piezasDisponibles = stockDe(producto.id) - cantidadEnPedido(producto.id);

  // ---------- Funciones ----------

  const subirCantidad = () => {
    // No se puede pedir más de lo que hay
    if (cantidad < piezasDisponibles) {
      setCantidad(cantidad + 1);
    }
  };

  const bajarCantidad = () => {
    // La cantidad mínima es 1
    if (cantidad > 1) {
      setCantidad(cantidad - 1);
    }
  };

  // Elegir un extra, o quitarlo si ya estaba elegido
  const alternarExtra = (id: string) => {
    if (extrasElegidos.includes(id)) {
      setExtrasElegidos(extrasElegidos.filter((e) => e !== id));
    } else {
      setExtrasElegidos([...extrasElegidos, id]);
    }
  };

  const agregarAlPedido = () => {
    if (piezasDisponibles <= 0) {
      return;
    }

    // Pasamos solo los extras que se eligieron
    const extrasQueSeAgregan = producto.extras.filter((e) => extrasElegidos.includes(e.id));
    agregarProducto(producto, extrasQueSeAgregan, cantidad);
    navigation.goBack();
  };

  // ---------- Cálculo del total ----------

  // Precio de una pieza = precio del producto + los extras elegidos
  let precioPieza = producto.precio;
  producto.extras.forEach((extra) => {
    if (extrasElegidos.includes(extra.id)) {
      precioPieza = precioPieza + extra.precio;
    }
  });
  const total = precioPieza * cantidad;

  // ---------- Textos y colores que dependen de lo elegido ----------

  // Descripción larga si existe; si no, la corta
  let textoDetalle = producto.descripcion;
  if (producto.detalle) {
    textoDetalle = producto.detalle;
  }

  // Aviso de piezas, etiqueta y texto del botón
  let avisoStock = 'Disponibles: ' + piezasDisponibles;
  let textoBoton = 'Agregar al pedido ($' + total.toFixed(2) + ')';
  let textoEtiqueta = 'Disponible';
  let colorFondoEtiqueta = colores.verdeFondo;
  let colorTextoEtiqueta = colores.verde;
  if (piezasDisponibles <= 0) {
    avisoStock = 'Sin piezas disponibles';
    textoBoton = 'Agotado';
    textoEtiqueta = 'Agotado';
    colorFondoEtiqueta = colores.rojoFondo;
    colorTextoEtiqueta = colores.rojo;
  }

  const reducir = ajustes.reducirMovimiento;

  return (
    <Pantalla ancho="amplio">
      <ScrollView style={estilos.zonaScroll} contentContainerStyle={estilos.contenido}>
        {/* Encabezado: flecha y título */}
        <View style={estilos.encabezado}>
          <BotonIcono icono={iconoAtras} estilo="suave" alPresionar={() => navigation.goBack()} />
          <Text style={[estilos.tituloEncabezado, { color: colores.texto }]}>Detalle del Producto</Text>
          {/* Espacio del mismo ancho que la flecha, para que el título quede centrado */}
          <View style={estilos.espacio} />
        </View>

        <View style={[estilos.cuerpo, dosColumnas ? estilos.cuerpoFila : estilos.cuerpoColumna]}>
          {/* Escena de la foto: tarjeta con dos círculos suaves de fondo */}
          <Entrada
            indice={0}
            reducirMovimiento={reducir}
            estilo={dosColumnas ? estilos.columnaFoto : undefined}
          >
            <View
              style={[
                estilos.escena,
                { backgroundColor: colores.tarjetaSuave, borderColor: colores.borde },
              ]}
            >
              <View style={[estilos.circuloGrande, { backgroundColor: colores.tarjeta }]} />
              <View style={[estilos.circuloChico, { backgroundColor: colores.tarjeta }]} />

              <ImagenProducto
                imagen={producto.imagen}
                emoji={producto.emoji}
                tamano={tamanoFoto}
                tamanoEmoji={tamanoFoto / 2}
              />

              <View style={[estilos.etiqueta, { backgroundColor: colorFondoEtiqueta }]}>
                <Text style={[estilos.textoEtiqueta, { color: colorTextoEtiqueta }]}>{textoEtiqueta}</Text>
              </View>
            </View>
          </Entrada>

          {/* Información: nombre, precio, descripción y extras */}
          <Entrada
            indice={1}
            reducirMovimiento={reducir}
            estilo={dosColumnas ? estilos.columnaInfo : estilos.infoCelular}
          >
            <View style={estilos.filaNombre}>
              <Text style={[estilos.nombre, { color: colores.texto }]}>{producto.nombre}</Text>
              <Text style={[estilos.precio, { color: colores.acento }]}>${producto.precio}</Text>
            </View>

            <Text style={[estilos.descripcion, { color: colores.textoSuave }]}>{textoDetalle}</Text>

            {/* Extras (solo se muestran si el producto tiene) */}
            {producto.extras.length > 0 && (
              <View style={estilos.seccionExtras}>
                <View style={[estilos.linea, { backgroundColor: colores.borde }]} />
                <Text style={[estilos.preguntaExtras, { color: colores.texto }]}>
                  ¿Desea agregar extras?
                </Text>

                <View style={estilos.listaExtras}>
                  {producto.extras.map((extra) => {
                    const estaElegido = extrasElegidos.includes(extra.id);

                    // El extra elegido se rellena con el color de acento
                    let colorFondo = colores.tarjeta;
                    let colorBorde = colores.borde;
                    let colorTexto = colores.texto;
                    let letra = fuentes.media;
                    if (estaElegido) {
                      colorFondo = colores.acento;
                      colorBorde = colores.acento;
                      colorTexto = colores.sobrePrincipal;
                      letra = fuentes.negrita;
                    }

                    // Texto del extra, por ejemplo: "🧀 Queso extra +$15"
                    let textoExtra = extra.nombre + ' +$' + extra.precio;
                    if (extra.emoji) {
                      textoExtra = extra.emoji + ' ' + textoExtra;
                    }

                    return (
                      <Pressable
                        key={extra.id}
                        onPress={() => alternarExtra(extra.id)}
                        accessibilityRole="button"
                        accessibilityLabel={'Extra ' + extra.nombre + ', más $' + extra.precio}
                        accessibilityState={{ selected: estaElegido }}
                        style={({ pressed }) => [
                          estilos.extra,
                          {
                            backgroundColor: colorFondo,
                            borderColor: colorBorde,
                            transform: [{ scale: pressed ? 0.97 : 1 }],
                          },
                        ]}
                      >
                        <Text style={[estilos.textoExtra, { fontFamily: letra, color: colorTexto }]}>
                          {textoExtra}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </Entrada>
        </View>
      </ScrollView>

      {/* Parte fija de abajo: cantidad y botón de agregar */}
      <View
        style={[estilos.zonaInferior, { backgroundColor: colores.tarjeta, borderTopColor: colores.borde }]}
      >
        <View style={estilos.filaCantidad}>
          <View>
            <Text style={[estilos.textoCantidad, { color: colores.texto }]}>Cantidad</Text>
            <Text style={[estilos.avisoStock, { color: colores.textoSuave }]}>{avisoStock}</Text>
          </View>

          <View style={[estilos.selector, { backgroundColor: colores.tarjetaSuave }]}>
            <BotonCantidad
              signo="−"
              etiqueta="Quitar una pieza"
              desactivado={cantidad <= 1}
              alPresionar={bajarCantidad}
            />

            <Text style={[estilos.numero, { color: colores.texto }]}>{cantidad}</Text>

            <BotonCantidad
              signo="+"
              etiqueta="Agregar una pieza"
              desactivado={cantidad >= piezasDisponibles}
              alPresionar={subirCantidad}
            />
          </View>
        </View>

        <Boton
          texto={textoBoton}
          alPresionar={agregarAlPedido}
          desactivado={piezasDisponibles <= 0}
        />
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
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloEncabezado: {
    fontFamily: fuentes.titulo,
    fontSize: 18,
  },
  espacio: {
    width: 52,
  },
  cuerpo: {
    marginTop: 20,
  },
  cuerpoColumna: {
    flexDirection: 'column',
  },
  cuerpoFila: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 28,
  },
  columnaFoto: {
    flex: 1,
  },
  columnaInfo: {
    flex: 1,
  },
  infoCelular: {
    marginTop: 22,
  },
  escena: {
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
  },
  circuloGrande: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    top: -70,
    right: -60,
    opacity: 0.5,
  },
  circuloChico: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    bottom: -40,
    left: -30,
    opacity: 0.4,
  },
  etiqueta: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  textoEtiqueta: {
    fontFamily: fuentes.negrita,
    fontSize: 12,
  },
  filaNombre: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  nombre: {
    flex: 1,
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
  precio: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
  },
  descripcion: {
    fontFamily: fuentes.normal,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 10,
  },
  seccionExtras: {
    marginTop: 20,
  },
  linea: {
    height: 1,
    marginBottom: 16,
  },
  preguntaExtras: {
    fontFamily: fuentes.negrita,
    fontSize: 16,
  },
  listaExtras: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  extra: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
  },
  textoExtra: {
    fontSize: 14,
  },
  zonaInferior: {
    padding: 20,
    gap: 14,
    borderTopWidth: 1,
  },
  filaCantidad: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textoCantidad: {
    fontFamily: fuentes.negrita,
    fontSize: 18,
  },
  avisoStock: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 2,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 30,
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
    minWidth: 44,
    textAlign: 'center',
    fontFamily: fuentes.negrita,
    fontSize: 18,
  },
});