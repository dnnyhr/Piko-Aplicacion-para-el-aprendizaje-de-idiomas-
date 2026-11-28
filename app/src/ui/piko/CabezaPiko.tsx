/**
 * La cabeza del isotipo como botón de volver a oír.
 *
 * Piko no vive en una esquina con un globo: aparece donde hace falta oírlo. En
 * los ejercicios de escucha es lo más grande de la pantalla, el único elemento
 * que un niño que no lee bien necesita encontrar. Mientras suena, la cabeza
 * late y las barras se mueven — sólo transform, nada que un Android viejo no
 * pueda.
 */

import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { ISOTIPO_SVG } from './vector.gen';
import { fuente } from '../tokens';
import { crearEstilos, useColor } from '../tema';

export interface CabezaPikoProps {
  onPress?: () => void;
  /** Mientras suena: late y mueve las barras. */
  sonando?: boolean;
  tam?: number;
  /** Lo que se lee debajo. */
  leyenda?: string;
  accessibilityLabel?: string;
  /** El isotipo solo, sin el cuadro verde ni las barras. */
  sola?: boolean;
}

const BARRAS = [12, 22, 28, 18, 14];

/** El isotipo, recoloreado si hace falta. */
export function Isotipo({ tam = 56, tinta }: { tam?: number; tinta?: string }) {
  const xml = tinta ? ISOTIPO_SVG.replace(/#0F5D3D/g, tinta) : ISOTIPO_SVG;
  return <SvgXml xml={xml} width={tam} height={tam * (410 / 414)} />;
}

export function CabezaPiko({ onPress, sonando = false, tam = 172, leyenda, accessibilityLabel, sola }: CabezaPikoProps) {
  const styles = useEstilos();
  const color = useColor();
  const late = useRef(new Animated.Value(0)).current;
  const barras = useRef(BARRAS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (!sonando) {
      late.setValue(0);
      barras.forEach((b) => b.setValue(0));
      return;
    }
    const ida = (v: Animated.Value, ms: number, demora = 0) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(demora),
          Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      );
    const todas = Animated.parallel([ida(late, 300), ...barras.map((b, i) => ida(b, 340, i * 80))]);
    todas.start();
    return () => todas.stop();
  }, [sonando, late, barras]);

  const cabeza = (
    <Animated.View
      style={{
        transform: [
          { translateY: late.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) },
          { scale: late.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) },
        ],
      }}
    >
      <Isotipo tam={sola ? tam : Math.round(tam * 0.69)} />
    </Animated.View>
  );

  if (sola) return cabeza;

  return (
    <View style={styles.raiz}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? leyenda}
        style={({ pressed }) => [
          styles.boton,
          { width: tam, height: tam, borderRadius: Math.round(tam * 0.3), backgroundColor: color.verdePasto },
          pressed && { transform: [{ scale: 0.97 }] },
        ]}
      >
        {cabeza}
      </Pressable>
      <View style={styles.barras} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {BARRAS.map((h, i) => (
          <Animated.View
            key={i}
            style={[
              styles.barra,
              {
                height: h,
                backgroundColor: sonando ? color.verdePasto : color.tintaBosque,
                transform: [
                  { translateY: h / 2 },
                  { scaleY: (barras[i] as Animated.Value).interpolate({ inputRange: [0, 1], outputRange: [sonando ? 0.35 : 1, 1] }) },
                  { translateY: -h / 2 },
                ],
              },
            ]}
          />
        ))}
      </View>
      {leyenda ? <Text style={styles.leyenda}>{leyenda}</Text> : null}
    </View>
  );
}

const useEstilos = crearEstilos((color) => ({
  raiz: { alignItems: 'center' },
  boton: { alignItems: 'center', justifyContent: 'center' },
  barras: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 28, marginTop: 16 },
  barra: { width: 9, borderRadius: 5 },
  leyenda: { marginTop: 10, fontFamily: fuente.titulo, fontSize: 15, lineHeight: 19, color: color.menta, textAlign: 'center' },
}));
