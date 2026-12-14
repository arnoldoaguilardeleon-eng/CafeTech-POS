// VENTAS BASE DEL DÍA
//
// Empiezan en cero: el Dashboard y el Cierre de caja solo muestran
// las ventas que se cobran en la app.

export const ventasBase = {
  total: 0,
  efectivo: 0,
  tarjeta: 0,
  pedidos: 0,
  ventasAyer: 0, // 0 = no hay datos de ayer para comparar

  // Ventas por franja de 2 horas: 08h, 10h, 12h, 14h, 16h, 18h y 20h
  porHora: [0, 0, 0, 0, 0, 0, 0],

  // Unidades vendidas por producto (vacío al empezar)
  productos: [] as { productoId: string; unidades: number }[],
};

// Nombres de las franjas, en el mismo orden que "porHora"
export const etiquetasHora = ['08h', '10h', '12h', '14h', '16h', '18h', '20h'];