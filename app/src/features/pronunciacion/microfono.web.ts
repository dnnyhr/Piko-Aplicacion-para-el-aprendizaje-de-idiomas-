/**
 * El micrófono en el navegador. expo-audio no trae `useAudioStream` para la
 * web, así que se toma el PCM con Web Audio, igual que `robot/panel/public/oido.js`.
 *
 * **Sólo en conexión segura** (https o localhost): por http://192.168… el
 * navegador no presta el micrófono.
 */

import { useCallback, useRef } from 'react';
import { Toma } from '../../core/pronunciacion/toma';
import type { Grabacion, OpcionesGrabar } from './microfono';

export type { Grabacion, OpcionesGrabar } from './microfono';

export function useMicrofono() {
  const audio = useRef<{ ctx: AudioContext; flujo: MediaStream; nodo: ScriptProcessorNode } | null>(null);
  const enCurso = useRef<{ toma: Toma; fin: () => void; avisar?: () => void } | null>(null);

  const preparar = useCallback(async (): Promise<boolean> => {
    if (audio.current) return true;
    if (typeof window === 'undefined' || !window.isSecureContext || !navigator.mediaDevices) return false;
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: false, autoGainControl: true },
      });
      const ctx = new AudioContext();
      const fuente = ctx.createMediaStreamSource(flujo);
      // ScriptProcessor está en desuso pero anda en todos lados y no pide otro archivo.
      const nodo = ctx.createScriptProcessor(2048, 1, 1);
      nodo.onaudioprocess = (e: { inputBuffer: { getChannelData(canal: number): Float32Array } }) => {
        const g = enCurso.current;
        if (!g) return;
        const habia = g.toma.hayVoz;
        const listo = g.toma.agregar(new Float32Array(e.inputBuffer.getChannelData(0)));
        if (!habia && g.toma.hayVoz) g.avisar?.();
        if (listo) g.fin();
      };
      const mudo = ctx.createGain();
      mudo.gain.value = 0; // corre sin que el micrófono salga por el parlante
      fuente.connect(nodo).connect(mudo).connect(ctx.destination);
      audio.current = { ctx, flujo, nodo };
      return true;
    } catch {
      return false;
    }
  }, []);

  const grabar = useCallback(
    ({ maxSegundos = 4, alOirVoz }: OpcionesGrabar = {}): Promise<Grabacion> =>
      new Promise((listo, fallo) => {
        const a = audio.current;
        if (!a) return fallo(new Error('el micrófono no está preparado'));
        if (a.ctx.state === 'suspended') void a.ctx.resume();
        let tope: ReturnType<typeof setTimeout>;
        const toma = new Toma(a.ctx.sampleRate);
        const fin = () => {
          clearTimeout(tope);
          enCurso.current = null;
          listo({ wav: toma.wav(), hayVoz: toma.hayVoz, segundos: toma.segundos });
        };
        enCurso.current = { toma, fin, avisar: alOirVoz };
        tope = setTimeout(fin, maxSegundos * 1000);
      }),
    [],
  );

  const cortar = useCallback(() => enCurso.current?.fin(), []);

  return { preparar, grabar, cortar };
}
