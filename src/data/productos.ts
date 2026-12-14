// PRODUCTOS DEL MENÚ
//
// Los de Hamburguesas, Papas fritas y Refresco vienen del prototipo.
// El resto son de ejemplo y se pueden cambiar libremente.
//
// CÓMO AGREGAR UN PRODUCTO:
//   1. Copia un bloque completo (desde la llave { hasta la llave },)
//   2. Pégalo dentro de la lista "productos"
//   3. Cambia los datos. El "id" no se puede repetir.
//   4. En "categoriaId" pon el id de la categoría (están en categorias.ts)

// ---------- Tipos (cómo es un extra y cómo es un producto) ----------

export type Extra = {
  id: string;
  nombre: string;
  emoji?: string; // el emoji es opcional
  precio: number;
};

export type Producto = {
  id: string;
  categoriaId: string;
  nombre: string;
  descripcion: string; // texto corto que se ve en la lista
  detalle?: string; // texto largo para la pantalla de detalle (opcional)
  emoji: string;
  imagen?: string;
  precio: number;
  disponible: boolean;
  extras: Extra[]; // lista de extras que se pueden agregar (puede ir vacía: [])
};

// ---------- Extras que se repiten en varios productos ----------

const quesoExtra: Extra = {
  id: 'queso',
  nombre: 'Queso extra',
  emoji: '🧀',
  precio: 15,
};

const salsa: Extra = {
  id: 'salsa',
  nombre: 'Salsa',
  precio: 20,
};

const extrasCafe: Extra[] = [
  { id: 'leche', nombre: 'Leche de almendra', precio: 12 },
  { id: 'shot', nombre: 'Shot extra', precio: 10 },
];

// ---------- Lista de productos ----------

export const productos: Producto[] = [
  // ===== Cafés =====
  {
    id: 'cafe-americano',
    categoriaId: 'cafes',
    nombre: 'Café americano',
    descripcion: 'Café negro recién hecho',
    emoji: '☕',
    precio: 35,
    disponible: true,
    extras: extrasCafe,
  },
  {
    id: 'capuchino',
    categoriaId: 'cafes',
    nombre: 'Capuchino',
    descripcion: 'Espresso con leche espumada',
    emoji: '☕',
    precio: 45,
    disponible: true,
    extras: extrasCafe,
  },

  // ===== Bebidas =====
  {
    id: 'refresco-600',
    categoriaId: 'bebidas',
    nombre: 'Refresco 600ml',
    descripcion: 'Coca-Cola bien fría',
    emoji: '🥤',
    precio: 21,
    disponible: true,
    extras: [],
  },
  {
    id: 'jugo-naranja',
    categoriaId: 'bebidas',
    nombre: 'Jugo de naranja',
    descripcion: 'Natural, recién exprimido',
    emoji: '🧃',
    precio: 30,
    disponible: true,
    extras: [],
  },

  // ===== Hamburguesas (del prototipo) =====
  {
    id: 'hamburguesa-clasica',
    categoriaId: 'hamburguesas',
    nombre: 'Hamburguesa clásica',
    descripcion: 'Carne de res, vegetales y aderezo',
    detalle:
      'Clásica receta de la cafetería del Tec. Preparada al instante con carne de res de primera, vegetales frescos (lechuga, tomate, cebolla) y aderezo especial de la casa. Incluye papas sencillas.',
    emoji: '🍔',
    precio: 100,
    disponible: true,
    extras: [quesoExtra, salsa],
  },
  {
    id: 'hamburguesa-queso',
    categoriaId: 'hamburguesas',
    nombre: 'Hamburguesa con queso',
    descripcion: 'Doble queso cheddar y carne',
    emoji: '🧀',
    precio: 110,
    disponible: true,
    extras: [salsa],
  },

  // ===== Burritos =====
  {
    id: 'burrito-clasico',
    categoriaId: 'burritos',
    nombre: 'Burrito clásico',
    descripcion: 'Frijoles, queso y carne deshebrada',
    emoji: '🌯',
    precio: 55,
    disponible: true,
    extras: [quesoExtra, salsa],
  },
  {
    id: 'burrito-norteno',
    categoriaId: 'burritos',
    nombre: 'Burrito norteño de res',
    descripcion: 'Res asada con frijoles y queso',
    emoji: '🌯',
    precio: 65,
    disponible: true,
    extras: [quesoExtra, salsa],
  },

  // ===== Papitas =====
  {
    id: 'papas-fritas',
    categoriaId: 'papitas',
    nombre: 'Papas fritas',
    descripcion: 'Porción individual con sal',
    emoji: '🍟',
    precio: 40,
    disponible: true,
    extras: [salsa],
  },
  {
    id: 'papas-queso',
    categoriaId: 'papitas',
    nombre: 'Papas con queso',
    descripcion: 'Con salsa de queso cheddar',
    emoji: '🍟',
    precio: 50,
    disponible: true,
    extras: [],
  },

  // ===== Muffins =====
  {
    id: 'muffin-chocolate',
    categoriaId: 'muffins',
    nombre: 'Muffin de chocolate',
    descripcion: 'Con chispas de chocolate',
    emoji: '🧁',
    precio: 30,
    disponible: true,
    extras: [],
  },
  {
    id: 'muffin-vainilla',
    categoriaId: 'muffins',
    nombre: 'Muffin de vainilla',
    descripcion: 'Esponjoso, con glaseado',
    emoji: '🧁',
    precio: 28,
    disponible: true,
    extras: [],
  },

  // ===== Galletas =====
  {
    id: 'galleta-chispas',
    categoriaId: 'galletas',
    nombre: 'Galleta de chispas',
    descripcion: 'Con chispas de chocolate',
    emoji: '🍪',
    precio: 20,
    disponible: true,
    extras: [],
  },
  {
    id: 'galleta-avena',
    categoriaId: 'galletas',
    nombre: 'Galleta de avena',
    descripcion: 'Avena y pasas',
    emoji: '🍪',
    precio: 18,
    disponible: true,
    extras: [],
  },

  // ===== Sandwiches =====
  {
    id: 'sandwich-jamon',
    categoriaId: 'sandwiches',
    nombre: 'Sándwich de jamón y queso',
    descripcion: 'Pan suave, jamón y queso',
    emoji: '🥪',
    precio: 55,
    disponible: true,
    extras: [quesoExtra],
  },
  {
    id: 'sandwich-pollo',
    categoriaId: 'sandwiches',
    nombre: 'Sándwich de pollo',
    descripcion: 'Pollo deshebrado y vegetales',
    emoji: '🥪',
    precio: 60,
    disponible: true,
    extras: [quesoExtra],
  },

  // ===== Aguas =====
  {
    id: 'agua-natural',
    categoriaId: 'aguas',
    nombre: 'Agua natural 600ml',
    descripcion: 'Agua purificada',
    emoji: '💧',
    precio: 15,
    disponible: true,
    extras: [],
  },
  {
    id: 'agua-mineral',
    categoriaId: 'aguas',
    nombre: 'Agua mineral 600ml',
    descripcion: 'Con gas',
    emoji: '💧',
    precio: 22,
    disponible: true,
    extras: [],
  },
];

