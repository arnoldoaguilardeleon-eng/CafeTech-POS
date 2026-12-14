// TIPOS DE USUARIO
//
// Los usuarios viven en Supabase (tabla "usuarios").
// Aquí solo se definen los tipos que usa la app.

// Los dos roles que existen en la app
export type Rol = 'cajero' | 'administrador';

export type Usuario = {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
  pin: string; // 4 dígitos, se guarda como texto
  activo: boolean; // si es false, ya no puede iniciar sesión
};