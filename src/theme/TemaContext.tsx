// TEMA DE LA APP (claro / oscuro)
// Guarda el modo elegido y entrega los colores. Si "Alto contraste" está activo,
// refuerza los colores de texto, fondo y bordes.
// Uso: const { colores, esOscuro, cambiarTema } = useTema();

import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { coloresClaro, coloresOscuro } from './colores';
import { useAccesibilidad } from './AccesibilidadContext';

const CLAVE = 'cafetech_tema';

const TemaContext = createContext({
  esOscuro: false,
  colores: coloresClaro,
  cambiarTema: () => {},
});

export function TemaProvider({ children }: { children: React.ReactNode }) {
  const { ajustes } = useAccesibilidad();
  const [esOscuro, setEsOscuro] = useState(false);

  // Al abrir la app, recupera el tema que se usó la última vez
  useEffect(() => {
    AsyncStorage.getItem(CLAVE).then((valor) => {
      if (valor === 'oscuro') {
        setEsOscuro(true);
      }
    });
  }, []);

  // Cambia entre claro y oscuro, y lo guarda
  const cambiarTema = () => {
    const nuevo = !esOscuro;
    setEsOscuro(nuevo);
    AsyncStorage.setItem(CLAVE, nuevo ? 'oscuro' : 'claro');
  };

  // Elegimos la paleta
  let colores = coloresClaro;
  if (esOscuro) {
    colores = coloresOscuro;
  }

  // Alto contraste: colores más fuertes para texto, fondo y bordes
  if (ajustes.altoContraste) {
    if (esOscuro) {
      colores = { ...colores, fondo: '#000000', texto: '#FFFFFF', textoSuave: '#E6D9C8', borde: '#D9C9B4' };
    } else {
      colores = { ...colores, fondo: '#FFFFFF', texto: '#000000', textoSuave: '#3B2A20', borde: '#2B1810' };
    }
  }

  return (
    <TemaContext.Provider value={{ esOscuro, colores, cambiarTema }}>
      {children}
    </TemaContext.Provider>
  );
}

export const useTema = () => useContext(TemaContext);