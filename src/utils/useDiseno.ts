// TAMAÑO DE LA PANTALLA
//
// Dice si la pantalla es de celular, tablet o escritorio (laptop), y se actualiza solo
// cuando cambia el tamaño de la ventana o se gira el dispositivo.
//
// Uso:
//   const { elegir } = useDiseno();
//   const columnas = elegir(2, 3, 4);   // 2 en celular, 3 en tablet, 4 en escritorio

import { useWindowDimensions } from 'react-native';

export function useDiseno() {
  const { width } = useWindowDimensions();

  // Menos de 600 = celular, de 600 a 1023 = tablet, 1024 o más = escritorio
  let tipo: 'celular' | 'tablet' | 'escritorio' = 'celular';
  if (width >= 1024) {
    tipo = 'escritorio';
  } else if (width >= 600) {
    tipo = 'tablet';
  }

  // Elige un número según el tamaño de la pantalla
  const elegir = (celular: number, tablet: number, escritorio: number): number => {
    if (tipo === 'escritorio') {
      return escritorio;
    }
    if (tipo === 'tablet') {
      return tablet;
    }
    return celular;
  };

  return { ancho: width, tipo, elegir };
}