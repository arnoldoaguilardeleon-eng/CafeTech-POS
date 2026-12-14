// PANTALLA "INVENTARIO"
// Lista de productos con sus piezas y un buscador por nombre o categoría.
// Arriba hay tres recuadros que resumen el inventario y que además sirven de filtro:
// Productos (todos), Stock bajo (bajo + crítico) y Agotados.
// Cada producto muestra su foto (URL) o, si no tiene, su emoji, y una barra de nivel.
// Se acomoda en 1 o 2 columnas según el tamaño de la pantalla.
// El administrador tiene el botón "+ Ajustar Inventario": con los botones − y +
// o escribiendo la cantidad exacta en el campo del centro.
// También tiene el botón "Administrar productos" (CRUD del menú).
// El cajero solo consulta.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import Rejilla from '../components/Rejilla';
import ImagenProducto from '../components/ImagenProducto';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { categorias } from '../data/categorias';
import { estadoDeStock } from '../data/inventario';
import { useInventario } from '../context/InventarioContext';
import { Producto } from '../data/productos';
import { useProductos } from '../context/ProductosContext';

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

type Filtro = 'todos' | 'bajo' | 'agotado';

// ---------- Botón redondo (− y +) ----------

type BotonCantidadProps = {
  signo: string;
  etiqueta: string;
  alPresionar: () => void;
};

function BotonCantidad({ signo, etiqueta, alPresionar }: BotonCantidadProps) {
  const { colores } = useTema();

  return (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={({ pressed }) => [
        estilos.botonCantidad,
        { backgroundColor: colores.tarjeta, transform: [{ scale: pressed ? 0.95 : 1 }] },
      ]}
    >
      <Text style={[estilos.signo, { color: colores.texto }]}>{signo}</Text>
    </Pressable>
  );
}

// ---------- Recuadro de resumen (también es filtro) ----------

type ResumenProps = {
  numero: number;
  texto: string;
  colorNumero: string;
  elegido: boolean;
  alPresionar: () => void;
};

function RecuadroResumen({ numero, texto, colorNumero, elegido, alPresionar }: ResumenProps) {
  const { colores } = useTema();

  return (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={'Filtrar: ' + texto + ', ' + numero}
      accessibilityState={{ selected: elegido }}
      style={({ pressed }) => [
        estilos.recuadro,
        {
          backgroundColor: elegido ? colores.tarjetaSuave : colores.tarjeta,
          borderColor: elegido ? colores.acento : colores.borde,
          borderWidth: elegido ? 2 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <Text style={[estilos.numeroResumen, { color: colorNumero }]}>{numero}</Text>
      <Text style={[estilos.textoResumen, { color: colores.textoSuave }]} numberOfLines={1}>
        {texto}
      </Text>
    </Pressable>
  );
}

// ---------- Tarjeta de un producto ----------

type TarjetaProps = {
  producto: Producto;
  nombreCategoria: string;
  stock: number;
  stockMaximo: number; // el stock más grande de la lista, para dibujar la barra
  indice: number;
  reducirMovimiento: boolean;
  modoAjuste: boolean;
  alSubir: () => void;
  alBajar: () => void;
  alEstablecer: (cantidad: number) => void;
};

function TarjetaInventario({
  producto,
  nombreCategoria,
  stock,
  stockMaximo,
  indice,
  reducirMovimiento,
  modoAjuste,
  alSubir,
  alBajar,
  alEstablecer,
}: TarjetaProps) {
  const { colores } = useTema();

  // Lo que se está escribiendo en el campo (texto, para poder borrarlo y escribir libremente)
  const [texto, setTexto] = useState(String(stock));

  // Si el stock cambia (con − o +, o por una venta), el campo se actualiza
  useEffect(() => {
    setTexto(String(stock));
  }, [stock]);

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

  // Solo acepta números
  const cambiarTexto = (nuevo: string) => {
    setTexto(nuevo.replace(/[^0-9]/g, ''));
  };

  // Al terminar de escribir: guarda la cantidad (si quedó vacío, regresa a la anterior)
  const confirmarTexto = () => {
    if (texto === '') {
      setTexto(String(stock));
      return;
    }
    const cantidad = Number(texto);
    alEstablecer(cantidad);
    setTexto(String(cantidad));
  };

  // Texto y colores según el estado del stock
  const estado = estadoDeStock(stock);
  let textoEtiqueta = 'Disponible';
  let colorFondoEtiqueta = colores.verdeFondo;
  let colorEtiqueta = colores.verde;

  if (estado === 'bajo') {
    textoEtiqueta = 'Stock bajo';
    colorFondoEtiqueta = colores.amarilloFondo;
    colorEtiqueta = colores.amarillo;
  }
  if (estado === 'critico') {
    textoEtiqueta = 'Stock crítico';
    colorFondoEtiqueta = colores.rojoFondo;
    colorEtiqueta = colores.rojo;
  }
  if (estado === 'agotado') {
    textoEtiqueta = 'Agotado';
    colorFondoEtiqueta = colores.rojoFondo;
    colorEtiqueta = colores.rojo;
  }

  // Barra de nivel: ancho según el stock respecto al más grande de la lista
  let porcentaje = 0;
  if (stockMaximo > 0) {
    porcentaje = (stock / stockMaximo) * 100;
  }
  if (stock > 0 && porcentaje < 4) {
    porcentaje = 4; // para que siempre se vea un poquito
  }

    // Ancho de la barra como porcentaje (con el tipo que pide width)
  const anchoBarra = `${porcentaje}%` as `${number}%`;

  return (
    <Animated.View style={[estilos.envoltura, { opacity: opacidad, transform: [{ translateY: subida }] }]}>
      <View
        style={[
          estilos.tarjeta,
          {
            backgroundColor: colores.tarjeta,
            borderColor: modoAjuste ? colores.acento : colores.borde,
          },
        ]}
      >
        <View style={estilos.filaSuperior}>
          {/* Imagen: foto si hay URL, si no el emoji */}
          <View style={[estilos.imagen, { backgroundColor: colores.tarjetaSuave }]}>
            <ImagenProducto imagen={producto.imagen} emoji={producto.emoji} tamano={64} tamanoEmoji={32} />
          </View>

          {/* Nombre, categoría y piezas */}
          <View style={estilos.info}>
            <Text style={[estilos.nombre, { color: colores.texto }]} numberOfLines={1}>
              {producto.nombre}
            </Text>
            {nombreCategoria !== '' && (
              <Text style={[estilos.categoria, { color: colores.textoSuave }]} numberOfLines={1}>
                {nombreCategoria}
              </Text>
            )}
            <View style={estilos.filaStock}>
              <Text style={[estilos.numeroStock, { color: colores.texto }]}>{stock}</Text>
              <Text style={[estilos.unidad, { color: colores.textoSuave }]}>pzas.</Text>
            </View>
          </View>

          {/* Etiqueta de estado (solo cuando no se está ajustando) */}
          {!modoAjuste && (
            <View style={[estilos.etiqueta, { backgroundColor: colorFondoEtiqueta }]}>
              <Text style={[estilos.textoEtiqueta, { color: colorEtiqueta }]}>{textoEtiqueta}</Text>
            </View>
          )}
        </View>

               {/* Barra de nivel */}
        <View style={[estilos.pista, { backgroundColor: colores.tarjetaSuave }]}>
          <View style={[estilos.relleno, { width: anchoBarra, backgroundColor: colorEtiqueta }]} />
        </View>
        {/* Botones − y + con campo en medio (modo ajuste) */}
        {modoAjuste && (
          <View style={[estilos.selector, { backgroundColor: colores.tarjetaSuave }]}>
            <BotonCantidad
              signo="−"
              etiqueta={'Quitar una pieza de ' + producto.nombre}
              alPresionar={alBajar}
            />

            <TextInput
              value={texto}
              onChangeText={cambiarTexto}
              onBlur={confirmarTexto}
              onSubmitEditing={confirmarTexto}
              keyboardType="number-pad"
              maxLength={4}
              selectTextOnFocus={true}
              accessibilityLabel={'Cantidad exacta de ' + producto.nombre}
              style={[
                estilos.campoCantidad,
                { backgroundColor: colores.tarjeta, borderColor: colores.borde, color: colores.texto },
              ]}
            />

            <BotonCantidad
              signo="+"
              etiqueta={'Agregar una pieza de ' + producto.nombre}
              alPresionar={alSubir}
            />
          </View>
        )}
      </View>
    </Animated.View>
  );
}

// ---------- Pantalla ----------

type Props = { puedeAjustar: boolean; alAdministrarProductos?: () => void };

export default function InventarioScreen({ puedeAjustar, alAdministrarProductos }: Props) {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { items, ajustarStock, establecerStock } = useInventario();
  const { buscarProducto } = useProductos();
  const { elegir } = useDiseno();

  // Columnas: 1 en celular, 2 en tablet y escritorio
  const columnas = elegir(1, 2, 2);

  const [busqueda, setBusqueda] = useState('');
  const [modoAjuste, setModoAjuste] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>('todos');

  // ---------- Conteos para los recuadros de arriba ----------

  let totalProductos = 0;
  let totalBajos = 0; // bajo + crítico
  let totalAgotados = 0;
  let stockMaximo = 0;

  items.forEach((item) => {
    totalProductos = totalProductos + 1;
    const estado = estadoDeStock(item.stock);
    if (estado === 'bajo' || estado === 'critico') {
      totalBajos = totalBajos + 1;
    }
    if (estado === 'agotado') {
      totalAgotados = totalAgotados + 1;
    }
    if (item.stock > stockMaximo) {
      stockMaximo = item.stock;
    }
  });

  // Tocar el recuadro que ya estaba elegido quita el filtro
  const elegirFiltro = (nuevo: Filtro) => {
    if (filtro === nuevo) {
      setFiltro('todos');
    } else {
      setFiltro(nuevo);
    }
  };

  // ---------- Productos que coinciden con la búsqueda y el filtro ----------

  const textoBuscado = busqueda.trim().toLowerCase();
  const lista: { producto: Producto; stock: number; nombreCategoria: string }[] = [];

  items.forEach((item) => {
    const producto = buscarProducto(item.productoId);
    if (producto === undefined) {
      return;
    }

    const categoria = categorias.find((c) => c.id === producto.categoriaId);
    let nombreCategoria = '';
    if (categoria) {
      nombreCategoria = categoria.nombre;
    }

    const coincideNombre = producto.nombre.toLowerCase().includes(textoBuscado);
    const coincideCategoria = nombreCategoria.toLowerCase().includes(textoBuscado);
    if (!coincideNombre && !coincideCategoria) {
      return;
    }

    // Filtro de los recuadros
    const estado = estadoDeStock(item.stock);
    if (filtro === 'bajo' && estado !== 'bajo' && estado !== 'critico') {
      return;
    }
    if (filtro === 'agotado' && estado !== 'agotado') {
      return;
    }

    lista.push({ producto: producto, stock: item.stock, nombreCategoria: nombreCategoria });
  });

  // El botón cambia de texto según el modo
  let textoBoton = '+ Ajustar Inventario';
  if (modoAjuste) {
    textoBoton = 'Listo';
  }

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        {/* Encabezado */}
        <View>
          <Text style={[estilos.titulo, { color: colores.texto }]}>Inventario</Text>
          <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>Control de insumos y stock</Text>
        </View>

        {/* Resumen: también filtra la lista */}
        <View style={estilos.filaResumen}>
          <RecuadroResumen
            numero={totalProductos}
            texto="Productos"
            colorNumero={colores.texto}
            elegido={filtro === 'todos'}
            alPresionar={() => setFiltro('todos')}
          />
          <RecuadroResumen
            numero={totalBajos}
            texto="Stock bajo"
            colorNumero={colores.amarillo}
            elegido={filtro === 'bajo'}
            alPresionar={() => elegirFiltro('bajo')}
          />
          <RecuadroResumen
            numero={totalAgotados}
            texto="Agotados"
            colorNumero={colores.rojo}
            elegido={filtro === 'agotado'}
            alPresionar={() => elegirFiltro('agotado')}
          />
        </View>

        {/* Buscador */}
        <View style={[estilos.buscador, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
          <Text style={estilos.lupa}>🔍</Text>
          <TextInput
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder="Buscar producto por nombre o categoría..."
            placeholderTextColor={colores.textoSuave}
            accessibilityLabel="Buscar producto"
            style={[estilos.campoBusqueda, { color: colores.texto }]}
          />
          {busqueda !== '' && (
            <Pressable
              onPress={() => setBusqueda('')}
              accessibilityRole="button"
              accessibilityLabel="Borrar búsqueda"
              style={({ pressed }) => [estilos.botonBorrar, { transform: [{ scale: pressed ? 0.9 : 1 }] }]}
            >
              <Text style={[estilos.textoBorrar, { color: colores.textoSuave }]}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* Una tarjeta por producto */}
        <Rejilla columnas={columnas} separacion={12}>
          {lista.map((elemento, indice) => (
            <TarjetaInventario
              key={elemento.producto.id}
              producto={elemento.producto}
              nombreCategoria={elemento.nombreCategoria}
              stock={elemento.stock}
              stockMaximo={stockMaximo}
              indice={indice}
              reducirMovimiento={ajustes.reducirMovimiento}
              modoAjuste={modoAjuste}
              alSubir={() => ajustarStock(elemento.producto.id, 1)}
              alBajar={() => ajustarStock(elemento.producto.id, -1)}
              alEstablecer={(cantidad) => establecerStock(elemento.producto.id, cantidad)}
            />
          ))}
        </Rejilla>

        {lista.length === 0 && (
          <Text style={[estilos.vacio, { color: colores.textoSuave }]}>No se encontraron productos.</Text>
        )}

        {/* Botones del administrador */}
        {puedeAjustar && <Boton texto={textoBoton} alPresionar={() => setModoAjuste(!modoAjuste)} />}

        {puedeAjustar && alAdministrarProductos !== undefined && (
          <Boton texto="Administrar productos" variante="suave" alPresionar={alAdministrarProductos} />
        )}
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
  filaResumen: {
    flexDirection: 'row',
    gap: 10,
  },
  recuadro: {
    flex: 1,
    minHeight: 72,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  numeroResumen: {
    fontFamily: fuentes.titulo,
    fontSize: 30,
  },
  textoResumen: {
    fontFamily: fuentes.seminegrita,
    fontSize: 13,
  },
  buscador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 16,
    paddingRight: 6,
    borderRadius: 18,
    borderWidth: 1,
  },
  lupa: {
    fontSize: 18,
  },
  campoBusqueda: {
    flex: 1,
    fontFamily: fuentes.normal,
    fontSize: 15,
    paddingVertical: 16,
  },
  botonBorrar: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBorrar: {
    fontFamily: fuentes.negrita,
    fontSize: 16,
  },
  envoltura: {
    flex: 1,
  },
  tarjeta: {
    flex: 1,
    padding: 14,
    gap: 12,
    borderRadius: 22,
    borderWidth: 1,
  },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  imagen: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // la foto respeta las esquinas redondeadas
  },
  info: {
    flex: 1,
  },
  nombre: {
    fontFamily: fuentes.negrita,
    fontSize: 17,
  },
  categoria: {
    fontFamily: fuentes.normal,
    fontSize: 13,
  },
  filaStock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
    marginTop: 2,
  },
  numeroStock: {
    fontFamily: fuentes.titulo,
    fontSize: 24,
  },
  unidad: {
    fontFamily: fuentes.seminegrita,
    fontSize: 13,
  },
  etiqueta: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  textoEtiqueta: {
    fontFamily: fuentes.negrita,
    fontSize: 13,
  },
  pista: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  relleno: {
    height: 6,
    borderRadius: 3,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 4,
    borderRadius: 26,
  },
  botonCantidad: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  campoCantidad: {
    width: 80,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    textAlign: 'center',
    fontFamily: fuentes.negrita,
    fontSize: 18,
    paddingVertical: 0,
    paddingHorizontal: 4,
  },
  signo: {
    fontFamily: fuentes.negrita,
    fontSize: 22,
  },
  vacio: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    textAlign: 'center',
    marginVertical: 20,
  },
});