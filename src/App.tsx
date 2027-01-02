import React, {lazy, Suspense, useCallback, useEffect, useMemo, useState} from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Feather,
  Image as ImageIcon,
  Moon,
  Plus,
  ScrollText,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import {AKBAR_BIRBAL_STORIES} from './data/akbarBirbalStories';
import {BLOGGER_STORIES} from './data/bloggerStories';
import {BUILT_IN_STORIES} from './data/builtInStories';
import {HINDI_STORIES} from './data/hindiStories';
import {HINDI_STORIES_EXTRA} from './data/hindiStoriesExtra';
import {LOVE_STORIES} from './data/loveStories';
import {PANCHATANTRA_STORIES} from './data/panchatantraStories';
import {MOTIVATIONAL_POEMS} from './data/poemsStories';
import {TENALI_RAMA_STORIES} from './data/tenaliRamaStories';
import {AppUpdateBanner} from './components/AppUpdateBanner';
import {LibraryView} from './components/LibraryView';
import {loadAdSenseScript} from './lib/adsense';
import {loadAdsterraSocialBar} from './lib/adsterra';
import {
  hideNativeSplash,
  initNativeBackButton,
  scheduleNativeDailyNotification,
  syncNativeStatusBar,
  triggerLightHaptic,
} from './lib/nativeBridge';
import {loadOneSignal} from './lib/onesignal';
import {
  buildCombinedNotificationContent,
  buildDailyDigest,
  getDailyStreak,
  getUnreadDigestCount,
  loadDailyNotifPrefs,
  markDigestSeenToday,
  markReminderFiredToday,
  saveDailyNotifPrefs,
  sendSystemNotification,
  shouldFireDailyReminderNow,
  type DailyNotificationPrefs,
} from './lib/dailyNotifications';

const AboutDeveloperModal = lazy(() =>
  import('./components/AboutDeveloper').then((m) => ({default: m.AboutDeveloperModal}))
);
const DailyNotificationSheet = lazy(() =>
  import('./components/DailyNotificationSheet').then((m) => ({
    default: m.DailyNotificationSheet,
  }))
);
const AppSettingsModal = lazy(() =>
  import('./components/AppSettingsModal').then((m) => ({default: m.AppSettingsModal}))
);
const BookmarksView = lazy(() =>
  import('./components/BookmarksView').then((m) => ({default: m.BookmarksView}))
);
const BhaktiView = lazy(() =>
  import('./components/BhaktiView').then((m) => ({default: m.BhaktiView}))
);
const IbadatView = lazy(() =>
  import('./components/IbadatView').then((m) => ({default: m.IbadatView}))
);
import type {GreetingCardDraft} from './components/GreetingCardStudio';
const GreetingCardStudio = lazy(() =>
  import('./components/GreetingCardStudio').then((m) => ({default: m.GreetingCardStudio}))
);
const IslamicCompanionView = lazy(() =>
  import('./components/IslamicCompanionView').then((m) => ({
    default: m.IslamicCompanionView,
  }))
);
const JanamKundliView = lazy(() =>
  import('./components/JanamKundliView').then((m) => ({default: m.JanamKundliView}))
);
import {ISLAMIC_ALLAH_LOGO_PATH} from './data/islamicData';
const JokesShayariView = lazy(() =>
  import('./components/JokesShayariView').then((m) => ({default: m.JokesShayariView}))
);
const PrivacyPolicyModal = lazy(() =>
  import('./components/PrivacyPolicyModal').then((m) => ({default: m.PrivacyPolicyModal}))
);
const StoryCreator = lazy(() =>
  import('./components/StoryCreator').then((m) => ({default: m.StoryCreator}))
);
const StoryReader = lazy(() =>
  import('./components/StoryReader').then((m) => ({default: m.StoryReader}))
);
import {
  type AppPreferences,
  applyAppPreferencesToDocument,
  loadAppPreferences,
  saveAppPreferences,
} from './lib/appPreferences';
import {
  deleteCustomStory,
  loadBookmarkedIds,
  loadCustomStories,
  loadDarkMode,
  loadProgressMap,
  loadReaderSettings,
  loadSavedPassages,
  saveBookmarkedIds,
  saveCustomStory,
  saveDarkMode,
  saveProgressMap,
  saveReaderSettings,
  saveSavedPassages,
  warmOfflineIllustrations,
} from './lib/storage';
import type {
  NavTab,
  ReaderSettings,
  ReadingProgress,
  SavedPassage,
  Story,
} from './types';

export default function App() {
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
  const [appPrefs, setAppPrefs] = useState<AppPreferences>(() => {
    const loaded = loadAppPreferences();
    // Respect legacy darkMode flag if user had toggled dark mode before prefs existed
    if (loaded.theme === 'heritage' && loadDarkMode()) {
      return {...loaded, theme: 'midnight'};
    }
    return loaded;
  });
  const isDark = appPrefs.theme === 'midnight';
  const isMuslim = appPrefs.faithMode === 'muslim';
  const [activeStory, setActiveStory] = useState<{story: Story; startPage: number} | null>(
    null
  );
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [createMode, setCreateMode] = useState<'card' | 'story'>('card');
  const [cardDraft, setCardDraft] = useState<GreetingCardDraft | null>(null);
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<DailyNotificationPrefs>(() =>
    loadDailyNotifPrefs()
  );
  const [dailyStreak] = useState(() => getDailyStreak(true));
  const [showNotifSheet, setShowNotifSheet] = useState(false);
  const [notifInitialTab, setNotifInitialTab] = useState<'feed' | 'settings'>('feed');
  const [unreadNotifs, setUnreadNotifs] = useState<number>(() =>
    getUnreadDigestCount(loadDailyNotifPrefs())
  );
  const [openRashifalSignal, setOpenRashifalSignal] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const handleOpenNotifSheet = useCallback((tab: 'feed' | 'settings' = 'feed') => {
    setNotifInitialTab(tab);
    setShowNotifSheet(true);
    markDigestSeenToday();
    setUnreadNotifs(0);
  }, []);

  const handleChangeNotifPrefs = useCallback((next: DailyNotificationPrefs) => {
    setNotifPrefs(next);
    saveDailyNotifPrefs(next);
  }, []);

  // Run smart local daily reminder check on open, resume, and every 60s
  useEffect(() => {
    const checkAndFire = () => {
      if (!shouldFireDailyReminderNow(notifPrefs)) return;
      const digest = buildDailyDigest(new Date(), notifPrefs, appPrefs.faithMode);
      const {title, body} = buildCombinedNotificationContent(digest, notifPrefs);
      markReminderFiredToday();
      void sendSystemNotification(title, body, `lanternleaf-daily-${digest.dateKey}`);
      setToast(
        appPrefs.faithMode === 'muslim'
          ? `${digest.greeting}! आज की हिकमत व हिजरी अपडेट तैयार है।`
          : `${digest.greeting}! आज का सुविचार व राशिफल तैयार है।`
      );
      setUnreadNotifs(getUnreadDigestCount(notifPrefs));
    };
    const startTimer = window.setTimeout(checkAndFire, 1800);
    const intervalId = window.setInterval(checkAndFire, 60000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        setUnreadNotifs(getUnreadDigestCount(notifPrefs));
        checkAndFire();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [appPrefs.faithMode, notifPrefs]);

  // Sync global theme, font, font-scale, Tailwind dark class, and native Android status bar
  useEffect(() => {
    applyAppPreferencesToDocument(appPrefs);
    saveAppPreferences(appPrefs);
    saveDarkMode(appPrefs.theme === 'midnight');
    void syncNativeStatusBar(appPrefs.theme === 'midnight');
  }, [appPrefs]);

  // Hide native splash screen cleanly once React mounts & reschedule offline Android daily alarm
  useEffect(() => {
    void hideNativeSplash();
  }, []);

  useEffect(() => {
    const digest = buildDailyDigest(new Date(), notifPrefs, appPrefs.faithMode);
    const {title, body} = buildCombinedNotificationContent(digest, notifPrefs);
    void scheduleNativeDailyNotification(notifPrefs, title, body);
  }, [appPrefs.faithMode, notifPrefs]);

  // Handle Android hardware back button (close open reader/modals or go back to Library)
  useEffect(() => {
    return initNativeBackButton(() => {
      if (activeStory) {
        setActiveStory(null);
        return true;
      }
      if (showNotifSheet) {
        setShowNotifSheet(false);
        return true;
      }
      if (showSettingsModal) {
        setShowSettingsModal(false);
        return true;
      }
      if (showDeveloperModal) {
        setShowDeveloperModal(false);
        return true;
      }
      if (showPrivacyModal) {
        setShowPrivacyModal(false);
        return true;
      }
      if (activeTab !== 'library') {
        setEditingStory(null);
        setActiveTab('library');
        return true;
      }
      return false;
    });
  }, [
    activeStory,
    activeTab,
    showDeveloperModal,
    showNotifSheet,
    showPrivacyModal,
    showSettingsModal,
  ]);

  // Load offline custom stories from IndexedDB and softly warm artwork cache once online
  useEffect(() => {
    void loadCustomStories().then((loaded) => setCustomStories(loaded));

    const bundledUrls = Array.from(
      new Set([
        '/src/assets/images/gita_sunrise_hero_1798324890245.jpg',
        '/src/assets/images/gita_manuscript_lotus_1798324891886.jpg',
        '/src/assets/images/bhakti_diya_temple_1798325654529.jpg',
        '/src/assets/images/bhakti_surya_navagraha_1798325656673.jpg',
        '/src/assets/images/durga_saptashati_hero_1798326265247.jpg',
        '/src/assets/images/shri_ganesh_cover_1798491906748.jpg',
        ISLAMIC_ALLAH_LOGO_PATH,
        '/assets/aistudio/WhatsApp_Image_2026-12-27_at_1.14.50_AM_f3d7fcaf.jpeg',
        ...[
          ...BUILT_IN_STORIES,
          ...PANCHATANTRA_STORIES,
          ...AKBAR_BIRBAL_STORIES,
          ...TENALI_RAMA_STORIES,
          ...MOTIVATIONAL_POEMS,
          ...LOVE_STORIES,
          ...BLOGGER_STORIES,
        ]
          .map((s) => s.coverUrl)
          .filter((u): u is string => Boolean(u)),
      ])
    );
    if (navigator.onLine) {
      const timerId = window.setTimeout(() => {
        void loadAdSenseScript();
        loadAdsterraSocialBar();
        loadOneSignal();
        // Skip aggressive prefetching on slow/data-saver mobile connections
        const conn = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
        if (!conn?.saveData) {
          void warmOfflineIllustrations(bundledUrls);
        }
      }, 4000);
      return () => window.clearTimeout(timerId);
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
      ...AKBAR_BIRBAL_STORIES,
      ...TENALI_RAMA_STORIES,
      ...MOTIVATIONAL_POEMS,
      ...LOVE_STORIES,
      ...BLOGGER_STORIES,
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

  const nextStoryAfterActive = useMemo(() => {
    if (!activeStory) return undefined;
    const idx = allStories.findIndex((s) => s.id === activeStory.story.id);
    if (idx === -1 || allStories.length <= 1) return undefined;
    return allStories[(idx + 1) % allStories.length];
  }, [activeStory, allStories]);

  const navCatalog: Record<
    NavTab,
    {id: NavTab; label: string; mobileLabel?: string; icon: React.ComponentType<{className?: string}>}
  > = {
    library: {id: 'library', label: 'Library', icon: BookOpen},
    bhakti: {
      id: 'bhakti',
      label: isMuslim ? 'Ibadat' : 'Bhakti',
      icon: isMuslim ? BookOpen : ScrollText,
    },
    kundli: {
      id: 'kundli',
      label: isMuslim ? 'Hijri' : 'Kundli',
      icon: isMuslim ? Moon : Sparkles,
    },
    shayari: {id: 'shayari', label: 'Shayari', icon: Feather},
    create: {id: 'create', label: 'Create', icon: Plus},
    bookmarks: {id: 'bookmarks', label: 'Bookmarks', mobileLabel: 'Saved', icon: Bookmark},
  };
  const navItems = useMemo(
    () => appPrefs.navOrder.map((id) => navCatalog[id]).filter(Boolean),
    [appPrefs.navOrder, isMuslim]
  );

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--app-ink)] transition-colors duration-200">
      {/* Top Bar — strictly 3 zones on desktop, compact 48px on mobile */}
      <header className="pt-safe sticky top-0 z-30 border-b border-[var(--app-border)] bg-[var(--app-bg)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark (+ Allah crescent emblem in Muslim mode) */}
          <button
            type="button"
            onClick={() => {
              setEditingStory(null);
              setActiveTab('library');
            }}
            className="inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-[#17211F] whitespace-nowrap shrink-0 cursor-pointer sm:text-2xl dark:text-[#F0ECE2]"
          >
            {isMuslim && (
              <img
                src={ISLAMIC_ALLAH_LOGO_PATH}
                alt="Allah Emblem"
                className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-[#E2B459]/75 sm:h-8 sm:w-8"
              />
            )}
            <span>GyanDeep</span>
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

          {/* Zone 3: Notification bell, settings, quick theme toggle & New Story action */}
          <div className="flex items-center gap-1 shrink-0 sm:gap-1.5">
            <button
              type="button"
              onClick={() => handleOpenNotifSheet('feed')}
              className="relative flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[var(--app-muted)] transition-transform active:scale-95 hover:bg-black/5 hover:text-[var(--app-ink)] dark:hover:bg-white/10 cursor-pointer"
              aria-label="दैनिक अपडेट और नोटिफ़िकेशन"
              title={
                isMuslim
                  ? 'दैनिक हिकमत, हिजरी व नमाज़ रिमाइंडर'
                  : 'दैनिक सुविचार, राशिफल और रिमाइंडर'
              }
            >
              <Bell className="h-5 w-5" />
              {unreadNotifs > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F5820D] px-1 text-[9px] font-bold leading-none text-white tabular-nums ring-2 ring-[var(--app-bg)]">
                  {unreadNotifs}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[var(--app-muted)] transition-transform active:scale-95 hover:bg-black/5 hover:text-[var(--app-ink)] dark:hover:bg-white/10 cursor-pointer"
              aria-label="Open settings"
              title="सेटिंग्स (लेआउट, थीम, फ़ॉन्ट, आवाज़)"
            >
              <Settings className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setAppPrefs((prev) => ({
                  ...prev,
                  theme: prev.theme === 'midnight' ? 'heritage' : 'midnight',
                }))
              }
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[var(--app-muted)] hover:bg-black/5 hover:text-[var(--app-ink)] dark:hover:bg-white/10 cursor-pointer"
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
            faithMode={appPrefs.faithMode}
            homeSectionOrder={appPrefs.homeSectionOrder}
            hiddenHomeSections={appPrefs.hiddenHomeSections}
            onOpenStory={handleOpenStory}
            onToggleBookmark={handleToggleBookmark}
            onCreateNew={() => {
              setEditingStory(null);
              setCreateMode('story');
              setActiveTab('create');
            }}
            onEditStory={(story) => {
              setEditingStory(story);
              setCreateMode('story');
              setActiveTab('create');
            }}
            onDeleteStory={handleDeleteCustomStory}
            onOpenKundli={() => setActiveTab('kundli')}
            openRashifalSignal={openRashifalSignal}
          />
        )}

        <Suspense
          fallback={
            <div className="flex min-h-[260px] items-center justify-center text-sm font-medium text-[var(--app-muted)]">
              लोड हो रहा है...
            </div>
          }
        >
        {activeTab === 'bhakti' &&
          (isMuslim ? (
            <IbadatView
              onCreateIslamicCard={(payload) => {
                setCardDraft({
                  id: payload.id,
                  source: 'islamic',
                  title: payload.title,
                  message: payload.message,
                  footerTag: payload.footerTag,
                  bgId: payload.id.startsWith('ayah-')
                    ? 'img-quran-banner'
                    : payload.id.startsWith('hadith-')
                      ? 'img-hadith-art'
                      : 'img-hijri-sky',
                });
                setEditingStory(null);
                setCreateMode('card');
                setActiveTab('create');
              }}
            />
          ) : (
            <BhaktiView
              onCreateGitaCard={(payload) => {
                const gitaBgs = [
                  'img-gita-sunrise',
                  'img-gita-lotus',
                  'img-chariot-sun',
                  'img-peacock-royal',
                  'img-temple-diya',
                  'img-misty-peaks',
                ];
                setCardDraft({
                  id: payload.id,
                  source: 'gita',
                  title: `श्रीमद्भगवद्गीता · ${payload.chapter}.${payload.verse}`,
                  message: `${payload.sanskrit}\n\n${payload.bhavarth}`,
                  footerTag: `अध्याय ${payload.chapter}: ${payload.chapterTitle}`,
                  bgId: gitaBgs[(Math.max(1, payload.chapter) - 1) % gitaBgs.length],
                });
                setEditingStory(null);
                setCreateMode('card');
                setActiveTab('create');
              }}
            />
          ))}

        {activeTab === 'kundli' &&
          (isMuslim ? (
            <IslamicCompanionView onOpenIbadat={() => setActiveTab('bhakti')} />
          ) : (
            <JanamKundliView onOpenBhakti={() => setActiveTab('bhakti')} />
          ))}

        {activeTab === 'shayari' && (
          <JokesShayariView
            onCreateCard={(payload) => {
              setCardDraft({
                id: payload.id,
                source: payload.source,
                title:
                  payload.source === 'jokes'
                    ? `चुटकुला · ${payload.category}`
                    : payload.category,
                message: payload.text,
                footerTag:
                  payload.source === 'jokes'
                    ? 'हँसी-मज़ाक · GyanDeep'
                    : payload.author
                      ? `— ${payload.author}`
                      : `हिंदी शायरी · ${payload.category}`,
              });
              setEditingStory(null);
              setCreateMode('card');
              setActiveTab('create');
            }}
          />
        )}

        {activeTab === 'create' && (
          <div className="space-y-6">
            {!editingStory && (
              <div
                className="inline-flex w-full max-w-md items-center gap-1 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1.5 shadow-xs"
                role="tablist"
                aria-label="Create mode switcher"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={createMode === 'card'}
                  onClick={() => setCreateMode('card')}
                  className={`flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                    createMode === 'card'
                      ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                      : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <ImageIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {isMuslim ? 'मुबारकबाद कार्ड स्टूडियो' : 'कार्ड स्टूडियो (15K+)'}
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={createMode === 'story'}
                  onClick={() => setCreateMode('story')}
                  className={`flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                    createMode === 'story'
                      ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                      : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span className="truncate">नई कहानी लिखें</span>
                </button>
              </div>
            )}

            {createMode === 'card' && !editingStory ? (
              <GreetingCardStudio
                initialDraft={cardDraft}
                faithMode={appPrefs.faithMode}
                onExit={() => setActiveTab('library')}
                onSwitchToStory={() => setCreateMode('story')}
              />
            ) : (
              <StoryCreator
                initialStory={editingStory}
                onSaveStory={handleSaveCustomStory}
                onCancel={() => {
                  setEditingStory(null);
                  setActiveTab('library');
                }}
              />
            )}
          </div>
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
        </Suspense>
      </main>

      {/* Clean Footer Credit */}
      <footer className="mx-auto max-w-6xl px-4 pb-24 pt-2 sm:px-6 md:pb-10 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2DCD0] pt-6 text-center text-xs text-[#55635F] sm:flex-row sm:text-left dark:border-[#22302C] dark:text-[#9EB0AA]">
          <p>
            GyanDeep (ज्ञानदीप) · Developed by{' '}
            <span className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              Vishvjeet Kumar Singh
            </span>{' '}
            · Khagaria, Bihar, India
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="min-h-[36px] shrink-0 whitespace-nowrap font-medium text-[#55635F] underline-offset-4 hover:text-[#1A4A43] hover:underline dark:text-[#9EB0AA] dark:hover:text-[#E2B459] cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setShowDeveloperModal(true)}
              className="min-h-[36px] shrink-0 whitespace-nowrap font-medium text-[#1A4A43] underline-offset-4 hover:underline dark:text-[#E2B459] cursor-pointer"
            >
              About Developer
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar — 60px compact height (header 48px + bottom 60px = 108px) */}
      {!activeStory && (
        <nav
          className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--app-border)] bg-[var(--app-bg)]/95 backdrop-blur-md md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="grid h-[60px] grid-cols-6 items-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    if (item.id !== 'create') setEditingStory(null);
                    setActiveTab(item.id);
                  }}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-all active:scale-95 cursor-pointer ${
                    isActive
                      ? 'text-[#1A4A43] dark:text-[#E2B459]'
                      : 'text-[#5E6C68] dark:text-[#8E9E99]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#1A4A43] dark:bg-[#E2B459]" />
                  )}
                  <Icon className={`h-[18px] w-[18px] transition-transform ${isActive ? 'scale-105' : ''}`} />
                  <span className={`text-[10px] tracking-tight whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
                    {item.mobileLabel ?? item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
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

      <Suspense fallback={null}>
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

        {/* Privacy Policy Modal */}
        {showPrivacyModal && (
          <PrivacyPolicyModal onClose={() => setShowPrivacyModal(false)} />
        )}

        {/* Global Settings & Customization Modal */}
        {showSettingsModal && (
          <AppSettingsModal
            prefs={appPrefs}
            totalStories={allStories.length}
            onChangePrefs={setAppPrefs}
            onClose={() => setShowSettingsModal(false)}
          />
        )}

        {/* Native-App Daily Notifications & Morning Digest Sheet */}
        {showNotifSheet && (
          <DailyNotificationSheet
            open={showNotifSheet}
            prefs={notifPrefs}
            streak={dailyStreak}
            faithMode={appPrefs.faithMode}
            initialTab={notifInitialTab}
            onChangePrefs={handleChangeNotifPrefs}
            onClose={() => setShowNotifSheet(false)}
            onOpenRashifal={() => {
              setActiveTab(isMuslim ? 'kundli' : 'library');
              if (!isMuslim) setOpenRashifalSignal((n) => n + 1);
            }}
            onOpenKundli={() => setActiveTab('kundli')}
            onOpenBhakti={() => setActiveTab('bhakti')}
          />
        )}
      </Suspense>
      {/* One-tap App Update Banner (shown only when a new version is ready) */}
      <AppUpdateBanner />
    </div>
  );
}
