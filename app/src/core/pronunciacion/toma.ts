/**
 * Una toma de micrófono, tal como la arma el robot (`robot/panel/public/oido.js`):
 * cuadros de PCM que van llegando, un detector simple de voz que da la
 * respuesta por terminada después de un silencio corto, y el WAV de 16 bits
 * que espera el oído (`robot/escucha/oido.py`).
 *
 * Se baja a 16 kHz antes de mandar: es lo que usa el modelo y, por el túnel,
 * un tercio de lo que pesaría a 48 kHz.
 *
 * Puro: se prueba en Node.
 */

export const SR_OIDO = 16000;

const MS_RUIDO = 300; // lo primero que se oye es el piso de ruido
const MS_SILENCIO_FINAL = 900; // tanto callado después de hablar = terminó
const UMBRAL_MINIMO = 0.012; // RMS: por debajo nunca es voz

export function rms(c: Float32Array): number {
  let s = 0;
  for (let i = 0; i < c.length; i++) s += (c[i] as number) * (c[i] as number);
  return c.length ? Math.sqrt(s / c.length) : 0;
}

export class Toma {
  private cuadros: Float32Array[] = [];
  private muestras = 0;
  private piso = 0;
  private nPiso = 0;
  private ultimaVoz = 0;
  hayVoz = false;
  terminada = false;

  constructor(readonly sr: number) {}

  get segundos(): number {
    return this.muestras / this.sr;
  }

  /** Suma un cuadro. Devuelve true si con él la respuesta quedó terminada. */
  agregar(c: Float32Array): boolean {
    if (this.terminada) return true;
    this.cuadros.push(c);
    this.muestras += c.length;
    const ms = (this.muestras / this.sr) * 1000;
    const nivel = rms(c);
    if (ms < MS_RUIDO) {
      this.piso += nivel;
      this.nPiso++;
      return false;
    }
    const umbral = Math.max(UMBRAL_MINIMO, (this.piso / Math.max(this.nPiso, 1)) * 3);
    if (nivel > umbral) {
      this.hayVoz = true;
      this.ultimaVoz = ms;
    } else if (this.hayVoz && ms - this.ultimaVoz > MS_SILENCIO_FINAL) {
      this.terminada = true;
    }
    return this.terminada;
  }

  /** Todo lo grabado, a 16 kHz. */
  audio(): Float32Array {
    const todo = new Float32Array(this.muestras);
    let o = 0;
    for (const c of this.cuadros) {
      todo.set(c, o);
      o += c.length;
    }
    return remuestrear(todo, this.sr, SR_OIDO);
  }

  wav(): Uint8Array {
    return aWav(this.audio(), SR_OIDO);
  }
}

/** A otra frecuencia, con promedio por tramo al bajar (sin aliasing grueso). */
export function remuestrear(x: Float32Array, desde: number, hacia: number): Float32Array {
  if (desde === hacia || x.length === 0) return x;
  const n = Math.floor((x.length * hacia) / desde);
  const y = new Float32Array(n);
  const paso = desde / hacia;
  for (let i = 0; i < n; i++) {
    const a = i * paso;
    const b = Math.min(x.length, a + paso);
    let s = 0;
    let k = 0;
    for (let j = Math.floor(a); j < Math.ceil(b); j++) {
      s += x[j] as number;
      k++;
    }
    y[i] = k ? s / k : 0;
  }
  return y;
}

/** WAV mono de 16 bits. La cabecera son 44 bytes fijos. */
export function aWav(x: Float32Array, sr: number): Uint8Array {
  const buf = new ArrayBuffer(44 + x.length * 2);
  const v = new DataView(buf);
  const texto = (o: number, t: string) => {
    for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i));
  };
  texto(0, 'RIFF');
  v.setUint32(4, 36 + x.length * 2, true);
  texto(8, 'WAVE');
  texto(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  texto(36, 'data');
  v.setUint32(40, x.length * 2, true);
  let o = 44;
  for (let i = 0; i < x.length; i++, o += 2) {
    const s = Math.max(-1, Math.min(1, x[i] as number));
    v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buf);
}
