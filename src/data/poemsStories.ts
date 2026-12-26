import type {Story} from '../types';
import {POEMS_PART_1} from './poemsPart1';
import {POEMS_PART_2} from './poemsPart2';
import {POEMS_PART_3} from './poemsPart3';
import {POEMS_PART_4} from './poemsPart4';

export const MOTIVATIONAL_POEMS: Story[] = [
  ...POEMS_PART_1,
  ...POEMS_PART_2,
  ...POEMS_PART_3,
  ...POEMS_PART_4,
];
