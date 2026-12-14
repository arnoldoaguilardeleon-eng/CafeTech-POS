// PANTALLA "DASHBOARD" (Métricas del administrador)
//
// Resumen de la cafetería: ventas del día, pedidos, producto estrella, hora pico,
// alerta de stock, gráfica de ventas por hora y los productos más vendidos.
// Los números salen de las ventas base del prototipo más las ventas cobradas en la app.
//
// Diseño: sin emojis. El producto estrella y el ranking muestran la foto del producto.
// Las ventas del día van en una tarjeta grande y el resto de los datos se agrupan debajo.
// En tablet y laptop, las tarjetas se acomodan en dos columnas.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import ImagenProducto from '../components/ImagenProducto';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { useProductos } from '../context/ProductosContext';
import { estadoDeStock } from '../data/inventario';
import { etiquetasHora } from '../data/ventasBase';
import { useInventario } from '../context/InventarioContext';
import { usePedido } from '../context/PedidoContext';
import { calcularMetricas } from '../utils/metricas';
import { dinero } from '../utils/formato';

// Cuántos productos se muestran en el ranking
const MAXIMO_RANKING = 6;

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

// ---------- Tarjeta con un dato (sin icono: lleva un punto de color) ----------

type DatoProps = {
  colorPunto: string;
  etiqueta: string;
  valor: string;
  detalle: string;
};

function TarjetaDato({ colorPunto, etiqueta, valor, detalle }: DatoProps) {
  const { colores } = useTema();

  return (
    <View style={[estilos.tarjetaDato, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
      <View style={estilos.filaEtiqueta}>
        <View style={[estilos.punto, { backgroundColor: colorPunto }]} />
        <Text style={[estilos.etiquetaDato, { color: colores.textoSuave }]}>{etiqueta}</Text>
      </View>
      <Text style={[estilos.valorDato, { color: colores.texto }]}>{valor}</Text>
      <Text style={[estilos.detalleDato, { color: colores.textoSuave }]}>{detalle}</Text>
    </View>
  );
}

// ---------- Gráfica de barras de ventas por hora ----------

const ALTURA_MAXIMA = 120;

type GraficaProps = { valores: number[]; indicePico: number };

function GraficaVentas({ valores, indicePico }: GraficaProps) {
  const { colores } = useTema();
  const maximo = Math.max(...valores, 1);

  return (
    <View>
      <View style={estilos.filaBarras}>
        {valores.map((valor, indice) => {
          // La altura de cada barra es proporcional a su venta
          let altura = Math.round((valor / maximo) * ALTURA_MAXIMA);
          if (altura < 6) {
            altura = 6;
          }

          // La hora pico va en dorado y las demás más tenues
          let colorBarra = colores.textoSuave;
          let opacidadBarra = 0.35;
          if (indice === indicePico) {
            colorBarra = colores.acento;
            opacidadBarra = 1;
          }

          return (
            <View
              key={indice}
              style={estilos.columnaBarra}
              accessible={true}
              accessibilityLabel={etiquetasHora[indice] + ': ' + dinero(valor)}
            >
              <View
                style={[estilos.barra, { height: altura, backgroundColor: colorBarra, opacity: opacidadBarra }]}
              />
            </View>
          );
        })}
      </View>

      {/* Línea base y horas */}
      <View style={[estilos.lineaBase, { backgroundColor: colores.borde }]} />
      <View style={estilos.filaHoras}>
        {valores.map((valor, indice) => (
          <View key={indice} style={estilos.columnaHora}>
            <Text
              style={[
                estilos.horaBarra,
                { color: indice === indicePico ? colores.acento : colores.textoSuave },
              ]}
            >
              {etiquetasHora[indice]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------- Pantalla ----------

export default function DashboardScreen() {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { ventas } = usePedido();
  const { buscarProducto } = useProductos();
  const { items } = useInventario();
  const { elegir } = useDiseno();

  // En tablet y laptop las tarjetas van en dos columnas
  const esAncho = elegir(0, 1, 1) === 1;
  const reducir = ajustes.reducirMovimiento;

  const m = calcularMetricas(ventas);

  // Producto más vendido (si todavía no hay ventas, el ranking viene vacío)
  const lider = m.ranking[0];
  let nombreLider = 'Sin ventas';
  let detalleLider = 'Aún no hay unidades vendidas';
  let imagenLider: string | undefined = undefined;
  let emojiLider = '';

  if (lider !== undefined) {
    detalleLider = lider.unidades + ' unidades vendidas';
    const productoLider = buscarProducto(lider.productoId);
    if (productoLider) {
      nombreLider = productoLider.nombre;
      imagenLider = productoLider.imagen;
      emojiLider = productoLider.emoji;
    } else {
      // El producto ya no existe en el menú (por ejemplo, se eliminó)
      nombreLider = lider.productoId;
    }
  }

  // Comparación con ayer (sin datos de ayer no se compara)
  let textoAyer = 'Sin datos de ayer';
  let fondoAyer = colores.tarjetaSuave;
  let colorAyer = colores.textoSuave;
  if (m.porcentajeVsAyer !== null) {
    if (m.porcentajeVsAyer < 0) {
      textoAyer = Math.abs(m.porcentajeVsAyer) + '% menos que ayer';
      fondoAyer = colores.rojoFondo;
      colorAyer = colores.rojo;
    } else {
      textoAyer = m.porcentajeVsAyer + '% más que ayer';
      fondoAyer = colores.verdeFondo;
      colorAyer = colores.verde;
    }
  }

  // Productos del inventario que necesitan atención (bajo, crítico o agotado)
  let productosEnAlerta = 0;
  items.forEach((item) => {
    if (estadoDeStock(item.stock) !== 'disponible') {
      productosEnAlerta = productosEnAlerta + 1;
    }
  });

  // Banner de stock: rojo si hay productos en alerta, verde si todo está en orden
  let textoAlerta = 'Inventario en orden';
  let colorFondoAlerta = colores.verdeFondo;
  let colorTextoAlerta = colores.verde;
  if (productosEnAlerta === 1) {
    textoAlerta = 'Stock crítico: 1 producto requiere atención';
    colorFondoAlerta = colores.rojoFondo;
    colorTextoAlerta = colores.rojo;
  }
  if (productosEnAlerta > 1) {
    textoAlerta = 'Stock crítico: ' + productosEnAlerta + ' productos requieren atención';
    colorFondoAlerta = colores.rojoFondo;
    colorTextoAlerta = colores.rojo;
  }

  // Ranking: solo los primeros; la barra compara cada producto con el líder
  const rankingVisible = m.ranking.slice(0, MAXIMO_RANKING);
  let maximoUnidades = 1;
  if (lider !== undefined && lider.unidades > 0) {
    maximoUnidades = lider.unidades;
  }

  const direccion = esAncho ? estilos.filaAncha : estilos.columnaAngosta;

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <ScrollView contentContainerStyle={estilos.contenido}>
        {/* Encabezado */}
        <View>
          <Text style={[estilos.titulo, { color: colores.texto }]}>Dashboard</Text>
          <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>Resumen de la cafetería</Text>
        </View>

        {/* Ventas del día y producto estrella */}
        <View style={[estilos.bloque, direccion]}>
          <Entrada indice={0} reducirMovimiento={reducir} estilo={esAncho ? estilos.ladoGrande : undefined}>
            <View style={[estilos.tarjetaHero, { backgroundColor: colores.tarjetaSuave, borderColor: colores.borde }]}>
              <View style={[estilos.circuloGrande, { backgroundColor: colores.tarjeta }]} />
              <View style={[estilos.circuloChico, { backgroundColor: colores.tarjeta }]} />

              <Text style={[estilos.etiquetaHero, { color: colores.textoSuave }]}>Ventas del día</Text>
              <Text style={[estilos.montoHero, { color: colores.acento }]}>{dinero(m.total)}</Text>

              <View style={[estilos.chipAyer, { backgroundColor: fondoAyer }]}>
                <Text style={[estilos.textoAyer, { color: colorAyer }]}>{textoAyer}</Text>
              </View>
            </View>
          </Entrada>

          <Entrada indice={1} reducirMovimiento={reducir} estilo={esAncho ? estilos.ladoChico : undefined}>
            <View style={[estilos.tarjetaTop, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
              <View style={[estilos.fotoTop, { backgroundColor: colores.tarjetaSuave }]}>
                {lider !== undefined && (
                  <ImagenProducto imagen={imagenLider} emoji={emojiLider} tamano={104} tamanoEmoji={52} />
                )}
              </View>

              <View style={estilos.textosTop}>
                <View style={estilos.filaEtiqueta}>
                  <View style={[estilos.punto, { backgroundColor: colores.acento }]} />
                  <Text style={[estilos.etiquetaDato, { color: colores.textoSuave }]}>Top producto</Text>
                </View>
                <Text style={[estilos.nombreTop, { color: colores.texto }]} numberOfLines={2}>
                  {nombreLider}
                </Text>
                <Text style={[estilos.detalleDato, { color: colores.textoSuave }]}>{detalleLider}</Text>
              </View>
            </View>
          </Entrada>
        </View>

        {/* Pedidos y hora pico */}
        <Entrada indice={2} reducirMovimiento={reducir}>
          <View style={estilos.filaDatos}>
            <TarjetaDato
              colorPunto={colores.verde}
              etiqueta="Pedidos totales"
              valor={String(m.pedidos)}
              detalle={'Promedio ' + dinero(m.promedio)}
            />
            <TarjetaDato
              colorPunto={colores.amarillo}
              etiqueta="Hora pico"
              valor={m.horaPico}
              detalle={'Ventas: ' + dinero(m.ventasPico)}
            />
          </View>
        </Entrada>

        {/* Alerta de stock */}
        <Entrada indice={3} reducirMovimiento={reducir}>
          <View style={[estilos.alerta, { backgroundColor: colorFondoAlerta, borderColor: colorTextoAlerta }]}>
            <View style={[estilos.puntoAlerta, { backgroundColor: colorTextoAlerta }]} />
            <Text style={[estilos.textoAlerta, { color: colorTextoAlerta }]}>{textoAlerta}</Text>
          </View>
        </Entrada>

        {/* Gráfica y ranking */}
        <View style={[estilos.bloque, direccion]}>
          <Entrada indice={4} reducirMovimiento={reducir} estilo={esAncho ? estilos.ladoMitad : undefined}>
            <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
              <View>
                <Text style={[estilos.tituloTarjeta, { color: colores.texto }]}>Flujo de ventas de hoy</Text>
                <Text style={[estilos.subtituloTarjeta, { color: colores.textoSuave }]}>
                  {'Hora pico: ' + m.horaPico}
                </Text>
              </View>
              <GraficaVentas valores={m.porHora} indicePico={m.indicePico} />
            </View>
          </Entrada>

          <Entrada indice={5} reducirMovimiento={reducir} estilo={esAncho ? estilos.ladoMitad : undefined}>
            <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
              <View>
                <Text style={[estilos.tituloTarjeta, { color: colores.texto }]}>Productos más vendidos</Text>
                <Text style={[estilos.subtituloTarjeta, { color: colores.textoSuave }]}>
                  Por unidades vendidas
                </Text>
              </View>

              {rankingVisible.length === 0 && (
                <Text style={[estilos.vacio, { color: colores.textoSuave }]}>Aún no hay ventas registradas.</Text>
              )}

              {rankingVisible.map((fila, indice) => {
                const producto = buscarProducto(fila.productoId);
                let nombre = fila.productoId;
                let imagen: string | undefined = undefined;
                let emoji = '';
                if (producto) {
                  nombre = producto.nombre;
                  imagen = producto.imagen;
                  emoji = producto.emoji;
                }

                // El primero va en dorado
                let colorNumero = colores.tarjetaSuave;
                let colorTextoNumero = colores.texto;
                if (indice === 0) {
                  colorNumero = colores.acento;
                  colorTextoNumero = colores.sobrePrincipal;
                }

                return (
                  <View key={fila.productoId} style={estilos.filaRanking}>
                    <View style={[estilos.numero, { backgroundColor: colorNumero }]}>
                      <Text style={[estilos.textoNumero, { color: colorTextoNumero }]}>{indice + 1}</Text>
                    </View>

                    <View style={[estilos.fotoRanking, { backgroundColor: colores.tarjetaSuave }]}>
                      <ImagenProducto imagen={imagen} emoji={emoji} tamano={48} tamanoEmoji={24} />
                    </View>

                    <View style={estilos.textosRanking}>
                      <Text style={[estilos.nombreRanking, { color: colores.texto }]} numberOfLines={1}>
                        {nombre}
                      </Text>
                      {/* Barra: cuánto vendió comparado con el primero */}
                      <View style={[estilos.pistaRanking, { backgroundColor: colores.tarjetaSuave }]}>
                        <View style={{ flex: fila.unidades, backgroundColor: colores.acento }} />
                        <View style={{ flex: Math.max(maximoUnidades - fila.unidades, 0) }} />
                      </View>
                    </View>

                    <Text style={[estilos.pedidosRanking, { color: colores.texto }]}>{fila.unidades} ped.</Text>
                  </View>
                );
              })}
            </View>
          </Entrada>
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
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 30,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    marginTop: 2,
  },
  bloque: {
    gap: 14,
  },
  filaAncha: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  columnaAngosta: {
    flexDirection: 'column',
  },
  ladoGrande: {
    flex: 1.3,
  },
  ladoChico: {
    flex: 1,
  },
  ladoMitad: {
    flex: 1,
  },
  tarjetaHero: {
    padding: 20,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    gap: 8,
    minHeight: 150,
    justifyContent: 'center',
  },
  circuloGrande: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    top: -90,
    right: -60,
    opacity: 0.5,
  },
  circuloChico: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    bottom: -50,
    left: -30,
    opacity: 0.4,
  },
  etiquetaHero: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  montoHero: {
    fontFamily: fuentes.titulo,
    fontSize: 44,
  },
  chipAyer: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  textoAyer: {
    fontFamily: fuentes.negrita,
    fontSize: 13,
  },
  tarjetaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 28,
    borderWidth: 1,
    minHeight: 150,
  },
  fotoTop: {
    width: 104,
    height: 104,
    borderRadius: 26,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textosTop: {
    flex: 1,
    gap: 4,
  },
  nombreTop: {
    fontFamily: fuentes.titulo,
    fontSize: 22,
  },
  filaDatos: {
    flexDirection: 'row',
    gap: 14,
  },
  tarjetaDato: {
    flex: 1,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    gap: 4,
  },
  filaEtiqueta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  punto: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  etiquetaDato: {
    fontFamily: fuentes.seminegrita,
    fontSize: 13,
  },
  valorDato: {
    fontFamily: fuentes.titulo,
    fontSize: 28,
    marginTop: 4,
  },
  detalleDato: {
    fontFamily: fuentes.normal,
    fontSize: 13,
  },
  alerta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  puntoAlerta: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  textoAlerta: {
    flex: 1,
    fontFamily: fuentes.negrita,
    fontSize: 15,
  },
  tarjeta: {
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    gap: 16,
  },
  tituloTarjeta: {
    fontFamily: fuentes.titulo,
    fontSize: 20,
  },
  subtituloTarjeta: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 2,
  },
  filaBarras: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 130,
    gap: 8,
  },
  columnaBarra: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barra: {
    width: '65%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  lineaBase: {
    height: 1,
    marginTop: 0,
  },
  filaHoras: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  columnaHora: {
    flex: 1,
    alignItems: 'center',
  },
  horaBarra: {
    fontFamily: fuentes.seminegrita,
    fontSize: 12,
  },
  vacio: {
    fontFamily: fuentes.normal,
    fontSize: 14,
  },
  filaRanking: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  numero: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoNumero: {
    fontFamily: fuentes.negrita,
    fontSize: 13,
  },
  fotoRanking: {
    width: 48,
    height: 48,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textosRanking: {
    flex: 1,
    gap: 6,
  },
  nombreRanking: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  pistaRanking: {
    flexDirection: 'row',
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  pedidosRanking: {
    fontFamily: fuentes.negrita,
    fontSize: 14,
  },
});