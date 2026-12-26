export type SaptashatiGroup =
  | 'purva-anga'
  | 'prathama-charitra'
  | 'madhyama-charitra'
  | 'uttama-charitra'
  | 'samapan';

export interface SaptashatiVerse {
  label?: string;
  sanskrit: string;
  hindi: string;
}

export interface SaptashatiSection {
  id: string;
  order: number;
  group: SaptashatiGroup;
  groupLabel: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  dhyanSanskrit?: string;
  dhyanHindi?: string;
  introHi?: string;
  kathaHi?: string[];
  verses: SaptashatiVerse[];
  colophon?: string;
}

export interface SaptashatiAarti {
  id: string;
  title: string;
  subtitle: string;
  lyrics: string;
  closingNote?: string;
}
