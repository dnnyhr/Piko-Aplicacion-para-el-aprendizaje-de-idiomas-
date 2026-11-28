/**
 * El botón de Piko.
 *
 * Plano y grande: 58px de alto, esquinas de 18 y la letra de los títulos. No
 * tiene labio ni sombra; al presionarse se achica un poco. Hay un solo acento
 * por pantalla: el naranja del copete es la acción del momento («Entrar»,
 * «Seguir»), el verde pasto lo que celebra o arranca.
 */

import { useRef, type ReactNode } from 'react';
import { Animated, Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';
import { color as colorNormal, colorContraste, espacio, fuente, radio, type Paleta } from '../tokens';
import { crearEstilos, useColor, useEscalaTexto } from '../tema';

/**
 * - `copete`: la acción principal, naranja.
 * - `verde`: verde pasto con tinta honda.
 * - `bosque`: verde de marca con tinta papel.
 * - `hondo`: verde hondo, para los secundarios sobre verde.
 * - `cielo`, `pico`: los de color.
 * - `papel`: blanco sobre papel.
 * - `fantasma` y `claro`: sólo texto, sobre papel o sobre verde.
 * - `apagado`: el que todavía no se puede tocar, sobre verde hondo.
 */
export type TonoBoton = 'copete' | 'verde' | 'bosque' | 'hondo' | 'cielo' | 'papel' | 'fantasma' | 'claro' | 'pico' | 'apagado';

interface Tono {
  fondo: string;
  texto: string;
  borde?: string;
}

function tonos(color: Paleta): Record<TonoBoton, Tono> {
  // Con alto contraste todo botón lleva borde: se distingue aunque no se vea el color.
  const borde = color === colorContraste ? color.borde : undefined;
  return {
    copete: { fondo: color.copete, texto: color.papel, borde },
    verde: { fondo: color.verdePasto, texto: color.verdeHondo, borde },
    bosque: { fondo: color.verde, texto: color.papel, borde },
    hondo: { fondo: color.verdeHondo, texto: color.papel, borde },
    cielo: { fondo: color.cielo, texto: color.tintaCielo, borde },
    pico: { fondo: color.pico, texto: color.tintaPico, borde },
    papel: { fondo: color.blanco, texto: color.grafito, borde },
    fantasma: { fondo: 'transparent', texto: color.tintaSuave },
    claro: { fondo: 'transparent', texto: color.menta },
    apagado: { fondo: color.verde, texto: color === colorContraste ? color.menta : '#5B8A6F', borde },
  };
}

const TONOS = { normal: tonos(colorNormal), contraste: tonos(colorContraste) };

export interface BotonProps {
  children: string;
  onPress?: () => void;
  tono?: TonoBoton;
  /** Ocupa todo el ancho disponible. Es lo normal en las pantallas de juego. */
  ancho?: boolean;
  chico?: boolean;
  disabled?: boolean;
  /** Un dibujo antes del texto. */
  icono?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Boton({
  children,
  onPress,
  tono = 'verde',
  ancho = false,
  chico = false,
  disabled = false,
  icono,
  style,
}: BotonProps) {
  const styles = useEstilos();
  const escalaPresion = useRef(new Animated.Value(1)).current;
  const color = useColor();
  const t = TONOS[color === colorContraste ? 'contraste' : 'normal'][tono];
  const escala = useEscalaTexto();
  const soloTexto = tono === 'fantasma' || tono === 'claro';

  const mover = (hacia: number) =>
    Animated.timing(escalaPresion, { toValue: hacia, duration: 90, useNativeDriver: true }).start();

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={() => !disabled && mover(0.97)}
      onPressOut={() => mover(1)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[ancho && styles.ancho, style]}
    >
      <Animated.View
        style={[
          styles.cuerpo,
          chico ? styles.cuerpoChico : null,
          soloTexto ? styles.cuerpoTexto : null,
          {
            backgroundColor: t.fondo,
            opacity: disabled && tono !== 'apagado' ? 0.45 : 1,
            transform: [{ scale: escalaPresion }],
          },
          t.borde ? { borderWidth: 2, borderColor: t.borde } : null,
        ]}
      >
        {icono}
        <Text
          numberOfLines={escala > 1 ? 2 : 1}
          style={[chico ? styles.textoChico : soloTexto ? styles.textoFantasma : styles.texto, { color: t.texto }]}
        >
          {children}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const useEstilos = crearEstilos(() => ({
  ancho: { alignSelf: 'stretch' },
  cuerpo: {
    borderRadius: radio.lg - 2,
    paddingHorizontal: espacio.xl,
    paddingVertical: espacio.md,
    flexDirection: 'row',
    gap: espacio.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 58,
  },
  cuerpoChico: { minHeight: 44, borderRadius: radio.md - 2, paddingHorizontal: espacio.lg, paddingVertical: espacio.sm },
  cuerpoTexto: { minHeight: 44 },
  texto: { fontFamily: fuente.titulo, fontSize: 19, lineHeight: 24, textAlign: 'center', flexShrink: 1 },
  textoChico: { fontFamily: fuente.titulo, fontSize: 15, lineHeight: 19, textAlign: 'center', flexShrink: 1 },
  textoFantasma: { fontFamily: fuente.cuerpoMedio, fontSize: 15, lineHeight: 20, textAlign: 'center', flexShrink: 1 },
}));
