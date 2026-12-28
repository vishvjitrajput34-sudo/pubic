export type StoryCategory =
  | 'Bedtime'
  | 'Folklore'
  | 'Adventure'
  | 'Nature'
  | 'Friendship'
  | 'My Stories';

export type SvgSceneId =
  | 'starry-forest'
  | 'sunset-ocean'
  | 'mountain-lantern'
  | 'meadow-dawn'
  | 'rainy-window'
  | 'desert-dunes';

export type ReaderTheme = 'paper' | 'sepia' | 'night';
export type ReaderFontSize = 'sm' | 'md' | 'lg' | 'xl';
export type NavTab = 'library' | 'bhakti' | 'kundli' | 'shayari' | 'create' | 'bookmarks';

export interface StoryPage {
  id: string;
  chapterTitle?: string;
  text: string;
  illustrationUrl?: string;
  scenePreset?: SvgSceneId;
  focalPoint?: string;
  illustrationCaption?: string;
}

export type StoryLanguage = 'en' | 'hi';

export interface Story {
  id: string;
  title: string;
  author: string;
  category: Exclude<StoryCategory, 'My Stories'>;
  collection?: 'panchatantra' | 'blogger' | 'love' | 'akbar-birbal' | 'tenali-rama' | 'poems';
  language?: StoryLanguage;
  moral?: string;
  moralShort?: string;
  readMinutes: number;
  synopsis: string;
  coverUrl?: string;
  scenePreset?: SvgSceneId;
  spineColor: string;
  ageRange?: string;
  pages: StoryPage[];
  isCustom?: boolean;
  createdAt: number;
  updatedAt?: number;
}

export interface ReadingProgress {
  storyId: string;
  currentPage: number;
  totalPages: number;
  completed: boolean;
  lastReadAt: number;
}

export interface SavedPassage {
  id: string;
  storyId: string;
  pageIndex: number;
  chapterTitle?: string;
  excerpt: string;
  savedAt: number;
}

export interface ReaderSettings {
  theme: ReaderTheme;
  fontSize: ReaderFontSize;
  speechRate: number;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  customStories: Story[];
  progress: Record<string, ReadingProgress>;
  bookmarkedIds: string[];
  savedPassages: SavedPassage[];
  readerSettings: ReaderSettings;
}
