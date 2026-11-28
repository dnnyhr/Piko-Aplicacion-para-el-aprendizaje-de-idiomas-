/**
 * La voz de los minijuegos: la misma de toda la app (`features/voz/hablar.ts`),
 * con la mejor voz del sistema para cada lengua.
 *
 * Las palabras suenan en su lengua (inglés americano; el miskito con la voz
 * en español y el texto preparado). Las frases de Piko, con la voz en
 * español: si la app está en miskito, preparadas igual que una palabra.
 */

import { callarVoz, hablar } from '../voz/hablar';
import { paraVozEspanola } from '../../core/content/voz';
import type { Voz } from '../../core/minijuegos/rayuela';
import type { IdiomaApp } from '../../ui/textos/traducir';

/** Cada `decir` nuevo invalida los avisos del anterior, que `stop` corta. */
let turno = 0;

/** Dice las voces una detrás de otra. `alTerminar` llega cuando calla. */
export function decir(voces: readonly Voz[], alTerminar?: () => void): void {
  const mio = ++turno;
  callarVoz();
  const cola = voces.filter((v) => v.texto.trim().length > 0);
  const fin = () => {
    if (mio === turno) alTerminar?.();
  };
  const siguiente = (i: number) => {
    if (mio !== turno) return;
    const v = cola[i];
    if (!v) return fin();
    // Las frases de Piko van en español; lo demás es una palabra que se aprende.
    hablar(v.texto, v.lang, {
      ritmo: v.lang.startsWith('es') ? 'frase' : 'palabra',
      onDone: () => siguiente(i + 1),
      onError: () => siguiente(i + 1),
      onStopped: fin,
    });
  };
  siguiente(0);
}

export function callar(): void {
  turno++;
  callarVoz();
}

/** Lo que dice Piko, en la lengua de la app. */
export function vozDePiko(frase: string, idioma: IdiomaApp): Voz {
  return idioma === 'miq' ? { texto: paraVozEspanola(frase), lang: 'es-US' } : { texto: frase, lang: 'es-US' };
}
