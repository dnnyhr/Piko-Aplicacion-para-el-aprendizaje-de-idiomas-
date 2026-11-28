/**
 * Sistema de diseño de Piko.
 *
 * La paleta y las tipografías vienen de la landing (`web/index.html`) y del
 * manual de marca. La gramática visual sale de la pintura primitivista de
 * Solentiname y de las casas pintadas del Caribe: color plano saturado,
 * profundidad en capas (verde hondo atrás, follaje redondeado al pie, papel
 * adelante, que es lo que se toca) y un color por lengua. Superficies planas
 * de esquinas suaves, sin labios, degradados ni sombras difusas — que además
 * cuestan caro en gama baja.
 */

export const color = {
  // Verdes — la identidad
  verde: '#0F5D3D',
  verdeHondo: '#0A4530',
  verdeBosque: '#197249',
  verdeMonte: '#327945',
  verdeHoja: '#61A66B',
  verdePasto: '#97C137',

  // Cielo
  cielo: '#60C5FA',
  cieloHondo: '#3AA8E0',
  nube: '#DDF1FC',

  // Papel — los fondos
  papel: '#F7F0E4',
  papelHondo: '#ECE1CC',
  blanco: '#FFFFFF',

  // Acentos del chocoyo
  copete: '#E97927',
  pico: '#E8A429',
  picoHondo: '#C9862060',

  // Tinta
  grafito: '#16241D',
  tinta: '#33453B',
  tintaSuave: '#56655B',

  // Bordes y superficies neutras
  borde: '#E3DACA',
  bordeHondo: '#CFC3AD',

  // Labios y tintas de los botones de color
  labioVerde: '#7BA22C',
  labioPico: '#C08417',
  tintaCielo: '#0B3D57',
  tintaPico: '#5C3D02',

  // El rediseño: tintas sobre verde hondo, follaje y los colores de cada lengua
  menta: '#8FD3B0',
  hojaClara: '#DCE9BE',
  ranura: '#1C5A3F',
  tintaBosque: '#37634A',
  copeteSuave: '#FBE7DA',
  copeteHondo: '#C25E14',
  coral: '#C75B7A',
  coralSuave: '#F6E3EA',
  ambarHondo: '#8F5A12',
  cieloTinta: '#1D6FA5',
  /** Sólo en las pantallas del maestro: el niño nunca ve rojo. */
  alerta: '#B3261E',
  /** El borde de las tarjetas: invisible en lo normal, oscuro con alto contraste. */
  contorno: 'transparent',

  // Lo que cambia de rol con el alto contraste
  barra: '#97C137',
  bordeElegido: '#60C5FA',

  /**
   * Estados de respuesta. El error es ámbar, nunca rojo: Piko refuerza sin
   * regañar, y un aspa roja en la cara de un niño que recién empieza a hablar
   * su propia lengua es exactamente lo contrario de lo que buscamos.
   */
  acierto: '#97C137',
  aciertoFondo: '#EDF8D9',
  aciertoTinta: '#3F6B0E',
  intento: '#E8A429',
  intentoFondo: '#FDF2DC',
  intentoTinta: '#8A5A08',
} as const;

export type Paleta = { readonly [K in keyof typeof color]: string };

/**
 * El alto contraste de «Mi forma de aprender».
 *
 * Sigue siendo Piko: los botones conservan su verde, su celeste y su ámbar,
 * pero más limpios y con tinta casi negra; el papel pasa a blanco y los bordes
 * se vuelven oscuros para que cada tarjeta se distinga aunque se vea poco el
 * color. `tests/contraste.test.ts` comprueba las parejas de texto y fondo.
 */
export const colorContraste: Paleta = {
  verde: '#0A4530',
  verdeHondo: '#00261A',
  verdeBosque: '#0A4530',
  verdeMonte: '#0A4530',
  verdeHoja: '#0A4530',
  verdePasto: '#B6E34A',

  cielo: '#9ADCFF',
  cieloHondo: '#0B4F7A',
  nube: '#E3F5FF',

  papel: '#FFFFFF',
  papelHondo: '#E6E6E6',
  blanco: '#FFFFFF',

  copete: '#8F3600',
  pico: '#FFC94D',
  picoHondo: '#7A5200',

  grafito: '#000000',
  tinta: '#0D0D0D',
  tintaSuave: '#1F2A24',

  borde: '#16241D',
  bordeHondo: '#000000',

  labioVerde: '#00261A',
  labioPico: '#5C3D02',
  tintaCielo: '#00212F',
  tintaPico: '#2B1C00',

  menta: '#D6F7E6',
  hojaClara: '#C9DDA0',
  ranura: '#0A4530',
  tintaBosque: '#D6F7E6',
  copeteSuave: '#FFE3D0',
  copeteHondo: '#8F3600',
  coral: '#8A2546',
  coralSuave: '#FBE0EA',
  ambarHondo: '#5C3D02',
  cieloTinta: '#0B4F7A',
  alerta: '#8C0F0A',
  contorno: '#16241D',

  barra: '#0A4530',
  bordeElegido: '#0B4F7A',

  acierto: '#1E6B00',
  aciertoFondo: '#E9FBD0',
  aciertoTinta: '#174D00',
  intento: '#8A5A08',
  intentoFondo: '#FFF0CC',
  intentoTinta: '#4F2F00',
};

/** Escala de 4 puntos. */
export const espacio = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radio = {
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 30,
  redondo: 999,
} as const;

export const fuente = {
  titulo: 'Fredoka_600SemiBold',
  tituloFuerte: 'Fredoka_700Bold',
  boton: 'Fredoka_600SemiBold',
  cuerpo: 'NunitoSans_400Regular',
  cuerpoFuerte: 'NunitoSans_700Bold',
  cuerpoMedio: 'NunitoSans_600SemiBold',
} as const;

export const texto = {
  display: { fontFamily: fuente.titulo, fontSize: 32, lineHeight: 36, letterSpacing: -0.3 },
  titulo: { fontFamily: fuente.titulo, fontSize: 26, lineHeight: 30 },
  subtitulo: { fontFamily: fuente.titulo, fontSize: 19, lineHeight: 24 },
  cuerpo: { fontFamily: fuente.cuerpo, fontSize: 16, lineHeight: 24 },
  cuerpoFuerte: { fontFamily: fuente.cuerpoFuerte, fontSize: 16, lineHeight: 24 },
  chico: { fontFamily: fuente.cuerpo, fontSize: 13, lineHeight: 18 },
  etiqueta: {
    fontFamily: fuente.cuerpoMedio,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
  },
  /** El sobretítulo en pastilla: «Sin internet · sin datos». */
  sello: {
    fontFamily: fuente.titulo,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
  },
} as const;

/**
 * Grosor del labio inferior. El rediseño lo quitó: todo es plano y lo que se
 * toca se achica un poco al presionarse. Queda en cero para el código viejo.
 */
export const labio = { normal: 0, chico: 0 } as const;

/** Duraciones de animación. Cortas: la app tiene que sentirse instantánea. */
export const tiempo = { rapido: 120, normal: 200, lento: 380 } as const;
