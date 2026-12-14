// INVENTARIO INICIAL
//
// Cuántas piezas hay de cada producto. El "productoId" es el mismo de productos.ts.
// El orden de esta lista es el orden en que se ve en la pantalla Inventario.

export type ItemInventario = {
  productoId: string;
  stock: number; // piezas disponibles
};

export const inventarioInicial: ItemInventario[] = [
  // Los 5 primeros son los del prototipo
  { productoId: 'hamburguesa-clasica', stock: 24 },
  { productoId: 'papas-fritas', stock: 8 },
  { productoId: 'refresco-600', stock: 45 },
  { productoId: 'muffin-chocolate', stock: 3 },
  { productoId: 'burrito-norteno', stock: 15 },

  // El resto son de ejemplo
  { productoId: 'cafe-americano', stock: 40 },
  { productoId: 'capuchino', stock: 30 },
  { productoId: 'jugo-naranja', stock: 6 },
  { productoId: 'hamburguesa-queso', stock: 20 },
  { productoId: 'burrito-clasico', stock: 22 },
  { productoId: 'papas-queso', stock: 7 },
  { productoId: 'muffin-vainilla', stock: 9 },
  { productoId: 'galleta-chispas', stock: 35 },
  { productoId: 'galleta-avena', stock: 5 },
  { productoId: 'sandwich-jamon', stock: 14 },
  { productoId: 'sandwich-pollo', stock: 4 },
  { productoId: 'agua-natural', stock: 50 },
  { productoId: 'agua-mineral', stock: 2 },
];

// ---------- Estado según las piezas que quedan ----------
//   0 piezas        → agotado
//   1 a 3 piezas    → stock crítico
//   4 a 10 piezas   → stock bajo
//   más de 10       → disponible

export type EstadoStock = 'disponible' | 'bajo' | 'critico' | 'agotado';

export function estadoDeStock(stock: number): EstadoStock {
  if (stock === 0) {
    return 'agotado';
  }
  if (stock <= 3) {
    return 'critico';
  }
  if (stock <= 10) {
    return 'bajo';
  }
  return 'disponible';
}