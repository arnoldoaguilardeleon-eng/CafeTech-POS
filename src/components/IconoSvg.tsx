// ICONOS DIBUJADOS EN CÓDIGO (basura, imprimir, compartir)
// Uso: <IconoSvg nombre="basura" color={colores.texto} />

import React from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

export type NombreIcono = 'basura' | 'imprimir' | 'compartir';

type Props = { nombre: NombreIcono; color: string; tamano?: number };

export default function IconoSvg({ nombre, color, tamano = 22 }: Props) {
  return (
    <Svg
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {nombre === 'basura' && (
        <>
          <Path d="M3 6h18" />
          <Path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
          <Path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          <Line x1="10" y1="11" x2="10" y2="17" />
          <Line x1="14" y1="11" x2="14" y2="17" />
        </>
      )}

      {nombre === 'imprimir' && (
        <>
          <Polyline points="6 9 6 2 18 2 18 9" />
          <Path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <Rect x="6" y="14" width="12" height="8" />
        </>
      )}

      {nombre === 'compartir' && (
        <>
          <Circle cx="18" cy="5" r="3" />
          <Circle cx="6" cy="12" r="3" />
          <Circle cx="18" cy="19" r="3" />
          <Line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <Line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </>
      )}
    </Svg>
  );
}