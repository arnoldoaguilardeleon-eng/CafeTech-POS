// LOS USUARIOS
//
// Los usuarios viven en Supabase (la nube). Aquí se leen al abrir la app
// y se hace el CRUD completo sobre la tabla "usuarios":
//   crear, leer, editar, activar/desactivar y eliminar.
// Las funciones que hablan con la nube son asíncronas (async): hay que usar await.
// Uso: const { usuarios, agregarUsuario } = useUsuarios();

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Rol, Usuario } from '../data/usuarios';

// Los datos que se piden para crear o editar un usuario
export type DatosNuevoUsuario = {
  nombre: string;
  correo: string;
  rol: Rol;
  pin: string;
};

// Resultado de revisar un inicio de sesión
export type ResultadoAcceso = {
  usuario: Usuario | null;
  error: string; // '' si todo salió bien
};

const MENSAJE_SIN_CONEXION = 'No se pudo conectar con el servidor.';
const MENSAJE_ULTIMO_ADMIN = 'Debe quedar al menos un administrador activo.';

type UsuariosCtx = {
  usuarios: Usuario[];
  cargando: boolean; // true mientras se leen los usuarios de la nube
  errorConexion: string; // '' si la conexión funcionó
  validarAcceso: (correo: string, contrasena: string, rol: Rol) => Promise<ResultadoAcceso>;
  agregarUsuario: (datos: DatosNuevoUsuario) => Promise<string>; // devuelve un error, o '' si salió bien
  editarUsuario: (id: number, datos: DatosNuevoUsuario) => Promise<string>;
  alternarActivo: (id: number) => Promise<string>;
  eliminarUsuario: (id: number) => Promise<string>;
};

const UsuariosContext = createContext<UsuariosCtx | null>(null);

export function UsuariosProvider({ children }: { children: React.ReactNode }) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorConexion, setErrorConexion] = useState('');

  // Al abrir la app: leer los usuarios de Supabase
  useEffect(() => {
    const cargarUsuarios = async () => {
      const respuesta = await supabase.from('usuarios').select('*').order('id');
      if (respuesta.error !== null) {
        setErrorConexion(MENSAJE_SIN_CONEXION);
      } else {
        setUsuarios(respuesta.data as Usuario[]);
        setErrorConexion('');
      }
      setCargando(false);
    };
    cargarUsuarios();
  }, []);

  // ¿Este usuario es el único administrador activo?
  const esUltimoAdministrador = (usuario: Usuario): boolean => {
    if (usuario.rol !== 'administrador' || !usuario.activo) {
      return false;
    }
    const administradoresActivos = usuarios.filter((u) => u.rol === 'administrador' && u.activo);
    return administradoresActivos.length <= 1;
  };

  // Revisa usuario (correo), contraseña (PIN) y rol contra la nube, y dice qué falló
  const validarAcceso = async (correo: string, contrasena: string, rol: Rol): Promise<ResultadoAcceso> => {
    const correoLimpio = correo.trim().toLowerCase();

    const respuesta = await supabase.from('usuarios').select('*').eq('correo', correoLimpio).maybeSingle();

    if (respuesta.error !== null) {
      return { usuario: null, error: MENSAJE_SIN_CONEXION };
    }

    const usuario = respuesta.data as Usuario | null;

    if (usuario === null) {
      return { usuario: null, error: 'Usuario no encontrado.' };
    }
    if (!usuario.activo) {
      return { usuario: null, error: 'Este usuario está desactivado.' };
    }
    if (usuario.rol !== rol) {
      return { usuario: null, error: 'Este usuario no tiene el rol seleccionado.' };
    }
    if (usuario.pin !== contrasena) {
      return { usuario: null, error: 'Contraseña incorrecta.' };
    }
    return { usuario: usuario, error: '' };
  };

  // CREATE: agrega un usuario nuevo (siempre se crea activo). El id lo asigna la base de datos.
  const agregarUsuario = async (datos: DatosNuevoUsuario): Promise<string> => {
    const respuesta = await supabase
      .from('usuarios')
      .insert({
        nombre: datos.nombre,
        correo: datos.correo,
        rol: datos.rol,
        pin: datos.pin,
        activo: true,
      })
      .select()
      .single();

    if (respuesta.error !== null) {
      // 23505 = el correo ya existe
      if (respuesta.error.code === '23505') {
        return 'Ese correo ya está registrado.';
      }
      return 'No se pudo guardar el usuario. Revisa tu conexión.';
    }

    setUsuarios([...usuarios, respuesta.data as Usuario]);
    return '';
  };

  // UPDATE: cambia nombre, correo, rol y PIN
  const editarUsuario = async (id: number, datos: DatosNuevoUsuario): Promise<string> => {
    const usuario = usuarios.find((u) => u.id === id);
    if (usuario === undefined) {
      return 'No se encontró el usuario.';
    }

    // No se puede quitar el rol de administrador al último administrador activo
    if (esUltimoAdministrador(usuario) && datos.rol !== 'administrador') {
      return MENSAJE_ULTIMO_ADMIN;
    }

    const respuesta = await supabase
      .from('usuarios')
      .update({
        nombre: datos.nombre,
        correo: datos.correo,
        rol: datos.rol,
        pin: datos.pin,
      })
      .eq('id', id)
      .select()
      .single();

    if (respuesta.error !== null) {
      if (respuesta.error.code === '23505') {
        return 'Ese correo ya está registrado.';
      }
      return 'No se pudo actualizar el usuario. Revisa tu conexión.';
    }

    const actualizado = respuesta.data as Usuario;
    setUsuarios(usuarios.map((u) => (u.id === id ? actualizado : u)));
    return '';
  };

  // UPDATE: activa o desactiva un usuario
  const alternarActivo = async (id: number): Promise<string> => {
    const usuario = usuarios.find((u) => u.id === id);
    if (usuario === undefined) {
      return '';
    }

    // No se puede desactivar al último administrador activo
    if (esUltimoAdministrador(usuario)) {
      return MENSAJE_ULTIMO_ADMIN;
    }

    const respuesta = await supabase.from('usuarios').update({ activo: !usuario.activo }).eq('id', id);

    if (respuesta.error !== null) {
      return 'No se pudo actualizar el usuario. Revisa tu conexión.';
    }

    setUsuarios(usuarios.map((u) => (u.id === id ? { ...u, activo: !u.activo } : u)));
    return '';
  };

  // DELETE: elimina un usuario
  const eliminarUsuario = async (id: number): Promise<string> => {
    const usuario = usuarios.find((u) => u.id === id);
    if (usuario === undefined) {
      return '';
    }

    // No se puede eliminar al último administrador activo
    if (esUltimoAdministrador(usuario)) {
      return MENSAJE_ULTIMO_ADMIN;
    }

    const respuesta = await supabase.from('usuarios').delete().eq('id', id);

    if (respuesta.error !== null) {
      return 'No se pudo eliminar el usuario. Revisa tu conexión.';
    }

    setUsuarios(usuarios.filter((u) => u.id !== id));
    return '';
  };

  return (
    <UsuariosContext.Provider
      value={{
        usuarios,
        cargando,
        errorConexion,
        validarAcceso,
        agregarUsuario,
        editarUsuario,
        alternarActivo,
        eliminarUsuario,
      }}
    >
      {children}
    </UsuariosContext.Provider>
  );
}

export function useUsuarios(): UsuariosCtx {
  return useContext(UsuariosContext) as UsuariosCtx;
}