import {SAPTASHATI_CHAPTERS_1_TO_6} from './saptashatiChapters1';
import {SAPTASHATI_CHAPTERS_7_TO_13} from './saptashatiChapters2';
import {DURGA_AARTIS, SAPTASHATI_SAMAPAN} from './saptashatiClosing';
import {SAPTASHATI_PURVA_ANGA} from './saptashatiStotras';
import type {SaptashatiGroup, SaptashatiSection} from './saptashatiTypes';

export type {SaptashatiAarti, SaptashatiGroup, SaptashatiSection, SaptashatiVerse} from './saptashatiTypes';
export {DURGA_AARTIS};

export const SAPTASHATI_SECTIONS: SaptashatiSection[] = [
  ...SAPTASHATI_PURVA_ANGA,
  ...SAPTASHATI_CHAPTERS_1_TO_6,
  ...SAPTASHATI_CHAPTERS_7_TO_13,
  ...SAPTASHATI_SAMAPAN,
].sort((a, b) => a.order - b.order);

export const SAPTASHATI_GROUPS: Array<{id: SaptashatiGroup; label: string}> = [
  {id: 'purva-anga', label: 'पूर्व अंग एवं स्तोत्र'},
  {id: 'prathama-charitra', label: 'प्रथम चरित्र (अध्याय 1)'},
  {id: 'madhyama-charitra', label: 'मध्यम चरित्र (अध्याय 2–4)'},
  {id: 'uttama-charitra', label: 'उत्तम चरित्र (अध्याय 5–13)'},
  {id: 'samapan', label: 'समापन एवं क्षमा प्रार्थना'},
];
