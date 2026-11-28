/**
 * La voz de Piko: la síntesis del sistema (`expo-speech`), que anda sin
 * internet, pero con la voz elegida a mano.
 *
 * Todo lo que dice la app pasa por acá: los ejercicios de escucha, los
 * minijuegos, la narración y el ejercicio de pronunciación. Así la voz es la
 * misma en todos lados y se elige una sola vez (ver `core/voz/elegir.ts`).
 */

import * as Speech from 'expo-speech';
import { elegirVoz, type VozDisponible } from '../../core/voz/elegir';

/**
 * Qué tan rápido. Las frases de Piko, casi al ritmo normal: más lento suena
 * arrastrado. Las palabras que se aprenden, un poco más despacio, para oírlas.
 */
export const RITMO = { frase: 0.95, palabra: 0.82 } as const;

let voces: VozDisponible[] = [];
let cargando: Promise<void> | null = null;
const elegidas = new Map<string, string | null>();

/**
 * Trae las voces instaladas. En el navegador la lista llega tarde (Chrome la
 * da vacía la primera vez), así que se reintenta un par de veces.
 */
export function prepararVoces(): Promise<void> {
  if (cargando) return cargando;
  cargando = (async () => {
    for (let intento = 0; intento < 6; intento++) {
      try {
        voces = (await Speech.getAvailableVoicesAsync()) as VozDisponible[];
      } catch {
        voces = [];
      }
      if (voces.length > 0) break;
      await new Promise((r) => setTimeout(r, 250 * (intento + 1)));
    }
    elegidas.clear();
  })();
  return cargando;
}

/** El identificador de la mejor voz para `lang`, si ya se conocen las voces. */
export function vozPara(lang: string): string | undefined {
  if (!elegidas.has(lang)) elegidas.set(lang, voces.length ? (elegirVoz(voces, lang)?.identifier ?? null) : null);
  return elegidas.get(lang) ?? undefined;
}

export interface OpcionesHablar {
  /** `frase` (lo que dice Piko) o `palabra` (lo que se aprende). */
  ritmo?: keyof typeof RITMO;
  onDone?: () => void;
  onStopped?: () => void;
  onError?: () => void;
}

/** Dice `texto` en `lang` con la mejor voz que haya. */
export function hablar(texto: string, lang: string, opciones: OpcionesHablar = {}): void {
  const { ritmo = 'frase', onDone, onStopped, onError } = opciones;
  const decirlo = () =>
    Speech.speak(texto, {
      language: lang,
      voice: vozPara(lang),
      rate: RITMO[ritmo],
      pitch: 1,
      onDone,
      onStopped,
      onError: onError ? () => onError() : undefined,
    });
  if (voces.length > 0 || cargando === null) {
    if (cargando === null) void prepararVoces();
    decirlo();
  } else {
    // Mientras llegan las voces, se espera un instante en vez de hablar con la que caiga.
    void Promise.race([cargando, new Promise((r) => setTimeout(r, 700))]).then(decirlo);
  }
}

export function callarVoz(): void {
  void Speech.stop();
}
