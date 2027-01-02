import React, {useEffect, useMemo, useState} from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {FaithMode, HomeSectionId} from '../lib/appPreferences';
import type {ReadingProgress, Story, StoryCategory} from '../types';
import {ADSENSE_SLOTS} from '../lib/adsense';
import {AdUnit} from './AdUnit';
import {DailyHabitHub} from './DailyHabitHub';
import {LibraryRashifalTrigger, RashifalModal} from './DailyRashifalPanel';
import {HijriCalendarPanel} from './HijriCalendarPanel';
import {IllustratedScene} from './IllustratedScene';
import {PanchangWatchCorner} from './PanchangWatchCorner';
import {PWAInstallButton} from './PWAInstallButton';
import {SuvicharBoard} from './SuvicharBoard';

interface LibraryViewProps {
  stories: Story[];
  progressMap: Record<string, ReadingProgress>;
  bookmarkedIds: string[];
  faithMode?: FaithMode;
  homeSectionOrder?: HomeSectionId[];
  hiddenHomeSections?: HomeSectionId[];
  onOpenStory: (story: Story, startPage?: number) => void;
  onToggleBookmark: (storyId: string) => void;
  onCreateNew: () => void;
  onEditStory: (story: Story) => void;
  onDeleteStory: (storyId: string) => void;
  onOpenKundli?: () => void;
  openRashifalSignal?: number;
}

type CategoryFilter =
  | 'All'
  | 'Panchatantra'
  | 'AkbarBirbal'
  | 'TenaliRama'
  | 'Poems'
  | 'Love'
  | 'Blogger'
  | StoryCategory;

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Panchatantra',
  'AkbarBirbal',
  'TenaliRama',
  'Poems',
  'Love',
  'Blogger',
  'Bedtime',
  'Folklore',
  'Adventure',
  'Nature',
  'Friendship',
  'My Stories',
];

const PAGE_SIZE = 12;

export const LibraryView: React.FC<LibraryViewProps> = ({
  stories,
  progressMap,
  bookmarkedIds,
  faithMode = 'hindu',
  homeSectionOrder = ['panchang', 'featured', 'bookshelf'],
  hiddenHomeSections = [],
  onOpenStory,
  onToggleBookmark,
  onCreateNew,
  onEditStory,
  onDeleteStory,
  onOpenKundli,
  openRashifalSignal = 0,
}) => {
  const isMuslim = faithMode === 'muslim';
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [selectedLanguage, setSelectedLanguage] = useState<'all' | 'en' | 'hi'>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [showRashifalModal, setShowRashifalModal] = useState(false);
  const [rashifalRefreshKey, setRashifalRefreshKey] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  });

  useEffect(() => {
    if (openRashifalSignal > 0) {
      setShowRashifalModal(true);
    }
  }, [openRashifalSignal]);

  const handleShiftDate = (deltaDays: number) => {
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + deltaDays));
  };

  const handleResetToday = () => {
    const t = new Date();
    setSelectedDate(new Date(t.getFullYear(), t.getMonth(), t.getDate()));
  };

  const hindiCount = useMemo(
    () => stories.filter((s) => s.language === 'hi').length,
    [stories]
  );
  const englishCount = useMemo(
    () => stories.filter((s) => (s.language ?? 'en') === 'en').length,
    [stories]
  );
  const panchatantraStories = useMemo(
    () => stories.filter((s) => s.collection === 'panchatantra'),
    [stories]
  );
  const akbarBirbalCount = useMemo(
    () => stories.filter((s) => s.collection === 'akbar-birbal').length,
    [stories]
  );
  const tenaliRamaCount = useMemo(
    () => stories.filter((s) => s.collection === 'tenali-rama').length,
    [stories]
  );
  const poemsCount = useMemo(
    () => stories.filter((s) => s.collection === 'poems').length,
    [stories]
  );
  const loveCount = useMemo(
    () => stories.filter((s) => s.collection === 'love').length,
    [stories]
  );
  const bloggerCount = useMemo(
    () => stories.filter((s) => s.collection === 'blogger').length,
    [stories]
  );

  const featuredStory = useMemo(() => {
    const inProgress = stories
      .map((story) => ({story, progress: progressMap[story.id]}))
      .filter(({progress}) => progress && !progress.completed && progress.currentPage > 0)
      .sort((a, b) => (b.progress?.lastReadAt ?? 0) - (a.progress?.lastReadAt ?? 0));

    if (inProgress.length > 0) return inProgress[0].story;
    return stories[0] ?? null;
  }, [stories, progressMap]);

  const featuredProgress = featuredStory ? progressMap[featuredStory.id] : undefined;

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((story) => {
      const storyLang = story.language ?? 'en';
      if (selectedLanguage !== 'all' && storyLang !== selectedLanguage) {
        return false;
      }

      const matchesCategory =
        selectedCategory === 'All'
          ? true
          : selectedCategory === 'Panchatantra'
            ? story.collection === 'panchatantra'
            : selectedCategory === 'AkbarBirbal'
              ? story.collection === 'akbar-birbal'
              : selectedCategory === 'TenaliRama'
                ? story.collection === 'tenali-rama'
                : selectedCategory === 'Poems'
                  ? story.collection === 'poems'
                  : selectedCategory === 'Love'
                    ? story.collection === 'love'
                    : selectedCategory === 'Blogger'
                      ? story.collection === 'blogger'
                      : selectedCategory === 'My Stories'
                        ? Boolean(story.isCustom)
                        : story.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        story.title.toLowerCase().includes(q) ||
        story.author.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q) ||
        story.synopsis.toLowerCase().includes(q) ||
        (story.moral?.toLowerCase().includes(q) ?? false) ||
        (story.moralShort?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [stories, selectedCategory, selectedLanguage, searchQuery]);

  const visibleStories = useMemo(
    () => filteredStories.slice(0, visibleCount),
    [filteredStories, visibleCount]
  );

  const storyPendingDelete = pendingDeleteId
    ? stories.find((s) => s.id === pendingDeleteId)
    : undefined;

  const renderSection = (sectionId: HomeSectionId) => {
    if (sectionId === 'panchang') {
      return (
        <div key="panchang" className="space-y-4">
          <section
            aria-label={isMuslim ? 'Hijri calendar, Salah timings and daily hikmat' : 'Panchang, watch, calendar and daily suvichar'}
            className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              {isMuslim ? (
                <HijriCalendarPanel
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                />
              ) : (
                <PanchangWatchCorner
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                />
              )}
            </div>
            <div className="flex flex-col lg:col-span-7">
              <SuvicharBoard
                selectedDate={selectedDate}
                faithMode={faithMode}
                onShiftDay={handleShiftDate}
                onResetToday={handleResetToday}
              />
            </div>
          </section>
          {!isMuslim && (
            <LibraryRashifalTrigger
              selectedDate={selectedDate}
              refreshKey={rashifalRefreshKey}
              onOpenModal={() => setShowRashifalModal(true)}
            />
          )}
          <DailyHabitHub
            faithMode={faithMode}
            onPickRandomStory={() => {
              if (stories.length === 0) return;
              const pick = stories[Math.floor(Math.random() * stories.length)];
              if (pick) onOpenStory(pick, 0);
            }}
          />
        </div>
      );
    }

    if (sectionId === 'featured') {
      if (!featuredStory) return null;
      return (
        <section
          key="featured"
          aria-label="Featured story"
          className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#18211F] dark:ring-white/8"
        >
          <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
            <div className="relative md:col-span-5">
              <IllustratedScene
                src={featuredStory.coverUrl ?? featuredStory.pages[0]?.illustrationUrl}
                scenePreset={featuredStory.scenePreset ?? featuredStory.pages[0]?.scenePreset}
                alt={`Cover illustration for ${featuredStory.title}`}
                className="aspect-[4/3] w-full md:aspect-auto md:h-full md:min-h-[260px]"
              />
            </div>

            <div className="flex flex-col justify-between gap-5 p-6 sm:p-7 md:col-span-7">
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
                  {featuredProgress && !featuredProgress.completed && featuredProgress.currentPage > 0
                    ? `Continue reading · Page ${featuredProgress.currentPage + 1} of ${featuredStory.pages.length}`
                    : `Featured edition · ${featuredStory.category}`}
                </p>

                <h1 className="text-[clamp(1.7rem,3vw,2.35rem)] font-semibold leading-[1.15] tracking-tight text-[#17211F] dark:text-[#F0ECE2]">
                  {featuredStory.title}
                </h1>

                <p className="line-clamp-3 max-w-[56ch] text-[14.5px] leading-relaxed text-[#45534F] sm:text-[15px] dark:text-[#BDC7C3]">
                  {featuredStory.synopsis}
                </p>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5E6C68] tabular-nums dark:text-[#96A6A1]">
                  <span>By {featuredStory.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredStory.pages.length} pages</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredStory.readMinutes} min read</span>
                  {featuredStory.ageRange && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{featuredStory.ageRange}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-3.5">
                {featuredProgress && featuredProgress.totalPages > 0 && (
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECE8DF] dark:bg-[#24312E]">
                      <div
                        className="h-full rounded-full bg-[#1A4A43] transition-transform duration-300 dark:bg-[#E2B459]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              ((featuredProgress.completed
                                ? featuredProgress.totalPages
                                : featuredProgress.currentPage + 1) /
                                featuredProgress.totalPages) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenStory(
                        featuredStory,
                        featuredProgress && !featuredProgress.completed
                          ? featuredProgress.currentPage
                          : 0
                      )
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--app-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--app-accent-fg)] transition-opacity hover:opacity-90 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 shrink-0" />
                    <span>
                      {featuredProgress &&
                      !featuredProgress.completed &&
                      featuredProgress.currentPage > 0
                        ? 'Continue Story'
                        : featuredProgress?.completed
                          ? 'Read Again'
                          : 'Open Story'}
                    </span>
                  </button>

                  <PWAInstallButton variant="subtle" />
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section key="bookshelf" aria-label="Story bookshelf" className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[#17211F] dark:text-[#F0ECE2]">
              Bookshelf
            </h2>
            <span className="text-xs text-[#5E6C68] tabular-nums lg:hidden dark:text-[#96A6A1]">
              {filteredStories.length} {filteredStories.length === 1 ? 'story' : 'stories'}
            </span>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7A75] dark:text-[#8E9E99]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles or authors"
              aria-label="Search stories"
              className="min-h-[44px] w-full rounded-xl bg-white py-2 pl-10 pr-10 text-sm text-[#17211F] placeholder-[#6B7A75] ring-1 ring-[#DFD9CE] transition-shadow focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#18211F] dark:text-[#EAE6DC] dark:placeholder-[#83948E] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-1.5 top-1/2 flex min-h-[36px] min-w-[36px] -translate-y-1/2 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Language & Category Filter Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Filter stories by category"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              const customCount = stories.filter((s) => s.isCustom).length;
              const label =
                category === 'Panchatantra'
                  ? `पंचतंत्र (${panchatantraStories.length})`
                  : category === 'AkbarBirbal'
                    ? `अकबर-बीरबल (${akbarBirbalCount})`
                    : category === 'TenaliRama'
                      ? `तेनालीराम (${tenaliRamaCount})`
                      : category === 'Poems'
                        ? `कविताएँ (${poemsCount})`
                        : category === 'Love'
                          ? `लव स्टोरी (${loveCount})`
                          : category === 'Blogger'
                            ? `कहानी वाले बाबा (${bloggerCount})`
                            : category === 'My Stories' && customCount > 0
                              ? `${category} (${customCount})`
                              : category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedCategory(category);
                    if (
                      (category === 'Panchatantra' ||
                        category === 'AkbarBirbal' ||
                        category === 'TenaliRama' ||
                        category === 'Poems' ||
                        category === 'Love' ||
                        category === 'Blogger') &&
                      selectedLanguage === 'en'
                    ) {
                      setSelectedLanguage('all');
                    }
                    setVisibleCount(
                      category === 'Panchatantra'
                        ? Math.max(PAGE_SIZE, panchatantraStories.length)
                        : category === 'Love'
                          ? Math.max(PAGE_SIZE, loveCount)
                          : PAGE_SIZE
                    );
                  }}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                      : 'bg-[#ECE8DF]/80 text-[#3F4D49] hover:bg-[#E3DDD1] dark:bg-[#18211F] dark:text-[#B8C4BF] dark:hover:bg-[#22302C]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex shrink-0 items-center gap-1 self-start rounded-xl bg-[#ECE8DF]/80 p-1 sm:self-auto dark:bg-[#18211F]"
            role="group"
            aria-label="Filter stories by language"
          >
            {(
              [
                {id: 'all', label: `All (${stories.length})`},
                {id: 'hi', label: `हिंदी (${hindiCount})`},
                {id: 'en', label: `EN (${englishCount})`},
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelectedLanguage(opt.id);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`min-h-[34px] whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors cursor-pointer ${
                  selectedLanguage === opt.id
                    ? 'bg-white text-[#17211F] shadow-sm dark:bg-[#263430] dark:text-[#F0ECE2]'
                    : 'text-[#55635F] hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {selectedCategory === 'Poems' && (
          <p className="rounded-2xl border border-[#E2DCD0] bg-white/75 px-4 py-3 text-xs leading-relaxed text-[#4B5955] dark:border-[#24322E] dark:bg-[#18211F]/80 dark:text-[#A9B7B2]">
            इस संग्रह में सार्वजनिक डोमेन के अमर दोहे (कबीर, रहीम, तुलसीदास, वृंद, गिरिधर, भारतेंदु) एवं रामधारी सिंह ‘दिनकर’, हरिवंश राय बच्चन, निराला, मैथिलीशरण गुप्त, सुभद्रा कुमारी चौहान, अटल बिहारी वाजपेयी व अन्य प्रमुख कवियों की प्रेरणा व शैली से रचित 100 उत्साहवर्धक कविताएँ शामिल हैं।
          </p>
        )}

        {/* Shelf Grid */}
        {filteredStories.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl bg-white/70 px-6 py-16 text-center ring-1 ring-black/5 dark:bg-[#18211F]/70 dark:ring-white/8">
            <BookOpen className="h-8 w-8 text-[#55635F] dark:text-[#9EB0AA]" />
            <h3 className="mt-4 text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              {selectedCategory === 'My Stories'
                ? 'Your shelf is ready for your first tale'
                : 'No matching stories found'}
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#55635F] dark:text-[#9EB0AA]">
              {selectedCategory === 'My Stories'
                ? 'Write a custom story with your own drawings, family photos, or handcrafted scene illustrations. Everything stays saved offline.'
                : 'Try another search phrase or browse all stories on the shelf.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {selectedCategory === 'My Stories' ? (
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1A4A43] px-5 py-2.5 text-sm font-semibold text-[#F6F4EF] hover:bg-[#133833] dark:bg-[#E2B459] dark:text-[#101615] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Write a Story</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedLanguage('all');
                    setSearchQuery('');
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1A4A43] px-5 py-2.5 text-sm font-semibold text-[#F6F4EF] hover:bg-[#133833] dark:bg-[#E2B459] dark:text-[#101615] cursor-pointer"
                >
                  <span>Show All Stories</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-3">
              {visibleStories.map((story) => {
              const progress = progressMap[story.id];
              const isBookmarked = bookmarkedIds.includes(story.id);
              const pct = progress
                ? progress.completed
                  ? 100
                  : Math.round(((progress.currentPage + 1) / Math.max(1, story.pages.length)) * 100)
                : 0;

              return (
                <article key={story.id} className="group flex h-full flex-col">
                  {/* Cloth-bound Book Cover */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenStory(
                          story,
                          progress && !progress.completed ? progress.currentPage : 0
                        )
                      }
                      className="book-card-shadow block w-full overflow-hidden rounded-r-2xl rounded-l-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A4A43] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F4EF] dark:focus-visible:ring-[#E2B459] dark:focus-visible:ring-offset-[#101615] cursor-pointer"
                      aria-label={`Read ${story.title}`}
                    >
                      <IllustratedScene
                        src={story.coverUrl ?? story.pages[0]?.illustrationUrl}
                        scenePreset={story.scenePreset ?? story.pages[0]?.scenePreset}
                        alt={`Illustration for ${story.title}`}
                        className="aspect-[3/4] w-full"
                        imgClassName="group-hover:scale-[1.03]"
                      />
                    </button>

                    {/* Subtle reading progress hairline at bottom of cover */}
                    {pct > 0 && (
                      <div className="pointer-events-none absolute bottom-0 left-1 right-0 h-1 overflow-hidden rounded-br-2xl bg-black/25">
                        <div
                          className="h-full bg-[#E2B459]"
                          style={{width: `${pct}%`}}
                        />
                      </div>
                    )}

                    {/* Bookmark action */}
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(story.id)}
                      className={`absolute right-2 top-2 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                          : 'bg-[#17211F]/45 text-white hover:bg-[#17211F]/70'
                      }`}
                      aria-label={isBookmarked ? `Remove ${story.title} from bookmarks` : `Bookmark ${story.title}`}
                      aria-pressed={isBookmarked}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={isBookmarked ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  {/* Unboxed Typographic Metadata */}
                  <div className="mt-3.5 flex flex-1 flex-col justify-between gap-2 px-0.5">
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenStory(
                            story,
                            progress && !progress.completed ? progress.currentPage : 0
                          )
                        }
                        className="text-left focus-visible:outline-none focus-visible:underline cursor-pointer"
                      >
                        <h3 className="font-display text-base font-semibold leading-snug text-[#17211F] transition-colors group-hover:text-[#1A4A43] sm:text-lg dark:text-[#F0ECE2] dark:group-hover:text-[#E2B459]">
                          {story.title}
                        </h3>
                      </button>
                      <p className="text-xs text-[#55635F] sm:text-[13px] dark:text-[#9EB0AA]">
                        {story.author}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#5E6C68] tabular-nums sm:text-xs dark:text-[#8E9E99]">
                        <span>{story.isCustom ? 'My Story' : story.category}</span>
                        {story.language === 'hi' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>हिंदी</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{story.pages.length}p</span>
                        <span aria-hidden="true">·</span>
                        {progress?.completed ? (
                          <span className="inline-flex items-center gap-0.5 font-medium text-[#1A4A43] dark:text-[#E2B459]">
                            <Check className="h-3 w-3" />
                            Finished
                          </span>
                        ) : (
                          <span>{story.readMinutes} min</span>
                        )}
                      </div>

                      {story.isCustom && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditStory(story)}
                            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:bg-white/10 dark:hover:text-[#EAE6DC] cursor-pointer"
                            aria-label={`Edit ${story.title}`}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(story.id)}
                            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#8C3B32] hover:bg-[#8C3B32]/10 dark:text-[#DF877D] dark:hover:bg-[#DF877D]/15 cursor-pointer"
                            aria-label={`Delete ${story.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
            </div>

            {filteredStories.length > visibleStories.length && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-xs text-[#5E6C68] tabular-nums dark:text-[#8E9E99]">
                  Showing {visibleStories.length} of {filteredStories.length} stories
                </p>
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D7D1C5] bg-white px-6 py-2.5 text-sm font-medium text-[#17211F] transition-colors hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#18211F] dark:text-[#EAE6DC] dark:hover:bg-[#22302C] cursor-pointer"
                >
                  Show more stories ({filteredStories.length - visibleStories.length} remaining)
                </button>
              </div>
            )}

            {/* Panchatantra Summary Table of All 20 Lessons */}
            {selectedCategory === 'Panchatantra' && panchatantraStories.length > 0 && (
              <section
                aria-label="सभी 20 पंचतंत्र कहानियों की सीख"
                className="overflow-hidden rounded-3xl border border-[#E2DCD0] bg-white shadow-sm dark:border-[#24322E] dark:bg-[#18211F]"
              >
                <div className="border-b border-[#E2DCD0] px-5 py-5 sm:px-7 dark:border-[#24322E]">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] sm:text-2xl dark:text-[#F0ECE2]">
                    सभी {panchatantraStories.length} कहानियों की सीख एक नज़र में
                  </h3>
                  <p className="mt-1 text-xs text-[#55635F] sm:text-sm dark:text-[#9EB0AA]">
                    किसी भी कहानी को पढ़ने के लिए उस पंक्ति पर टैप करें।
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[320px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#E2DCD0] bg-[#F6F4EF]/80 text-xs font-semibold text-[#55635F] dark:border-[#24322E] dark:bg-[#111716]/60 dark:text-[#9EB0AA]">
                        <th scope="col" className="py-3 pl-5 pr-4 sm:pl-7">
                          कहानी
                        </th>
                        <th scope="col" className="py-3 pl-4 pr-5 sm:pr-7">
                          मुख्य शिक्षा
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE8DF] dark:divide-[#23302C]">
                      {panchatantraStories.map((story) => {
                        const progress = progressMap[story.id];
                        return (
                          <tr
                            key={story.id}
                            onClick={() =>
                              onOpenStory(
                                story,
                                progress && !progress.completed ? progress.currentPage : 0
                              )
                            }
                            className="cursor-pointer transition-colors hover:bg-[#F6F4EF] active:bg-[#ECE8DF] dark:hover:bg-[#1F2B28] dark:active:bg-[#263430]"
                          >
                            <td className="py-3.5 pl-5 pr-4 align-middle sm:pl-7">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenStory(
                                    story,
                                    progress && !progress.completed ? progress.currentPage : 0
                                  );
                                }}
                                className="min-h-[32px] text-left font-display text-sm font-semibold text-[#17211F] hover:text-[#1A4A43] sm:text-[15px] dark:text-[#F0ECE2] dark:hover:text-[#E2B459] cursor-pointer"
                              >
                                {story.title}
                              </button>
                            </td>
                            <td className="storybook-prose-hi py-3.5 pl-4 pr-5 align-middle text-xs leading-relaxed text-[#45534F] sm:pr-7 sm:text-sm dark:text-[#C4CECA]">
                              {story.moralShort ?? story.moral}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </section>
    );
  };

  const visibleSections = homeSectionOrder.filter((id) => !hiddenHomeSections.includes(id));

  return (
    <div className="space-y-10 pb-24 md:pb-12">
      {visibleSections.map((id) => renderSection(id))}

      <AdUnit slot={ADSENSE_SLOTS.library} />

      {!isMuslim && (
        <RashifalModal
          open={showRashifalModal}
          initialDate={selectedDate}
          onClose={() => {
            setShowRashifalModal(false);
            setRashifalRefreshKey((k) => k + 1);
          }}
          onOpenKundli={onOpenKundli}
        />
      )}

      {/* Delete Confirmation Modal */}
      {storyPendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Delete custom story"
        >
          <div className="sheet-enter w-full max-w-sm rounded-3xl bg-[#F6F4EF] p-6 text-[#17211F] shadow-2xl dark:bg-[#18211F] dark:text-[#EAE6DC]">
            <h3 className="text-xl font-semibold">Delete this story?</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#55635F] dark:text-[#9EB0AA]">
              “{storyPendingDelete.title}” and its saved pages will be permanently removed from this device.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="min-h-[44px] flex-1 rounded-xl border border-[#D7D1C5] bg-white px-4 py-2 text-sm font-medium text-[#17211F] hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#111716] dark:text-[#EAE6DC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteStory(storyPendingDelete.id);
                  setPendingDeleteId(null);
                }}
                className="min-h-[44px] flex-1 rounded-xl bg-[#8C3B32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#753028] cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
