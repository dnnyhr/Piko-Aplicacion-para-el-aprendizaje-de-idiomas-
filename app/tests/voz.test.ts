import { describe, expect, it } from 'vitest';
import { elegirVoz, type VozDisponible } from '@core/voz/elegir';

const v = (name: string, language: string, extra: Partial<VozDisponible> = {}): VozDisponible => ({
  identifier: name,
  name,
  language,
  ...extra,
});

/** Lo que trae una Mac: muchas voces de efecto, ninguna es-US. */
const MAC = [
  v('Albert', 'en-US'),
  v('Bad News', 'en-US'),
  v('Zarvox', 'en-US'),
  v('Eddy (español (México))', 'es-MX'),
  v('Grandpa (español (España))', 'es-ES'),
  v('Mónica', 'es-ES'),
  v('Paulina', 'es-MX'),
  v('Samantha', 'en-US'),
  v('Daniel', 'en-GB'),
];

describe('la voz de Piko', () => {
  it('sin voz es-US, elige una voz natural de América y no un efecto', () => {
    expect(elegirVoz(MAC, 'es-US')?.name).toBe('Paulina');
  });

  it('en inglés, Samantha antes que Albert o Zarvox', () => {
    expect(elegirVoz(MAC, 'en-US')?.name).toBe('Samantha');
  });

  it('prefiere la calidad mejorada', () => {
    const voces = [v('Paulina', 'es-MX'), v('Paulina (mejorada)', 'es-MX', { quality: 'Enhanced', identifier: 'x.premium' })];
    expect(elegirVoz(voces, 'es-US')?.identifier).toBe('x.premium');
  });

  it('en Android prefiere la voz local a la que necesita internet', () => {
    const voces = [v('es-us-x-esd-network', 'es-US'), v('es-us-x-esc-local', 'es-US')];
    expect(elegirVoz(voces, 'es-US')?.name).toBe('es-us-x-esc-local');
  });

  it('sin ninguna voz de la lengua, no inventa', () => {
    expect(elegirVoz([v('Samantha', 'en-US')], 'es-US')).toBeNull();
  });
});
