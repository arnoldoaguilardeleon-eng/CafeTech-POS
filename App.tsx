import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Lora_600SemiBold, Lora_700Bold } from '@expo-google-fonts/lora';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { AccesibilidadProvider } from './src/theme/AccesibilidadContext';
import { TemaProvider, useTema } from './src/theme/TemaContext';
import { UsuariosProvider, useUsuarios } from './src/context/UsuariosContext';
import { ProductosProvider } from './src/context/ProductosContext';
import { PedidoProvider } from './src/context/PedidoContext';
import { InventarioProvider } from './src/context/InventarioContext';
import LoginScreen from './src/screens/LoginScreen';
import SplashScreen from './src/screens/SplashScreen';
import NavegacionCajero from './src/navigation/NavegacionCajero';
import NavegacionAdmin from './src/navigation/NavegacionAdmin';
import { Usuario } from './src/data/usuarios';

// Clave donde se guarda la sesión (el id del usuario)
const CLAVE_SESION = 'cafetech_sesion';

// Tiempo mínimo que se ve la splash (en milisegundos)
const TIEMPO_SPLASH = 2200;

function Raiz() {
  const { esOscuro } = useTema();
  const { usuarios, cargando } = useUsuarios();

  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  // La splash se ve al menos un rato, aunque los datos lleguen antes
  const [splashListo, setSplashListo] = useState(false);

  useEffect(() => {
    const temporizador = setTimeout(() => setSplashListo(true), TIEMPO_SPLASH);
    return () => clearTimeout(temporizador);
  }, []);

  // Cuando ya cargaron los usuarios, si hay sesión guardada entra directo
  useEffect(() => {
    if (cargando) {
      return;
    }

    const leerSesion = async () => {
      try {
        const idGuardado = await AsyncStorage.getItem(CLAVE_SESION);
        if (idGuardado !== null) {
          const encontrado = usuarios.find((u) => u.id === Number(idGuardado) && u.activo);
          if (encontrado !== undefined) {
            setUsuario(encontrado);
          }
        }
      } catch (error) {
        // Si falla la lectura, se muestra el login
      }
      setCargandoSesion(false);
    };
    leerSesion();
  }, [cargando]);

  const entrar = async (nuevoUsuario: Usuario, recordar: boolean) => {
    setUsuario(nuevoUsuario);
    try {
      if (recordar) {
        await AsyncStorage.setItem(CLAVE_SESION, String(nuevoUsuario.id));
      } else {
        await AsyncStorage.removeItem(CLAVE_SESION);
      }
    } catch (error) {
      // La sesión solo dura mientras la app está abierta
    }
  };

  const cerrarSesion = async () => {
    setUsuario(null);
    try {
      await AsyncStorage.removeItem(CLAVE_SESION);
    } catch (error) {
      // Nada que hacer si falla
    }
  };

  // Mientras se leen los datos (o no pasa el tiempo mínimo) se ve la splash
  if (cargandoSesion || !splashListo) {
    return <SplashScreen />;
  }

  let contenido;
  if (usuario === null) {
    contenido = <LoginScreen alEntrar={entrar} />;
  } else if (usuario.rol === 'cajero') {
    contenido = <NavegacionCajero usuario={usuario} alCerrarSesion={cerrarSesion} />;
  } else {
    contenido = <NavegacionAdmin alCerrarSesion={cerrarSesion} />;
  }

  return (
    <>
      <StatusBar style={esOscuro ? 'light' : 'dark'} />
      {contenido}
    </>
  );
}

export default function App() {
  const [cargadas] = useFonts({
    Lora_600SemiBold,
    Lora_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!cargadas) return null;

  return (
    <SafeAreaProvider>
      <AccesibilidadProvider>
        <TemaProvider>
          <UsuariosProvider>
            <ProductosProvider>
              <InventarioProvider>
                <PedidoProvider>
                  <Raiz />
                </PedidoProvider>
              </InventarioProvider>
            </ProductosProvider>
          </UsuariosProvider>
        </TemaProvider>
      </AccesibilidadProvider>
    </SafeAreaProvider>
  );
}