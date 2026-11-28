import { describe, expect, it } from 'vitest';
import { aWav, remuestrear, Toma, SR_OIDO } from '@core/pronunciacion/toma';
import { respuestaDePiko, SIN_OIR, OTRA } from '@core/pronunciacion/respuesta';
import { PALABRAS_PRONUNCIACION } from '../content/pronunciacion.gen';

const SR = 48000;
const cuadro = (amp: number, ms = 20) => {
  const n = Math.round((SR * ms) / 1000);
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) c[i] = amp * Math.sin((2 * Math.PI * 220 * i) / SR);
  return c;
};

describe('la toma del micrófono', () => {
  it('termina sola después de hablar y callar', () => {
    const t = new Toma(SR);
    for (let i = 0; i < 15; i++) t.agregar(cuadro(0.002)); // piso de ruido
    for (let i = 0; i < 20; i++) t.agregar(cuadro(0.3)); // voz
    expect(t.hayVoz).toBe(true);
    let fin = false;
    for (let i = 0; i < 60 && !fin; i++) fin = t.agregar(cuadro(0.002));
    expect(fin).toBe(true);
  });

  it('sin voz no termina antes de tiempo', () => {
    const t = new Toma(SR);
    for (let i = 0; i < 100; i++) expect(t.agregar(cuadro(0.002))).toBe(false);
    expect(t.hayVoz).toBe(false);
  });

  it('arma un WAV de 16 bits a 16 kHz, como el del robot', () => {
    const t = new Toma(SR);
    t.agregar(cuadro(0.5, 1000));
    const wav = t.wav();
    const v = new DataView(wav.buffer);
    expect(String.fromCharCode(...wav.slice(0, 4))).toBe('RIFF');
    expect(v.getUint32(24, true)).toBe(SR_OIDO);
    expect(v.getUint16(34, true)).toBe(16);
    expect(wav.length).toBe(44 + SR_OIDO * 2);
  });

  it('remuestrear y aWav se llevan bien con lo vacío', () => {
    expect(remuestrear(new Float32Array(0), SR, SR_OIDO).length).toBe(0);
    expect(aWav(new Float32Array(0), SR_OIDO).length).toBe(44);
  });
});

describe('lo que dice Piko', () => {
  it('nunca dice mal: silencio, acierto, intento y otra', () => {
    expect(respuestaDePiko({ veredicto: 'silencio', oyo: '' }, 1, 3).frase).toBe(SIN_OIR);
    expect(respuestaDePiko({ veredicto: 'bien', oyo: 'yul' }, 1, 3).tono).toBe('bien');
    const casi = respuestaDePiko(
      { veredicto: 'casi', oyo: 'tinki', pista: { tipo: 'letra', letra: 'k', posicion: 3 } },
      1,
      3,
    );
    expect(casi.pista).toBe('Escuchá la «k»');
    expect(casi.pistaEnVoz).toBe('Escuchá la k:');
    expect(OTRA).toContain(respuestaDePiko({ veredicto: 'casi', oyo: '' }, 3, 3).frase);
    for (const r of [casi, respuestaDePiko({ veredicto: 'casi', oyo: '' }, 3, 3)]) {
      expect(r.frase.toLowerCase()).not.toMatch(/\bmal\b|incorrect/);
    }
  });

  it('la vocal larga se nombra como larga', () => {
    const r = respuestaDePiko({ veredicto: 'casi', oyo: 'kati', pista: { tipo: 'vocal_larga', letra: 'â', posicion: 1 } }, 1, 3);
    expect(r.pista).toBe('La «â» es larga');
    expect(r.pistaEnVoz).toBe('Con la a larga:');
  });
});

describe('las palabras', () => {
  it('son las del robot, con al menos una forma cada una', () => {
    expect(PALABRAS_PRONUNCIACION.length).toBeGreaterThan(10);
    for (const p of PALABRAS_PRONUNCIACION) {
      expect(p.formas.length).toBeGreaterThan(0);
      expect([1, 2, 3]).toContain(p.nivel);
    }
  });
});
