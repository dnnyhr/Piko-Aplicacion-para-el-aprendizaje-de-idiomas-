/**
 * El oído de Piko desde la app: el mismo modelo que usa el robot
 * (`robot/escucha`, MMS-1b-all de Meta con su adaptador de miskito), que corre
 * en una PC y la app lo alcanza por un túnel de Cloudflare.
 *
 * El modelo pesa casi 4 GB: no entra en un teléfono de gama baja. Por eso, por
 * ahora, la app sólo escucha cuando esa PC está encendida (`npm run oido:app`
 * en robot/panel). Antes de cada ejercicio se pregunta si está; si no, Piko lo
 * dice y no se graba nada.
 *
 * Los audios no se guardan en ningún lado: el oído los evalúa en memoria y los
 * descarta (ver robot/escucha/oido.py).
 */

import type { Exigencia, ResultadoOido } from '../../core/pronunciacion/tipos';

/** Se puede apuntar a otro lado con EXPO_PUBLIC_PIKO_OIDO (p. ej. http://localhost:4710). */
export const URL_OIDO = (process.env.EXPO_PUBLIC_PIKO_OIDO || 'https://oido-piko.mugiware.com').replace(/\/$/, '');

const ESPERA_SALUD_MS = 5000;
const ESPERA_EVALUAR_MS = 30000;

async function conPlazo(url: string, init: RequestInit, ms: number): Promise<Response> {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: control.signal });
  } finally {
    clearTimeout(reloj);
  }
}

/** Si el oído está encendido y con el modelo cargado. Nunca tira: sin red, false. */
export async function oidoListo(): Promise<boolean> {
  try {
    const r = await conPlazo(`${URL_OIDO}/salud`, { method: 'GET' }, ESPERA_SALUD_MS);
    if (!r.ok) return false;
    const s = (await r.json()) as { listo?: boolean };
    return s.listo === true;
  } catch {
    return false;
  }
}

export class OidoApagado extends Error {
  constructor(motivo: string) {
    super(motivo);
    this.name = 'OidoApagado';
  }
}

/** Manda la grabación y devuelve lo que oyó Piko. */
export async function evaluarPronunciacion(
  wav: Uint8Array,
  formas: readonly string[],
  exigencia: Exigencia = 'normal',
): Promise<ResultadoOido> {
  const q = `formas=${encodeURIComponent(JSON.stringify(formas))}&exigencia=${exigencia}`;
  let r: Response;
  try {
    r = await conPlazo(
      `${URL_OIDO}/evaluar?${q}`,
      { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: wav as unknown as RequestInit['body'] },
      ESPERA_EVALUAR_MS,
    );
  } catch {
    throw new OidoApagado('sin conexión con el oído');
  }
  let cuerpo: Record<string, unknown> = {};
  try {
    cuerpo = (await r.json()) as Record<string, unknown>;
  } catch {
    /* Cloudflare contesta HTML cuando el túnel está caído */
  }
  if (!r.ok || typeof cuerpo.veredicto !== 'string') {
    throw new OidoApagado(typeof cuerpo.error === 'string' ? cuerpo.error : `el oído contestó ${r.status}`);
  }
  return cuerpo as unknown as ResultadoOido;
}
