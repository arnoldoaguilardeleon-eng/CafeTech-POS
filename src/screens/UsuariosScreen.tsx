// PANTALLA "USUARIOS" (Gestión de accesos y personal)
//
// CRUD completo sobre la tabla "usuarios" de Supabase. El administrador puede:
//   - ver la lista con rol, correo y estado
//   - activar o desactivar un acceso tocando el estado (Activo / Inactivo)
//   - crear un usuario nuevo con "+ Nuevo Usuario"
//   - editar un usuario con el botón "Editar"
//   - eliminar un usuario con el botón "Eliminar" (pide confirmación)

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import BotonIcono from '../components/BotonIcono';
import Rejilla from '../components/Rejilla';
import { useTema } from '../theme/TemaContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { Rol, Usuario } from '../data/usuarios';
import { DatosNuevoUsuario, useUsuarios } from '../context/UsuariosContext';

const iconoAtras = require('../../assets/iconos/btn-atras-claro.png');

// ---------- Tarjeta de un usuario ----------

type TarjetaProps = {
  usuario: Usuario;
  confirmando: boolean;
  alCambiarEstado: () => void;
  alEditar: () => void;
  alPedirEliminar: () => void;
  alConfirmarEliminar: () => void;
  alCancelarEliminar: () => void;
};

function TarjetaUsuario({
  usuario,
  confirmando,
  alCambiarEstado,
  alEditar,
  alPedirEliminar,
  alConfirmarEliminar,
  alCancelarEliminar,
}: TarjetaProps) {
  const { colores } = useTema();

  // Icono y texto según el rol
  let emoji = '👤';
  let textoRol = 'Cajero';
  if (usuario.rol === 'administrador') {
    emoji = '🛡️';
    textoRol = 'Administrador';
  }

  // Etiqueta de estado: verde si está activo, gris si está inactivo
  let textoEstado = 'Activo';
  let colorFondoEstado = colores.verdeFondo;
  let colorTextoEstado = colores.verde;
  let opacidad = 1;
  let accion = 'desactivar';
  if (!usuario.activo) {
    textoEstado = 'Inactivo';
    colorFondoEstado = colores.tarjetaSuave;
    colorTextoEstado = colores.textoSuave;
    opacidad = 0.75;
    accion = 'activar';
  }

  return (
    <View
      style={[
        estilos.tarjeta,
        { backgroundColor: colores.tarjeta, borderColor: colores.borde, opacity: opacidad },
      ]}
    >
      <View style={estilos.filaTarjeta}>
        <View style={[estilos.avatar, { backgroundColor: colores.tarjetaSuave }]}>
          <Text style={estilos.emojiAvatar}>{emoji}</Text>
        </View>

        <View style={estilos.info}>
          <Text style={[estilos.nombre, { color: colores.texto }]}>{usuario.nombre}</Text>
          <Text style={[estilos.rol, { color: colores.texto }]}>Rol: {textoRol}</Text>
          <Text style={[estilos.correo, { color: colores.textoSuave }]}>{usuario.correo}</Text>
        </View>

        <Pressable
          onPress={alCambiarEstado}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={textoEstado + '. Toca para ' + accion + ' a ' + usuario.nombre}
          style={[estilos.estado, { backgroundColor: colorFondoEstado }]}
        >
          <Text style={[estilos.textoEstado, { color: colorTextoEstado }]}>{textoEstado}</Text>
        </Pressable>
      </View>

      {!confirmando && (
        <View style={estilos.filaBotones}>
          <View style={estilos.botonMitad}>
            <Boton texto="Editar" variante="suave" alPresionar={alEditar} />
          </View>
          <View style={estilos.botonMitad}>
            <Boton texto="Eliminar" variante="suave" alPresionar={alPedirEliminar} />
          </View>
        </View>
      )}

      {confirmando && (
        <View style={[estilos.confirmacion, { backgroundColor: colores.rojoFondo }]}>
          <Text style={[estilos.textoConfirmacion, { color: colores.rojo }]}>
            ¿Eliminar a "{usuario.nombre}"? No se puede deshacer.
          </Text>
          <Boton texto="Sí, eliminar" alPresionar={alConfirmarEliminar} />
          <Boton texto="Cancelar" variante="suave" alPresionar={alCancelarEliminar} />
        </View>
      )}
    </View>
  );
}

// ---------- Un campo de texto del formulario ----------

type CampoProps = {
  etiqueta: string;
  valor: string;
  alCambiar: (texto: string) => void;
  error: string;
  placeholder: string;
  teclado?: 'default' | 'email-address' | 'number-pad';
  maximo?: number;
  mayusculas?: 'none' | 'words';
};

function Campo({
  etiqueta,
  valor,
  alCambiar,
  error,
  placeholder,
  teclado = 'default',
  maximo,
  mayusculas = 'none',
}: CampoProps) {
  const { colores } = useTema();

  // El borde se pone rojo cuando hay un error
  let colorBorde = colores.borde;
  if (error !== '') {
    colorBorde = colores.rojo;
  }

  return (
    <View style={estilos.campo}>
      <Text style={[estilos.etiquetaCampo, { color: colores.texto }]}>{etiqueta}</Text>
      <TextInput
        value={valor}
        onChangeText={alCambiar}
        placeholder={placeholder}
        placeholderTextColor={colores.textoSuave}
        keyboardType={teclado}
        maxLength={maximo}
        autoCapitalize={mayusculas}
        autoCorrect={false}
        accessibilityLabel={etiqueta}
        style={[
          estilos.entrada,
          { backgroundColor: colores.tarjeta, borderColor: colorBorde, color: colores.texto },
        ]}
      />
      {error !== '' && <Text style={[estilos.error, { color: colores.rojo }]}>{error}</Text>}
    </View>
  );
}

// ---------- Formulario (sirve para crear y para editar) ----------

type FormularioProps = {
  usuario: Usuario | null; // null = usuario nuevo
  alGuardar: (datos: DatosNuevoUsuario) => void;
  alCancelar: () => void;
};

const roles: { id: Rol; texto: string }[] = [
  { id: 'cajero', texto: 'Cajero' },
  { id: 'administrador', texto: 'Administrador' },
];

function FormularioUsuario({ usuario, alGuardar, alCancelar }: FormularioProps) {
  const { colores } = useTema();
  const { usuarios } = useUsuarios();

  const esNuevo = usuario === null;

  // Valores iniciales: vacíos si es nuevo, o los del usuario si se edita
  let nombreInicial = '';
  let correoInicial = '';
  let rolInicial: Rol = 'cajero';
  let pinInicial = '';
  if (usuario !== null) {
    nombreInicial = usuario.nombre;
    correoInicial = usuario.correo;
    rolInicial = usuario.rol;
    pinInicial = usuario.pin;
  }

  const [nombre, setNombre] = useState(nombreInicial);
  const [correo, setCorreo] = useState(correoInicial);
  const [rol, setRol] = useState<Rol>(rolInicial);
  const [pin, setPin] = useState(pinInicial);
  const [errores, setErrores] = useState({ nombre: '', correo: '', pin: '' });

  // El PIN solo acepta números
  const cambiarPin = (texto: string) => {
    setPin(texto.replace(/[^0-9]/g, ''));
  };

  // Al editar, los demás usuarios son todos menos el que se está editando
  let otrosUsuarios = usuarios;
  if (usuario !== null) {
    otrosUsuarios = usuarios.filter((u) => u.id !== usuario.id);
  }

  // Revisa cada campo y, si todo está bien, guarda el usuario
  const guardar = () => {
    const nuevosErrores = { nombre: '', correo: '', pin: '' };

    // Nombre: mínimo 3 letras
    if (nombre.trim().length < 3) {
      nuevosErrores.nombre = 'Escribe el nombre completo (mínimo 3 letras).';
    }

    // Correo: formato válido y que no esté repetido
    const correoLimpio = correo.trim().toLowerCase();
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio);
    if (!correoValido) {
      nuevosErrores.correo = 'Escribe un correo válido, por ejemplo nombre@cafetech.com.';
    } else if (otrosUsuarios.some((u) => u.correo.toLowerCase() === correoLimpio)) {
      nuevosErrores.correo = 'Ese correo ya está registrado.';
    }

    // PIN: 4 dígitos y que no lo use otra persona
    if (pin.length !== 4) {
      nuevosErrores.pin = 'El PIN debe tener 4 dígitos.';
    } else if (otrosUsuarios.some((u) => u.pin === pin)) {
      nuevosErrores.pin = 'Ese PIN ya lo usa otra persona. Elige uno distinto.';
    }

    setErrores(nuevosErrores);

    // Si no hay ningún error, se guarda
    if (nuevosErrores.nombre === '' && nuevosErrores.correo === '' && nuevosErrores.pin === '') {
      alGuardar({ nombre: nombre.trim(), correo: correoLimpio, rol: rol, pin: pin });
    }
  };

  let titulo = 'Editar Usuario';
  let subtitulo = 'Modificar datos de acceso';
  let textoGuardar = 'Guardar cambios';
  let nota = 'Los cambios se aplican de inmediato en la nube.';
  if (esNuevo) {
    titulo = 'Nuevo Usuario';
    subtitulo = 'Alta de acceso';
    textoGuardar = 'Guardar usuario';
    nota = 'El usuario se crea activo. Después puedes desactivarlo desde la lista.';
  }

  return (
    <View style={estilos.formulario}>
      {/* Encabezado */}
      <View style={estilos.encabezado}>
        <BotonIcono icono={iconoAtras} estilo="suave" alPresionar={alCancelar} />
        <View>
          <Text style={[estilos.titulo, { color: colores.texto }]}>{titulo}</Text>
          <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>{subtitulo}</Text>
        </View>
      </View>

      <Campo
        etiqueta="Nombre"
        valor={nombre}
        alCambiar={setNombre}
        error={errores.nombre}
        placeholder="Ej. Mario Pérez"
        mayusculas="words"
      />

      <Campo
        etiqueta="Correo"
        valor={correo}
        alCambiar={setCorreo}
        error={errores.correo}
        placeholder="nombre@cafetech.com"
        teclado="email-address"
      />

      {/* Rol */}
      <View style={estilos.campo}>
        <Text style={[estilos.etiquetaCampo, { color: colores.texto }]}>Rol</Text>
        <View style={estilos.filaRoles}>
          {roles.map((item) => {
            const estaElegido = rol === item.id;

            let colorFondo = colores.tarjetaSuave;
            let colorBorde = colores.borde;
            let colorTexto = colores.texto;
            if (estaElegido) {
              colorFondo = colores.principal;
              colorBorde = colores.principal;
              colorTexto = colores.sobrePrincipal;
            }

            return (
              <Pressable
                key={item.id}
                onPress={() => setRol(item.id)}
                accessibilityRole="button"
                accessibilityLabel={'Rol ' + item.texto}
                style={[estilos.botonRol, { backgroundColor: colorFondo, borderColor: colorBorde }]}
              >
                <Text style={[estilos.textoRol, { color: colorTexto }]}>{item.texto}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Campo
        etiqueta="PIN de acceso (4 dígitos)"
        valor={pin}
        alCambiar={cambiarPin}
        error={errores.pin}
        placeholder="0000"
        teclado="number-pad"
        maximo={4}
      />

      <Text style={[estilos.nota, { color: colores.textoSuave }]}>{nota}</Text>

      <Boton texto={textoGuardar} alPresionar={guardar} />
      <Boton texto="Cancelar" variante="suave" alPresionar={alCancelar} />
    </View>
  );
}

// ---------- Pantalla ----------

export default function UsuariosScreen() {
  const { colores } = useTema();
  const { usuarios, agregarUsuario, editarUsuario, alternarActivo, eliminarUsuario } = useUsuarios();
  const { elegir } = useDiseno();

  // Columnas: 1 en celular, 2 en tablet y escritorio
  const columnas = elegir(1, 2, 2);

  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [confirmandoId, setConfirmandoId] = useState(0); // 0 = ninguno
  const [aviso, setAviso] = useState({ texto: '', esError: false });

  const mostrandoFormulario = creando || editando !== null;

  // Activar o desactivar un usuario
  const cambiarEstado = async (id: number) => {
    const mensajeError = await alternarActivo(id);
    if (mensajeError !== '') {
      setAviso({ texto: mensajeError, esError: true });
    } else {
      setAviso({ texto: '', esError: false });
    }
  };

  // Guardar (crear o editar) y volver a la lista
  const guardarUsuario = async (datos: DatosNuevoUsuario) => {
    let mensajeError = '';
    let mensajeOk = '';

    if (editando !== null) {
      mensajeError = await editarUsuario(editando.id, datos);
      mensajeOk = 'Usuario actualizado: ' + datos.nombre;
    } else {
      mensajeError = await agregarUsuario(datos);
      mensajeOk = 'Usuario agregado: ' + datos.nombre;
    }

    setCreando(false);
    setEditando(null);
    if (mensajeError !== '') {
      setAviso({ texto: mensajeError, esError: true });
    } else {
      setAviso({ texto: mensajeOk, esError: false });
    }
  };

  // Eliminar (ya confirmado)
  const confirmarEliminar = async (usuario: Usuario) => {
    const mensajeError = await eliminarUsuario(usuario.id);
    setConfirmandoId(0);
    if (mensajeError !== '') {
      setAviso({ texto: mensajeError, esError: true });
    } else {
      setAviso({ texto: 'Usuario eliminado: ' + usuario.nombre, esError: false });
    }
  };

  // Al cancelar el formulario: volver a la lista
  const cancelarFormulario = () => {
    setCreando(false);
    setEditando(null);
  };

  // Colores del aviso
  let colorFondoAviso = colores.verdeFondo;
  let colorTextoAviso = colores.verde;
  if (aviso.esError) {
    colorFondoAviso = colores.rojoFondo;
    colorTextoAviso = colores.rojo;
  }

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        {mostrandoFormulario ? (
          <FormularioUsuario usuario={editando} alGuardar={guardarUsuario} alCancelar={cancelarFormulario} />
        ) : (
          <>
            {/* Encabezado */}
            <View>
              <Text style={[estilos.titulo, { color: colores.texto }]}>Usuarios</Text>
              <Text style={[estilos.subtitulo, { color: colores.textoSuave }]}>Gestión de accesos y personal</Text>
              <Text style={[estilos.pista, { color: colores.textoSuave }]}>
                Toca el estado de un usuario para activarlo o desactivarlo.
              </Text>
            </View>

            {/* Aviso de lo que se hizo */}
            {aviso.texto !== '' && (
              <View style={[estilos.aviso, { backgroundColor: colorFondoAviso }]}>
                <Text style={[estilos.textoAviso, { color: colorTextoAviso }]}>{aviso.texto}</Text>
              </View>
            )}

            {/* Lista de usuarios */}
            <Rejilla columnas={columnas}>
              {usuarios.map((usuario) => (
                <TarjetaUsuario
                  key={usuario.id}
                  usuario={usuario}
                  confirmando={confirmandoId === usuario.id}
                  alCambiarEstado={() => cambiarEstado(usuario.id)}
                  alEditar={() => {
                    setAviso({ texto: '', esError: false });
                    setEditando(usuario);
                  }}
                  alPedirEliminar={() => setConfirmandoId(usuario.id)}
                  alConfirmarEliminar={() => confirmarEliminar(usuario)}
                  alCancelarEliminar={() => setConfirmandoId(0)}
                />
              ))}
            </Rejilla>

            <Boton
              texto="+ Nuevo Usuario"
              alPresionar={() => {
                setAviso({ texto: '', esError: false });
                setCreando(true);
              }}
            />
          </>
        )}
      </ScrollView>
    </Pantalla>
  );
}

// ---------- Estilos ----------

const estilos = StyleSheet.create({
  contenido: {
    padding: 20,
    gap: 14,
  },
  titulo: {
    fontFamily: fuentes.titulo,
    fontSize: 30,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 15,
    marginTop: 2,
  },
  pista: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 6,
  },
  aviso: {
    padding: 14,
    borderRadius: 14,
  },
  textoAviso: {
    fontFamily: fuentes.negrita,
    fontSize: 15,
  },
  tarjeta: {
    flex: 1,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    gap: 12,
  },
  filaTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiAvatar: {
    fontSize: 28,
  },
  info: {
    flex: 1,
  },
  nombre: {
    fontFamily: fuentes.negrita,
    fontSize: 18,
  },
  rol: {
    fontFamily: fuentes.media,
    fontSize: 15,
    marginTop: 2,
  },
  correo: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 2,
  },
  estado: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  textoEstado: {
    fontFamily: fuentes.negrita,
    fontSize: 13,
  },
  filaBotones: {
    flexDirection: 'row',
    gap: 10,
  },
  botonMitad: {
    flex: 1,
  },
  confirmacion: {
    padding: 12,
    borderRadius: 14,
    gap: 10,
  },
  textoConfirmacion: {
    fontFamily: fuentes.negrita,
    fontSize: 15,
  },
  formulario: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    gap: 14,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 6,
  },
  campo: {
    gap: 6,
  },
  etiquetaCampo: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  entrada: {
    fontFamily: fuentes.normal,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  error: {
    fontFamily: fuentes.media,
    fontSize: 13,
  },
  filaRoles: {
    flexDirection: 'row',
    gap: 12,
  },
  botonRol: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  textoRol: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  nota: {
    fontFamily: fuentes.normal,
    fontSize: 13,
  },
});