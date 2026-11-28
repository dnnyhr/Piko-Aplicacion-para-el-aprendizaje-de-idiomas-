/**
 * La banda de color con que arranca cada pantalla.
 *
 * Verde para el estudiante, verde hondo para el maestro y cielo para la red
 * del aula. Tiene las esquinas de abajo redondeadas y deja todo lo que se toca
 * debajo, en papel. Arriba va el «‹ Volver» como texto, nunca un ícono suelto.
 */

import type { ReactNode } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { espacio, fuente, radio, texto } from '../tokens';
import { crearEstilos, useColor } from '../tema';

export type TonoEncabezado = 'verde' | 'hondo' | 'cielo';

export interface EncabezadoProps {
  titulo?: string;
  /** La línea chica arriba del título: «Practico sola». */
  antetitulo?: string;
  /** El texto del enlace para volver: «Volver», «Mis aulas»… */
  volver?: string;
  onVolver?: () => void;
  tono?: TonoEncabezado;
  /** Lo que va a la derecha del título (un botón chico, un contador). */
  derecha?: ReactNode;
  /** Lo que va debajo del título, dentro de la banda. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function useColorEncabezado(tono: TonoEncabezado = 'verde'): string {
  const color = useColor();
  return tono === 'hondo' ? color.verdeHondo : tono === 'cielo' ? color.cieloHondo : color.verde;
}

export function Encabezado({
  titulo,
  antetitulo,
  volver,
  onVolver,
  tono = 'verde',
  derecha,
  children,
  style,
}: EncabezadoProps) {
  const styles = useEstilos();
  const color = useColor();
  const fondo = useColorEncabezado(tono);
  const tenue = tono === 'cielo' ? color.verdeHondo : color.menta;
  const fuerte = color.papel;

  return (
    <View style={[styles.banda, { backgroundColor: fondo }, style]}>
      {onVolver && (
        <Pressable onPress={onVolver} hitSlop={10} accessibilityRole="button" accessibilityLabel={volver ?? 'Volver'} style={styles.volver}>
          <Text style={[styles.volverTexto, { color: tenue }]}>‹ {volver ?? 'Volver'}</Text>
        </Pressable>
      )}
      {(titulo || derecha) && (
        <View style={styles.fila}>
          <View style={styles.textos}>
            {antetitulo ? <Text style={[styles.antetitulo, { color: tenue }]}>{antetitulo}</Text> : null}
            {titulo ? (
              <Text style={[styles.titulo, { color: fuerte }]} accessibilityRole="header">
                {titulo}
              </Text>
            ) : null}
          </View>
          {derecha}
        </View>
      )}
      {children}
    </View>
  );
}

const useEstilos = crearEstilos(() => ({
  banda: {
    paddingHorizontal: espacio.lg + 2,
    paddingTop: espacio.lg,
    paddingBottom: espacio.xl - 2,
    borderBottomLeftRadius: radio.xl + 2,
    borderBottomRightRadius: radio.xl + 2,
  },
  volver: { alignSelf: 'flex-start', paddingBottom: espacio.md, minHeight: 28 },
  volverTexto: { fontFamily: fuente.cuerpoMedio, fontSize: 14, lineHeight: 18 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  textos: { flex: 1, minWidth: 0 },
  antetitulo: { fontFamily: fuente.cuerpo, fontSize: 13.5, lineHeight: 17 },
  titulo: { ...texto.titulo, fontSize: 27, lineHeight: 31, marginTop: 4 },
}));
