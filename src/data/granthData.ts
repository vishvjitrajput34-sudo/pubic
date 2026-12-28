import {BHAGAVATA_BOOK} from './bhagavataData';
import {DEVI_BHAGAVATA_BOOK} from './deviBhagavataData';
import type {GranthBook, GranthChapter, GranthId} from './granthTypes';
import {RAMAYANA_BOOK} from './ramayanaData';
import {VEDAS_BOOK} from './vedasData';

export type {GranthBook, GranthChapter, GranthId};

export const GRANTH_BOOKS: GranthBook[] = [
  RAMAYANA_BOOK,
  BHAGAVATA_BOOK,
  DEVI_BHAGAVATA_BOOK,
  VEDAS_BOOK,
];
