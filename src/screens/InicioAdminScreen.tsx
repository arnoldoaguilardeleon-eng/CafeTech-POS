// PANTALLA "CIERRE DE CAJA" (Inicio del administrador)
//
// Muestra el resumen de cuentas del turno y permite hacer el corte Z.
// Al cerrar la caja, el punto de venta del cajero se bloquea hasta iniciar la siguiente jornada.
// Aquí también está la configuración y el botón de cerrar sesión,
// porque el administrador no tiene pestaña de Perfil.
//
// Diseño: una tarjeta grande con las ventas totales y una barra que reparte
// efectivo y tarjeta. Cada fila del resumen lleva una marca de color que coincide
// con la barra. Sin emojis. En laptop, el resumen va a la izquierda y las acciones
// (cerrar caja, configuración, cerrar sesión) a la derecha.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import LineaPunteada from '../components/LineaPunteada';
import ConfiguracionAdmin from '../components/ConfiguracionAdmin';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { usePedido } from '../context/PedidoContext';
import { calcularMetricas } from '../utils/metricas';
import { dinero, fechaTicket } from '../utils/formato';

// La fecha del corte usa letra de máquina de escribir
const letraTicket = Platform.OS === 'ios' ? 'Courier' : 'monospace';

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

// ---------- Una fila del resumen (marca de color, nombre, detalle y valor) ----------

type FilaProps = {
  colorMarca: string;
  etiqueta: string;
  detalle: string;
  valor: string;
};

function FilaResumen({ colorMarca, etiqueta, detalle, valor }: FilaProps) {
  const { colores } = useTema();

  return (
    <View style={estilos.filaResumen}>
      <View style={[estilos.marca, { backgroundColor: colorMarca }]} />

      <View style={estilos.textosFila}>
        <Text style={[estilos.etiquetaFila, { color: colores.texto }]}>{etiqueta}</Text>
        <Text style={[estilos.detalleFila, { color: colores.textoSuave }]}>{detalle}</Text>
      </View>

      <Text style={[estilos.valorFila, { color: colores.texto }]}>{valor}</Text>
    </View>
  );
}

// ---------- Pantalla ----------

type Props = { alCerrarSesion: () => void };

export default function InicioAdminScreen({ alCerrarSesion }: Props) {
  const { colores } = useTema();
  const { ajustes } = useAccesibilidad();
  const { elegir } = useDiseno();
  const { ventas, cajaCerrada, fechaCorte, cerrarCaja, abrirCaja } = usePedido();
  const [confirmando, setConfirmando] = useState(false); // true = pidió cerrar y falta confirmar

  // En laptop: resumen a la izquierda, acciones a la derecha
  const esLaptop = elegir(0, 0, 1) === 1;
  const reducir = ajustes.reducirMovimiento;

  const m = calcularMetricas(ventas);

  // Fecha del corte: la del cierre si ya se hizo, o la de ahora si todavía no
  let fecha = new Date();
  if (cajaCerrada && fechaCorte) {
    fecha = fechaCorte;
  }

  const confirmarCierre = () => {
    cerrarCaja();
    setConfirmando(false);
  };

  // Estado de la caja: punto de color y texto
  let textoEstado = 'Caja abierta';
  let fondoEstado = colores.verdeFondo;
  let colorEstado = colores.verde;
  if (cajaCerrada) {
    textoEstado = 'Caja cerrada';
    fondoEstado = colores.amarilloFondo;
    colorEstado = colores.amarillo;
  }

  // Cuánto representa cada forma de pago (sobre efectivo + tarjeta)
  const suma = m.efectivo + m.tarjeta;
  const hayVentas = suma > 0;

  let porcentajeEfectivo = 0;
  let porcentajeTarjeta = 0;
  if (hayVentas) {
    porcentajeEfectivo = Math.round((m.efectivo / suma) * 100);
    porcentajeTarjeta = 100 - porcentajeEfectivo;
  }

  // Ticket promedio = ventas totales entre pedidos
  let detallePedidos = 'Sin ventas todavía';
  if (m.pedidos > 0) {
    detallePedidos = 'Ticket promedio ' + dinero(m.total / m.pedidos);
  }

  // ----- Columna del resumen -----
  const columnaResumen = (
    <View style={estilos.columna}>
      <Entrada indice={0} reducirMovimiento={reducir}>
        <View style={[estilos.tarjetaHero, { backgroundColor: colores.tarjetaSuave, borderColor: colores.borde }]}>
          <View style={[estilos.circuloGrande, { backgroundColor: colores.tarjeta }]} />
          <View style={[estilos.circuloChico, { backgroundColor: colores.tarjeta }]} />

          <View style={estilos.filaHero}>
            <Text style={[estilos.etiquetaHero, { color: colores.textoSuave }]}>Ventas totales</Text>
            <View style={[estilos.chipEstado, { backgroundColor: fondoEstado }]}>
              <View style={[estilos.puntoEstado, { backgroundColor: colorEstado }]} />
              <Text style={[estilos.textoEstado, { color: colorEstado }]}>{textoEstado}</Text>
            </View>
          </View>

          <Text style={[estilos.montoHero, { color: colores.acento }]}>{dinero(m.total)}</Text>

          {/* Barra: efectivo (verde) y tarjeta (dorado) */}
          <View style={[estilos.barra, { backgroundColor: colores.tarjeta }]}>
            {hayVentas && <View style={{ flex: m.efectivo, backgroundColor: colores.verde }} />}
            {hayVentas && <View style={{ flex: m.tarjeta, backgroundColor: colores.acento }} />}
          </View>

          <View style={estilos.leyenda}>
            <View style={estilos.itemLeyenda}>
              <View style={[estilos.puntoLeyenda, { backgroundColor: colores.verde }]} />
              <Text style={[estilos.textoLeyenda, { color: colores.textoSuave }]}>Efectivo</Text>
            </View>
            <View style={estilos.itemLeyenda}>
              <View style={[estilos.puntoLeyenda, { backgroundColor: colores.acento }]} />
              <Text style={[estilos.textoLeyenda, { color: colores.textoSuave }]}>Tarjeta</Text>
            </View>
          </View>
        </View>
      </Entrada>

      <Entrada indice={1} reducirMovimiento={reducir}>
        <View style={[estilos.tarjeta, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
          <Text style={[estilos.tituloTarjeta, { color: colores.texto }]}>Resumen de Cuentas</Text>
          <LineaPunteada />

          <FilaResumen
            colorMarca={colores.verde}
            etiqueta="Efectivo en Caja"
            detalle={hayVentas ? porcentajeEfectivo + '% de las ventas' : 'Sin ventas todavía'}
            valor={dinero(m.efectivo)}
          />
          <FilaResumen
            colorMarca={colores.acento}
            etiqueta="Terminal Tarjetas"
            detalle={hayVentas ? porcentajeTarjeta + '% de las ventas' : 'Sin ventas todavía'}
            valor={dinero(m.tarjeta)}
          />
          <FilaResumen
            colorMarca={colores.textoSuave}
            etiqueta="Pedidos Procesados"
            detalle={detallePedidos}
            valor={String(m.pedidos)}
          />

          <LineaPunteada />
          <Text style={[estilos.etiquetaCorte, { color: colores.textoSuave }]}>FECHA Y HORA DE CORTE</Text>
          <Text style={[estilos.fechaCorte, { color: colores.texto }]}>
            {fechaTicket(fecha)} (Turno Completo)
          </Text>
        </View>
      </Entrada>
    </View>
  );

  // ----- Columna de acciones -----
  const columnaAcciones = (
    <View style={estilos.columna}>
      {/* Si la caja ya está cerrada */}
      {cajaCerrada && (
        <Entrada indice={2} reducirMovimiento={reducir}>
          <View style={[estilos.aviso, { backgroundColor: colores.verdeFondo }]}>
            <Text style={[estilos.tituloAviso, { color: colores.verde }]}>Corte Z generado</Text>
            <Text style={[estilos.textoAviso, { color: colores.verde }]}>
              El punto de venta quedó bloqueado. Los cajeros no pueden vender hasta iniciar la siguiente jornada.
            </Text>
          </View>
        </Entrada>
      )}

      {/* Si la caja sigue abierta: pregunta de confirmación */}
      {!cajaCerrada && (
        <Entrada indice={2} reducirMovimiento={reducir}>
          <View
            style={[
              estilos.aviso,
              {
                backgroundColor: colores.tarjetaSuave,
                borderColor: confirmando ? colores.acento : colores.tarjetaSuave,
                borderWidth: 2,
              },
            ]}
          >
            <Text style={[estilos.tituloAviso, { color: colores.texto }]}>¿Confirmar Cierre de Caja?</Text>
            <Text style={[estilos.textoAviso, { color: colores.textoSuave }]}>
              Una vez realizado el cierre, se generará el ticket de corte Z y se bloqueará el POS hasta el
              inicio de la siguiente jornada.
            </Text>
          </View>
        </Entrada>
      )}

      {/* Botones */}
      {cajaCerrada && <Boton texto="Iniciar nueva jornada" alPresionar={abrirCaja} />}

      {!cajaCerrada && !confirmando && (
        <Boton texto="Cerrar Caja (Corte Z)" alPresionar={() => setConfirmando(true)} />
      )}

      {!cajaCerrada && confirmando && (
        <View style={estilos.filaBotones}>
          <Boton texto="Sí, cerrar caja" alPresionar={confirmarCierre} />
          <Boton texto="Cancelar" variante="suave" alPresionar={() => setConfirmando(false)} />
        </View>
      )}

      {/* Configuración (tema y accesibilidad) */}
      <Entrada indice={3} reducirMovimiento={reducir}>
        <ConfiguracionAdmin />
      </Entrada>

      <Boton texto="Cerrar sesión" variante="suave" alPresionar={alCerrarSesion} />
    </View>
  );

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <ScrollView contentContainerStyle={estilos.contenido}>
        {/* Encabezado */}
        <View>
          <Text style={[estilos.titulo, { color: colores.texto }]}>Cierre de Caja</Text>
          <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>Corte diario y arqueo del turno</Text>
        </View>

        {esLaptop ? (
          <View style={estilos.filaLaptop}>
            <View style={estilos.ladoResumen}>{columnaResumen}</View>
            <View style={estilos.ladoAcciones}>{columnaAcciones}</View>
          </View>
        ) : (
          <>
            {columnaResumen}
            {columnaAcciones}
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
  filaLaptop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  ladoResumen: {
    flex: 1.3,
  },
  ladoAcciones: {
    flex: 1,
  },
  columna: {
    gap: 14,
  },
  tarjetaHero: {
    padding: 20,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    gap: 6,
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
  filaHero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  etiquetaHero: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  chipEstado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  puntoEstado: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  textoEstado: {
    fontFamily: fuentes.negrita,
    fontSize: 13,
  },
  montoHero: {
    fontFamily: fuentes.titulo,
    fontSize: 44,
  },
  barra: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 6,
  },
  leyenda: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 4,
  },
  itemLeyenda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  puntoLeyenda: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  textoLeyenda: {
    fontFamily: fuentes.seminegrita,
    fontSize: 13,
  },
  tarjeta: {
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
  },
  tituloTarjeta: {
    fontFamily: fuentes.titulo,
    fontSize: 22,
  },
  filaResumen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  marca: {
    width: 5,
    height: 40,
    borderRadius: 3,
  },
  textosFila: {
    flex: 1,
  },
  etiquetaFila: {
    fontFamily: fuentes.seminegrita,
    fontSize: 16,
  },
  detalleFila: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 1,
  },
  valorFila: {
    fontFamily: fuentes.titulo,
    fontSize: 22,
  },
  etiquetaCorte: {
    fontFamily: fuentes.negrita,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  fechaCorte: {
    fontFamily: letraTicket,
    fontSize: 14,
  },
  aviso: {
    padding: 16,
    borderRadius: 20,
    gap: 6,
  },
  tituloAviso: {
    fontFamily: fuentes.negrita,
    fontSize: 17,
  },
  textoAviso: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    lineHeight: 22,
  },
  filaBotones: {
    gap: 10,
  },
});