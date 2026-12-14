// CONTENEDOR BASE DE TODAS LAS PANTALLAS
//
// Deja espacio para el notch y centra el contenido en pantallas grandes (tablet, laptop).
// ancho="angosto" (480) para formularios como el login,
// ancho="normal" (640) para pantallas de una sola columna (es el que se usa por defecto),
// ancho="amplio" (1100) para pantallas con rejillas de tarjetas.
// En laptop (1024 px o más) los anchos crecen para aprovechar mejor la pantalla.
// Si la pantalla tiene barra inferior, la barra se encarga del espacio de abajo.
// transparente: no pinta fondo, para ver lo que hay detrás (por ejemplo una escena 3D).
// En web también pinta la barra de scroll con los colores del tema.

import React, { useEffect } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../theme/TemaContext';

const ANCHOS = {
  angosto: 480,
  normal: 640,
  amplio: 1100,
};

// En laptop (1024 px o más) las pantallas crecen
const ANCHOS_LAPTOP = {
  angosto: 1300,
  normal: 1300,
  amplio: 1280,
};

type Props = {
  children: React.ReactNode;
  conBarraInferior?: boolean;
  ancho?: 'angosto' | 'normal' | 'amplio';
  transparente?: boolean;
};

export default function Pantalla({
  children,
  conBarraInferior = false,
  ancho = 'normal',
  transparente = false,
}: Props) {
  const { colores } = useTema();
  const { top, bottom } = useSafeAreaInsets();
  const { width: anchoVentana } = useWindowDimensions();

  // Ancho máximo según el tamaño de la ventana
  let anchoMaximo = ANCHOS[ancho];
  if (anchoVentana >= 1024) {
    anchoMaximo = ANCHOS_LAPTOP[ancho];
  }

  // Solo en web: barra de scroll delgada y con los colores del tema
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const idEstilo = 'cafetech-scrollbar';
    let estilo = document.getElementById(idEstilo);
    if (estilo === null) {
      estilo = document.createElement('style');
      estilo.id = idEstilo;
      document.head.appendChild(estilo);
    }

    estilo.textContent = `
      * { scrollbar-width: thin; scrollbar-color: ${colores.ovalo} transparent; }
      *::-webkit-scrollbar { width: 8px; height: 8px; }
      *::-webkit-scrollbar-track { background: transparent; }
      *::-webkit-scrollbar-thumb { background: ${colores.ovalo}; border-radius: 4px; }
    `;
  }, [colores.ovalo]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: transparente ? 'transparent' : colores.fondo,
        paddingTop: top,
        paddingBottom: conBarraInferior ? 0 : bottom,
      }}
    >
      <View style={{ flex: 1, width: '100%', maxWidth: anchoMaximo, alignSelf: 'center' }}>
        {children}
      </View>
    </View>
  );
}