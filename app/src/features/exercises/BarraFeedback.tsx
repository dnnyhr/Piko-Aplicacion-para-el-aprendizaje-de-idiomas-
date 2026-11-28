/**
 * La corrección, después de responder.
 *
 * Aparece en su lugar, empujando, y nunca sube tapando la pantalla. Cuando el
 * estudiante acierta, Piko lo repite con él. Cuando no, Piko **no** regaña: la
 * tarjeta es ámbar y no roja, y muestra cómo se decía sin decir en ningún
 * momento que estuvo mal.
 */

import { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { Boton } from '../../ui/components/Boton';
import { Flor } from '../../ui/components/Flor';
import { useNarrador } from '../instrucciones/useNarrador';
import { PikoMascota } from '../../ui/piko/PikoMascota';
import { espacio, radio, texto, tiempo } from '../../ui/tokens';
import { crearEstilos, useColor } from '../../ui/tema';

export interface BarraFeedbackProps {
  visible: boolean;
  acerto: boolean;
  /** Frase de Piko. */
  titulo: string;
  /** La respuesta correcta. */
  respuesta?: string;
  /** Traducción al español, cuando la hay. */
  gloss?: string;
  etiquetaBoton: string;
  onContinuar: () => void;
}

export function BarraFeedback({
  visible,
  acerto,
  titulo,
  respuesta,
  gloss,
  etiquetaBoton,
  onContinuar,
}: BarraFeedbackProps) {
  const styles = useEstilos();
  const color = useColor();
  const entra = useRef(new Animated.Value(0)).current;
  const { activa, voz, decir } = useNarrador();

  useEffect(() => {
    if (!visible) {
      entra.setValue(0);
      return;
    }
    Animated.timing(entra, {
      toValue: 1,
      duration: tiempo.normal,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [visible, entra]);

  useEffect(() => {
    if (visible && activa) decir([voz(titulo)]);
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!visible) return null;

  const translateY = entra.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });

  return (
    <Animated.View style={[styles.raiz, { opacity: entra, transform: [{ translateY }] }]}>
      <View style={[styles.tarjeta, { backgroundColor: acerto ? color.aciertoFondo : color.intentoFondo }]}>
        <View style={styles.piko}>
          <PikoMascota estado={acerto ? 'alegre' : 'animando'} tam={84} />
        </View>
        <View style={styles.textos}>
          <View style={styles.tituloFila}>
            {acerto && <Flor tam={20} petalo={color.acierto} />}
            <Text style={styles.titulo}>{titulo}</Text>
          </View>
          {respuesta ? <Text style={styles.respuesta}>{respuesta}</Text> : null}
          {gloss ? <Text style={styles.gloss}>{gloss}</Text> : null}
        </View>
      </View>

      <Boton tono="copete" ancho onPress={onContinuar}>
        {etiquetaBoton}
      </Boton>
    </Animated.View>
  );
}

const useEstilos = crearEstilos((color) => ({
  raiz: { gap: espacio.md },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    borderRadius: radio.xl,
    paddingVertical: espacio.md,
    paddingHorizontal: espacio.lg,
  },
  piko: { width: 56, alignItems: 'center' },
  textos: { flex: 1, gap: 2 },
  tituloFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  titulo: { ...texto.subtitulo, fontSize: 16, lineHeight: 21, color: color.grafito, flexShrink: 1 },
  respuesta: { ...texto.titulo, fontSize: 24, lineHeight: 28, color: color.grafito, marginTop: 4 },
  gloss: { ...texto.cuerpo, fontSize: 14.5, lineHeight: 19, color: color.tinta },
}));
