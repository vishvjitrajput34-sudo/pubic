import {GITA_PART_1} from './gitaPart1';
import {GITA_PART_2} from './gitaPart2';
import {GITA_PART_3} from './gitaPart3';
import type {GitaShloka} from './gitaTypes';

export {GITA_CHAPTERS, type GitaChapterInfo, type GitaShloka} from './gitaTypes';

export const GITA_SHLOKAS: GitaShloka[] = [
  ...GITA_PART_1,
  ...GITA_PART_2,
  ...GITA_PART_3,
];
