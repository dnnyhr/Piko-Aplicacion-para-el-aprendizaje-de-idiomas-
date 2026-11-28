/**
 * El color de cada lengua.
 *
 * Sale de las casas pintadas de Bluefields y Laguna de Perlas: cada lengua
 * recibe un color y lo conserva en toda la app, así que el estudiante la
 * reconoce por el color antes de leer la palabra. Van con su ficha de dos
 * letras y el lugar donde se habla.
 */

import type { LangCode } from '../core/content/schema';
import type { Paleta } from './tokens';

export interface AspectoLengua {
  /** Las dos letras de la ficha. */
  abrev: string;
  /** Cómo se llama en su propia lengua: así la encuentra quien la habla. */
  autonimo: string;
  donde: string;
  acento: string;
  suave: string;
  /** La tinta legible sobre el acento. */
  sobreAcento: string;
}

export function aspectoLengua(lang: LangCode | 'bzk', color: Paleta): AspectoLengua {
  switch (lang) {
    case 'miq':
      return { abrev: 'MI', autonimo: 'Miskitu', donde: 'Río Coco, Bilwi y Puerto Cabezas', acento: color.copete, suave: color.copeteSuave, sobreAcento: color.papel };
    case 'sum':
      return { abrev: 'MA', autonimo: 'Mayangna', donde: 'Bosawás, Musawás y Sikilta', acento: color.pico, suave: color.intentoFondo, sobreAcento: color.verdeHondo };
    case 'rma':
      return { abrev: 'RA', autonimo: 'Rama', donde: 'Rama Cay y Bluefields', acento: color.cieloHondo, suave: color.nube, sobreAcento: color.papel };
    case 'cab':
      return { abrev: 'GA', autonimo: 'Garifuna', donde: 'Orinoco y Laguna de Perlas', acento: color.coral, suave: color.coralSuave, sobreAcento: color.papel };
    case 'eng':
      return { abrev: 'IN', autonimo: 'English', donde: 'Bluefields, Corn Island y Bilwi', acento: color.verde, suave: color.aciertoFondo, sobreAcento: color.papel };
    case 'bzk':
      return { abrev: 'KR', autonimo: 'Kriol', donde: 'Bluefields y Corn Island', acento: color.ambarHondo, suave: color.intentoFondo, sobreAcento: color.papel };
    default:
      return { abrev: 'ES', autonimo: 'Español', donde: 'Toda Nicaragua', acento: color.verdeHoja, suave: color.hojaClara, sobreAcento: color.verdeHondo };
  }
}
