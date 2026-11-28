/**
 * El globo de diálogo de Piko: papel blanco, sin borde, con una esquina casi
 * en punta que apunta a la mascota.
 */

import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { espacio, radio, texto } from '../tokens';
import { crearEstilos, useColor, useContraste } from '../tema';

export interface GloboProps {
  children: string;
  /** De qué lado está Piko. La esquina en punta queda hacia allá. */
  hacia?: 'izquierda' | 'derecha' | 'abajo';
  style?: StyleProp<ViewStyle>;
}

export function Globo({ children, hacia = 'izquierda', style }: GloboProps) {
  const styles = useEstilos();
  const color = useColor();
  const contraste = useContraste();
  const punta =
    hacia === 'izquierda'
      ? { borderBottomLeftRadius: 6 }
      : hacia === 'derecha'
        ? { borderBottomRightRadius: 6 }
        : { borderBottomLeftRadius: 6 };
  return (
    <View style={[styles.caja, punta, contraste && { borderWidth: 2, borderColor: color.borde }, style]}>
      <Text style={styles.texto}>{children}</Text>
    </View>
  );
}

const useEstilos = crearEstilos((color) => ({
  caja: {
    backgroundColor: color.blanco,
    borderRadius: radio.lg - 2,
    paddingVertical: espacio.md,
    paddingHorizontal: espacio.lg - 2,
  },
  texto: { ...texto.subtitulo, fontSize: 16, lineHeight: 21, color: color.grafito },
}));
