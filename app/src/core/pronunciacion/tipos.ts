/**
 * El ejercicio de pronunciación: lo que se le pide decir al estudiante y lo
 * que contesta el oído de Piko (`robot/escucha/oido.py`, `Oido.evaluar`).
 */

export interface PalabraPronunciacion {
  id: string;
  /** 1 fácil, 2 media, 3 difícil. */
  nivel: number;
  /** Por qué cuesta, citando la gramática. */
  motivo: string;
  /** Como la escribe el diccionario. */
  forma: string;
  es: string;
  /** Cómo la dice la voz en español. */
  voz: string;
  /** Todas las escrituras que valen como respuesta. */
  formas: readonly string[];
}

export type Exigencia = 'suave' | 'normal' | 'estricta';

export interface LetraOida {
  letra: string;
  seguridad: number;
  /** Si cuenta para la nota (la h y la g junto a consonante, no). */
  cuenta: boolean;
}

/** Lo que devuelve `POST /evaluar`. Nunca hay «mal»: lo que no llega es «casi». */
export interface ResultadoOido {
  veredicto: 'bien' | 'casi' | 'silencio';
  /** Lo que transcribió el modelo sin pistas. */
  oyo: string;
  forma?: string;
  letras?: LetraOida[];
  puntaje?: number;
  minimo?: number;
  parecido?: number;
  otra_palabra?: boolean;
  pista?: { tipo: 'letra' | 'vocal_larga'; letra: string; posicion: number } | null;
}
