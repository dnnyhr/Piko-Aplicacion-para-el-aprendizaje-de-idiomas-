/**
 * El sacuanjoche plano: cinco pétalos y el corazón ámbar.
 *
 * Es la única figura dibujada de todo el sistema. Marca la respuesta correcta,
 * cuenta los aciertos al final de la ronda y hace de avatar cuando no hay foto.
 * Una sola forma repetida, en vez de un juego de íconos.
 */

import Svg, { Circle, Ellipse, G } from 'react-native-svg';
import { color as base } from '../tokens';

export interface FlorProps {
  tam?: number;
  /** El color de los pétalos. */
  petalo?: string;
  /** Un borde fino para los pétalos (sobre papel claro). */
  borde?: string;
  centro?: string;
}

const PETALOS: readonly [number, number, number][] = [
  [20, 10, 0],
  [29.6, 17, 72],
  [25.9, 28.3, 144],
  [14.1, 28.3, 216],
  [10.4, 17, 288],
];

export function Flor({ tam = 24, petalo = base.papel, borde, centro = base.pico }: FlorProps) {
  return (
    <Svg width={tam} height={tam} viewBox="0 0 40 40">
      <G fill={petalo} stroke={borde} strokeWidth={borde ? 2 : 0}>
        {PETALOS.map(([x, y, g]) => (
          <Ellipse key={g} cx={x} cy={y} rx={6.2} ry={9} rotation={g} origin={`${x}, ${y}`} />
        ))}
      </G>
      <Circle cx={20} cy={20} r={4.6} fill={centro} />
    </Svg>
  );
}
