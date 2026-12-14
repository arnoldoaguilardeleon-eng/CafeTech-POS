// PANTALLA DE INICIO DEL CAJERO
//
// Muestra el saludo, la orden activa con la taza grande y las categorías del menú.
// En laptop (1024 px o más) aparece a la derecha el panel "Mi pedido".
// Las categorías se acomodan en 2, 3 o 4 columnas según el tamaño de la pantalla.
// Al tocar una categoría se abre la lista de sus productos.
// Los colores salen del tema, así que se ve bien en modo claro y en modo oscuro.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Rejilla from '../components/Rejilla';
import Boton from '../components/Boton';
import ImagenProducto from '../components/ImagenProducto';
import Modelo3D from '../components/Modelo3D';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { categorias } from '../data/categorias';
import { usePedido } from '../context/PedidoContext';
import { dinero } from '../utils/formato';
import { InicioStackParams } from '../navigation/tipos';

const iconoLuna = require('../../assets/iconos/btn-luna-claro.png');
const iconoSol = require('../../assets/iconos/btn-sol-claro.png');

// Modelo 3D de la taza (archivo .glb). Pega aquí la URL pública de tu bucket de Supabase.
// Si la dejas vacía se muestra el emoji ☕ en lugar del modelo.
const MODELO_TAZA_URL: string =
  'https://mwiyhlpwaahdmajpsiit.supabase.co/storage/v1/object/public/modelos/catoon_coffe.glb';

// Nombre de la pestaña del pedido en NavegacionCajero (revísalo si tu pestaña se llama distinto)
const PESTANA_PEDIDO = 'Pedido';

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

// ---------- Tarjeta de una categoría ----------

type TarjetaProps = {
  emoji: string;
  nombre: string;
  alto: number;
  indice: number;
  reducirMovimiento: boolean;
  alPresionar: () => void;
};

function TarjetaCategoria({ emoji, nombre, alto, indice, reducirMovimiento, alPresionar }: TarjetaProps) {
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
    <Animated.View style={{ opacity: opacidad, transform: [{ translateY: subida }] }}>
      <Pressable
        onPress={alPresionar}
        accessibilityRole="button"
        accessibilityLabel={'Categoría ' + nombre}
        style={({ pressed }) => [
          estilos.categoria,
          {
            height: alto,
            // Al presionar: se hunde un poco, borde dorado y fondo más claro
            backgroundColor: pressed ? colores.tarjetaSuave : colores.tarjeta,
            borderColor: pressed ? colores.acento : colores.borde,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          },
        ]}
      >
        <View style={[estilos.circuloEmoji, { backgroundColor: colores.acento + '2E' }]}>
          <Text style={estilos.emojiCategoria}>{emoji}</Text>
        </View>

        <Text style={[estilos.nombreCategoria, { color: colores.texto }]} numberOfLines={1}>
          {nombre}
        </Text>

        <Text style={[estilos.flecha, { color: colores.acento }]}>›</Text>
      </Pressable>
    </Animated.View>
  );
}

// ---------- Panel "Mi pedido" (solo laptop) ----------

type PanelProps = {
  alVerPedido: () => void;
};

function PanelPedido({ alVerPedido }: PanelProps) {
  const { colores } = useTema();
  const { items, subtotal, iva, total, numeroPedido } = usePedido();

  return (
    <View style={[estilos.panel, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
      <Text style={[estilos.panelTitulo, { color: colores.texto }]}>Mi pedido</Text>
      <Text style={[estilos.panelSubtitulo, { color: colores.textoSuave }]}>
        {'Mesa #4 · Ticket #' + numeroPedido}
      </Text>

      <View style={estilos.panelLista}>
        {items.length === 0 && (
          <Text style={[estilos.panelVacio, { color: colores.textoSuave }]}>
            Aún no hay productos. Elige una categoría para empezar.
          </Text>
        )}

        {items.map((item) => (
          <View key={item.id} style={estilos.panelFila}>
            <View style={[estilos.panelImagen, { backgroundColor: colores.tarjetaSuave }]}>
              <ImagenProducto imagen={item.imagen} emoji={item.emoji} tamano={48} tamanoEmoji={26} />
            </View>
            <View style={estilos.panelTextos}>
              <Text style={[estilos.panelNombre, { color: colores.texto }]} numberOfLines={1}>
                {item.nombre}
              </Text>
              <Text style={[estilos.panelCantidad, { color: colores.textoSuave }]}>
                {'x' + item.cantidad}
              </Text>
            </View>
            <Text style={[estilos.panelPrecio, { color: colores.acento }]}>
              {dinero(item.precioUnitario * item.cantidad)}
            </Text>
          </View>
        ))}
      </View>

      {/* Totales */}
      <View style={[estilos.totales, { backgroundColor: colores.tarjetaSuave, borderColor: colores.borde }]}>
        <View style={estilos.filaTotal}>
          <Text style={[estilos.etiquetaTotal, { color: colores.textoSuave }]}>Subtotal</Text>
          <Text style={[estilos.valorTotal, { color: colores.texto }]}>{dinero(subtotal)}</Text>
        </View>
        <View style={estilos.filaTotal}>
          <Text style={[estilos.etiquetaTotal, { color: colores.textoSuave }]}>IVA (16%)</Text>
          <Text style={[estilos.valorTotal, { color: colores.texto }]}>{dinero(iva)}</Text>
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

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<InicioStackParams, 'Categorias'>;

export default function InicioCajeroScreen({ navigation }: Props) {
  const { colores, esOscuro, cambiarTema } = useTema();
  const { ajustes } = useAccesibilidad();
  const { elegir } = useDiseno();
  const { items, total, numeroPedido } = usePedido();

  // En laptop va el panel del pedido a la derecha (elegir devuelve 1 solo en escritorio)
  const esLaptop = elegir(0, 0, 1) === 1;
  // Columnas: 2 en celular, 3 en tablet, 3 en laptop (porque el panel ocupa espacio)
  const columnas = elegir(2, 3, 3);

  // Alto de cada tarjeta de categoría
  const altoCategoria = elegir(84, 92, 96);

  // El botón muestra la luna en modo claro y el sol en modo oscuro
  let iconoTema = iconoLuna;
  if (esOscuro) {
    iconoTema = iconoSol;
  }

  // Cuántos productos lleva el pedido
  let cantidadProductos = 0;
  items.forEach((item) => {
    cantidadProductos = cantidadProductos + item.cantidad;
  });

  let textoProductos = cantidadProductos + ' productos';
  if (cantidadProductos === 1) {
    textoProductos = '1 producto';
  }

  // Ir a la pestaña del pedido (la pantalla de inicio está dentro de otra pila)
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
            {/* Saludo y botón de tema */}
            <View style={estilos.filaSaludo}>
              <View style={estilos.textoSaludo}>
                <Text style={[estilos.saludo, { color: colores.texto }]}>Hola, Cajero</Text>
                <Text style={[estilos.pregunta, { color: colores.textoSuave }]}>
                  ¿Qué desea agregar al pedido?
                </Text>
              </View>

              <Pressable
                onPress={cambiarTema}
                accessibilityRole="button"
                accessibilityLabel="Cambiar entre modo claro y oscuro"
                style={({ pressed }) => [
                  estilos.botonTema,
                  {
                    backgroundColor: colores.tarjeta,
                    borderColor: colores.borde,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
              >
                <Image source={iconoTema} style={[estilos.iconoTema, { tintColor: colores.texto }]} />
              </Pressable>
            </View>

            {/* Orden activa con la taza grande */}
            <View style={[estilos.ordenActiva, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
              <View style={estilos.ordenTextos}>
                <Text style={[estilos.ordenEtiqueta, { color: colores.acento }]}>ORDEN ACTIVA</Text>
                <Text style={[estilos.ordenValor, { color: colores.texto }]}>
                  {'Ticket #' + numeroPedido}
                </Text>
                <Text style={[estilos.ordenDetalle, { color: colores.textoSuave }]}>
                  {'Mesa #4 · ' + textoProductos}
                </Text>
                <Text style={[estilos.ordenTotal, { color: colores.acento }]}>{dinero(total)}</Text>
              </View>

              {/* Taza grande: dos círculos suaves de luz y la imagen encima */}
              <View style={[estilos.luzGrande, { backgroundColor: colores.acento + '1A' }]}>
                <View style={[estilos.luzChica, { backgroundColor: colores.acento + '2E' }]}>
                  {MODELO_TAZA_URL === '' && <ImagenProducto emoji="☕" tamano={84} tamanoEmoji={58} />}
                </View>
                {/* El modelo 3D va encima del círculo y puede ser un poco más grande que él */}
                {MODELO_TAZA_URL !== '' && (
                  <View style={estilos.modeloTaza}>
                    <Modelo3D url={MODELO_TAZA_URL} tamano={170} />
                  </View>
                )}
              </View>
            </View>

            {/* Categorías */}
            <Text style={[estilos.tituloCategorias, { color: colores.texto }]}>Categorías del Menú</Text>

            <Rejilla columnas={columnas}>
              {categorias.map((categoria, indice) => (
                <TarjetaCategoria
                  key={categoria.id}
                  emoji={categoria.emoji}
                  nombre={categoria.nombre}
                  alto={altoCategoria}
                  indice={indice}
                  reducirMovimiento={ajustes.reducirMovimiento}
                  alPresionar={() => navigation.navigate('Productos', { categoriaId: categoria.id })}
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
  filaSaludo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  textoSaludo: {
    flex: 1,
  },
  saludo: {
    fontFamily: fuentes.marca,
    fontSize: 32,
  },
  pregunta: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    marginTop: 2,
  },
  botonTema: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconoTema: {
    width: 26,
    height: 26,
  },
  ordenActiva: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 16,
    paddingLeft: 20,
    paddingRight: 12,
    overflow: 'hidden',
  },
  ordenTextos: {
    flex: 1,
  },
  ordenEtiqueta: {
    fontFamily: fuentes.seminegrita,
    fontSize: 12,
    letterSpacing: 1,
  },
  ordenValor: {
    fontFamily: fuentes.titulo,
    fontSize: 26,
    marginTop: 4,
  },
  ordenDetalle: {
    fontFamily: fuentes.normal,
    fontSize: 14,
    marginTop: 2,
  },
  ordenTotal: {
    fontFamily: fuentes.titulo,
    fontSize: 22,
    marginTop: 8,
  },
  luzGrande: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeloTaza: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  luzChica: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tituloCategorias: {
    fontFamily: fuentes.titulo,
    fontSize: 22,
    marginTop: 28,
    marginBottom: 14,
  },
  categoria: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
  },
  circuloEmoji: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiCategoria: {
    fontSize: 26,
  },
  nombreCategoria: {
    flex: 1,
    fontFamily: fuentes.titulo,
    fontSize: 17,
  },
  flecha: {
    fontFamily: fuentes.normal,
    fontSize: 26,
  },
  // Panel del pedido (laptop)
  panel: {
    width: 320,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  panelTitulo: {
    fontFamily: fuentes.titulo,
    fontSize: 24,
  },
  panelSubtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 2,
  },
  panelLista: {
    marginTop: 16,
    gap: 12,
  },
  panelVacio: {
    fontFamily: fuentes.normal,
    fontSize: 14,
    lineHeight: 20,
  },
  panelFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  panelImagen: {
    width: 48,
    height: 48,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelTextos: {
    flex: 1,
  },
  panelNombre: {
    fontFamily: fuentes.seminegrita,
    fontSize: 14,
  },
  panelCantidad: {
    fontFamily: fuentes.normal,
    fontSize: 12,
  },
  panelPrecio: {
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
  etiquetaTotal: {
    fontFamily: fuentes.normal,
    fontSize: 13,
  },
  valorTotal: {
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