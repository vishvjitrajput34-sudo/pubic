import type {
  BackupPayload,
  ReaderSettings,
  ReadingProgress,
  SavedPassage,
  Story,
} from '../types';

const DB_NAME = 'lanternleaf-library';
const DB_VERSION = 1;
const STORE_CUSTOM_STORIES = 'customStories';

const KEYS = {
  progress: 'lanternleaf:progress:v1',
  bookmarks: 'lanternleaf:bookmarks:v1',
  passages: 'lanternleaf:passages:v1',
  readerSettings: 'lanternleaf:readerSettings:v1',
  darkMode: 'lanternleaf:darkMode:v1',
};

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: 'paper',
  fontSize: 'md',
  speechRate: 0.92,
};

function openLibraryDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_CUSTOM_STORIES)) {
        db.createObjectStore(STORE_CUSTOM_STORIES, {keyPath: 'id'});
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export async function loadCustomStories(): Promise<Story[]> {
  try {
    const db = await openLibraryDB();
    return await new Promise<Story[]>((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOM_STORIES, 'readonly');
      const store = tx.objectStore(STORE_CUSTOM_STORIES);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as Story[]) ?? [];
        list.sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt));
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback to localStorage if IndexedDB fails in private browsing
    try {
      const raw = localStorage.getItem('lanternleaf:customStories:fallback');
      return raw ? (JSON.parse(raw) as Story[]) : [];
    } catch {
      return [];
    }
  }
}

export async function saveCustomStory(story: Story): Promise<void> {
  try {
    const db = await openLibraryDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOM_STORIES, 'readwrite');
      tx.objectStore(STORE_CUSTOM_STORIES).put(story);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = await loadCustomStories();
    const filtered = existing.filter((item) => item.id !== story.id);
    localStorage.setItem(
      'lanternleaf:customStories:fallback',
      JSON.stringify([story, ...filtered])
    );
  }
}

export async function saveCustomStoriesBulk(stories: Story[]): Promise<void> {
  if (stories.length === 0) return;
  try {
    const db = await openLibraryDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOM_STORIES, 'readwrite');
      const store = tx.objectStore(STORE_CUSTOM_STORIES);
      for (const story of stories) {
        store.put(story);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = await loadCustomStories();
    const incomingIds = new Set(stories.map((s) => s.id));
    const merged = [...stories, ...existing.filter((item) => !incomingIds.has(item.id))];
    localStorage.setItem('lanternleaf:customStories:fallback', JSON.stringify(merged));
  }
}

export async function deleteCustomStory(storyId: string): Promise<void> {
  try {
    const db = await openLibraryDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOM_STORIES, 'readwrite');
      tx.objectStore(STORE_CUSTOM_STORIES).delete(storyId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = await loadCustomStories();
    localStorage.setItem(
      'lanternleaf:customStories:fallback',
      JSON.stringify(existing.filter((item) => item.id !== storyId))
    );
  }
}

export function loadProgressMap(): Record<string, ReadingProgress> {
  try {
    const raw = localStorage.getItem(KEYS.progress);
    return raw ? (JSON.parse(raw) as Record<string, ReadingProgress>) : {};
  } catch {
    return {};
  }
}

export function saveProgressMap(map: Record<string, ReadingProgress>): void {
  try {
    localStorage.setItem(KEYS.progress, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

export function loadBookmarkedIds(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.bookmarks);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveBookmarkedIds(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.bookmarks, JSON.stringify(ids));
  } catch {
    // Ignore quota errors
  }
}

export function loadSavedPassages(): SavedPassage[] {
  try {
    const raw = localStorage.getItem(KEYS.passages);
    return raw ? (JSON.parse(raw) as SavedPassage[]) : [];
  } catch {
    return [];
  }
}

export function saveSavedPassages(passages: SavedPassage[]): void {
  try {
    localStorage.setItem(KEYS.passages, JSON.stringify(passages));
  } catch {
    // Ignore quota errors
  }
}

export function loadReaderSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(KEYS.readerSettings);
    if (!raw) return DEFAULT_READER_SETTINGS;
    return {...DEFAULT_READER_SETTINGS, ...(JSON.parse(raw) as Partial<ReaderSettings>)};
  } catch {
    return DEFAULT_READER_SETTINGS;
  }
}

export function saveReaderSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(KEYS.readerSettings, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}

export function loadDarkMode(): boolean {
  try {
    const raw = localStorage.getItem(KEYS.darkMode);
    if (raw !== null) return raw === 'true';
    return typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

export function saveDarkMode(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.darkMode, String(enabled));
  } catch {
    // Ignore
  }
}

/**
 * Compresses an uploaded image file to a crisp, offline-friendly JPEG data URL
 * so users can store many custom story illustrations inside IndexedDB smoothly.
 */
export function compressImageFile(file: File, maxDimension = 1080, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export async function getOfflineCacheStats(): Promise<{
  cachedEntries: number;
  cacheNames: string[];
  estimatedBytes: number | null;
  quotaBytes: number | null;
}> {
  let cachedEntries = 0;
  let cacheNames: string[] = [];
  if (typeof caches !== 'undefined') {
    try {
      cacheNames = await caches.keys();
      const counts = await Promise.all(
        cacheNames.map(async (name) => {
          const cache = await caches.open(name);
          const keys = await cache.keys();
          return keys.length;
        })
      );
      cachedEntries = counts.reduce((sum, n) => sum + n, 0);
    } catch {
      // Ignore cache read error
    }
  }
  let estimatedBytes: number | null = null;
  let quotaBytes: number | null = null;
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      estimatedBytes = typeof estimate.usage === 'number' ? estimate.usage : null;
      quotaBytes = typeof estimate.quota === 'number' ? estimate.quota : null;
    } catch {
      // Ignore
    }
  }
  return {cachedEntries, cacheNames, estimatedBytes, quotaBytes};
}

export async function warmOfflineIllustrations(urls: string[]): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  const cache = await caches.open('lanternleaf-illustrations-manual');
  let cachedCount = 0;
  for (const url of urls) {
    if (!url || url.startsWith('data:')) continue;
    try {
      const existing = await cache.match(url);
      if (existing) continue;
      const response = await fetch(url);
      if (response.ok) {
        await cache.put(url, response.clone());
        cachedCount += 1;
      }
    } catch {
      // Skip if currently offline
    }
  }
  return cachedCount;
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null || Number.isNaN(bytes)) return 'Unavailable';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function exportLibraryBackup(payload: BackupPayload): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `lanternleaf-library-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseBackupFile(file: File): Promise<BackupPayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the backup file.'));
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<BackupPayload>;
        if (!parsed || !Array.isArray(parsed.customStories)) {
          throw new Error('This file is not a valid Lanternleaf backup.');
        }
        resolve({
          version: 1,
          exportedAt: parsed.exportedAt ?? new Date().toISOString(),
          customStories: parsed.customStories,
          progress: parsed.progress ?? {},
          bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
          savedPassages: Array.isArray(parsed.savedPassages) ? parsed.savedPassages : [],
          readerSettings: {...DEFAULT_READER_SETTINGS, ...(parsed.readerSettings ?? {})},
        });
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Invalid backup JSON.'));
      }
    };
    reader.readAsText(file);
  });
}

const DEFAULT_SCENES: Array<NonNullable<Story['scenePreset']>> = [
  'starry-forest',
  'sunset-ocean',
  'mountain-lantern',
  'meadow-dawn',
  'rainy-window',
  'desert-dunes',
];

const DEVANAGARI_RE = /[\u0900-\u097F]/;

/**
 * Parses either a JSON array of stories or a plain `.txt` file where stories
 * are separated by a line containing `---` (first line = title, remaining
 * paragraphs = pages). Handles 2,000+ stories smoothly in a single pass.
 */
export function parseBulkStoriesFile(file: File): Promise<Story[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.onload = () => {
      try {
        const raw = String(reader.result ?? '').trim();
        if (!raw) {
          throw new Error('The selected file is empty.');
        }
        const now = Date.now();
        const isJson = file.name.toLowerCase().endsWith('.json') || raw.startsWith('[') || raw.startsWith('{');

        if (isJson) {
          const parsed = JSON.parse(raw) as unknown;
          const items = Array.isArray(parsed)
            ? parsed
            : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as {customStories?: unknown[]}).customStories)
              ? (parsed as {customStories: unknown[]}).customStories
              : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as {stories?: unknown[]}).stories)
                ? (parsed as {stories: unknown[]}).stories
                : [];

          if (items.length === 0) {
            throw new Error('No stories were found in this JSON file.');
          }

          const normalized: Story[] = [];
          items.forEach((entry, idx) => {
            if (!entry || typeof entry !== 'object') return;
            const rec = entry as Record<string, unknown>;
            const title = typeof rec.title === 'string' ? rec.title.trim() : '';
            if (!title) return;

            let pages: Story['pages'] = [];
            if (Array.isArray(rec.pages) && rec.pages.length > 0) {
              pages = rec.pages
                .map((p, pIdx) => {
                  if (typeof p === 'string') {
                    return {id: `bulk-${now}-${idx}-${pIdx}`, text: p.trim()};
                  }
                  if (p && typeof p === 'object') {
                    const pr = p as Record<string, unknown>;
                    const txt = typeof pr.text === 'string' ? pr.text.trim() : '';
                    if (!txt) return null;
                    return {
                      id: typeof pr.id === 'string' ? pr.id : `bulk-${now}-${idx}-${pIdx}`,
                      chapterTitle: typeof pr.chapterTitle === 'string' ? pr.chapterTitle : undefined,
                      text: txt,
                      illustrationUrl: typeof pr.illustrationUrl === 'string' ? pr.illustrationUrl : undefined,
                      illustrationCaption:
                        typeof pr.illustrationCaption === 'string' ? pr.illustrationCaption : undefined,
                    };
                  }
                  return null;
                })
                .filter((p): p is NonNullable<typeof p> => p !== null && p.text.length > 0);
            } else if (typeof rec.content === 'string' && rec.content.trim()) {
              pages = rec.content
                .split(/\n{2,}/)
                .map((chunk) => chunk.trim())
                .filter(Boolean)
                .map((chunk, pIdx) => ({id: `bulk-${now}-${idx}-${pIdx}`, text: chunk}));
            } else if (typeof rec.text === 'string' && rec.text.trim()) {
              pages = rec.text
                .split(/\n{2,}/)
                .map((chunk) => chunk.trim())
                .filter(Boolean)
                .map((chunk, pIdx) => ({id: `bulk-${now}-${idx}-${pIdx}`, text: chunk}));
            }

            if (pages.length === 0) return;

            const combinedSample = `${title} ${pages[0].text}`;
            const detectedLang: Story['language'] =
              rec.language === 'hi' || rec.language === 'en'
                ? rec.language
                : DEVANAGARI_RE.test(combinedSample)
                  ? 'hi'
                  : 'en';
            const allowedCategories: Array<Story['category']> = [
              'Bedtime',
              'Folklore',
              'Adventure',
              'Nature',
              'Friendship',
            ];
            const category = allowedCategories.includes(rec.category as Story['category'])
              ? (rec.category as Story['category'])
              : 'Folklore';
            const words = pages.map((p) => p.text).join(' ').split(/\s+/).filter(Boolean).length;

            normalized.push({
              id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim() : `bulk-${now}-${idx}`,
              title,
              author:
                typeof rec.author === 'string' && rec.author.trim()
                  ? rec.author.trim()
                  : detectedLang === 'hi'
                    ? 'संग्रहित कथा'
                    : 'Imported Story',
              category,
              language: detectedLang,
              readMinutes: Math.max(1, Math.round(words / 110)),
              synopsis:
                typeof rec.synopsis === 'string' && rec.synopsis.trim()
                  ? rec.synopsis.trim()
                  : pages[0].text.slice(0, 120) + (pages[0].text.length > 120 ? '…' : ''),
              coverUrl: typeof rec.coverUrl === 'string' ? rec.coverUrl : undefined,
              scenePreset: DEFAULT_SCENES[idx % DEFAULT_SCENES.length],
              spineColor: '#1E4640',
              pages,
              isCustom: true,
              createdAt: now - idx,
            });
          });

          if (normalized.length === 0) {
            throw new Error('Could not find valid titles and story text in the file.');
          }
          resolve(normalized);
          return;
        }

        // Plain TXT format: separate stories with ---
        const blocks = raw
          .split(/\n\s*---+\s*\n/)
          .map((b) => b.trim())
          .filter(Boolean);
        const parsedTxt: Story[] = [];
        blocks.forEach((block, idx) => {
          const lines = block.split(/\r?\n/).map((l) => l.trim());
          const title = lines.shift() ?? '';
          const body = lines.join('\n').trim();
          if (!title || !body) return;
          const paragraphs = body
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean);
          const detectedLang: Story['language'] = DEVANAGARI_RE.test(title + body) ? 'hi' : 'en';
          const words = body.split(/\s+/).filter(Boolean).length;

          parsedTxt.push({
            id: `txt-${now}-${idx}`,
            title,
            author: detectedLang === 'hi' ? 'संग्रहित कथा' : 'Imported Story',
            category: 'Folklore',
            language: detectedLang,
            readMinutes: Math.max(1, Math.round(words / 110)),
            synopsis: paragraphs[0].slice(0, 120) + (paragraphs[0].length > 120 ? '…' : ''),
            scenePreset: DEFAULT_SCENES[idx % DEFAULT_SCENES.length],
            spineColor: '#2C4256',
            pages: paragraphs.map((p, pIdx) => ({
              id: `txt-${now}-${idx}-${pIdx}`,
              text: p,
            })),
            isCustom: true,
            createdAt: now - idx,
          });
        });

        if (parsedTxt.length === 0) {
          throw new Error('Use a line with "---" between stories, with each story title on its first line.');
        }
        resolve(parsedTxt);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to parse bulk story file.'));
      }
    };
    reader.readAsText(file);
  });
}

export function downloadBulkStoryTemplate(): void {
  const sample = [
    {
      title: 'मेरी पहली हिंदी कहानी',
      author: 'आपका नाम',
      category: 'Bedtime',
      language: 'hi',
      synopsis: 'एक छोटी और प्यारी सोने से पहले की कहानी।',
      pages: [
        {chapterTitle: 'शुरुआत', text: 'यहाँ पहले पन्ने की कहानी लिखें...'},
        {chapterTitle: 'सीख', text: 'यहाँ दूसरे पन्ने की कहानी लिखें...'},
      ],
    },
    {
      title: 'दूसरी कहानी का शीर्षक',
      author: 'लेखक का नाम',
      category: 'Folklore',
      language: 'hi',
      content: 'पहला अनुच्छेद यहाँ लिखें।\n\nदूसरा अनुच्छेद अपने आप अगले पन्ने पर आ जाएगा।',
    },
  ];
  const blob = new Blob([JSON.stringify(sample, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'lanternleaf-bulk-stories-template.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const SHORT_KEYS = {
  jokes: 'lanternleaf:customJokes:v1',
  shayari: 'lanternleaf:customShayari:v1',
  favJokes: 'lanternleaf:favJokes:v1',
  favShayari: 'lanternleaf:favShayari:v1',
  favGita: 'lanternleaf:favGita:v1',
};

export interface StoredShortItem {
  id: string;
  category: string;
  text: string;
  author?: string;
  isCustom?: boolean;
}

export function loadShortList(key: 'jokes' | 'shayari'): StoredShortItem[] {
  try {
    const raw = localStorage.getItem(SHORT_KEYS[key]);
    return raw ? (JSON.parse(raw) as StoredShortItem[]) : [];
  } catch {
    return [];
  }
}

export function saveShortList(key: 'jokes' | 'shayari', items: StoredShortItem[]): void {
  try {
    localStorage.setItem(SHORT_KEYS[key], JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadShortFavorites(key: 'favJokes' | 'favShayari' | 'favGita'): string[] {
  try {
    const raw = localStorage.getItem(SHORT_KEYS[key]);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveShortFavorites(key: 'favJokes' | 'favShayari' | 'favGita', ids: string[]): void {
  try {
    localStorage.setItem(SHORT_KEYS[key], JSON.stringify(ids));
  } catch {
    // Ignore
  }
}

export function parseBulkShortItemsFile(
  file: File,
  defaultCategory: string
): Promise<StoredShortItem[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.onload = () => {
      try {
        const raw = String(reader.result ?? '').trim();
        if (!raw) throw new Error('The selected file is empty.');
        const now = Date.now();
        const isJson =
          file.name.toLowerCase().endsWith('.json') ||
          raw.startsWith('[') ||
          raw.startsWith('{');

        if (isJson) {
          const parsed = JSON.parse(raw) as unknown;
          const arr = Array.isArray(parsed)
            ? parsed
            : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as {items?: unknown[]}).items)
              ? (parsed as {items: unknown[]}).items
              : [];
          const out: StoredShortItem[] = [];
          arr.forEach((entry, idx) => {
            if (typeof entry === 'string' && entry.trim()) {
              out.push({
                id: `imp-${now}-${idx}`,
                category: defaultCategory,
                text: entry.trim(),
                isCustom: true,
              });
            } else if (entry && typeof entry === 'object') {
              const r = entry as Record<string, unknown>;
              const txt = typeof r.text === 'string' ? r.text.trim() : '';
              if (!txt) return;
              out.push({
                id: typeof r.id === 'string' && r.id.trim() ? r.id.trim() : `imp-${now}-${idx}`,
                category:
                  typeof r.category === 'string' && r.category.trim()
                    ? r.category.trim()
                    : defaultCategory,
                text: txt,
                author: typeof r.author === 'string' && r.author.trim() ? r.author.trim() : undefined,
                isCustom: true,
              });
            }
          });
          if (out.length === 0) throw new Error('No valid entries found in this JSON file.');
          resolve(out);
          return;
        }

        const blocks = raw
          .split(/\n\s*---+\s*\n/)
          .map((b) => b.trim())
          .filter(Boolean);
        if (blocks.length === 0) {
          throw new Error('Separate each joke or shayari with a line containing "---".');
        }
        resolve(
          blocks.map((text, idx) => ({
            id: `txt-${now}-${idx}`,
            category: defaultCategory,
            text,
            isCustom: true,
          }))
        );
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to parse file.'));
      }
    };
    reader.readAsText(file);
  });
}
