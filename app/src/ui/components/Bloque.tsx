/**
 * Ficha de palabra para armar oraciones.
 *
 * Se toca para llevarla al renglón y se vuelve a tocar para devolverla — nada
 * de arrastrar. Las usadas no desaparecen del banco: se apagan en su lugar,
 * para que el niño pueda volver atrás sin perder el rastro.
 */

import { useRef } from 'react';
import { Animated, Pressable, Text } from 'react-native';
import { espacio, radio, texto } from '../tokens';
import { crearEstilos, useColor, useContraste } from '../tema';

export interface BloqueProps {
  children: string;
  onPress?: () => void;
  /** Ya usada: se queda en su lugar, apagada. */
  fantasma?: boolean;
  disabled?: boolean;
}

export function Bloque({ children, onPress, fantasma = false, disabled = false }: BloqueProps) {
  const styles = useEstilos();
  const color = useColor();
  const contraste = useContraste();
  const escala = useRef(new Animated.Value(1)).current;

  const mover = (hacia: number) =>
    Animated.timing(escala, { toValue: hacia, duration: 90, useNativeDriver: true }).start();

  return (
    <Pressable
      onPress={disabled || fantasma ? undefined : onPress}
      onPressIn={() => !disabled && !fantasma && mover(0.95)}
      onPressOut={() => mover(1)}
      disabled={disabled || fantasma}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || fantasma }}
    >
      <Animated.View
        style={[
          styles.cuerpo,
          fantasma ? styles.usada : null,
          contraste && { borderWidth: 2, borderColor: color.borde },
          { transform: [{ scale: escala }] },
        ]}
      >
        <Text style={[styles.texto, fantasma ? styles.textoUsada : null]}>{children}</Text>
      </Animated.View>
    </Pressable>
  );
}

const useEstilos = crearEstilos((color) => ({
  cuerpo: {
    backgroundColor: color.papel,
    borderRadius: radio.md - 2,
    paddingVertical: espacio.md,
    paddingHorizontal: espacio.md + 2,
    minHeight: 48,
    justifyContent: 'center',
  },
  usada: { backgroundColor: color.verde, opacity: 0.55 },
  texto: { ...texto.subtitulo, fontSize: 18, lineHeight: 22, color: color.grafito },
  textoUsada: { color: color.tintaBosque },
}));
