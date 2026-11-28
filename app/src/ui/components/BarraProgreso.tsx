/**
 * Una barra de avance plana y redonda, para el perfil y el árbol. Los
 * ejercicios no la usan: ahí el avance va en la cinta del costado.
 */

import { useEffect, useRef } from 'react';
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native';
import { radio, tiempo } from '../tokens';
import { crearEstilos, useColor } from '../tema';

export interface BarraProgresoProps {
  /** Entre 0 y 1. */
  valor: number;
  alto?: number;
  tono?: string;
  /** El color de la pista, para cuando va sobre verde. */
  pista?: string;
  style?: StyleProp<ViewStyle>;
}

export function BarraProgreso({
  valor,
  alto = 10,
  tono,
  pista,
  style,
}: BarraProgresoProps) {
  const styles = useEstilos();
  const color = useColor();
  const acotado = Math.max(0, Math.min(1, valor));
  const animado = useRef(new Animated.Value(acotado)).current;

  useEffect(() => {
    Animated.timing(animado, {
      toValue: acotado,
      duration: tiempo.normal,
      // Se anima `width`, que no puede ir por el hilo nativo. La barra es un
      // solo elemento y cambia pocas veces por ronda, así que no se nota.
      useNativeDriver: false,
    }).start();
  }, [acotado, animado]);

  const ancho = animado.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.pista, { height: alto, borderRadius: alto / 2 }, pista ? { backgroundColor: pista } : null, style]}>
      <Animated.View
        style={[styles.relleno, { width: ancho, backgroundColor: tono ?? color.barra, borderRadius: alto / 2 }]}
      >
      </Animated.View>
    </View>
  );
}

const useEstilos = crearEstilos((color) => ({
  pista: {
    backgroundColor: color.papelHondo,
    overflow: 'hidden',
    width: '100%',
  },
  relleno: { height: '100%', justifyContent: 'flex-start' },
  brillo: {
    height: 4,
    marginTop: 3,
    marginHorizontal: 6,
    backgroundColor: 'rgba(255,255,255,0.42)',
  },
}));
