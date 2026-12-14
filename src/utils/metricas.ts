// MÉTRICAS DEL DÍA
//
// Combina las ventas base del prototipo con las ventas reales cobradas en la app
// y calcula todo lo que muestran el Dashboard y el Cierre de caja.

import { ventasBase } from '../data/ventasBase';
import { Venta } from '../context/PedidoContext';

// 12 → "12:00 PM", 14 → "2:00 PM"
function hora12(hora: number): string {
  let sufijo = 'AM';
  if (hora >= 12) {
    sufijo = 'PM';
  }

  let horaCorta = hora % 12;
  if (horaCorta === 0) {
    horaCorta = 12;
  }

  return horaCorta + ':00 ' + sufijo;
}

export function calcularMetricas(ventas: Venta[]) {
  // Se empieza con los datos base...
  let total = ventasBase.total;
  let efectivo = ventasBase.efectivo;
  let tarjeta = ventasBase.tarjeta;
  let pedidos = ventasBase.pedidos;
  const porHora = [...ventasBase.porHora];
  const unidades: { [productoId: string]: number } = {};

  ventasBase.productos.forEach((p) => {
    unidades[p.productoId] = p.unidades;
  });

  // ...y se les suma cada venta cobrada en la app
  ventas.forEach((venta) => {
    total = total + venta.total;
    pedidos = pedidos + 1;

    if (venta.metodo === 'efectivo') {
      efectivo = efectivo + venta.total;
    } else {
      tarjeta = tarjeta + venta.total;
    }

    // Franja horaria: de 8 a 10 es la 0, de 10 a 12 es la 1, y así hasta la 6
    let franja = Math.floor((venta.fecha.getHours() - 8) / 2);
    if (franja < 0) {
      franja = 0;
    }
    if (franja > 6) {
      franja = 6;
    }
    porHora[franja] = porHora[franja] + venta.total;

    venta.items.forEach((item) => {
      const antes = unidades[item.productoId] || 0;
      unidades[item.productoId] = antes + item.cantidad;
    });
  });

   // Franja con más ventas (la hora pico)
  let indicePico = 0;
  porHora.forEach((valor, i) => {
    if (valor > porHora[indicePico]) {
      indicePico = i;
    }
  });
  const horaInicio = 8 + indicePico * 2;

  // Si todavía no hay ventas, no hay hora pico
  let horaPico = '--';
  if (porHora[indicePico] > 0) {
    horaPico = hora12(horaInicio) + ' - ' + hora12(horaInicio + 2);
  }

  // Promedio por pedido (sin pedidos es 0, para no dividir entre 0)
  let promedio = 0;
  if (pedidos > 0) {
    promedio = total / pedidos;
  }

  // Comparación con ayer (null si no hay datos de ayer)
  let porcentajeVsAyer: number | null = null;
  if (ventasBase.ventasAyer > 0) {
    porcentajeVsAyer = Math.round(((total - ventasBase.ventasAyer) / ventasBase.ventasAyer) * 100);
  }

  // Productos más vendidos (los 5 primeros)
  const ranking = Object.keys(unidades)
    .map((id) => ({ productoId: id, unidades: unidades[id] }))
    .sort((a, b) => b.unidades - a.unidades)
    .slice(0, 5);

  return {
    total: total,
    efectivo: efectivo,
    tarjeta: tarjeta,
    pedidos: pedidos,
    promedio: promedio,
    porcentajeVsAyer: porcentajeVsAyer,
    porHora: porHora,
    indicePico: indicePico,
    horaPico: horaPico,
    ventasPico: porHora[indicePico],
    ranking: ranking,
  };
}