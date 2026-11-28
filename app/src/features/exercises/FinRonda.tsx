/**
 * El fin de una ronda: celebra con flores, no con confeti ni fuegos.
 *
 * Los aciertos se cuentan en sacuanjoches que aparecen de a uno — la misma flor
 * que marca la respuesta correcta. Piko de cuerpo entero aparece sólo acá, al
 * pie, sobre el follaje.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, ScrollView, Text, View } from 'react-native';
import { Pantalla } from '../../ui/components/Pantalla';
import { Flor } from '../../ui/components/Flor';
import { Follaje } from '../../ui/components/Follaje';
import { Globo } from '../../ui/components/Globo';
import { Pastilla } from '../../ui/components/Piezas';
import { PikoMascota } from '../../ui/piko/PikoMascota';
import { RecompensaLeccion } from '../arbol/RecompensaLeccion';
import type { Recompensa } from '../../core/progress/arbol';
import { espacio, texto } from '../../ui/tokens';
import { crearEstilos, useColor } from '../../ui/tema';

export interface FinRondaProps {
  /** La pastilla de arriba: «Ronda terminada». */
  sello: string;
  aciertos: number;
  total: number;
  /** Lo que dice Piko. */
  frase: string;
  recompensa?: Recompensa | null;
  onVerArbol?: () => void;
  /** Lo que va entre la recompensa y los botones (la tabla de la clase…). */
  extra?: ReactNode;
  /** Los botones. */
  children: ReactNode;
}

function FlorQueEntra({ demora, llena, tam }: { demora: number; llena: boolean; tam: number }) {
  const color = useColor();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(demora),
      Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.back(2)), useNativeDriver: true }),
    ]).start();
  }, [demora, v]);
  return (
    <Animated.View style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
      <Flor tam={tam} petalo={llena ? color.papel : color.ranura} centro={llena ? color.pico : color.verde} />
    </Animated.View>
  );
}

export function FinRonda({ sello, aciertos, total, frase, recompensa, onVerArbol, extra, children }: FinRondaProps) {
  const styles = useEstilos();
  const color = useColor();
  const n = Math.max(0, total);
  const tam = n > 10 ? 20 : 26;

  return (
    <Pantalla acolchado={false} fondo={color.verdeHondo} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.arriba}>
          <Pastilla fondo={color.verdeHondo} tinta={color.verdePasto} grande style={styles.centrado}>
            {sello}
          </Pastilla>
          <View style={styles.flores} accessibilityLabel={`${aciertos} de ${n}`}>
            {Array.from({ length: n }, (_, i) => (
              <FlorQueEntra key={i} demora={i * 60} llena={i < aciertos} tam={tam} />
            ))}
          </View>
          <Text style={styles.titulo}>{`¡${aciertos} de ${n}!`}</Text>
        </View>

        <View style={styles.medio}>
          {recompensa ? <RecompensaLeccion recompensa={recompensa} onVerArbol={onVerArbol} /> : null}
          {extra}
        </View>

        <View style={styles.escena}>
          <Follaje capas={[{ color: color.verdeHondo, alto: 44 }]} style={styles.follaje} />
          <PikoMascota estado={aciertos / Math.max(1, n) >= 0.7 ? 'celebrando' : 'alegre'} tam={180} style={styles.piko} />
          <Globo hacia="izquierda" style={styles.globo}>
            {frase}
          </Globo>
        </View>

        <View style={styles.botones}>{children}</View>
      </ScrollView>
    </Pantalla>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { flexGrow: 1, backgroundColor: color.verde },
  arriba: { alignItems: 'center', paddingTop: espacio.xl, paddingHorizontal: espacio.xl },
  centrado: { alignSelf: 'center' },
  flores: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: espacio.xl - 4 },
  titulo: { ...texto.display, fontSize: 34, lineHeight: 38, color: color.papel, marginTop: espacio.lg + 2, textAlign: 'center' },
  medio: { paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2, gap: espacio.md },
  escena: { height: 200, marginTop: 'auto', paddingTop: espacio.sm },
  follaje: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  piko: { position: 'absolute', left: espacio.xl, bottom: 4 },
  globo: { position: 'absolute', right: espacio.lg, bottom: 96, maxWidth: 180 },
  botones: { backgroundColor: color.verdeHondo, paddingHorizontal: espacio.lg + 2, paddingBottom: espacio.lg + 2, gap: 10 },
}));
