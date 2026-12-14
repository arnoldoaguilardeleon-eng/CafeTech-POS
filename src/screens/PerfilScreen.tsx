// PANTALLA DE PERFIL
// Muestra quién inició sesión, la configuración (tema oscuro), un menú con Accesibilidad
// y Acerca de, y el botón de cerrar sesión.
//
// Diseño: una tarjeta grande con la inicial del usuario y su rol, y debajo la lista
// de ajustes. Cada ajuste lleva una barrita de color en lugar de emoji.
// En laptop la tarjeta del usuario queda a la izquierda y los ajustes a la derecha.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from '../components/Texto';
import Pantalla from '../components/Pantalla';
import Boton from '../components/Boton';
import { useTema } from '../theme/TemaContext';
import { useAccesibilidad } from '../theme/AccesibilidadContext';
import { useDiseno } from '../utils/useDiseno';
import { fuentes } from '../theme/fuentes';
import { Usuario } from '../data/usuarios';
import { PerfilStackParams } from '../navigation/tipos';

// Curva de animación: sale rápido y frena suave
const CURVA = Easing.bezier(0.23, 1, 0.32, 1);

// ---------- Contenedor con animación de entrada ----------
// Aparece con un pequeño desplazamiento hacia arriba. Si el usuario
// activó "Reducir movimiento", se muestra directo, sin animar.

type EntradaProps = {
  indice: number;
  reducirMovimiento: boolean;
  children: React.ReactNode;
};

function Entrada({ indice, reducirMovimiento, children }: EntradaProps) {
  const opacidad = useRef(new Animated.Value(reducirMovimiento ? 1 : 0)).current;
  const subida = useRef(new Animated.Value(reducirMovimiento ? 0 : 10)).current;

  useEffect(() => {
    if (reducirMovimiento) {
      return;
    }
    const retraso = indice * 60;
    const usarNativo = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(opacidad, { toValue: 1, duration: 240, delay: retraso, easing: CURVA, useNativeDriver: usarNativo }),
      Animated.timing(subida, { toValue: 0, duration: 240, delay: retraso, easing: CURVA, useNativeDriver: usarNativo }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: opacidad, transform: [{ translateY: subida }] }}>
      {children}
    </Animated.View>
  );
}

// ---------- Una fila del menú ----------

type FilaProps = {
  colorMarca: string;
  texto: string;
  detalle: string;
  alPresionar: () => void;
};

function FilaMenu({ colorMarca, texto, detalle, alPresionar }: FilaProps) {
  const { colores } = useTema();

  return (
    <Pressable
      onPress={alPresionar}
      accessibilityRole="button"
      accessibilityLabel={texto + '. ' + detalle}
      style={({ pressed }) => [
        estilos.fila,
        {
          backgroundColor: colores.tarjeta,
          borderColor: pressed ? colores.acento : colores.borde,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={[estilos.marca, { backgroundColor: colorMarca }]} />

      <View style={estilos.textosFila}>
        <Text style={[estilos.textoFila, { color: colores.texto }]}>{texto}</Text>
        <Text style={[estilos.detalleFila, { color: colores.textoSuave }]}>{detalle}</Text>
      </View>

      <Text style={[estilos.flecha, { color: colores.textoSuave }]}>›</Text>
    </Pressable>
  );
}

// ---------- Pantalla ----------

type Props = NativeStackScreenProps<PerfilStackParams, 'MenuPerfil'> & {
  usuario: Usuario;
  alCerrarSesion: () => void;
};

export default function PerfilScreen({ navigation, usuario, alCerrarSesion }: Props) {
  const { colores, esOscuro, cambiarTema } = useTema();
  const { ajustes } = useAccesibilidad();
  const { elegir } = useDiseno();

  // En laptop: usuario a la izquierda, ajustes a la derecha
  const esLaptop = elegir(0, 0, 1) === 1;
  const reducir = ajustes.reducirMovimiento;

  let textoRol = 'Cajero';
  let descripcionRol = 'Cobra pedidos y consulta el inventario';
  if (usuario.rol === 'administrador') {
    textoRol = 'Administrador';
    descripcionRol = 'Administra productos, usuarios e inventario';
  }

  // ----- Tarjeta del usuario -----
  const tarjetaUsuario = (
    <Entrada indice={0} reducirMovimiento={reducir}>
      <View style={[estilos.tarjetaUsuario, { backgroundColor: colores.tarjetaSuave, borderColor: colores.borde }]}>
        {/* Círculos suaves de fondo */}
        <View style={[estilos.circuloGrande, { backgroundColor: colores.tarjeta }]} />
        <View style={[estilos.circuloChico, { backgroundColor: colores.tarjeta }]} />

        {/* Avatar con la inicial */}
        <View style={[estilos.anillo, { borderColor: colores.acento }]}>
          <View style={[estilos.avatar, { backgroundColor: colores.principal }]}>
            <Text style={[estilos.inicial, { color: colores.sobrePrincipal }]}>
              {usuario.nombre.charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={[estilos.nombre, { color: colores.texto }]}>{usuario.nombre}</Text>

        {/* Rol */}
        <View style={[estilos.chipRol, { backgroundColor: colores.acento }]}>
          <Text style={[estilos.textoRol, { color: colores.sobrePrincipal }]}>{textoRol}</Text>
        </View>

        <Text style={[estilos.dato, { color: colores.textoSuave }]}>{usuario.correo}</Text>
        <Text style={[estilos.descripcionRol, { color: colores.textoSuave }]}>{descripcionRol}</Text>
      </View>
    </Entrada>
  );

  // ----- Ajustes -----
  const ajustesPantalla = (
    <View style={estilos.columnaAjustes}>
      <Text style={[estilos.seccion, { color: colores.textoSuave }]}>CONFIGURACIÓN</Text>

      {/* Tema oscuro: solo el interruptor cambia el tema */}
      <Entrada indice={1} reducirMovimiento={reducir}>
        <View style={[estilos.fila, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
          <View style={[estilos.marca, { backgroundColor: colores.acento }]} />

          <View style={estilos.textosFila}>
            <Text style={[estilos.textoFila, { color: colores.texto }]}>Tema oscuro</Text>
            <Text style={[estilos.detalleFila, { color: colores.textoSuave }]}>
              {esOscuro ? 'Activado' : 'Desactivado'}
            </Text>
          </View>

          <Switch
            value={esOscuro}
            onValueChange={() => cambiarTema()}
            trackColor={{ false: colores.borde, true: colores.acento }}
            thumbColor={esOscuro ? colores.sobrePrincipal : colores.textoSuave}
            accessibilityLabel="Tema oscuro"
          />
        </View>
      </Entrada>

      <Entrada indice={2} reducirMovimiento={reducir}>
        <FilaMenu
          colorMarca={colores.verde}
          texto="Accesibilidad"
          detalle="Tamaño de letra, contraste y movimiento"
          alPresionar={() => navigation.navigate('Accesibilidad')}
        />
      </Entrada>

      <Entrada indice={3} reducirMovimiento={reducir}>
        <FilaMenu
          colorMarca={colores.textoSuave}
          texto="Acerca de"
          detalle="CaféTech Móvil · Cafetería ITNL"
          alPresionar={() => navigation.navigate('AcercaDe')}
        />
      </Entrada>

      <Entrada indice={4} reducirMovimiento={reducir}>
        <View style={estilos.zonaCerrar}>
          <Boton texto="Cerrar sesión" variante="suave" alPresionar={alCerrarSesion} />
        </View>
      </Entrada>
    </View>
  );

  return (
    <Pantalla conBarraInferior ancho="amplio">
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Text style={[estilos.titulo, { color: colores.texto }]}>Perfil</Text>

        {esLaptop ? (
          <View style={estilos.filaLaptop}>
            <View style={estilos.ladoUsuario}>{tarjetaUsuario}</View>
            <View style={estilos.ladoAjustes}>{ajustesPantalla}</View>
          </View>
        ) : (
          <>
            {tarjetaUsuario}
            {ajustesPantalla}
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
  filaLaptop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  ladoUsuario: {
    flex: 1,
  },
  ladoAjustes: {
    flex: 1.3,
  },
  columnaAjustes: {
    gap: 12,
  },
  seccion: {
    fontFamily: fuentes.negrita,
    fontSize: 13,
    letterSpacing: 0.5,
    marginTop: 6,
  },
  tarjetaUsuario: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    gap: 6,
  },
  circuloGrande: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -80,
    right: -60,
    opacity: 0.5,
  },
  circuloChico: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    bottom: -40,
    left: -30,
    opacity: 0.4,
  },
  anillo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inicial: {
    fontFamily: fuentes.marca,
    fontSize: 40,
  },
  nombre: {
    fontFamily: fuentes.titulo,
    fontSize: 26,
    textAlign: 'center',
  },
  chipRol: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
    marginVertical: 4,
  },
  textoRol: {
    fontFamily: fuentes.negrita,
    fontSize: 13,
  },
  dato: {
    fontFamily: fuentes.normal,
    fontSize: 14,
    textAlign: 'center',
  },
  descripcionRol: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    textAlign: 'center',
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 72,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 16,
    borderRadius: 22,
    borderWidth: 1,
  },
  marca: {
    width: 5,
    height: 40,
    borderRadius: 3,
  },
  textosFila: {
    flex: 1,
  },
  textoFila: {
    fontFamily: fuentes.seminegrita,
    fontSize: 16,
  },
  detalleFila: {
    fontFamily: fuentes.normal,
    fontSize: 13,
    marginTop: 1,
  },
  flecha: {
    fontFamily: fuentes.normal,
    fontSize: 26,
  },
  zonaCerrar: {
    marginTop: 8,
  },
});