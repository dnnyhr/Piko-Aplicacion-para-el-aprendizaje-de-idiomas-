/**
 * Tarjeta de opción para los ejercicios de selección.
 *
 * Sin número ni insignia: un punto de color y la palabra. Al revelar, la
 * correcta se pinta en verde claro y lleva el sacuanjoche; la que eligió el
 * estudiante, si no era, en ámbar — nunca en rojo — y las demás se apagan.
 */

import { useRef, type ReactNode } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { espacio, radio, texto, type Paleta } from '../tokens';
import { Flor } from './Flor';
import { Marca } from './Marca';
import { useTextos } from '../textos/useTextos';
import { crearEstilos, useColor, useContraste } from '../tema';

export type EstadoOpcion = 'normal' | 'elegida' | 'correcta' | 'fallada' | 'apagada';

interface Tinta {
  fondo: string;
  punto: string;
  texto: string;
}

function tintaDe(color: Paleta, estado: EstadoOpcion, superficie: string): Tinta {
  switch (estado) {
    case 'elegida':
      return { fondo: color.nube, punto: color.cieloHondo, texto: color.grafito };
    case 'correcta':
      return { fondo: color.aciertoFondo, punto: color.acierto, texto: color.grafito };
    case 'fallada':
      return { fondo: color.intentoFondo, punto: color.intento, texto: color.grafito };
    default:
      return { fondo: superficie, punto: color.bordeHondo, texto: color.grafito };
  }
}

export interface OpcionProps {
  children: string;
  estado?: EstadoOpcion;
  onPress?: () => void;
  disabled?: boolean;
  /** Ya no se dibuja: queda para no romper a quien lo pase. */
  indice?: number;
  /** Un dibujo de apoyo antes del texto (los minijuegos, en el nivel inicial). */
  icono?: ReactNode;
  /** El color de la tarjeta en reposo: blanco sobre papel, papel sobre verde. */
  superficie?: string;
  /** Tras responder, las que no son ni la correcta ni la elegida se apagan. */
  apagar?: boolean;
}

export function Opcion({ children, estado = 'normal', onPress, disabled, icono, superficie, apagar }: OpcionProps) {
  const styles = useEstilos();
  const escala = useRef(new Animated.Value(1)).current;
  const color = useColor();
  const contraste = useContraste();
  const p = tintaDe(color, estado, superficie ?? color.blanco);
  const { t } = useTextos();
  // El estado también se dice y se dibuja: el color solo no alcanza.
  const dicho = estado === 'normal' || estado === 'apagada' ? '' : `, ${t(`opcion.${estado}`)}`;
  const apagada = estado === 'apagada' || (apagar && estado === 'normal');

  const mover = (hacia: number) =>
    Animated.timing(escala, { toValue: hacia, duration: 110, useNativeDriver: true }).start();

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={() => !disabled && mover(0.985)}
      onPressOut={() => mover(1)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${children}${dicho}`}
      accessibilityState={{ selected: estado !== 'normal' && estado !== 'apagada', disabled: !!disabled }}
    >
      <Animated.View
        style={[
          styles.cuerpo,
          { backgroundColor: p.fondo, opacity: apagada ? 0.5 : 1, transform: [{ scale: escala }] },
          contraste && { borderWidth: 2, borderColor: estado === 'normal' ? color.borde : p.punto },
        ]}
      >
        <View style={[styles.punto, { backgroundColor: p.punto }]} />
        {icono}
        <Text style={[styles.texto, { color: p.texto }]}>{children}</Text>
        {estado === 'correcta' && (
          <View style={styles.marca}>
            <Flor tam={28} petalo={color.acierto} />
          </View>
        )}
        {estado === 'fallada' && (
          <View style={styles.marca}>
            <Marca tipo="punto" tinta={color.intentoTinta} />
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const useEstilos = crearEstilos(() => ({
  cuerpo: {
    borderRadius: radio.lg,
    paddingVertical: espacio.lg,
    paddingHorizontal: espacio.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    minHeight: 62,
  },
  punto: { width: 12, height: 12, borderRadius: 6 },
  marca: { marginLeft: 'auto' },
  texto: { ...texto.subtitulo, fontSize: 20, lineHeight: 25, flexShrink: 1 },
}));
