/**
 * Lo que dice Piko después de escuchar. Son las mismas frases que el robot
 * (`robot/panel/public/index.html`, «calificar»), con la misma regla de
 * `ui/piko/frases.ts`: cuando no sale, Piko nunca dice «mal» ni «incorrecto»;
 * reconoce el intento, muestra cómo es y, si el oído encontró un sonido flojo,
 * lo nombra como quien muestra, no como quien marca.
 *
 * Puro: se prueba en Node.
 */

import type { Rng } from '../ids';
import type { ResultadoOido } from './tipos';

export const ACIERTO = ['¡Esa es!', '¡Bien ahí!', '¡Muy bien!', '¡Le atinaste!', '¡Así se hace!'] as const;
export const INTENTO = ['Casi. Escuchá cómo es:', 'Buen intento. Es así:', 'Ya casi. Se dice:', 'La próxima sale. Es:'] as const;
export const OTRA = ['¡Buen intento! Vamos con otra.', '¡Bien que lo probaste! Vamos con otra.'] as const;
export const SIN_OIR = '¿Lo decís otra vez? No te escuché.';

/** Lo que se muestra mientras Piko no puede escuchar (el oído está apagado). */
export const TODAVIA_NO_OFFLINE = 'Todavía seguimos trabajando para que Piko escuche 100% sin internet.';

const alAzar = <T>(lista: readonly T[], rng: Rng): T => lista[Math.floor(rng() * lista.length)] as T;

export interface RespuestaPiko {
  tono: 'bien' | 'casi' | 'silencio';
  /** Lo que dice primero. */
  frase: string;
  /** La pista escrita: «Escuchá la «k»». */
  pista: string | null;
  /** La pista dicha: «Escuchá la k:». */
  pistaEnVoz: string | null;
}

/** La pista del sonido que más costó, o null. */
export function pistaDe(r: ResultadoOido): { escrita: string; voz: string } | null {
  if (!r.pista) return null;
  const letra = r.pista.letra;
  if (r.pista.tipo === 'vocal_larga') {
    const base = letra.normalize('NFD')[0] ?? letra;
    return { escrita: `La «${letra}» es larga`, voz: `Con la ${base} larga:` };
  }
  return { escrita: `Escuchá la «${letra}»`, voz: `Escuchá la ${letra}:` };
}

/**
 * `intento` empieza en 1; con `intentos` agotados y sin acertar, Piko pasa a
 * otra palabra con un elogio al intento.
 */
export function respuestaDePiko(r: ResultadoOido, intento: number, intentos: number, rng: Rng = Math.random): RespuestaPiko {
  if (r.veredicto === 'silencio') return { tono: 'silencio', frase: SIN_OIR, pista: null, pistaEnVoz: null };
  if (r.veredicto === 'bien') return { tono: 'bien', frase: alAzar(ACIERTO, rng), pista: null, pistaEnVoz: null };
  if (intento >= intentos) return { tono: 'casi', frase: alAzar(OTRA, rng), pista: null, pistaEnVoz: null };
  const p = pistaDe(r);
  return { tono: 'casi', frase: alAzar(INTENTO, rng), pista: p?.escrita ?? null, pistaEnVoz: p?.voz ?? null };
}
