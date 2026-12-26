export interface ChalisaItem {
  id: string;
  title: string;
  deity: string;
  tradition: string;
  coverUrl: string;
  avahanMantra: string;
  avahanMeaning: string;
  openingDoha?: string;
  chaupai: string;
  closingDoha: string;
  phalashruti?: string;
}

export interface StotraVerse {
  number: number;
  sanskrit: string;
  bhavarth: string;
}

export interface MantraItem {
  id: string;
  group: 'avahan' | 'navagraha';
  title: string;
  subtitle: string;
  dayOrMeta?: string;
  sanskrit: string;
  beejMantra?: string;
  bhavarth: string;
}
