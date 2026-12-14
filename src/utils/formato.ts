// FUNCIONES PARA MOSTRAR DINERO, NÚMEROS DE TICKET Y FECHAS

// Redondea a 2 decimales (para evitar cosas como 29.120000001)
export function redondear(numero: number): number {
  return Math.round(numero * 100) / 100;
}

// 12480 → "$12,480.00"
export function dinero(numero: number): string {
  const partes = numero.toFixed(2).split('.');
  partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return '$' + partes.join('.');
}

// 1284 → "#001284"
export function numeroTicket(numero: number): string {
  return '#' + String(numero).padStart(6, '0');
}

// Fecha del ticket, por ejemplo: "26/02/2026 - 12:43 PM"
export function fechaTicket(fecha: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0');

  let hora = fecha.getHours();
  let sufijo = 'AM';
  if (hora >= 12) {
    sufijo = 'PM';
  }
  hora = hora % 12;
  if (hora === 0) {
    hora = 12;
  }

  const dia = dos(fecha.getDate()) + '/' + dos(fecha.getMonth() + 1) + '/' + fecha.getFullYear();
  return dia + ' - ' + dos(hora) + ':' + dos(fecha.getMinutes()) + ' ' + sufijo;
}