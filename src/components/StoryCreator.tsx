import React, {useRef, useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {BUNDLED_ILLUSTRATIONS} from '../data/builtInStories';
import {compressImageFile} from '../lib/storage';
import type {Story, StoryCategory, StoryPage, SvgSceneId} from '../types';
import {IllustratedScene, SVG_SCENE_PRESETS} from './IllustratedScene';

interface StoryCreatorProps {
  initialStory?: Story | null;
  onSaveStory: (story: Story) => Promise<void>;
  onCancel: () => void;
}

const CATEGORIES: Array<Exclude<StoryCategory, 'My Stories'>> = [
  'Bedtime',
  'Folklore',
  'Adventure',
  'Nature',
  'Friendship',
];

const makeEmptyPage = (index: number): StoryPage => ({
  id: `page-${Date.now()}-${index}`,
  chapterTitle: index === 0 ? 'Once Upon a Time' : `Page ${index + 1}`,
  text: '',
  illustrationCaption: '',
});

export const StoryCreator: React.FC<StoryCreatorProps> = ({
  initialStory,
  onSaveStory,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialStory?.title ?? '');
  const [author, setAuthor] = useState(initialStory?.author ?? '');
  const [category, setCategory] = useState<Exclude<StoryCategory, 'My Stories'>>(
    initialStory?.category ?? 'Bedtime'
  );
  const [language, setLanguage] = useState<'en' | 'hi'>(initialStory?.language ?? 'en');
  const [ageRange, setAgeRange] = useState(initialStory?.ageRange ?? 'All ages');
  const [synopsis, setSynopsis] = useState(initialStory?.synopsis ?? '');
  const [coverUrl, setCoverUrl] = useState<string | undefined>(initialStory?.coverUrl);
  const [scenePreset, setScenePreset] = useState<SvgSceneId>(
    initialStory?.scenePreset ?? 'starry-forest'
  );
  const [pages, setPages] = useState<StoryPage[]>(
    initialStory && initialStory.pages.length > 0
      ? initialStory.pages.map((p) => ({...p}))
      : [makeEmptyPage(0), makeEmptyPage(1)]
  );
  const [activeCoverTab, setActiveCoverTab] = useState<'scenes' | 'library'>('scenes');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const pageFileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const estimateReadMinutes = (pageList: StoryPage[]) => {
    const words = pageList
      .map((p) => p.text.trim())
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
    return Math.max(1, Math.round(words / 110));
  };

  const handleCoverUpload = async (file: File | undefined) => {
    if (!file) return;
    setErrorMessage(null);
    try {
      const compressed = await compressImageFile(file, 1080, 0.82);
      setCoverUrl(compressed);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to process this image file.'
      );
    }
  };

  const handlePageImageUpload = async (pageId: string, file: File | undefined) => {
    if (!file) return;
    setErrorMessage(null);
    try {
      const compressed = await compressImageFile(file, 1000, 0.8);
      setPages((prev) =>
        prev.map((page) =>
          page.id === pageId ? {...page, illustrationUrl: compressed} : page
        )
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to process this page image.'
      );
    }
  };

  const updatePage = (id: string, patch: Partial<StoryPage>) => {
    setPages((prev) => prev.map((p) => (p.id === id ? {...p, ...patch} : p)));
  };

  const movePage = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removePage = (id: string) => {
    if (pages.length <= 1) return;
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage('Please enter a title for your story.');
      return;
    }
    const validPages = pages.filter((p) => p.text.trim().length > 0);
    if (validPages.length === 0) {
      setErrorMessage('Please write at least one page of story text before saving.');
      return;
    }

    const presetInfo = SVG_SCENE_PRESETS.find((s) => s.id === scenePreset);
    const storyToSave: Story = {
      id: initialStory?.id ?? `custom-${Date.now()}`,
      title: trimmedTitle,
      author: author.trim() || 'Family Storyteller',
      category,
      language,
      ageRange: ageRange.trim() || 'All ages',
      synopsis:
        synopsis.trim() ||
        validPages[0].text.trim().slice(0, 140) +
          (validPages[0].text.trim().length > 140 ? '…' : ''),
      coverUrl,
      scenePreset,
      spineColor: presetInfo?.spineColor ?? '#1A4A43',
      readMinutes: estimateReadMinutes(validPages),
      pages: validPages.map((p, idx) => ({
        ...p,
        chapterTitle: p.chapterTitle?.trim() || `Page ${idx + 1}`,
        text: p.text.trim(),
        illustrationCaption: p.illustrationCaption?.trim() || undefined,
      })),
      isCustom: true,
      createdAt: initialStory?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    };

    setIsSaving(true);
    try {
      await onSaveStory(storyToSave);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not save story offline.'
      );
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-28 md:pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-[#17211F] dark:text-[#F0ECE2]">
            {initialStory ? 'Edit Story' : 'Create a Story'}
          </h1>
          <p className="text-sm text-[#55635F] dark:text-[#9EB0AA]">
            Saved directly on this device for offline reading with custom illustrations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-[#D7D1C5] bg-white px-4 py-2 text-sm font-medium text-[#17211F] hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#18211F] dark:text-[#EAE6DC] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1A4A43] px-5 py-2 text-sm font-semibold text-[#F6F4EF] hover:bg-[#133833] disabled:opacity-60 dark:bg-[#E2B459] dark:text-[#101615] cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? 'Saving…' : 'Save Story'}</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl bg-[#8C3B32]/10 px-4 py-3 text-sm font-medium text-[#7B2D25] dark:bg-[#DF877D]/15 dark:text-[#F2ACA4]"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-black/5"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Book Details & Cover Preview */}
      <section className="grid grid-cols-1 gap-8 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-8 lg:grid-cols-12 dark:bg-[#18211F] dark:ring-white/8">
        <div className="space-y-4 lg:col-span-4">
          <div className="book-card-shadow mx-auto max-w-[240px] overflow-hidden rounded-r-2xl rounded-l-md lg:max-w-none">
            <IllustratedScene
              src={coverUrl}
              scenePreset={scenePreset}
              alt="Story cover preview"
              className="aspect-[3/4] w-full"
            />
          </div>

          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void handleCoverUpload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#D7D1C5] bg-[#F6F4EF] px-3 text-xs font-medium text-[#17211F] hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#111716] dark:text-[#EAE6DC] cursor-pointer"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Upload Cover Art</span>
            </button>
            {coverUrl && (
              <button
                type="button"
                onClick={() => setCoverUrl(undefined)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D7D1C5] px-3 text-xs font-medium text-[#55635F] hover:bg-black/5 dark:border-[#2C3A36] dark:text-[#9EB0AA] cursor-pointer"
                aria-label="Use scene art instead"
              >
                Clear
              </button>
            )}
          </div>

          {/* Preset illustration picker */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-1 rounded-xl bg-[#ECE8DF]/75 p-1 dark:bg-[#111716]">
              <button
                type="button"
                onClick={() => setActiveCoverTab('scenes')}
                className={`min-h-[34px] flex-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeCoverTab === 'scenes'
                    ? 'bg-white text-[#17211F] shadow-sm dark:bg-[#22302C] dark:text-[#F0ECE2]'
                    : 'text-[#55635F] dark:text-[#9EB0AA]'
                }`}
              >
                Scene Art
              </button>
              <button
                type="button"
                onClick={() => setActiveCoverTab('library')}
                className={`min-h-[34px] flex-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeCoverTab === 'library'
                    ? 'bg-white text-[#17211F] shadow-sm dark:bg-[#22302C] dark:text-[#F0ECE2]'
                    : 'text-[#55635F] dark:text-[#9EB0AA]'
                }`}
              >
                Story Plates
              </button>
            </div>

            {activeCoverTab === 'scenes' ? (
              <div className="grid grid-cols-3 gap-2">
                {SVG_SCENE_PRESETS.map((scene) => {
                  const selected = !coverUrl && scenePreset === scene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setCoverUrl(undefined);
                        setScenePreset(scene.id);
                      }}
                      className={`overflow-hidden rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#1A4A43] ring-2 ring-[#1A4A43] dark:border-[#E2B459] dark:ring-[#E2B459]'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                      title={scene.label}
                      aria-label={`Select ${scene.label} cover`}
                    >
                      <IllustratedScene
                        scenePreset={scene.id}
                        alt={scene.label}
                        className="aspect-[3/4] w-full"
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {BUNDLED_ILLUSTRATIONS.map((plate) => {
                  const selected = coverUrl === plate.url;
                  return (
                    <button
                      key={plate.id}
                      type="button"
                      onClick={() => setCoverUrl(plate.url)}
                      className={`overflow-hidden rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#1A4A43] ring-2 ring-[#1A4A43] dark:border-[#E2B459] dark:ring-[#E2B459]'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                      title={plate.label}
                      aria-label={`Select ${plate.label} illustration`}
                    >
                      <IllustratedScene
                        src={plate.url}
                        alt={plate.label}
                        className="aspect-[3/4] w-full"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Metadata Inputs */}
        <div className="space-y-5 lg:col-span-8">
          <div className="space-y-1.5">
            <label htmlFor="story-title" className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
              Story title
            </label>
            <input
              id="story-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., The Owl Who Kept the Rain"
              className="min-h-[48px] w-full rounded-xl bg-[#F6F4EF] px-4 text-base font-medium text-[#17211F] ring-1 ring-[#DED8CB] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#111716] dark:text-[#F0ECE2] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="story-author" className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
                Author
              </label>
              <input
                id="story-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your name"
                className="min-h-[44px] w-full rounded-xl bg-[#F6F4EF] px-4 text-sm text-[#17211F] ring-1 ring-[#DED8CB] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="story-age" className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
                Age group
              </label>
              <input
                id="story-age"
                type="text"
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                placeholder="e.g., Ages 4–9"
                className="min-h-[44px] w-full rounded-xl bg-[#F6F4EF] px-4 text-sm text-[#17211F] ring-1 ring-[#DED8CB] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
              Language
            </span>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  {id: 'en', label: 'English'},
                  {id: 'hi', label: 'हिंदी (Hindi)'},
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLanguage(opt.id)}
                  className={`min-h-[40px] rounded-xl px-4 text-sm font-medium transition-colors cursor-pointer ${
                    language === opt.id
                      ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                      : 'bg-[#ECE8DF] text-[#3F4D49] hover:bg-[#E2DCD0] dark:bg-[#111716] dark:text-[#B8C4BF]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
              Category
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] rounded-xl px-4 text-sm font-medium transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                      : 'bg-[#ECE8DF] text-[#3F4D49] hover:bg-[#E2DCD0] dark:bg-[#111716] dark:text-[#B8C4BF]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="story-synopsis" className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
              Short synopsis
            </label>
            <textarea
              id="story-synopsis"
              rows={3}
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              placeholder="A brief one-sentence glimpse shown on the library shelf."
              className="w-full resize-none rounded-xl bg-[#F6F4EF] px-4 py-3 text-sm leading-relaxed text-[#17211F] ring-1 ring-[#DED8CB] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
            />
          </div>
        </div>
      </section>

      {/* Pages Editor */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              Story Pages
            </h2>
            <p className="text-xs text-[#55635F] tabular-nums dark:text-[#9EB0AA]">
              {pages.length} {pages.length === 1 ? 'page' : 'pages'} · Approx.{' '}
              {estimateReadMinutes(pages)} min read
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPages((prev) => [...prev, makeEmptyPage(prev.length)])}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1A4A43] px-4 py-2 text-sm font-medium text-[#1A4A43] hover:bg-[#1A4A43]/8 dark:border-[#E2B459] dark:text-[#E2B459] dark:hover:bg-[#E2B459]/10 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Page</span>
          </button>
        </div>

        <div className="space-y-5">
          {pages.map((page, index) => (
            <div
              key={page.id}
              className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6 dark:bg-[#18211F] dark:ring-white/8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECE8DF] dark:border-[#24312E]">
                <span className="font-display text-lg font-semibold text-[#17211F] tabular-nums dark:text-[#F0ECE2]">
                  Page {index + 1}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => movePage(index, -1)}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 disabled:opacity-30 dark:text-[#9EB0AA] dark:hover:bg-white/10 cursor-pointer"
                    aria-label={`Move page ${index + 1} up`}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === pages.length - 1}
                    onClick={() => movePage(index, 1)}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 disabled:opacity-30 dark:text-[#9EB0AA] dark:hover:bg-white/10 cursor-pointer"
                    aria-label={`Move page ${index + 1} down`}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={pages.length <= 1}
                    onClick={() => removePage(page.id)}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#8C3B32] hover:bg-[#8C3B32]/10 disabled:opacity-30 dark:text-[#DF877D] cursor-pointer"
                    aria-label={`Remove page ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12">
                <div className="space-y-2 md:col-span-4">
                  <div className="overflow-hidden rounded-2xl">
                    <IllustratedScene
                      src={page.illustrationUrl ?? coverUrl}
                      scenePreset={page.scenePreset ?? scenePreset}
                      alt={`Illustration for page ${index + 1}`}
                      className="aspect-[4/3] w-full md:aspect-[3/4]"
                    />
                  </div>
                  <input
                    ref={(el) => {
                      pageFileRefs.current[page.id] = el;
                    }}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handlePageImageUpload(page.id, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => pageFileRefs.current[page.id]?.click()}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ECE8DF] px-3 text-xs font-medium text-[#17211F] hover:bg-[#E1DBD0] dark:bg-[#111716] dark:text-[#EAE6DC] cursor-pointer"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Page Art</span>
                    </button>
                    {page.illustrationUrl && (
                      <button
                        type="button"
                        onClick={() => updatePage(page.id, {illustrationUrl: undefined})}
                        className="min-h-[40px] rounded-xl px-3 text-xs text-[#55635F] hover:bg-black/5 dark:text-[#9EB0AA] cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-3.5 md:col-span-8">
                  <input
                    type="text"
                    value={page.chapterTitle ?? ''}
                    onChange={(e) => updatePage(page.id, {chapterTitle: e.target.value})}
                    placeholder="Chapter heading (optional)"
                    className="min-h-[44px] w-full rounded-xl bg-[#F6F4EF] px-4 text-sm font-medium text-[#17211F] ring-1 ring-[#DED8CB] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
                  />
                  <textarea
                    rows={5}
                    value={page.text}
                    onChange={(e) => updatePage(page.id, {text: e.target.value})}
                    placeholder="Write the story paragraph for this page…"
                    className="storybook-prose w-full resize-y rounded-xl bg-[#F6F4EF] px-4 py-3 text-[15px] text-[#17211F] ring-1 ring-[#DED8CB] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
                  />
                  <input
                    type="text"
                    value={page.illustrationCaption ?? ''}
                    onChange={(e) =>
                      updatePage(page.id, {illustrationCaption: e.target.value})
                    }
                    placeholder="Optional caption below illustration"
                    className="min-h-[40px] w-full rounded-xl bg-[#F6F4EF] px-4 text-xs text-[#17211F] ring-1 ring-[#DED8CB] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
};
