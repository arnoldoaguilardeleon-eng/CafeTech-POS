// EL INVENTARIO
//
// Cuántas piezas hay de cada producto. Las piezas viven en Supabase (tabla "inventario"),
// así que son las mismas en todos los aparatos.
// Para vender o ajustar se usa la función cambiar_stock de la base de datos,
// que resta o suma directamente y devuelve lo que quedó (así dos cajas no se pisan).
// Una copia se guarda en AsyncStorage (cafetech_inventario) por si no hay conexión al abrir.
// Cada cierto tiempo se vuelve a leer la nube para ver lo que cambió en otros aparatos.
// Uso: const { stockDe, ajustarStock, descontarVenta } = useInventario();

import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { inventarioInicial, ItemInventario } from '../data/inventario';
import { useProductos } from './ProductosContext';

const CLAVE_INVENTARIO = 'cafetech_inventario';

// Cada cuántos milisegundos se vuelve a leer la nube (0 = nunca)
const INTERVALO_ACTUALIZAR = 15000;

// Lo que se vendió de un producto
type Vendido = { productoId: string; cantidad: number };

type InventarioCtx = {
  items: ItemInventario[];
  establecerStock: (productoId: string, cantidad: number) => void;
  stockDe: (productoId: string) => number;
  ajustarStock: (productoId: string, cambio: number) => void;
  descontarVenta: (vendidos: Vendido[]) => void;
  agregarItem: (productoId: string, stock: number) => void;
  quitarItem: (productoId: string) => void;
};

const InventarioContext = createContext<InventarioCtx | null>(null);

export function InventarioProvider({ children }: { children: React.ReactNode }) {
  const { productos, cargando } = useProductos();

  const [items, setItems] = useState<ItemInventario[]>([]);
  const [cargaOk, setCargaOk] = useState(false); // true cuando ya se leyó la nube

  // Lee el inventario de Supabase. Devuelve true si salió bien.
  const cargarDeNube = async (): Promise<boolean> => {
    const respuesta = await supabase.from('inventario').select('producto_id, stock');
    if (respuesta.error !== null) {
      return false;
    }

    const filas: ItemInventario[] = respuesta.data.map((fila: any) => ({
      productoId: fila.producto_id,
      stock: fila.stock,
    }));
    setItems(filas);
    setCargaOk(true);
    AsyncStorage.setItem(CLAVE_INVENTARIO, JSON.stringify(filas)).catch(() => {});
    return true;
  };

  // Al abrir la app: leer la nube. Si no hay conexión, se usa la copia guardada.
  useEffect(() => {
    const iniciar = async () => {
      const salioBien = await cargarDeNube();
      if (!salioBien) {
        let copia: ItemInventario[] = inventarioInicial;
        try {
          const texto = await AsyncStorage.getItem(CLAVE_INVENTARIO);
          if (texto !== null) {
            copia = JSON.parse(texto);
          }
        } catch (error) {
          // Si falla la lectura, se queda el inventario inicial
        }
        setItems(copia);
      }
    };
    iniciar();

    // Volver a leer la nube cada cierto tiempo
    let temporizador: ReturnType<typeof setInterval> | null = null;
    if (INTERVALO_ACTUALIZAR > 0) {
      temporizador = setInterval(() => {
        cargarDeNube();
      }, INTERVALO_ACTUALIZAR);
    }
    return () => {
      if (temporizador !== null) {
        clearInterval(temporizador);
      }
    };
  }, []);

  // Si hay un producto del menú sin fila de inventario, se crea con 0 piezas
  useEffect(() => {
    if (!cargaOk || cargando) {
      return;
    }

    const faltantes = productos.filter((p) => !items.some((i) => i.productoId === p.id));
    if (faltantes.length === 0) {
      return;
    }

    setItems((actuales) => [...actuales, ...faltantes.map((p) => ({ productoId: p.id, stock: 0 }))]);
    supabase
      .from('inventario')
      .upsert(
        faltantes.map((p) => ({ producto_id: p.id, stock: 0 })),
        { onConflict: 'producto_id', ignoreDuplicates: true }
      )
      .then(() => {});
  }, [productos, items, cargaOk, cargando]);

  // Suma o resta piezas en la nube y deja en pantalla la cantidad que quedó
  const cambiarEnNube = async (productoId: string, cambio: number) => {
    const respuesta = await supabase.rpc('cambiar_stock', { p_id: productoId, p_cambio: cambio });
    if (respuesta.error === null && typeof respuesta.data === 'number') {
      const stockFinal = respuesta.data as number;
      setItems((actuales) =>
        actuales.map((i) => (i.productoId === productoId ? { ...i, stock: stockFinal } : i))
      );
    }
  };

  // Cuántas piezas hay de un producto (si no está en la lista, 0)
  const stockDe = (productoId: string): number => {
    const item = items.find((i) => i.productoId === productoId);
    if (item === undefined) {
      return 0;
    }
    return item.stock;
  };

  // Sube o baja las piezas de un producto (nunca menos de 0)
  const ajustarStock = (productoId: string, cambio: number) => {
    // Primero se ve el cambio en pantalla, luego se confirma con la nube
    setItems((actuales) =>
      actuales.map((item) => {
        if (item.productoId !== productoId) {
          return item;
        }
        let nuevoStock = item.stock + cambio;
        if (nuevoStock < 0) {
          nuevoStock = 0;
        }
        return { ...item, stock: nuevoStock };
      })
    );
    cambiarEnNube(productoId, cambio);
  };

  // Fija las piezas de un producto en una cantidad exacta (nunca menos de 0)
  const establecerStock = (productoId: string, cantidad: number) => {
    let nuevoStock = cantidad;
    if (nuevoStock < 0) {
      nuevoStock = 0;
    }
    setItems((actuales) =>
      actuales.map((i) => (i.productoId === productoId ? { ...i, stock: nuevoStock } : i))
    );
    supabase
      .from('inventario')
      .update({ stock: nuevoStock })
      .eq('producto_id', productoId)
      .then(() => {});
  };

  // Resta del inventario lo que se vendió
  const descontarVenta = (vendidos: Vendido[]) => {
    // Sumamos lo vendido de cada producto (puede venir repetido con distintos extras)
    const totales: { [productoId: string]: number } = {};
    vendidos.forEach((vendido) => {
      if (totales[vendido.productoId] === undefined) {
        totales[vendido.productoId] = 0;
      }
      totales[vendido.productoId] = totales[vendido.productoId] + vendido.cantidad;
    });

    // Se ve el cambio en pantalla
    setItems((actuales) =>
      actuales.map((item) => {
        const piezasVendidas = totales[item.productoId];
        if (piezasVendidas === undefined) {
          return item;
        }
        let nuevoStock = item.stock - piezasVendidas;
        if (nuevoStock < 0) {
          nuevoStock = 0;
        }
        return { ...item, stock: nuevoStock };
      })
    );

    // Y se descuenta en la nube
    Object.keys(totales).forEach((productoId) => {
      cambiarEnNube(productoId, -totales[productoId]);
    });
  };

  // Fija las piezas iniciales de un producto nuevo (lo crea si no existía)
  const agregarItem = (productoId: string, stock: number) => {
    setItems((actuales) => {
      const yaExiste = actuales.some((i) => i.productoId === productoId);
      if (yaExiste) {
        return actuales.map((i) => (i.productoId === productoId ? { ...i, stock: stock } : i));
      }
      return [...actuales, { productoId: productoId, stock: stock }];
    });
    supabase
      .from('inventario')
      .upsert({ producto_id: productoId, stock: stock }, { onConflict: 'producto_id' })
      .then(() => {});
  };

  // Quita un producto del inventario (cuando se elimina del menú)
  const quitarItem = (productoId: string) => {
    setItems((actuales) => actuales.filter((i) => i.productoId !== productoId));
    supabase
      .from('inventario')
      .delete()
      .eq('producto_id', productoId)
      .then(() => {});
  };

  return (
    <InventarioContext.Provider
      value={{ items, stockDe, ajustarStock, descontarVenta, agregarItem, quitarItem, establecerStock }}
    >
      {children}
    </InventarioContext.Provider>
  );
}

export function useInventario(): InventarioCtx {
  return useContext(InventarioContext) as InventarioCtx;
}