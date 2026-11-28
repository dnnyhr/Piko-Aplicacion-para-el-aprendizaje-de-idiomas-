/**
 * Las palabras del ejercicio de pronunciación de la app: las mismas que usa
 * el robot.
 *
 *   npm run gen:pronunciacion
 *
 * `robot/panel/palabras.json` elige cuáles y por qué cuestan; la forma, la
 * traducción, la voz y las otras formas de escribirla salen del diccionario
 * que publica el sitio (`web/datos/diccionario-miq.json`). Igual que en el
 * robot (`listarPalabras` en robot/panel/server.js): un id que el diccionario
 * no tenga se ignora, así sólo entran palabras confirmadas.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..');
const PALABRAS = path.join(RAIZ, 'robot', 'panel', 'palabras.json');
const DICCIONARIO = path.join(RAIZ, 'web', 'datos', 'diccionario-miq.json');
const DESTINO = path.resolve(AQUI, '..', 'content', 'pronunciacion.gen.ts');

interface Entrada {
  id: string;
  forma: string;
  es: string;
  voz?: string;
  variantes?: { escrituras?: { forma: string }[] };
}

async function main(): Promise<void> {
  const elegidas = JSON.parse(await fs.readFile(PALABRAS, 'utf8')) as {
    niveles: Record<string, string>;
    palabras: { id: string; nivel: number; motivo: string }[];
  };
  const dicc = JSON.parse(await fs.readFile(DICCIONARIO, 'utf8')) as { entradas: Entrada[] };
  const porId = new Map(dicc.entradas.map((e) => [e.id, e]));

  const palabras = elegidas.palabras
    .filter((p) => porId.has(p.id))
    .map((p) => {
      const e = porId.get(p.id) as Entrada;
      const formas = [e.forma, ...(e.variantes?.escrituras ?? []).map((x) => x.forma)];
      const unicas = [...new Map(formas.map((f) => [f.toLowerCase(), f])).values()];
      return { id: p.id, nivel: p.nivel, motivo: p.motivo, forma: e.forma, es: e.es, voz: e.voz ?? e.forma, formas: unicas };
    });

  const salida = [
    '/* eslint-disable */',
    '// Generado por `npm run gen:pronunciacion` desde robot/panel/palabras.json y',
    '// web/datos/diccionario-miq.json. No editar a mano.',
    '',
    "import type { PalabraPronunciacion } from '../src/core/pronunciacion/tipos';",
    '',
    `export const NIVELES_PRONUNCIACION: Record<number, string> = ${JSON.stringify(Object.fromEntries(Object.entries(elegidas.niveles).map(([k, v]) => [Number(k), v])), null, 2)};`,
    '',
    `export const PALABRAS_PRONUNCIACION: readonly PalabraPronunciacion[] = ${JSON.stringify(palabras, null, 2)};`,
    '',
  ].join('\n');
  await fs.writeFile(DESTINO, salida, 'utf8');
  console.log(`  ${palabras.length} palabras → ${path.relative(RAIZ, DESTINO)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
