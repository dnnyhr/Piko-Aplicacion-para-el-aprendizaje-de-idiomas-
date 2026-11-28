/**
 * Traducción por selección múltiple, y comprensión auditiva.
 *
 * Los dos ejercicios comparten la misma mecánica — elegir una tarjeta — así
 * que comparten componente. Lo único que cambia es la cabecera: uno muestra
 * la frase en español, el otro un botón grande para volver a escuchar.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { callarVoz, hablar as decirConVoz } from '../voz/hablar';
import { Opcion, type EstadoOpcion } from '../../ui/components/Opcion';
import { CabezaPiko } from '../../ui/piko/CabezaPiko';
import { espacio, fuente, radio, texto } from '../../ui/tokens';
import { mulberry32, shuffle } from '../../core/ids';
import { normalizar } from '../../core/content/verificar';
import type { ChoiceItem, ListenItem } from '../../core/content/schema';
import { useTextos } from '../../ui/textos/useTextos';
import { VerEscrito } from '../instrucciones/VerEscrito';
import { crearEstilos, useColor } from '../../ui/tema';

export interface EjercicioOpcionesProps {
  item: ChoiceItem | ListenItem;
  seleccion: string | null;
  onSeleccion: (valor: string) => void;
  /** Tras responder: se pinta la correcta y se bloquean los toques. */
  revelado: boolean;
  seed: number;
  /** `false` cuando la narración ya dice la palabra después de la instrucción. */
  autoSonar?: boolean;
}

export function EjercicioOpciones({
  item,
  seleccion,
  onSeleccion,
  revelado,
  seed,
  autoSonar = true,
}: EjercicioOpcionesProps) {
  const styles = useEstilos();
  const color = useColor();
  // Se barajan una sola vez por ítem: si se rebarajaran en cada render, las
  // tarjetas saltarían de lugar bajo el dedo del estudiante.
  const opciones = useMemo(
    () => shuffle(item.options, mulberry32(seed)),
    [item.id, seed], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const esEscucha = item.type === 'listen';
  const { t } = useTextos();
  const [sonando, setSonando] = useState(false);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hablar = () => {
    if (item.type !== 'listen') return;
    callarVoz();
    if (item.tts) {
      setSonando(true);
      const parar = () => setSonando(false);
      if (reloj.current) clearTimeout(reloj.current);
      // Por si la voz no avisa que terminó: Piko no se queda latiendo.
      reloj.current = setTimeout(parar, 2600);
      decirConVoz(item.tts, item.ttsLang ?? 'en-US', { ritmo: 'palabra', onDone: parar, onStopped: parar, onError: parar });
    }
    // Con `audio` grabado, la reproducción la maneja `useAudioPlayer` — todavía
    // no hay grabaciones, así que por ahora sólo entra la rama de síntesis.
  };

  // En los de escucha se reproduce solo al aparecer: el niño no debería tener
  // que descubrir que hay algo que tocar.
  const yaSono = useRef<string | null>(null);
  useEffect(() => {
    if (!esEscucha || !autoSonar || yaSono.current === item.id) return;
    yaSono.current = item.id;
    const t = setTimeout(hablar, 260);
    return () => clearTimeout(t);
  }, [item.id, esEscucha, autoSonar]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      callarVoz();
      if (reloj.current) clearTimeout(reloj.current);
    },
    [],
  );

  const estadoDe = (opcion: string): EstadoOpcion => {
    const elegida = seleccion !== null && normalizar(seleccion) === normalizar(opcion);
    if (!revelado) return elegida ? 'elegida' : 'normal';
    if (normalizar(opcion) === normalizar(item.answer)) return 'correcta';
    return elegida ? 'fallada' : 'apagada';
  };

  return (
    <ScrollView
      contentContainerStyle={styles.contenido}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {esEscucha ? (
        <>
          <Text style={styles.pregunta}>{t('ejercicio.que_escuchaste')}</Text>
          <View style={styles.cabeza}>
            <CabezaPiko
              onPress={hablar}
              sonando={sonando}
              tam={revelado ? 112 : 164}
              leyenda={sonando ? 'Sonando…' : t('ejercicio.tocar_para_escuchar')}
              accessibilityLabel={t('ejercicio.tocar_para_escuchar')}
            />
          </View>
          {!revelado && <VerEscrito key={item.id} alternativa={{ forma: 'significa', texto: (item as ListenItem).gloss }} />}
        </>
      ) : (
        <>
          <Text style={styles.antetitulo}>{t('ejercicio.elegir_traduccion')}</Text>
          <View style={styles.frase}>
            <Text style={styles.fraseTexto}>{(item as ChoiceItem).prompt}</Text>
          </View>
        </>
      )}

      <View style={styles.opciones}>
        {opciones.map((opcion) => (
          <Opcion
            key={opcion}
            estado={estadoDe(opcion)}
            disabled={revelado}
            superficie={color.papel}
            onPress={() => onSeleccion(opcion)}
          >
            {opcion}
          </Opcion>
        ))}
      </View>
    </ScrollView>
  );
}

const useEstilos = crearEstilos((color) => ({
  contenido: { paddingBottom: espacio.xl, gap: espacio.md },
  pregunta: { ...texto.titulo, fontSize: 25, lineHeight: 30, color: color.papel },
  cabeza: { alignItems: 'center', paddingTop: espacio.sm, paddingBottom: espacio.xs },
  antetitulo: { fontFamily: fuente.titulo, fontSize: 15, lineHeight: 19, color: color.menta },
  frase: { backgroundColor: color.papel, borderRadius: radio.xl, paddingVertical: espacio.xl - 2, paddingHorizontal: espacio.lg + 2 },
  fraseTexto: { ...texto.display, fontSize: 29, lineHeight: 34, color: color.grafito },
  opciones: { gap: 10, marginTop: espacio.xs },
}));
