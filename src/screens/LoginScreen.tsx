// PANTALLA DE INICIO DE SESIÓN
//
// La persona elige su rol, escribe su usuario (correo) y su contraseña (PIN de 4 dígitos).
// Validaciones: campos requeridos, contraseña de 4 números, usuario no encontrado,
// usuario desactivado, rol incorrecto y contraseña incorrecta.
// Datos de prueba:
//   ana.lopez@cafetech.com     / 1111 (cajero)
//   luis.garcia@cafetech.com   / 2222 (cajero)
//   admin.itnl@cafetech.com    / 9999 (administrador)

import React, { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FondoSketchfab from '../components/FondoSketchfab';
import Logo from '../components/Logo';
import Boton from '../components/Boton';
import Texto from '../components/Texto';
import { useTema } from '../theme/TemaContext';
import { fuentes } from '../theme/fuentes';
import { Rol, Usuario } from '../data/usuarios';
import { useUsuarios } from '../context/UsuariosContext';

type Props = { alEntrar: (usuario: Usuario, recordar: boolean) => void };

// Los dos botones de rol
const roles: { id: Rol; texto: string }[] = [
  { id: 'cajero', texto: 'Cajero' },
  { id: 'administrador', texto: 'Administrador' },
];

export default function LoginScreen({ alEntrar }: Props) {
  const { colores } = useTema();
  const { validarAcceso } = useUsuarios();
  const { top, bottom } = useSafeAreaInsets();

  // Si la ventana es baja (laptop), el logo se hace más chico para que quepa más
  const { height: alto } = useWindowDimensions();
  let tamanoLogo = 88;
  if (alto < 760) {
    tamanoLogo = 56;
  }

  // Lo que la persona va eligiendo o escribiendo
  const [rol, setRol] = useState<Rol>('cajero');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [error, setError] = useState('');
  const [verAyuda, setVerAyuda] = useState(false);

  // Para pasar del campo de usuario al de contraseña
const campoContrasena = useRef<React.ComponentRef<typeof TextInput>>(null);
  // ---------- Funciones ----------

  // Solo acepta números en la contraseña
  const cambiarContrasena = (texto: string) => {
    setContrasena(texto.replace(/[^0-9]/g, ''));
    setError('');
  };

  const cambiarCorreo = (texto: string) => {
    setCorreo(texto);
    setError('');
  };

  const iniciarSesion = async () => {
    // 1. Datos requeridos
    if (correo.trim() === '') {
      setError('Escribe tu usuario.');
      return;
    }
    if (contrasena === '') {
      setError('Escribe tu contraseña.');
      return;
    }

    // 2. Tipo de dato: la contraseña son 4 números
    if (contrasena.length !== 4) {
      setError('La contraseña debe tener 4 números.');
      return;
    }

    // 3. Usuario, rol y contraseña correctos (se revisa en la nube)
    const resultado = await validarAcceso(correo, contrasena, rol);
    if (resultado.usuario === null) {
      setError(resultado.error);
      setContrasena('');
      return;
    }

    alEntrar(resultado.usuario, recordar);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#1A110C' }}>
      {/* Escena 3D de fondo */}
      <FondoSketchfab />

      {/* Capa oscura para que el formulario se lea bien */}
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(26,17,12,0.55)' }]}
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          estilos.contenido,
          { paddingTop: top + 24, paddingBottom: bottom + 24 },
        ]}
      >
        {/* Tarjeta del formulario (semitransparente) */}
        <View
          style={[
            estilos.tarjetaLogin,
            { backgroundColor: colores.tarjeta + 'EB', borderColor: colores.borde },
          ]}
        >
          {/* Encabezado: logo, nombre y escuela */}
          <View style={estilos.encabezado}>
            <Logo tamano={tamanoLogo} tipo="vaso" />
            <Texto style={[estilos.titulo, { color: colores.texto }]}>CaféTech Móvil</Texto>
            <Texto style={[estilos.subtitulo, { color: colores.textoSuave }]}>
              Instituto Tecnológico de Nuevo León
            </Texto>
          </View>

          {/* Botones de rol */}
          <View style={estilos.filaRoles}>
            {roles.map((item) => {
              const estaElegido = rol === item.id;

              // El rol elegido se ve oscuro; el otro, claro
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
                  onPress={() => {
                    setRol(item.id);
                    setError('');
                  }}
                  style={[estilos.botonRol, { backgroundColor: colorFondo, borderColor: colorBorde }]}
                >
                  <Texto style={[estilos.textoRol, { color: colorTexto }]}>{item.texto}</Texto>
                </Pressable>
              );
            })}
          </View>

          {/* Usuario */}
          <Texto style={[estilos.etiqueta, { color: colores.textoSuave }]}>Usuario (correo)</Texto>
          <TextInput
            value={correo}
            onChangeText={cambiarCorreo}
            placeholder="usuario@cafetech.com"
            placeholderTextColor={colores.textoSuave}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="next"
            onSubmitEditing={() => campoContrasena.current?.focus()}
            style={[
              estilos.campo,
              { backgroundColor: colores.tarjeta, borderColor: colores.borde, color: colores.texto },
            ]}
          />

          {/* Contraseña */}
          <Texto style={[estilos.etiqueta, { color: colores.textoSuave }]}>Contraseña (4 números)</Texto>
          <TextInput
            ref={campoContrasena}
            value={contrasena}
            onChangeText={cambiarContrasena}
            onSubmitEditing={iniciarSesion}
            placeholder="••••"
            placeholderTextColor={colores.textoSuave}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={4}
            style={[
              estilos.campo,
              { backgroundColor: colores.tarjeta, borderColor: colores.borde, color: colores.texto },
            ]}
          />

          {/* Mensaje de error */}
          {error !== '' && (
            <Texto style={[estilos.mensajeError, { color: colores.rojo }]}>{error}</Texto>
          )}

          {/* Mantener sesión iniciada */}
          <View style={estilos.filaRecordar}>
            <Texto style={[estilos.textoRecordar, { color: colores.texto }]}>
              Mantener sesión iniciada
            </Texto>
            <Switch
              value={recordar}
              onValueChange={setRecordar}
              trackColor={{ false: colores.borde, true: colores.acento }}
              thumbColor={colores.tarjeta}
            />
          </View>

          {/* Botón de entrar */}
          <View style={estilos.zonaBoton}>
            <Boton texto="Iniciar sesión" alPresionar={iniciarSesion} />
          </View>

          {/* Enlace de ayuda */}
          <Pressable onPress={() => setVerAyuda(!verAyuda)} style={estilos.enlaceAyuda}>
            <Texto style={[estilos.textoEnlace, { color: colores.textoSuave }]}>
              ¿Problemas para iniciar sesión?
            </Texto>
          </Pressable>

          {verAyuda && (
            <Texto style={[estilos.textoAyuda, { color: colores.textoSuave }]}>
              Pídele a un administrador que restablezca tu contraseña.
            </Texto>
          )}
        </View>

        {/* Crédito del modelo 3D */}
        <Texto style={estilos.credito}>Coffee Shop · Rafael Rodrigues · Sketchfab</Texto>
      </ScrollView>
    </View>
  );
}

// ---------- Estilos ----------
// Aquí va el tamaño y la forma. Los colores se ponen arriba porque cambian con el tema.

const estilos = StyleSheet.create({
  contenido: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  tarjetaLogin: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    borderRadius: 28,
    borderWidth: 1,
    padding: 24,
  },
  credito: {
    fontFamily: fuentes.normal,
    fontSize: 11,
    color: 'rgba(240,230,216,0.6)',
    textAlign: 'center',
    marginTop: 12,
  },
  encabezado: {
    alignItems: 'center',
    marginBottom: 20,
  },
  titulo: {
    fontFamily: fuentes.marca,
    fontSize: 30,
    marginTop: 14,
  },
  subtitulo: {
    fontFamily: fuentes.normal,
    fontSize: 16,
    marginTop: 6,
  },
  filaRoles: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  botonRol: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  textoRol: {
    fontFamily: fuentes.seminegrita,
    fontSize: 15,
  },
  etiqueta: {
    fontFamily: fuentes.media,
    fontSize: 14,
    marginBottom: 8,
  },
  campo: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontFamily: fuentes.normal,
    fontSize: 16,
    marginBottom: 16,
  },
  mensajeError: {
    fontFamily: fuentes.media,
    fontSize: 14,
    marginBottom: 8,
  },
  filaRecordar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  textoRecordar: {
    fontFamily: fuentes.normal,
    fontSize: 15,
  },
  zonaBoton: {
    marginTop: 24,
  },
  enlaceAyuda: {
    marginTop: 20,
  },
  textoEnlace: {
    fontFamily: fuentes.media,
    fontSize: 14,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  textoAyuda: {
    fontFamily: fuentes.normal,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});