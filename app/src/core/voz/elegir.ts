/**
 * Qué voz del sistema usa Piko.
 *
 * Pedirle a la síntesis una lengua («es-US») sin decir qué voz deja la
 * elección al sistema, y ahí está el problema: si no hay una voz exacta para
 * esa región, el navegador o el teléfono agarra la primera que encuentra —en
 * una Mac pueden ser «Zarvox» o «Bad News», que son efectos—, o una voz
 * robótica de las de compatibilidad. Así sonaba Piko horrible.
 *
 * Esto mira todas las voces instaladas y elige la más natural para la lengua:
 * descarta los efectos y las voces de compatibilidad, prefiere las de calidad
 * mejorada, las neuronales y las que andan sin internet, y entre regiones del
 * español prefiere las de América (Nicaragua habla como Centroamérica, no como
 * Madrid).
 *
 * Puro, sin React ni expo: se prueba en Node.
 */

export interface VozDisponible {
  identifier: string;
  name: string;
  language: string;
  /** `Enhanced` en las voces de mejor calidad (iOS). */
  quality?: string;
}

/** Voces de efecto o de compatibilidad (macOS/iOS): suenan a robot o a chiste. */
const DESCARTADAS = [
  'albert', 'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'buenas noticias', 'cellos', 'fred', 'jester',
  'junior', 'kathy', 'organ', 'ralph', 'superstar', 'trinoids', 'whisper', 'wobble', 'zarvox', 'good news',
  'grandma', 'grandpa', 'rocko', 'eddy', 'flo', 'reed', 'sandy', 'shelley', 'pipe organ', 'hysterical',
  'deranged', 'princess', 'agnes', 'bruce', 'vicki', 'victoria',
];

/** Voces conocidas por sonar bien. Suman, no son obligatorias. */
const BUENAS = [
  'neural', 'natural', 'premium', 'enhanced', 'mejorada', 'siri', 'google', 'online',
  'paulina', 'mónica', 'monica', 'juan', 'sabina', 'dalia', 'jorge', 'elena', 'helena', 'paloma', 'camila',
  'samantha', 'aria', 'jenny', 'guy', 'ava', 'allison', 'susan', 'zira',
];

/** Del español, en este orden: Centroamérica y vecinos primero, España al final. */
const REGIONES_ES = ['es-NI', 'es-US', 'es-419', 'es-MX', 'es-CR', 'es-HN', 'es-GT', 'es-SV', 'es-PA', 'es-CO', 'es-PE', 'es-AR', 'es-CL', 'es-ES'];
const REGIONES_EN = ['en-US', 'en-GB', 'en-AU', 'en-CA', 'en-IE', 'en-ZA', 'en-IN'];

const normal = (lang: string) => lang.replace('_', '-').toLowerCase();

/** Cuánto vale una voz para `lang` (más es mejor), o null si no sirve. */
export function puntaje(voz: VozDisponible, lang: string): number | null {
  const pedido = normal(lang);
  const suya = normal(voz.language);
  const familia = pedido.split('-')[0] ?? pedido;
  if (!suya.startsWith(familia)) return null;

  const nombre = `${voz.name} ${voz.identifier}`.toLowerCase();
  // Los efectos se descartan por nombre exacto o al principio («Eddy (español)»).
  const corto = voz.name.toLowerCase().split(' (')[0]?.trim() ?? '';
  if (DESCARTADAS.includes(corto)) return null;
  // En iOS, las de compatibilidad vienen de «eloquence»: suenan a contestador.
  if (nombre.includes('eloquence')) return null;

  let p = 0;
  if (suya === pedido) p += 40;
  const regiones = familia === 'es' ? REGIONES_ES : familia === 'en' ? REGIONES_EN : [];
  const i = regiones.findIndex((r) => r.toLowerCase() === suya);
  if (i >= 0) p += 30 - i * 2;
  if (voz.quality === 'Enhanced') p += 25;
  if (BUENAS.some((b) => nombre.includes(b))) p += 15;
  // En Android, las «-network» necesitan internet: Piko tiene que hablar sin él.
  if (nombre.includes('network')) p -= 20;
  if (nombre.includes('local')) p += 5;
  if (nombre.includes('compact')) p -= 10;
  return p;
}

/** La mejor voz para `lang`, o null si no hay ninguna de esa lengua. */
export function elegirVoz(voces: readonly VozDisponible[], lang: string): VozDisponible | null {
  let mejor: VozDisponible | null = null;
  let mejorPuntaje = -Infinity;
  for (const v of voces) {
    const p = puntaje(v, lang);
    if (p !== null && p > mejorPuntaje) {
      mejor = v;
      mejorPuntaje = p;
    }
  }
  return mejor;
}
