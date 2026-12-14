// TIPOS DE NAVEGACIÓN
// Las pantallas de cada pestaña y los datos que necesita cada una.

// Pestaña Inicio
export type InicioStackParams = {
  Categorias: undefined;
  Productos: { categoriaId: string };
  Detalle: { productoId: string };
};

// Pestaña Pedido
export type PedidoStackParams = {
  MiPedido: undefined;
  Pago: undefined;
  Ticket: undefined;
};

// Pestaña Perfil
export type PerfilStackParams = {
  MenuPerfil: undefined;
  Accesibilidad: undefined;
  AcercaDe: undefined;
};