// EL PEDIDO Y LA CAJA
//
// Guarda los productos que el cajero va agregando y calcula subtotal, IVA y total.
// Respeta el inventario: no deja pedir más piezas de las que hay,
// y al cobrar descuenta las piezas vendidas del inventario.
//
// Las ventas cobradas y el estado de la caja viven en Supabase (tablas "ventas" y "caja"),
// así el Dashboard y el Cierre de caja muestran lo mismo en todos los dispositivos.
// Se vuelven a leer cada 15 segundos.
// Si al cobrar no hay conexión, la venta se guarda en el dispositivo como "pendiente"
// y se envía sola en cuanto vuelva el internet.
// El pedido que se está armando (el carrito) sí es de cada dispositivo (AsyncStorage).
// Uso: const { items, total, agregarProducto } = usePedido();

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { Extra, Producto } from '../data/productos';
import { redondear } from '../utils/formato';
import { useInventario } from './InventarioContext';

const TASA_IVA = 0.16;

// Cada cuántos milisegundos se vuelve a leer Supabase
const INTERVALO_LECTURA = 15000;

// Claves de AsyncStorage
const CLAVE_CACHE_VENTAS = 'cafetech_ventas_cache'; // última lista leída del servidor
const CLAVE_PENDIENTES = 'cafetech_ventas_pendientes'; // ventas que aún no se pudieron enviar
const CLAVE_CAJA = 'cafetech_caja';
const CLAVE_PEDIDO = 'cafetech_pedido';

// Un renglón del pedido
export type ItemPedido = {
  id: string; // producto + extras (dos hamburguesas con distintos extras son renglones distintos)
  productoId: string; // el producto, para descontarlo del inventario
  nombre: string;
  emoji: string;
  imagen?: string; // URL de la foto (opcional)
  precioUnitario: number; // precio de una pieza, ya con extras
  extras: string[]; // nombres de los extras elegidos
  cantidad: number;
};

// Una venta ya cobrada (para el ticket y las métricas)
export type Venta = {
  numero: number;
  fecha: Date;
  items: ItemPedido[];
  subtotal: number;
  iva: number;
  total: number;
  metodo: 'efectivo' | 'tarjeta';
  recibido: number;
};

type PedidoCtx = {
  items: ItemPedido[];
  subtotal: number;
  iva: number;
  total: number;
  numeroPedido: number;
  ultimaVenta: Venta | null;
  ventas: Venta[]; // todas las ventas cobradas (las del servidor y las pendientes)
  cajaCerrada: boolean;
  fechaCorte: Date | null; // cuándo se hizo el corte Z
  cantidadEnPedido: (productoId: string) => number;
  agregarProducto: (producto: Producto, extras: Extra[], cantidad: number) => void;
  cambiarCantidad: (id: string, cambio: number) => void;
  quitarItem: (id: string) => void;
  registrarVenta: (metodo: 'efectivo' | 'tarjeta', recibido: number) => void;
  cerrarCaja: () => void;
  abrirCaja: () => void;
};

const PedidoContext = createContext<PedidoCtx | null>(null);

// Al guardar en el dispositivo, las fechas se vuelven texto. Esta función las regresa a Date.
const revivirVenta = (venta: Venta): Venta => {
  return { ...venta, fecha: new Date(venta.fecha) };
};

// Una fila de la tabla "ventas" → una Venta de la app
const filaAVenta = (fila: any): Venta => {
  return {
    numero: fila.numero,
    fecha: new Date(fila.fecha),
    items: fila.items,
    subtotal: Number(fila.subtotal),
    iva: Number(fila.iva),
    total: Number(fila.total),
    metodo: fila.metodo,
    recibido: Number(fila.recibido),
  };
};

// Una Venta de la app → una fila para la tabla "ventas"
const ventaAFila = (venta: Venta) => {
  return {
    numero: venta.numero,
    fecha: venta.fecha.toISOString(),
    items: venta.items,
    subtotal: venta.subtotal,
    iva: venta.iva,
    total: venta.total,
    metodo: venta.metodo,
    recibido: venta.recibido,
  };
};

// Identifica una venta pendiente (número + momento exacto)
const claveVenta = (venta: Venta): string => {
  return venta.numero + '|' + venta.fecha.getTime();
};

export function PedidoProvider({ children }: { children: React.ReactNode }) {
  const { stockDe, descontarVenta } = useInventario();

  const [items, setItems] = useState<ItemPedido[]>([]);
  const [ultimaVenta, setUltimaVenta] = useState<Venta | null>(null);
  const [ventasServidor, setVentasServidor] = useState<Venta[]>([]);
  const [pendientes, setPendientes] = useState<Venta[]>([]);
  const [cajaCerrada, setCajaCerrada] = useState(false);
  const [fechaCorte, setFechaCorte] = useState<Date | null>(null);
  const [cargado, setCargado] = useState(false); // true cuando ya se leyó lo guardado

  // Espejos para poder leer el valor actual dentro de funciones async
  const pendientesRef = useRef<Venta[]>([]);
  const enviandoRef = useRef(false); // true mientras se envían ventas pendientes
  const escribiendoCajaRef = useRef(false); // true mientras se guarda el estado de la caja

  // Todas las ventas: las del servidor más las que aún están pendientes de enviar
  const ventas = [...ventasServidor, ...pendientes];

  // El siguiente número de pedido = el número más alto que existe + 1
  let numeroPedido = 1;
  ventas.forEach((venta) => {
    if (venta.numero >= numeroPedido) {
      numeroPedido = venta.numero + 1;
    }
  });

  // ----- Pendientes: se guardan en el dispositivo por si se cierra la app -----
  const guardarPendientes = (lista: Venta[]) => {
    pendientesRef.current = lista;
    setPendientes(lista);
    AsyncStorage.setItem(CLAVE_PENDIENTES, JSON.stringify(lista)).catch(() => {});
  };

  // ----- Enviar a Supabase las ventas que quedaron pendientes -----
  const enviarPendientes = async () => {
    if (enviandoRef.current) {
      return;
    }
    enviandoRef.current = true;

    try {
      const lista = [...pendientesRef.current];
      for (const venta of lista) {
        const respuesta = await supabase.from('ventas').insert(ventaAFila(venta));
        if (respuesta.error) {
          break; // sin conexión: se intenta de nuevo en la siguiente lectura
        }
        guardarPendientes(pendientesRef.current.filter((p) => claveVenta(p) !== claveVenta(venta)));
      }
    } catch (error) {
      // Si falla el envío, las ventas siguen guardadas como pendientes
    }

    enviandoRef.current = false;
  };

  // ----- Leer de Supabase las ventas y el estado de la caja -----
  const refrescar = async () => {
    await enviarPendientes();

    try {
      const respuestaVentas = await supabase.from('ventas').select('*').order('numero', { ascending: true });
      if (!respuestaVentas.error && respuestaVentas.data) {
        const lista = respuestaVentas.data.map(filaAVenta);
        setVentasServidor(lista);
        AsyncStorage.setItem(CLAVE_CACHE_VENTAS, JSON.stringify(lista)).catch(() => {});
      }

      // Si se está guardando un cambio de caja, no se pisa con lo que había antes
      if (!escribiendoCajaRef.current) {
        const respuestaCaja = await supabase.from('caja').select('*').eq('id', 1);
        if (!respuestaCaja.error && respuestaCaja.data && respuestaCaja.data.length > 0) {
          const fila = respuestaCaja.data[0];
          setCajaCerrada(fila.cerrada);
          if (fila.fecha_corte) {
            setFechaCorte(new Date(fila.fecha_corte));
          } else {
            setFechaCorte(null);
          }
          AsyncStorage.setItem(
            CLAVE_CAJA,
            JSON.stringify({ cajaCerrada: fila.cerrada, fechaCorte: fila.fecha_corte })
          ).catch(() => {});
        }
      }
    } catch (error) {
      // Sin conexión: se queda lo último que se leyó
    }
  };

  // ----- Al abrir la app: leer lo guardado en el dispositivo y luego lo de Supabase -----
  useEffect(() => {
    const leer = async () => {
      try {
        const textoCache = await AsyncStorage.getItem(CLAVE_CACHE_VENTAS);
        if (textoCache !== null) {
          setVentasServidor(JSON.parse(textoCache).map(revivirVenta));
        }

        const textoPendientes = await AsyncStorage.getItem(CLAVE_PENDIENTES);
        if (textoPendientes !== null) {
          const lista = JSON.parse(textoPendientes).map(revivirVenta);
          pendientesRef.current = lista;
          setPendientes(lista);
        }

        const textoCaja = await AsyncStorage.getItem(CLAVE_CAJA);
        if (textoCaja !== null) {
          const datos = JSON.parse(textoCaja);
          setCajaCerrada(datos.cajaCerrada);
          if (datos.fechaCorte) {
            setFechaCorte(new Date(datos.fechaCorte));
          }
        }

        const textoPedido = await AsyncStorage.getItem(CLAVE_PEDIDO);
        if (textoPedido !== null) {
          setItems(JSON.parse(textoPedido));
        }
      } catch (error) {
        // Si falla la lectura, la app empieza con los valores iniciales
      }
      setCargado(true);
      refrescar();
    };
    leer();

    // Cada 15 segundos se vuelve a leer, para ver lo que cobraron otros dispositivos
    const temporizador = setInterval(refrescar, INTERVALO_LECTURA);
    return () => clearInterval(temporizador);
  }, []);

  // ----- Guardar el pedido en curso cada vez que cambia (solo después de haber leído) -----
  useEffect(() => {
    if (!cargado) {
      return;
    }
    AsyncStorage.setItem(CLAVE_PEDIDO, JSON.stringify(items)).catch(() => {});
  }, [items, cargado]);

  // ----- Totales (se calculan cada vez que cambia el pedido) -----
  let subtotal = 0;
  items.forEach((item) => {
    subtotal = subtotal + item.precioUnitario * item.cantidad;
  });
  subtotal = redondear(subtotal);
  const iva = redondear(subtotal * TASA_IVA);
  const total = redondear(subtotal + iva);

  // ----- Cuántas piezas de un producto ya están en el pedido (con cualquier extra) -----
  const cantidadEnPedido = (productoId: string): number => {
    let suma = 0;
    items.forEach((item) => {
      if (item.productoId === productoId) {
        suma = suma + item.cantidad;
      }
    });
    return suma;
  };

  // ----- Agregar un producto -----
  const agregarProducto = (producto: Producto, extras: Extra[], cantidad: number) => {
    // Solo se pueden agregar las piezas que quedan en el inventario
    const disponibles = stockDe(producto.id) - cantidadEnPedido(producto.id);
    if (disponibles <= 0) {
      return;
    }

    let cantidadFinal = cantidad;
    if (cantidadFinal > disponibles) {
      cantidadFinal = disponibles;
    }

    const idsExtras = extras.map((e) => e.id).sort().join(',');
    const id = producto.id + '|' + idsExtras;

    let precioUnitario = producto.precio;
    extras.forEach((extra) => {
      precioUnitario = precioUnitario + extra.precio;
    });

    const existente = items.find((i) => i.id === id);

    if (existente) {
      // Ya estaba en el pedido: solo sumamos la cantidad
      setItems(items.map((i) => (i.id === id ? { ...i, cantidad: i.cantidad + cantidadFinal } : i)));
    } else {
      const nuevo: ItemPedido = {
        id: id,
        productoId: producto.id,
        nombre: producto.nombre,
        emoji: producto.emoji,
        imagen: producto.imagen,
        precioUnitario: precioUnitario,
        extras: extras.map((e) => e.nombre),
        cantidad: cantidadFinal,
      };
      setItems([...items, nuevo]);
    }
  };

  // ----- Subir o bajar la cantidad (mínimo 1, máximo lo que hay en inventario) -----
  const cambiarCantidad = (id: string, cambio: number) => {
    const item = items.find((i) => i.id === id);
    if (item === undefined) {
      return;
    }

    // No se pueden pedir más piezas de las que hay
    const disponibles = stockDe(item.productoId) - cantidadEnPedido(item.productoId);
    if (cambio > 0 && disponibles <= 0) {
      return;
    }

    setItems(
      items.map((i) => {
        if (i.id !== id) {
          return i;
        }
        let nuevaCantidad = i.cantidad + cambio;
        if (nuevaCantidad < 1) {
          nuevaCantidad = 1;
        }
        return { ...i, cantidad: nuevaCantidad };
      })
    );
  };

  // ----- Quitar un renglón -----
  const quitarItem = (id: string) => {
    setItems(items.filter((i) => i.id !== id));
  };

  // ----- Cobrar: descuenta del inventario, guarda la venta, vacía el pedido y pasa al siguiente número -----
  const registrarVenta = (metodo: 'efectivo' | 'tarjeta', recibido: number) => {
    // Las piezas vendidas se restan del inventario
    descontarVenta(items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })));

    const venta: Venta = {
      numero: numeroPedido,
      fecha: new Date(),
      items: items,
      subtotal: subtotal,
      iva: iva,
      total: total,
      metodo: metodo,
      recibido: recibido,
    };

    setUltimaVenta(venta);
    setItems([]);

    // La venta queda como pendiente y se envía a Supabase enseguida
    guardarPendientes([...pendientesRef.current, venta]);
    refrescar();
  };

  // ----- Guardar el estado de la caja (en pantalla, en el dispositivo y en Supabase) -----
  const guardarCaja = async (cerrada: boolean, fecha: Date | null) => {
    setCajaCerrada(cerrada);
    setFechaCorte(fecha);

    let textoFecha: string | null = null;
    if (fecha !== null) {
      textoFecha = fecha.toISOString();
    }
    AsyncStorage.setItem(CLAVE_CAJA, JSON.stringify({ cajaCerrada: cerrada, fechaCorte: textoFecha })).catch(
      () => {}
    );

    escribiendoCajaRef.current = true;
    try {
      await supabase.from('caja').update({ cerrada: cerrada, fecha_corte: textoFecha }).eq('id', 1);
    } catch (error) {
      // Sin conexión: la siguiente lectura mostrará lo que tenga el servidor
    }
    escribiendoCajaRef.current = false;
  };

  // ----- Corte Z: se cierra la caja y el punto de venta del cajero se bloquea -----
  const cerrarCaja = () => {
    guardarCaja(true, new Date());
  };

  // ----- Inicio de la siguiente jornada: se desbloquea el punto de venta -----
  const abrirCaja = () => {
    guardarCaja(false, null);
  };

  return (
    <PedidoContext.Provider
      value={{
        items,
        subtotal,
        iva,
        total,
        numeroPedido,
        ultimaVenta,
        ventas,
        cajaCerrada,
        fechaCorte,
        cantidadEnPedido,
        agregarProducto,
        cambiarCantidad,
        quitarItem,
        registrarVenta,
        cerrarCaja,
        abrirCaja,
      }}
    >
      {children}
    </PedidoContext.Provider>
  );
}

export function usePedido(): PedidoCtx {
  return useContext(PedidoContext) as PedidoCtx;
}