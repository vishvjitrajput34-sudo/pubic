export type GranthId = 'ramayana' | 'bhagavata' | 'devi-bhagavata' | 'vedas';

export interface GranthVerse {
  label?: string;
  sanskrit: string;
  hindi: string;
}

export interface GranthSection {
  heading: string;
  paragraphs: string[];
}

export interface GranthChapter {
  id: string;
  order: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  metaLine?: string;
  kathaHi: string[];
  sections?: GranthSection[];
  highlights?: string[];
  verses: GranthVerse[];
  saar?: string;
  colophon?: string;
}

export interface GranthBook {
  id: GranthId;
  tabLabel: string;
  title: string;
  subtitle: string;
  totalLabel: string;
  description: string;
  chapters: GranthChapter[];
}
