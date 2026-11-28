/**
 * El micrófono en el teléfono: PCM crudo con `useAudioStream` de expo-audio,
 * sin pasar por un archivo comprimido. Así sale el mismo WAV que arma el robot
 * en el navegador, y el oído no necesita ffmpeg.
 *
 * La versión del navegador está en `microfono.web.ts`.
 */

import { useCallback, useRef } from 'react';
import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioStream, type AudioStreamBuffer } from 'expo-audio';
import { Toma } from '../../core/pronunciacion/toma';

export interface Grabacion {
  wav: Uint8Array;
  hayVoz: boolean;
  segundos: number;
}

export interface OpcionesGrabar {
  maxSegundos?: number;
  alOirVoz?: () => void;
}

export function useMicrofono() {
  const enCurso = useRef<{ toma: Toma | null; fin: () => void; avisar?: () => void } | null>(null);

  const onBuffer = useCallback((b: AudioStreamBuffer) => {
    const g = enCurso.current;
    if (!g) return;
    if (!g.toma) g.toma = new Toma(b.sampleRate);
    const habia = g.toma.hayVoz;
    const listo = g.toma.agregar(new Float32Array(b.data));
    if (!habia && g.toma.hayVoz) g.avisar?.();
    if (listo) g.fin();
  }, []);

  const { stream } = useAudioStream({ sampleRate: 16000, channels: 1, encoding: 'float32', onBuffer });

  /** Pide el permiso. false si el niño (o el sistema) dijo que no. */
  const preparar = useCallback(async (): Promise<boolean> => {
    const permiso = await requestRecordingPermissionsAsync();
    if (!permiso.granted) return false;
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    return true;
  }, []);

  const grabar = useCallback(
    ({ maxSegundos = 4, alOirVoz }: OpcionesGrabar = {}): Promise<Grabacion> =>
      new Promise((listo, fallo) => {
        let tope: ReturnType<typeof setTimeout>;
        const fin = () => {
          clearTimeout(tope);
          const g = enCurso.current;
          enCurso.current = null;
          stream.stop();
          // Que la voz de Piko vuelva a salir por el parlante y no por el auricular.
          void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
          const toma = g?.toma ?? new Toma(16000);
          listo({ wav: toma.wav(), hayVoz: toma.hayVoz, segundos: toma.segundos });
        };
        enCurso.current = { toma: null, fin, avisar: alOirVoz };
        tope = setTimeout(fin, maxSegundos * 1000);
        stream.start().catch((e: unknown) => {
          clearTimeout(tope);
          enCurso.current = null;
          fallo(e);
        });
      }),
    [stream],
  );

  const cortar = useCallback(() => enCurso.current?.fin(), []);

  return { preparar, grabar, cortar };
}
