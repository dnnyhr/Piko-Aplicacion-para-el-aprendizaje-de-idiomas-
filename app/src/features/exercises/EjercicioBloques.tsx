/**
 * Construcción de oraciones con fichas de palabras.
 *
 * Se toca una ficha del banco y sube al renglón; se toca en el renglón y
 * vuelve al banco. Las fichas usadas quedan como huecos en su lugar original
 * para que el banco no se reacomode bajo el dedo.
 */

import { ScrollView, Text, View } from 'react-native';
import { Bloque } from '../../ui/components/Bloque';
import { espacio, fuente, radio, texto } from '../../ui/tokens';
import { words, type BuildItem } from '../../core/content/schema';
import { useTextos } from '../../ui/textos/useTextos';
import { crearEstilos, useColor } from '../../ui/tema';

export interface EjercicioBloquesProps {
  item: BuildItem;
  /** Las fichas ya barajadas. Las baraja el Runner, que es quien tiene la semilla. */
  banco: readonly string[];
  /** Índices dentro de `banco`, en el orden en que se colocaron. */
  armado: number[];
  onArmado: (indices: number[]) => void;
  revelado: boolean;
}

export function EjercicioBloques({
  item,
  banco,
  armado,
  onArmado,
  revelado,
}: EjercicioBloquesProps) {
  const styles = useEstilos();
  const color = useColor();
  const { t } = useTextos();
  // Cuántas faltan se ve sin contar: un punto por palabra de la oración.
  const total = Math.max(1, words(item.target).length);
  const faltan = Math.max(0, total - armado.length);

  const colocar = (indice: number) => {
    if (revelado || armado.includes(indice)) return;
    onArmado([...armado, indice]);
  };

  const quitar = (posicion: number) => {
    if (revelado) return;
    onArmado(armado.filter((_, i) => i !== posicion));
  };

  return (
    <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
      <View style={styles.enunciado}>
        <Text style={styles.instruccion}>{t('ejercicio.arma_oracion')}</Text>
        <Text style={styles.frase}>{item.gloss}</Text>
      </View>

      <View style={styles.cuenta} accessibilityLabel={faltan === 0 ? 'Ya está' : `Faltan ${faltan}`}>
        <Text style={styles.cuentaTexto}>{faltan === 0 ? 'Ya está' : `Faltan ${faltan}`}</Text>
        <View style={styles.puntos}>
          {Array.from({ length: total }, (_, i) => (
            <View key={i} style={[styles.punto, { backgroundColor: i < armado.length ? color.verdePasto : color.ranura }]} />
          ))}
        </View>
      </View>

      {/* El renglón: siempre visible, aunque esté vacío, para que se entienda
          dónde van a caer las palabras. */}
      <View style={styles.renglon}>
        {armado.length === 0 ? (
          <Text style={styles.pista}>{t('ejercicio.toca_palabras')}</Text>
        ) : (
          <View style={styles.fichas}>
            {armado.map((indice, posicion) => (
              <Bloque key={`${indice}-${posicion}`} disabled={revelado} onPress={() => quitar(posicion)}>
                {banco[indice] as string}
              </Bloque>
            ))}
          </View>
        )}
      </View>

      <View style={styles.fichas}>
        {banco.map((palabra, indice) => (
          <Bloque
            key={`${palabra}-${indice}`}
            fantasma={armado.includes(indice)}
            disabled={revelado}
            onPress={() => colocar(indice)}
          >
            {palabra}
          </Bloque>
        ))}
      </View>
    </ScrollView>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { paddingBottom: espacio.xl, gap: espacio.lg },
  enunciado: { backgroundColor: color.papel, borderRadius: radio.xl - 2, paddingVertical: espacio.lg, paddingHorizontal: espacio.lg + 2, gap: espacio.sm },
  instruccion: { ...texto.sello, color: color.tintaSuave },
  frase: { ...texto.titulo, fontSize: 24, lineHeight: 28, color: color.grafito },
  cuenta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: -espacio.xs },
  cuentaTexto: { fontFamily: fuente.titulo, fontSize: 13.5, color: color.menta },
  puntos: { flexDirection: 'row', gap: 5, flexWrap: 'wrap', flex: 1 },
  punto: { width: 13, height: 13, borderRadius: 7 },
  renglon: {
    minHeight: 122,
    backgroundColor: color.verde,
    borderRadius: radio.xl - 2,
    padding: espacio.md + 2,
  },
  pista: { ...texto.cuerpo, color: color.menta, textAlign: 'center', marginTop: 'auto', marginBottom: 'auto' },
  fichas: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
}));
