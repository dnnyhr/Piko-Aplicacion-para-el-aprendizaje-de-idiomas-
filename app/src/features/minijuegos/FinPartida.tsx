/**
 * Al terminar cualquier minijuego.
 *
 * El festejo depende de cómo se jugó: sólo hay flores y madroño que crece
 * cuando hubo flores. Si no alcanzó, Piko anima a volver a intentarlo; si el
 * juego ya dio flores hoy, lo dice: no se festeja algo que no pasó.
 */

import { ScrollView, Text, View } from 'react-native';
import { Boton } from '../../ui/components/Boton';
import { Flor } from '../../ui/components/Flor';
import { Follaje } from '../../ui/components/Follaje';
import { Globo } from '../../ui/components/Globo';
import { Pantalla } from '../../ui/components/Pantalla';
import { Pastilla } from '../../ui/components/Piezas';
import { PikoMascota } from '../../ui/piko/PikoMascota';
import { RecompensaLeccion } from '../arbol/RecompensaLeccion';
import { useTextos } from '../../ui/textos/useTextos';
import type { Recompensa } from '../../core/progress/arbol';
import { espacio, radio, texto } from '../../ui/tokens';
import { crearEstilos, useColor } from '../../ui/tema';

export interface DatoPartida {
  valor: string;
  etiqueta: string;
}

export interface FinPartidaProps {
  recompensa: Recompensa;
  /** El juego ya había dado flores hoy: esta partida fue de práctica. */
  repetida: boolean;
  titulo: string;
  /** Qué faltó para que hubiera flores. */
  explicacionSinFlores: string;
  /** Los números de la partida, en tarjetitas. */
  datos: readonly DatoPartida[];
  /** «Volver a saltar», «Lanzar otra vez»… */
  textoReintentar: string;
  textoOtra: string;
  onReintentar: () => void;
  onOtra: () => void;
  onVerArbol: () => void;
}

export function FinPartida({
  recompensa,
  repetida,
  titulo,
  explicacionSinFlores,
  datos,
  textoReintentar,
  textoOtra,
  onReintentar,
  onOtra,
  onVerArbol,
}: FinPartidaProps) {
  const styles = useEstilos();
  const color = useColor();
  const { t } = useTextos();
  const hubo = recompensa.ganadas > 0;

  return (
    <Pantalla acolchado={false} fondo={color.verdeHondo} arriba={color.verde}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.arriba}>
          <Pastilla fondo={color.verdeHondo} tinta={color.verdePasto} grande>
            {hubo ? 'Partida terminada' : repetida ? 'Partida de práctica' : 'Casi, casi'}
          </Pastilla>
          <View style={styles.flores} accessibilityLabel={`${recompensa.ganadas} sacuanjoches`}>
            {Array.from({ length: Math.max(5, recompensa.ganadas) }, (_, i) => (
              <Flor key={i} tam={26} petalo={i < recompensa.ganadas ? color.papel : color.ranura} centro={i < recompensa.ganadas ? color.pico : color.verde} />
            ))}
          </View>
          <Text style={styles.titulo}>{titulo}</Text>
          {!hubo && <Text style={styles.explica}>{repetida ? t('minijuegos.repetida_explica') : explicacionSinFlores}</Text>}
        </View>

        <View style={styles.medio}>
          {hubo && <RecompensaLeccion recompensa={recompensa} onVerArbol={onVerArbol} />}
          <View style={styles.marcador}>
            {datos.map((d) => (
              <View key={d.etiqueta} style={styles.dato}>
                <Text style={styles.datoValor}>{d.valor}</Text>
                <Text style={styles.datoEtiqueta}>{d.etiqueta}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.escena}>
          <Follaje capas={[{ color: color.verdeHondo, alto: 44 }]} style={styles.follaje} />
          <PikoMascota estado={hubo ? 'celebrando' : repetida ? 'alegre' : 'animando'} tam={170} style={styles.piko} />
          <Globo style={styles.globo}>{hubo ? '¡Bien jugado!' : repetida ? '¡Qué bien practicás!' : '¡Probemos otra vez!'}</Globo>
        </View>

        <View style={styles.acciones}>
          {!hubo && !repetida ? (
            <>
              <Boton ancho tono="verde" onPress={onReintentar}>
                {textoReintentar}
              </Boton>
              <Boton ancho tono="hondo" onPress={onOtra}>
                {textoOtra}
              </Boton>
            </>
          ) : (
            <Boton ancho tono="verde" onPress={onOtra}>
              {textoOtra}
            </Boton>
          )}
        </View>
      </ScrollView>
    </Pantalla>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { flexGrow: 1, backgroundColor: color.verde },
  arriba: { alignItems: 'center', paddingTop: espacio.xl, paddingHorizontal: espacio.xl },
  flores: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: espacio.xl - 4 },
  titulo: { ...texto.display, fontSize: 28, lineHeight: 33, color: color.papel, textAlign: 'center', marginTop: espacio.lg },
  explica: { ...texto.cuerpo, color: color.nube, textAlign: 'center', marginTop: espacio.sm },
  medio: { paddingHorizontal: espacio.lg + 2, paddingTop: espacio.lg + 2, gap: espacio.md },
  marcador: { flexDirection: 'row', gap: espacio.sm },
  dato: { flex: 1, alignItems: 'center', backgroundColor: color.verdeHondo, borderRadius: radio.lg, paddingVertical: espacio.md },
  datoValor: { ...texto.titulo, color: color.verdePasto },
  datoEtiqueta: { ...texto.chico, color: color.menta, textAlign: 'center' },
  escena: { height: 190, marginTop: 'auto', paddingTop: espacio.sm },
  follaje: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  piko: { position: 'absolute', left: espacio.xl, bottom: 4 },
  globo: { position: 'absolute', right: espacio.lg, bottom: 96, maxWidth: 180 },
  acciones: { gap: 10, backgroundColor: color.verdeHondo, paddingHorizontal: espacio.lg + 2, paddingBottom: espacio.lg + 2 },
}));
