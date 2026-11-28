/**
 * El follaje redondeado al pie de la pantalla: hojas en fila, una encima de
 * otra, como en la pintura de Solentiname. Es plano a propósito: da
 * profundidad con capas de color, no con degradados.
 */

import { View, type StyleProp, type ViewStyle } from 'react-native';

export interface CapaFollaje {
  color: string;
  /** Alto de cada hoja. */
  alto: number;
  /** Cuánto sube la capa desde el borde de abajo. */
  base?: number;
}

export interface FollajeProps {
  capas: readonly CapaFollaje[];
  /** Hojas por capa. */
  hojas?: number;
  style?: StyleProp<ViewStyle>;
}

export function Follaje({ capas, hojas = 9, style }: FollajeProps) {
  const alto = Math.max(...capas.map((c) => c.alto + (c.base ?? 0)));
  return (
    <View pointerEvents="none" style={[{ height: alto, overflow: 'hidden' }, style]}>
      {capas.map((c, i) => (
        <View
          key={i}
          style={{ position: 'absolute', left: 0, right: 0, bottom: c.base ?? 0, flexDirection: 'row', alignItems: 'flex-end' }}
        >
          {Array.from({ length: hojas }, (_, j) => (
            <View
              key={j}
              style={{
                flex: 1,
                height: c.alto,
                marginRight: -Math.round(c.alto * 0.28),
                backgroundColor: c.color,
                borderTopLeftRadius: c.alto * 0.7,
                borderTopRightRadius: c.alto * 0.7,
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
