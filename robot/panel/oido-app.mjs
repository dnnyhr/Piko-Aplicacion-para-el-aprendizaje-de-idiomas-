/**
 * El oído de Piko para la app: enciende robot/escucha y lo publica por el
 * túnel de Cloudflare, para que la app (en cualquier teléfono, con internet)
 * le pregunte a esta PC.
 *
 *   npm run oido:app
 *
 * Mientras esto corre, la app evalúa la pronunciación. Al cerrarlo (Ctrl+C) se
 * apagan los dos y la app vuelve a decir que Piko todavía no escucha sin
 * internet: no hay nada que configurar en los teléfonos.
 *
 * Una sola vez, para crear el túnel y su dirección:
 *
 *   cloudflared tunnel create piko-oido
 *   cloudflared tunnel route dns piko-oido oido-piko.mugiware.com
 *
 * El nombre del túnel se puede cambiar con PIKO_TUNEL; la dirección la usa la
 * app (EXPO_PUBLIC_PIKO_OIDO, ver app/src/features/pronunciacion/oido.ts).
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ESCUCHA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'escucha');
const PUERTO = process.env.PIKO_OIDO_PUERTO || '4710';
const TUNEL = process.env.PIKO_TUNEL || 'piko-oido';

const candidatos = [
  path.join(ESCUCHA, '.venv', 'bin', 'python'),
  path.join(ESCUCHA, '.venv', 'Scripts', 'python.exe'),
];
const python = candidatos.find((p) => fs.existsSync(p)) || (process.platform === 'win32' ? 'python' : 'python3');

const hijos = [
  spawn(python, ['servidor.py', '--puerto', PUERTO], { cwd: ESCUCHA, stdio: 'inherit' }),
  spawn('cloudflared', ['tunnel', '--no-autoupdate', 'run', '--url', `http://127.0.0.1:${PUERTO}`, TUNEL], { stdio: 'inherit' }),
];

const apagar = (codigo = 0) => {
  for (const h of hijos) if (h.exitCode === null) h.kill('SIGTERM');
  process.exit(codigo);
};
hijos[1].on('error', () => {
  console.error('No encontré cloudflared. Instalalo y creá el túnel (ver el comentario de oido-app.mjs).');
  apagar(1);
});
for (const h of hijos) h.on('exit', (c) => apagar(c ?? 0));
for (const senal of ['SIGINT', 'SIGTERM']) process.on(senal, () => apagar(0));
