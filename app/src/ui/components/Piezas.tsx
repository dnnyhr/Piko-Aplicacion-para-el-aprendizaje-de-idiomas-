/**
 * Piezas chicas que se repiten en todas las pantallas del rediseño.
 */

import { useRef, type ReactNode } from 'react';
import { Animated, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { espacio, fuente, radio, texto } from '../tokens';
import { crearEstilos, useColor, useContraste } from '../tema';

/** El rótulo en mayúsculas chicas que va sobre cada grupo. */
export function Etiqueta({ children, tinta, style }: { children: string; tinta?: string; style?: StyleProp<ViewStyle> }) {
  const styles = useEstilos();
  return (
    <View style={style}>
      <Text style={[styles.etiqueta, tinta ? { color: tinta } : null]}>{children}</Text>
    </View>
  );
}

/** La pastilla de texto: «Sin internet · sin datos», «Lista», «Pronto». */
export function Pastilla({
  children,
  fondo,
  tinta,
  punto,
  grande = false,
  style,
}: {
  children: ReactNode;
  fondo: string;
  tinta: string;
  /** Un punto de color antes del texto. */
  punto?: string;
  grande?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useEstilos();
  return (
    <View style={[styles.pastilla, grande && styles.pastillaGrande, { backgroundColor: fondo }, style]}>
      {punto ? <View style={[styles.punto, { backgroundColor: punto }]} /> : null}
      <Text style={[grande ? styles.pastillaTextoGrande : styles.pastillaTexto, { color: tinta }]}>{children}</Text>
    </View>
  );
}

/**
 * El avance en tramos redondeados: los cumplidos en verde pasto, los que
 * faltan en papel hondo. Se cuenta de un vistazo, sin leer un número.
 */
export function Tramos({
  hechos,
  total = 5,
  alto = 6,
  ancho,
  lleno,
  vacio,
  style,
}: {
  hechos: number;
  total?: number;
  alto?: number;
  /** Ancho fijo de cada tramo. Sin él, se reparten el ancho. */
  ancho?: number;
  lleno?: string;
  vacio?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const color = useColor();
  return (
    <View style={[{ flexDirection: 'row', gap: 3 }, style]} accessibilityLabel={`${hechos} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={{
            flex: ancho ? undefined : 1,
            width: ancho,
            height: alto,
            borderRadius: alto / 2,
            backgroundColor: i < hechos ? (lleno ?? color.verdePasto) : (vacio ?? color.papelHondo),
          }}
        />
      ))}
    </View>
  );
}

/** El cuadrito de color con dos letras o un dibujo: cada lengua tiene el suyo. */
export function Ficha({
  children,
  fondo,
  tinta,
  tam = 46,
}: {
  children: ReactNode;
  fondo: string;
  tinta?: string;
  tam?: number;
}) {
  const styles = useEstilos();
  return (
    <View style={[styles.ficha, { width: tam, height: tam, borderRadius: Math.round(tam * 0.34), backgroundColor: fondo }]}>
      {typeof children === 'string' ? (
        <Text style={[styles.fichaTexto, { color: tinta, fontSize: Math.round(tam * 0.4) }]}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
}

/**
 * La tarjeta que se toca: papel o blanco, esquinas de 20 a 24, sin borde ni
 * sombra. Al presionarla se achica apenas, como si se hundiera en la mesa.
 */
export function Tarjeta({
  children,
  onPress,
  fondo,
  style,
  contenedor,
  disabled,
  accessibilityLabel,
  accessibilityState,
}: {
  children: ReactNode;
  onPress?: () => void;
  fondo?: string;
  style?: StyleProp<ViewStyle>;
  /** El estilo de afuera: para repartir el ancho en una rejilla. */
  contenedor?: StyleProp<ViewStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityState?: { selected?: boolean; checked?: boolean; disabled?: boolean };
}) {
  const styles = useEstilos();
  const color = useColor();
  const contraste = useContraste();
  const escala = useRef(new Animated.Value(1)).current;
  const mover = (a: number) => Animated.timing(escala, { toValue: a, duration: 110, useNativeDriver: true }).start();
  const cuerpo = (
    <Animated.View style={[styles.tarjeta, { backgroundColor: fondo ?? color.blanco, transform: [{ scale: escala }] }, contraste && { borderWidth: 2, borderColor: color.borde }, style]}>
      {children}
    </Animated.View>
  );
  if (!onPress) return contenedor ? <View style={contenedor}>{cuerpo}</View> : cuerpo;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={() => !disabled && mover(0.975)}
      onPressOut={() => mover(1)}
      disabled={disabled}
      style={contenedor}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
    >
      {cuerpo}
    </Pressable>
  );
}

const useEstilos = crearEstilos((color) => ({
  etiqueta: { ...texto.etiqueta, color: color.tintaSuave },
  pastilla: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    borderRadius: radio.redondo,
    paddingVertical: 6,
    paddingHorizontal: 11,
  },
  pastillaGrande: { paddingVertical: 8, paddingHorizontal: 14 },
  punto: { width: 8, height: 8, borderRadius: 4 },
  pastillaTexto: { ...texto.sello, fontSize: 10.5, letterSpacing: 1.2 },
  pastillaTextoGrande: { ...texto.sello },
  ficha: { alignItems: 'center', justifyContent: 'center' },
  fichaTexto: { fontFamily: fuente.titulo },
  tarjeta: { borderRadius: radio.xl, padding: espacio.lg + 2 },
}));
