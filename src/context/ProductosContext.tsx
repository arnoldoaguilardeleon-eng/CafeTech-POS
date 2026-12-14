// LOS PRODUCTOS
//
// El menú vive en Supabase (tabla "productos"). Aquí se lee al abrir la app
// y se agregan, editan y eliminan productos (CRUD).
// Si no hay conexión, se usa el menú de respaldo de data/productos.ts.
// Uso: const { productos, agregarProducto } = useProductos();

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Extra, Producto, productos as productosRespaldo } from '../data/productos';

// Los datos de un producto (el id lo calcula el contexto al crear)
export type DatosProducto = {
  categoriaId: string;
  nombre: string;
  descripcion: string;
  detalle?: string;
  emoji: string;
  imagen?: string; // NUEVO: URL de la foto (opcional)
  precio: number;
  disponible: boolean;
  extras: Extra[];
};

const MENSAJE_SIN_CONEXION = 'No se pudo conectar con el servidor.';

// Los 5 más vendidos del dashboard (categoría "Más vendidos")
const idsMasVendidos = [
  'hamburguesa-clasica',
  'papas-fritas',
  'burrito-clasico',
  'refresco-600',
  'muffin-chocolate',
];

type ProductosCtx = {
  productos: Producto[];
  cargando: boolean;
  errorConexion: string;
  buscarProducto: (id: string) => Producto | undefined;
  productosDeCategoria: (categoriaId: string) => Producto[]; // solo los disponibles (menú del cajero)
  agregarProducto: (datos: DatosProducto) => Promise<{ error: string; id: string }>;
  editarProducto: (id: string, datos: DatosProducto) => Promise<string>; // '' si salió bien
  eliminarProducto: (id: string) => Promise<string>; // '' si salió bien
};

const ProductosContext = createContext<ProductosCtx | null>(null);

// Convierte una fila de la tabla en un Producto de la app
const deFila = (fila: any): Producto => {
  let detalle: string | undefined = undefined;
  if (fila.detalle !== null) {
    detalle = fila.detalle;
  }
  // La imagen es opcional: si viene vacía o null, queda sin imagen (se usa el emoji)
  let imagen: string | undefined = undefined;
  if (fila.imagen) {
    imagen = fila.imagen;
  }
  return {
    id: fila.id,
    categoriaId: fila.categoria_id,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    detalle: detalle,
    emoji: fila.emoji,
    imagen: imagen,
    precio: Number(fila.precio),
    disponible: fila.disponible,
    extras: fila.extras,
  };
};

// Convierte los datos de la app en una fila de la tabla
const aFila = (datos: DatosProducto) => {
  let detalle: string | null = null;
  if (datos.detalle && datos.detalle.trim() !== '') {
    detalle = datos.detalle.trim();
  }
  // NUEVO: si la URL está vacía se guarda null en la base de datos
  let imagen: string | null = null;
  if (datos.imagen && datos.imagen.trim() !== '') {
    imagen = datos.imagen.trim();
  }
  return {
    categoria_id: datos.categoriaId,
    nombre: datos.nombre,
    descripcion: datos.descripcion,
    detalle: detalle,
    emoji: datos.emoji,
    imagen: imagen,
    precio: datos.precio,
    disponible: datos.disponible,
    extras: datos.extras,
  };
};

// Convierte "Café con leche" en "cafe-con-leche" (sirve como id)
export const crearSlug = (texto: string): string => {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export function ProductosProvider({ children }: { children: React.ReactNode }) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorConexion, setErrorConexion] = useState('');

  // Al abrir la app: leer los productos de Supabase
  useEffect(() => {
    const cargarProductos = async () => {
      const respuesta = await supabase.from('productos').select('*').order('nombre');
      if (respuesta.error !== null) {
        setProductos(productosRespaldo);
        setErrorConexion(MENSAJE_SIN_CONEXION);
      } else {
        setProductos(respuesta.data.map(deFila));
        setErrorConexion('');
      }
      setCargando(false);
    };
    cargarProductos();
  }, []);

  const buscarProducto = (id: string): Producto | undefined => {
    return productos.find((p) => p.id === id);
  };

  // Productos que ve el cajero en una categoría (los no disponibles no salen)
  const productosDeCategoria = (categoriaId: string): Producto[] => {
    const disponibles = productos.filter((p) => p.disponible);
    if (categoriaId === 'masvendidos') {
      return disponibles.filter((p) => idsMasVendidos.includes(p.id));
    }
    return disponibles.filter((p) => p.categoriaId === categoriaId);
  };

  // CREATE
  const agregarProducto = async (datos: DatosProducto): Promise<{ error: string; id: string }> => {
    // El id sale del nombre; si ya existe, se le pone un número
    let id = crearSlug(datos.nombre);
    let numero = 2;
    while (productos.some((p) => p.id === id)) {
      id = crearSlug(datos.nombre) + '-' + numero;
      numero = numero + 1;
    }

    const respuesta = await supabase
      .from('productos')
      .insert({ id: id, ...aFila(datos) })
      .select()
      .single();

    if (respuesta.error !== null) {
      return { error: 'No se pudo guardar el producto. Revisa tu conexión.', id: '' };
    }

    setProductos([...productos, deFila(respuesta.data)]);
    return { error: '', id: id };
  };

  // UPDATE
  const editarProducto = async (id: string, datos: DatosProducto): Promise<string> => {
    const respuesta = await supabase
      .from('productos')
      .update(aFila(datos))
      .eq('id', id)
      .select()
      .single();

    if (respuesta.error !== null) {
      return 'No se pudo actualizar el producto. Revisa tu conexión.';
    }

    const actualizado = deFila(respuesta.data);
    setProductos(productos.map((p) => (p.id === id ? actualizado : p)));
    return '';
  };

  // DELETE
  const eliminarProducto = async (id: string): Promise<string> => {
    const respuesta = await supabase.from('productos').delete().eq('id', id);

    if (respuesta.error !== null) {
      return 'No se pudo eliminar el producto. Revisa tu conexión.';
    }

    setProductos(productos.filter((p) => p.id !== id));
    return '';
  };

  return (
    <ProductosContext.Provider
      value={{
        productos,
        cargando,
        errorConexion,
        buscarProducto,
        productosDeCategoria,
        agregarProducto,
        editarProducto,
        eliminarProducto,
      }}
    >
      {children}
    </ProductosContext.Provider>
  );
}

export function useProductos(): ProductosCtx {
  return useContext(ProductosContext) as ProductosCtx;
}