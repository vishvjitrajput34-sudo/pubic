import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Bookmark,
  BookOpen,
  CloudOff,
  Feather,
  HardDriveDownload,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import {BUILT_IN_STORIES} from './data/builtInStories';
import {HINDI_STORIES} from './data/hindiStories';
import {HINDI_STORIES_EXTRA} from './data/hindiStoriesExtra';
import {PANCHATANTRA_STORIES} from './data/panchatantraStories';
import {AboutDeveloperModal} from './components/AboutDeveloper';
import {BookmarksView} from './components/BookmarksView';
import {JokesShayariView} from './components/JokesShayariView';
import {LibraryView} from './components/LibraryView';
import {OfflineHubView} from './components/OfflineHubView';
import {StoryCreator} from './components/StoryCreator';
import {StoryReader} from './components/StoryReader';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {
  deleteCustomStory,
  loadBookmarkedIds,
  loadCustomStories,
  loadDarkMode,
  loadProgressMap,
  loadReaderSettings,
  loadSavedPassages,
  saveBookmarkedIds,
  saveCustomStoriesBulk,
  saveCustomStory,
  saveDarkMode,
  saveProgressMap,
  saveReaderSettings,
  saveSavedPassages,
  warmOfflineIllustrations,
} from './lib/storage';
import type {
  BackupPayload,
  NavTab,
  ReaderSettings,
  ReadingProgress,
  SavedPassage,
  Story,
} from './types';

export default function App() {
  const isOnline = useOnlineStatus();
  const [activeTab, setActiveTab] = useState<NavTab>('library');
  const [customStories, setCustomStories] = useState<Story[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, ReadingProgress>>(() =>
    loadProgressMap()
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => loadBookmarkedIds());
  const [savedPassages, setSavedPassages] = useState<SavedPassage[]>(() =>
    loadSavedPassages()
  );
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(() =>
    loadReaderSettings()
  );
  const [isDark, setIsDark] = useState<boolean>(() => loadDarkMode());
  const [activeStory, setActiveStory] = useState<{story: Story; startPage: number} | null>(
    null
  );
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync Tailwind dark variant class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    saveDarkMode(isDark);
  }, [isDark]);

  // Load offline custom stories from IndexedDB and softly warm artwork cache once online
  useEffect(() => {
    void loadCustomStories().then((loaded) => setCustomStories(loaded));

    const bundledUrls = Array.from(
      new Set(
        [...BUILT_IN_STORIES, ...PANCHATANTRA_STORIES]
          .map((s) => s.coverUrl)
          .filter((u): u is string => Boolean(u))
      )
    );
    if (navigator.onLine) {
      void warmOfflineIllustrations(bundledUrls);
    }
  }, []);

  // Auto-dismiss quiet toast messages
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const allStories = useMemo(
    () => [
      ...customStories,
      ...PANCHATANTRA_STORIES,
      ...HINDI_STORIES,
      ...HINDI_STORIES_EXTRA,
      ...BUILT_IN_STORIES,
    ],
    [customStories]
  );

  const handleOpenStory = useCallback((story: Story, startPage = 0) => {
    setActiveStory({story, startPage});
  }, []);

  const handlePageChange = useCallback(
    (story: Story, pageIndex: number, completed: boolean) => {
      setProgressMap((prev) => {
        const existing = prev[story.id];
        const nextEntry: ReadingProgress = {
          storyId: story.id,
          currentPage: pageIndex,
          totalPages: story.pages.length,
          completed: completed || Boolean(existing?.completed && pageIndex === story.pages.length - 1),
          lastReadAt: Date.now(),
        };
        const updated = {...prev, [story.id]: nextEntry};
        saveProgressMap(updated);
        return updated;
      });
    },
    []
  );

  const handleToggleBookmark = useCallback((storyId: string) => {
    setBookmarkedIds((prev) => {
      const exists = prev.includes(storyId);
      const next = exists ? prev.filter((id) => id !== storyId) : [storyId, ...prev];
      saveBookmarkedIds(next);
      return next;
    });
  }, []);

  const handleTogglePassage = useCallback(
    (storyId: string, pageIndex: number, chapterTitle: string | undefined, excerpt: string) => {
      setSavedPassages((prev) => {
        const existing = prev.find((p) => p.storyId === storyId && p.pageIndex === pageIndex);
        const next = existing
          ? prev.filter((p) => p.id !== existing.id)
          : [
              {
                id: `passage-${Date.now()}`,
                storyId,
                pageIndex,
                chapterTitle,
                excerpt,
                savedAt: Date.now(),
              },
              ...prev,
            ];
        saveSavedPassages(next);
        return next;
      });
    },
    []
  );

  const handleRemovePassage = useCallback((passageId: string) => {
    setSavedPassages((prev) => {
      const next = prev.filter((p) => p.id !== passageId);
      saveSavedPassages(next);
      return next;
    });
  }, []);

  const handleUpdateReaderSettings = useCallback((next: ReaderSettings) => {
    setReaderSettings(next);
    saveReaderSettings(next);
  }, []);

  const handleSaveCustomStory = useCallback(async (story: Story) => {
    await saveCustomStory(story);
    const updated = await loadCustomStories();
    setCustomStories(updated);
    setEditingStory(null);
    setActiveTab('library');
    setToast(`“${story.title}” saved for offline reading.`);
  }, []);

  const handleBulkImportStories = useCallback(async (imported: Story[]) => {
    await saveCustomStoriesBulk(imported);
    const updated = await loadCustomStories();
    setCustomStories(updated);
    setToast(`Added ${imported.length} stories to your library.`);
  }, []);

  const handleDeleteCustomStory = useCallback(async (storyId: string) => {
    await deleteCustomStory(storyId);
    const updated = await loadCustomStories();
    setCustomStories(updated);
    setBookmarkedIds((prev) => {
      const next = prev.filter((id) => id !== storyId);
      saveBookmarkedIds(next);
      return next;
    });
    setSavedPassages((prev) => {
      const next = prev.filter((p) => p.storyId !== storyId);
      saveSavedPassages(next);
      return next;
    });
    setProgressMap((prev) => {
      const next = {...prev};
      delete next[storyId];
      saveProgressMap(next);
      return next;
    });
    setToast('Story removed from this device.');
  }, []);

  const handleImportBackup = useCallback(async (payload: BackupPayload) => {
    await saveCustomStoriesBulk(payload.customStories.map((s) => ({...s, isCustom: true})));
    const updatedStories = await loadCustomStories();
    setCustomStories(updatedStories);

    setProgressMap((prev) => {
      const merged = {...prev, ...payload.progress};
      saveProgressMap(merged);
      return merged;
    });

    setBookmarkedIds((prev) => {
      const merged = Array.from(new Set([...payload.bookmarkedIds, ...prev]));
      saveBookmarkedIds(merged);
      return merged;
    });

    setSavedPassages((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const merged = [
        ...payload.savedPassages.filter((p) => !existingIds.has(p.id)),
        ...prev,
      ];
      saveSavedPassages(merged);
      return merged;
    });

    setReaderSettings(payload.readerSettings);
    saveReaderSettings(payload.readerSettings);
  }, []);

  const nextStoryAfterActive = useMemo(() => {
    if (!activeStory) return undefined;
    const idx = allStories.findIndex((s) => s.id === activeStory.story.id);
    if (idx === -1 || allStories.length <= 1) return undefined;
    return allStories[(idx + 1) % allStories.length];
  }, [activeStory, allStories]);

  const navItems: Array<{id: NavTab; label: string; icon: React.ComponentType<{className?: string}>}> = [
    {id: 'library', label: 'Library', icon: BookOpen},
    {id: 'shayari', label: 'Shayari', icon: Feather},
    {id: 'create', label: 'Create', icon: Plus},
    {id: 'bookmarks', label: 'Bookmarks', icon: Bookmark},
    {id: 'offline', label: 'Offline', icon: HardDriveDownload},
  ];

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#17211F] transition-colors duration-200 dark:bg-[#101615] dark:text-[#EAE6DC]">
      {/* Top Bar — strictly 3 zones on desktop, compact 48px on mobile */}
      <header className="pt-safe sticky top-0 z-30 border-b border-[#E2DCD0]/80 bg-[#F6F4EF]/90 backdrop-blur-md dark:border-[#22302C] dark:bg-[#101615]/90">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => {
              setEditingStory(null);
              setActiveTab('library');
            }}
            className="font-display text-xl font-semibold tracking-tight text-[#17211F] whitespace-nowrap shrink-0 cursor-pointer sm:text-2xl dark:text-[#F0ECE2]"
          >
            Lanternleaf
          </button>

          {/* Zone 2: Desktop concise single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id !== 'create') setEditingStory(null);
                    setActiveTab(item.id);
                  }}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#1A4A43] dark:text-[#E2B459]'
                      : 'text-[#55635F] hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#1A4A43] dark:bg-[#E2B459]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (desktop) / theme toggle (mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#4B5955] hover:bg-black/5 dark:text-[#B8C4BF] dark:hover:bg-white/10 cursor-pointer"
              aria-label={isDark ? 'Switch to daylight theme' : 'Switch to night theme'}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingStory(null);
                setActiveTab('create');
              }}
              className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-4 py-2 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] whitespace-nowrap shrink-0 cursor-pointer dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474]"
            >
              <Plus className="h-4 w-4" />
              <span>New Story</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {activeTab === 'library' && (
          <LibraryView
            stories={allStories}
            progressMap={progressMap}
            bookmarkedIds={bookmarkedIds}
            onOpenStory={handleOpenStory}
            onToggleBookmark={handleToggleBookmark}
            onCreateNew={() => {
              setEditingStory(null);
              setActiveTab('create');
            }}
            onEditStory={(story) => {
              setEditingStory(story);
              setActiveTab('create');
            }}
            onDeleteStory={handleDeleteCustomStory}
          />
        )}

        {activeTab === 'shayari' && <JokesShayariView />}

        {activeTab === 'create' && (
          <StoryCreator
            initialStory={editingStory}
            onSaveStory={handleSaveCustomStory}
            onCancel={() => {
              setEditingStory(null);
              setActiveTab('library');
            }}
          />
        )}

        {activeTab === 'bookmarks' && (
          <BookmarksView
            stories={allStories}
            progressMap={progressMap}
            bookmarkedIds={bookmarkedIds}
            savedPassages={savedPassages}
            onOpenStory={handleOpenStory}
            onToggleBookmark={handleToggleBookmark}
            onRemovePassage={handleRemovePassage}
          />
        )}

        {activeTab === 'offline' && (
          <OfflineHubView
            allStories={allStories}
            customStories={customStories}
            progressMap={progressMap}
            bookmarkedIds={bookmarkedIds}
            savedPassages={savedPassages}
            readerSettings={readerSettings}
            onImportBackup={handleImportBackup}
            onBulkImportStories={handleBulkImportStories}
          />
        )}
      </main>

      {/* Clean Footer Credit */}
      <footer className="mx-auto max-w-6xl px-4 pb-24 pt-2 sm:px-6 md:pb-10 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2DCD0] pt-6 text-center text-xs text-[#55635F] sm:flex-row sm:text-left dark:border-[#22302C] dark:text-[#9EB0AA]">
          <p>
            Lanternleaf · Developed by{' '}
            <span className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              Vishvjeet Kumar Singh
            </span>{' '}
            · Khagaria, Bihar, India
          </p>
          <button
            type="button"
            onClick={() => setShowDeveloperModal(true)}
            className="min-h-[36px] shrink-0 whitespace-nowrap font-medium text-[#1A4A43] underline-offset-4 hover:underline dark:text-[#E2B459] cursor-pointer"
          >
            About Developer
          </button>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar — 60px compact height (header 48px + bottom 60px = 108px) */}
      {!activeStory && (
        <nav
          className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-[#E2DCD0] bg-[#F6F4EF]/94 backdrop-blur-md md:hidden dark:border-[#22302C] dark:bg-[#101615]/94"
          aria-label="Mobile navigation"
        >
          <div className="grid h-[60px] grid-cols-5 items-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id !== 'create') setEditingStory(null);
                    setActiveTab(item.id);
                  }}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#1A4A43] dark:text-[#E2B459]'
                      : 'text-[#5E6C68] dark:text-[#8E9E99]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-[10px] font-medium tracking-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Offline Connectivity Banner (only appears when disconnected) */}
      {!isOnline && !activeStory && (
        <div className="fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-xl bg-[#1A4A43] px-3.5 py-2 text-xs font-medium text-[#F6F4EF] shadow-lg md:bottom-5 dark:bg-[#E2B459] dark:text-[#101615]">
          <CloudOff className="h-4 w-4 shrink-0" />
          <span>Offline mode — Reading saved stories</span>
        </div>
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#17211F] px-4 py-2.5 text-xs font-medium text-[#F6F4EF] shadow-xl md:bottom-6 dark:bg-[#E2B459] dark:text-[#101615]"
        >
          {toast}
        </div>
      )}

      {/* Full-Screen Immersive Story Reader */}
      {activeStory && (
        <StoryReader
          story={activeStory.story}
          initialPage={activeStory.startPage}
          isBookmarked={bookmarkedIds.includes(activeStory.story.id)}
          savedPassages={savedPassages}
          settings={readerSettings}
          onUpdateSettings={handleUpdateReaderSettings}
          onPageChange={(pageIdx, completed) =>
            handlePageChange(activeStory.story, pageIdx, completed)
          }
          onToggleBookmark={() => handleToggleBookmark(activeStory.story.id)}
          onTogglePassage={(pageIdx, chapterTitle, excerpt) =>
            handleTogglePassage(activeStory.story.id, pageIdx, chapterTitle, excerpt)
          }
          onClose={() => setActiveStory(null)}
          nextStory={nextStoryAfterActive}
          onOpenStory={(story, startPage = 0) => handleOpenStory(story, startPage)}
        />
      )}

      {/* About Developer Modal */}
      {showDeveloperModal && (
        <AboutDeveloperModal
          totalStories={allStories.length}
          onClose={() => setShowDeveloperModal(false)}
        />
      )}
    </div>
  );
}
