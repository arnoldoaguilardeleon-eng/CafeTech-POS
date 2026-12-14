// PANTALLA "NOTIFICACIONES" (Noti del cajero y Alertas del administrador)
//
// Centro de alertas y avisos, en tres secciones: Inventario, Ventas y métricas, y Caja y turnos.
// Los avisos de inventario salen del inventario real: cambian cuando se vende o se ajusta el stock.
// El aviso de ventas sale de las ventas cobradas en la app.
// Los avisos sin leer tienen borde de color y un puntito; al tocarlos se marcan como leídos.
//
// Diseño: cada aviso tiene un color según su gravedad (rojo, amarillo, verde o dorado)
// en la barra de la izquierda y en el círculo del icono. Las ventas se muestran como
// una tarjeta grande con el total. En laptop, Inventario va a la izquierda y el resto a la derecha.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { useProductos } from '../context/ProductosContext';
import { estadoDeStock } from '../data/inventario';
import { useInventario } from '../context/InventarioContext';
import { usePedido } from '../context/PedidoContext';
import { calcularMetricas } from '../utils/metricas';
import { dinero, fechaTicket } from '../utils/formato';

// Cuántos avisos de inventario se muestran como máximo
const MAXIMO_INVENTARIO = 4;

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

// Gravedad de un aviso: decide el color
type Tipo = 'peligro' | 'alerta' | 'exito' | 'info';

// Un aviso
type Aviso = {
  id: string;
  icono: string;
  texto: string;
  hora: string;
  tipo: Tipo;
};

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
    const retraso = Math.min(indice, 10) * 45;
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

// ---------- Título de una sección, con su conteo de avisos sin leer ----------

type TituloProps = {
  texto: string;
  sinLeer: number;
};

function TituloSeccion({ texto, sinLeer }: TituloProps) {
  const { colores } = useTema();

  return (
    <View style={estilos.filaSeccion}>
      <Text style={[estilos.seccion, { color: colores.textoSuave }]}>{texto}</Text>
      {sinLeer > 0 && (
        <View style={[estilos.contador, { backgroundColor: colores.acento }]}>
          <Text style={[estilos.textoContador, { color: colores.sobrePrincipal }]}>{sinLeer}</Text>
        </View>
      )}
    </View>
  );
}

// ---------- Tarjeta de un aviso ----------

type TarjetaProps = {
  aviso: Aviso;
  sinLeer: boolean;
  indice: number;
  reducirMovimiento: boolean;
  alPresionar: () => void;
};

function TarjetaAviso({ aviso, sinLeer, indice, reducirMovimiento, alPresionar }: TarjetaProps) {
  const { colores } = useTema();

  // Color y fondo del icono según la gravedad
  let colorTipo = colores.acento;
  let fondoTipo = colores.tarjetaSuave;
  if (aviso.tipo === 'peligro') {
    colorTipo = colores.rojo;
    fondoTipo = colores.rojoFondo;
  }
  if (aviso.tipo === 'alerta') {
    colorTipo = colores.amarillo;
    fondoTipo = colores.amarilloFondo;
  }
  if (aviso.tipo === 'exito') {
    colorTipo = colores.verde;
    fondoTipo = colores.verdeFondo;
  }

  // Sin leer: borde del color del aviso y letra en negritas
  let colorBorde = colores.borde;
  let letraTexto = fuentes.media;
  if (sinLeer) {
    colorBorde = colorTipo;
    letraTexto = fuentes.negrita;
  }

  return (
    <Entrada indice={indice} reducirMovimiento={reducirMovimiento}>
      <Pressable
        onPress={alPresionar}
        accessibilityRole="button"
        accessibilityLabel={(sinLeer ? 'Sin leer. ' : '') + aviso.texto + ' ' + aviso.hora}
        style={({ pressed }) => [
          estilos.tarjeta,
          {
            backgroundColor: colores.tarjeta,
            borderColor: colorBorde,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        {/* Barra de gravedad (más tenue cuando ya se leyó) */}
        <View style={[estilos.barra, { backgroundColor: colorTipo, opacity: sinLeer ? 1 : 0.35 }]} />

        <View style={[estilos.circulo, { backgroundColor: fondoTipo }]}>
          <Text style={estilos.icono}>{aviso.icono}</Text>
        </View>

        <View style={estilos.textos}>
          <Text style={[estilos.texto, { fontFamily: letraTexto, color: colores.texto }]}>{aviso.texto}</Text>
          <Text style={[estilos.hora, { color: colores.textoSuave }]}>{aviso.hora}</Text>
        </View>

        {sinLeer && <View style={[estilos.punto, { backgroundColor: colorTipo }]} />}
      </Pressable>
    </Entrada>
  );
}

// ---------- Tarjeta grande de ventas ----------

type VentasProps = {
  pedidos: number;
  total: number;
  indice: number;
  reducirMovimiento: boolean;
};

function TarjetaVentas({ pedidos, total, indice, reducirMovimiento }: VentasProps) {
  const { colores } = useTema();

  let palabraPedidos = ' pedidos';
  if (pedidos === 1) {
    palabraPedidos = ' pedido';
  }

  return (
    <Entrada indice={indice} reducirMovimiento={reducirMovimiento}>
      <View
        accessible
        accessibilityLabel={
          pedidos > 0
            ? 'Ventas del turno: ' + pedidos + palabraPedidos + ' y ' + dinero(total)
            : 'Aún no hay ventas registradas en este turno'
        }
        style={[estilos.tarjetaVentas, { backgroundColor: colores.tarjetaSuave, borderColor: colores.borde }]}
      >
        <View style={[estilos.circuloVentas, { backgroundColor: colores.tarjeta }]} />

        <Text style={[estilos.etiquetaVentas, { color: colores.textoSuave }]}>📈 Ventas del turno</Text>

        {pedidos > 0 ? (
          <>
            <Text style={[estilos.montoVentas, { color: colores.acento }]}>{dinero(total)}</Text>
            <Text style={[estilos.detalleVentas, { color: colores.texto }]}>
              {pedidos + palabraPedidos + ' cobrados'}
            </Text>
          </>
        ) : (
          <Text style={[estilos.detalleVentas, { color: colores.texto }]}>
            Aún no hay ventas registradas en este turno.
          </Text>
        )}
      </View>
    </Entrada>
  );
}

// ---------- Pantalla ----------

export default function NotificacionesScreen() {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { elegir } = useDiseno();
  const { items } = useInventario();
  const { buscarProducto } = useProductos();
  const { ventas, cajaCerrada, fechaCorte } = usePedido();

  // Ids de los avisos ya leídos
  const [leidas, setLeidas] = useState<string[]>([]);

  // En laptop: Inventario a la izquierda, el resto a la derecha
  const esLaptop = elegir(0, 0, 1) === 1;
  const reducir = ajustes.reducirMovimiento;

  const marcarLeido = (id: string) => {
    if (!leidas.includes(id)) {
      setLeidas([...leidas, id]);
    }
  };

  // ----- Avisos de inventario: los de menos piezas primero -----
  const avisosInventario: Aviso[] = [];
  const ordenados = [...items].sort((a, b) => a.stock - b.stock);

  ordenados.forEach((item) => {
    const producto = buscarProducto(item.productoId);
    if (producto === undefined) {
      return;
    }

    const estado = estadoDeStock(item.stock);

    if (estado === 'agotado') {
      avisosInventario.push({
        id: 'inv-' + item.productoId,
        icono: '🚨',
        texto: producto.nombre + ' está agotado.',
        hora: 'Ahora',
        tipo: 'peligro',
      });
    } else if (estado === 'critico') {
      avisosInventario.push({
        id: 'inv-' + item.productoId,
        icono: '🚨',
        texto: 'El stock de ' + producto.nombre + ' está por debajo del mínimo crítico.',
        hora: 'Ahora',
        tipo: 'peligro',
      });
    } else if (estado === 'bajo') {
      avisosInventario.push({
        id: 'inv-' + item.productoId,
        icono: '⚠️',
        texto: producto.nombre + ' tiene stock bajo (' + item.stock + ' unidades restantes).',
        hora: 'Ahora',
        tipo: 'alerta',
      });
    }
  });

  const avisosVisibles = avisosInventario.slice(0, MAXIMO_INVENTARIO);
  const avisosOcultos = avisosInventario.length - avisosVisibles.length;

  // ----- Ventas: salen de las ventas reales -----
  const m = calcularMetricas(ventas);

  // ----- Aviso de caja: cambia cuando ya se hizo el corte Z -----
  let avisoCaja: Aviso = {
    id: 'caja-cierre',
    icono: '🔒',
    texto: 'Atención: Recuerda realizar el cierre de caja del turno.',
    hora: 'Hoy',
    tipo: 'info',
  };
  if (cajaCerrada && fechaCorte) {
    avisoCaja = {
      id: 'caja-corte',
      icono: '✅',
      texto: 'El corte Z de la caja ya se realizó.',
      hora: fechaTicket(fechaCorte),
      tipo: 'exito',
    };
  }

  // ----- Conteo de avisos sin leer -----
  const estaSinLeer = (id: string) => !leidas.includes(id);

  let sinLeerInventario = 0;
  avisosVisibles.forEach((aviso) => {
    if (estaSinLeer(aviso.id)) {
      sinLeerInventario = sinLeerInventario + 1;
    }
  });
  let sinLeerCaja = 0;
  if (estaSinLeer(avisoCaja.id)) {
    sinLeerCaja = 1;
  }
  const sinLeerTotal = sinLeerInventario + sinLeerCaja;

  // Marca como leídos todos los avisos que se ven en pantalla
  const marcarTodo = () => {
    const ids = avisosVisibles.map((aviso) => aviso.id);
    ids.push(avisoCaja.id);
    setLeidas([...leidas, ...ids.filter((id) => !leidas.includes(id))]);
  };

  // Texto debajo del título
  let textoResumen = 'Todo al día';
  if (sinLeerTotal === 1) {
    textoResumen = '1 aviso sin leer';
  }
  if (sinLeerTotal > 1) {
    textoResumen = sinLeerTotal + ' avisos sin leer';
  }

  // ----- Columna de inventario -----
  const columnaInventario = (
    <View style={estilos.columna}>
      <TituloSeccion texto="INVENTARIO" sinLeer={sinLeerInventario} />

      {avisosVisibles.length === 0 && (
        <Entrada indice={1} reducirMovimiento={reducir}>
          <View style={[estilos.todoBien, { backgroundColor: colores.verdeFondo }]}>
            <Text style={estilos.icono}>✅</Text>
            <Text style={[estilos.textoTodoBien, { color: colores.verde }]}>
              Todo en orden. Sin alertas de inventario.
            </Text>
          </View>
        </Entrada>
      )}

      {avisosVisibles.map((aviso, indice) => (
        <TarjetaAviso
          key={aviso.id}
          aviso={aviso}
          sinLeer={estaSinLeer(aviso.id)}
          indice={indice + 1}
          reducirMovimiento={reducir}
          alPresionar={() => marcarLeido(aviso.id)}
        />
      ))}

      {avisosOcultos > 0 && (
        <Text style={[estilos.vacio, { color: colores.textoSuave }]}>
          + {avisosOcultos} alertas más. Revisa la pestaña Inventario.
        </Text>
      )}
    </View>
  );

  // ----- Columna de ventas y caja -----
  const columnaResto = (
    <View style={estilos.columna}>
      <TituloSeccion texto="VENTAS Y MÉTRICAS" sinLeer={0} />
      <TarjetaVentas pedidos={m.pedidos} total={m.total} indice={2} reducirMovimiento={reducir} />

      <View style={estilos.separador} />

      <TituloSeccion texto="CAJA Y TURNOS" sinLeer={sinLeerCaja} />
      <TarjetaAviso
        aviso={avisoCaja}
        sinLeer={estaSinLeer(avisoCaja.id)}
        indice={3}
        reducirMovimiento={reducir}
        alPresionar={() => marcarLeido(avisoCaja.id)}
      />
    </View>
  );

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <ScrollView contentContainerStyle={estilos.contenido}>
        {/* Encabezado */}
        <View style={estilos.encabezado}>
          <View style={estilos.textosEncabezado}>
            <Text style={[estilos.titulo, { color: colores.texto }]}>Notificaciones</Text>
            <Text style={[estilos.subtitulo, { color: sinLeerTotal > 0 ? colores.acento : colores.textoSuave }]}>
              {textoResumen}
            </Text>
          </View>

          {sinLeerTotal > 0 && (
            <Pressable
              onPress={marcarTodo}
              accessibilityRole="button"
              accessibilityLabel="Marcar todos los avisos como leídos"
              style={({ pressed }) => [
                estilos.botonLeerTodo,
                { borderColor: colores.borde, backgroundColor: colores.tarjeta, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <Text style={[estilos.textoLeerTodo, { color: colores.texto }]}>✓ Leer todo</Text>
            </Pressable>
          )}
        </View>

        {/* Secciones */}
        {esLaptop ? (
          <View style={estilos.filaLaptop}>
            <View style={estilos.ladoInventario}>{columnaInventario}</View>
            <View style={estilos.ladoResto}>{columnaResto}</View>
          </View>
        ) : (
          <>
            {columnaInventario}
            {columnaResto}
          </>
        )}
      </ScrollView>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  contenido: {
    padding: 20,
    gap: 12,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  textosEncabezado: {
    flex: 1,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 30,
  },
  subtitulo: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
    marginTop: 2,
  },
  botonLeerTodo: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
  },
  textoLeerTodo: {
    fontFamily: fuentes.seminegrita,
    fontSize: 14,
  },
  filaLaptop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  ladoInventario: {
    flex: 1.3,
  },
  ladoResto: {
    flex: 1,
  },
  columna: {
    gap: 12,
  },
  separador: {
    height: 6,
  },
  filaSeccion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  seccion: {
    fontFamily: fuentes.negrita,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  contador: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoContador: {
    fontFamily: fuentes.negrita,
    fontSize: 12,
  },
  vacio: {
    fontFamily: fuentes.normal,
    fontSize: 14,
  },
  todoBien: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 20,
  },
  textoTodoBien: {
    flex: 1,
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 76,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 10,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  barra: {
    alignSelf: 'stretch',
    width: 4,
    borderRadius: 2,
  },
  circulo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icono: {
    fontSize: 24,
  },
  textos: {
    flex: 1,
  },
  texto: {
    fontSize: 16,
    lineHeight: 22,
  },
  hora: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 4,
  },
  punto: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  tarjetaVentas: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    gap: 4,
  },
  circuloVentas: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -60,
    right: -40,
    opacity: 0.5,
  },
  etiquetaVentas: {
    fontFamily: fuentes.seminegrita,
    fontSize: 14,
  },
  montoVentas: {
    fontFamily: fuentes.titulo,
    fontSize: 38,
    marginTop: 4,
  },
  detalleVentas: {
    fontFamily: fuentes.seminegrita,
    fontSize: 16,
    marginTop: 2,
  },
});