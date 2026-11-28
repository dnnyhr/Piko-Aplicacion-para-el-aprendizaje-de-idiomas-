/**
 * Contenedor base de pantalla: área segura, fondo papel y padding parejo.
 *
 * En el rediseño casi toda pantalla arranca con una banda de color (verde,
 * verde hondo o cielo): `arriba` pinta de ese color la franja de la barra de
 * estado, para que la banda llegue hasta el borde del teléfono.
 */

import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { espacio } from '../tokens';
import { crearEstilos, useColor } from '../tema';

export interface PantallaProps {
  children: ReactNode;
  /** `false` cuando el contenido maneja su propio padding (listas, juego). */
  acolchado?: boolean;
  fondo?: string;
  /** El color de la franja de arriba. Por defecto, el del fondo. */
  arriba?: string;
  /** `false` cuando el pie de la pantalla ya es una banda de color propia. */
  abajo?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Si un color es oscuro, para elegir la tinta de la barra de estado. */
export function esOscuro(hex: string): boolean {
  const h = hex.replace('#', '');
  if (h.length < 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.55;
}

export function Pantalla({ children, acolchado = true, fondo, arriba, abajo = true, style }: PantallaProps) {
  const styles = useEstilos();
  const color = useColor();
  const insets = useSafeAreaInsets();
  const base = fondo ?? color.papel;
  const franja = arriba ?? base;
  return (
    <View style={[styles.raiz, { backgroundColor: base }]}>
      <StatusBar style={esOscuro(franja) ? 'light' : 'dark'} />
      <View style={{ height: insets.top, backgroundColor: franja }} />
      <View style={[styles.cuerpo, acolchado && styles.acolchado, abajo && { paddingBottom: insets.bottom }, style]}>
        {children}
      </View>
    </View>
  );
}

const useEstilos = crearEstilos(() => ({
  raiz: { flex: 1 },
  cuerpo: { flex: 1 },
  acolchado: { paddingHorizontal: espacio.xl, paddingVertical: espacio.lg },
}));
