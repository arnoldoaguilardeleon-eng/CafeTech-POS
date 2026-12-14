// AJUSTES DE ACCESIBILIDAD
// Guarda lo que se elige en la pantalla Accesibilidad y lo comparte con toda la app.
// Uso: const { ajustes, escalaTexto, cambiarAjuste } = useAccesibilidad();

import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Ajustes = {
  textoGrande: boolean;
  altoContraste: boolean;
  lectorPantalla: boolean;
  reducirMovimiento: boolean;
  asistenciaVoz: boolean;
  tamanoTexto: number; // del slider: 0.8 (chico) a 1.3 (grande)
};

const ajustesIniciales: Ajustes = {
  textoGrande: false,
  altoContraste: false,
  lectorPantalla: false,
  reducirMovimiento: false,
  asistenciaVoz: false,
  tamanoTexto: 1,
};

const CLAVE = 'cafetech_accesibilidad';

const AccesibilidadContext = createContext({
  ajustes: ajustesIniciales,
  escalaTexto: 1,
  cambiarAjuste: (nombre: keyof Ajustes, valor: boolean | number) => {},
});

export function AccesibilidadProvider({ children }: { children: React.ReactNode }) {
  const [ajustes, setAjustes] = useState<Ajustes>(ajustesIniciales);

  // Al abrir la app, recupera los ajustes guardados
  useEffect(() => {
    AsyncStorage.getItem(CLAVE).then((guardado) => {
      if (guardado) {
        setAjustes({ ...ajustesIniciales, ...JSON.parse(guardado) });
      }
    });
  }, []);

  // Cambia un ajuste y lo guarda
  const cambiarAjuste = (nombre: keyof Ajustes, valor: boolean | number) => {
    const nuevos = { ...ajustes, [nombre]: valor };
    setAjustes(nuevos);
    AsyncStorage.setItem(CLAVE, JSON.stringify(nuevos));
  };

  // Escala del texto = slider (x 1.15 si "Texto grande" está activo)
  let escalaTexto = ajustes.tamanoTexto;
  if (ajustes.textoGrande) {
    escalaTexto = escalaTexto * 1.15;
  }

  return (
    <AccesibilidadContext.Provider value={{ ajustes, escalaTexto, cambiarAjuste }}>
      {children}
    </AccesibilidadContext.Provider>
  );
}

export const useAccesibilidad = () => useContext(AccesibilidadContext);