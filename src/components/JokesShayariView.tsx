import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {speakText, stopSpeech} from '../lib/speech';
import {shareTextNative} from '../lib/nativeBridge';
import {
  Check,
  Copy,
  Heart,
  ImagePlus,
  Plus,
  Search,
  Share2,
  Shuffle,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {INITIAL_JOKES, JOKE_CATEGORIES, type ShortTextItem} from '../data/jokesData';
import {INITIAL_SHAYARI, SHAYARI_CATEGORIES} from '../data/shayariData';
import {ADSENSE_SLOTS} from '../lib/adsense';
import {
  loadShortFavorites,
  loadShortList,
  saveShortFavorites,
  saveShortList,
} from '../lib/storage';
import {AdUnit} from './AdUnit';

type SubMode = 'shayari' | 'jokes';
const PAGE_SIZE = 12;

export interface CreateCardFromShortTextPayload {
  id: string;
  source: 'shayari' | 'jokes';
  category: string;
  text: string;
  author?: string;
}

interface JokesShayariViewProps {
  onCreateCard?: (payload: CreateCardFromShortTextPayload) => void;
}

export const JokesShayariView: React.FC<JokesShayariViewProps> = ({onCreateCard}) => {
  const [mode, setMode] = useState<SubMode>('shayari');
  const [category, setCategory] = useState<string>('All');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [customJokes, setCustomJokes] = useState<ShortTextItem[]>(() => loadShortList('jokes'));
  const [customShayari, setCustomShayari] = useState<ShortTextItem[]>(() =>
    loadShortList('shayari')
  );
  const [favJokes, setFavJokes] = useState<string[]>(() => loadShortFavorites('favJokes'));
  const [favShayari, setFavShayari] = useState<string[]>(() =>
    loadShortFavorites('favShayari')
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newText, setNewText] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newCategory, setNewCategory] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isShayari = mode === 'shayari';
  const categories = isShayari ? SHAYARI_CATEGORIES : JOKE_CATEGORIES;
  const allItems = useMemo(
    () =>
      isShayari
        ? [...customShayari, ...INITIAL_SHAYARI]
        : [...customJokes, ...INITIAL_JOKES],
    [isShayari, customShayari, customJokes]
  );
  const activeFavs = isShayari ? favShayari : favJokes;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (showFavoritesOnly && !activeFavs.includes(item.id)) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.text.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.author ?? '').toLowerCase().includes(q)
      );
    });
  }, [allItems, category, showFavoritesOnly, activeFavs, searchQuery]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  const spotlightItem = useMemo(() => {
    if (spotlightId) {
      const found = allItems.find((i) => i.id === spotlightId);
      if (found) return found;
    }
    return allItems[0] ?? null;
  }, [allItems, spotlightId]);

  const switchMode = (nextMode: SubMode) => {
    setMode(nextMode);
    setCategory('All');
    setShowFavoritesOnly(false);
    setSearchQuery('');
    setVisibleCount(PAGE_SIZE);
    setSpotlightId(null);
    setFeedback(null);
    setErrorMsg(null);
    setNewCategory('');
  };

  const toggleFavorite = useCallback(
    (id: string) => {
      if (isShayari) {
        setFavShayari((prev) => {
          const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
          saveShortFavorites('favShayari', next);
          return next;
        });
      } else {
        setFavJokes((prev) => {
          const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
          saveShortFavorites('favJokes', next);
          return next;
        });
      }
    },
    [isShayari]
  );

  const handleCopy = async (item: ShortTextItem) => {
    const content = item.author ? `${item.text}\n— ${item.author}` : item.text;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
    } catch {
      setErrorMsg('Clipboard permission unavailable.');
    }
  };

  const handleShare = async (item: ShortTextItem) => {
    const content = item.author ? `${item.text}\n— ${item.author}` : item.text;
    const outcome = await shareTextNative(
      isShayari ? 'Hindi Shayari' : 'Hindi Joke',
      content
    );
    if (outcome === 'copied') {
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
    }
  };

  const handleReadAloud = (item: ShortTextItem) => {
    if (speakingId === item.id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }
    stopSpeech();
    setSpeakingId(item.id);
    const ok = speakText(item.text.replace(/\n/g, ' '), {
      fallbackLang: 'hi-IN',
      onEnd: () => setSpeakingId((cur) => (cur === item.id ? null : cur)),
      onError: () => setSpeakingId((cur) => (cur === item.id ? null : cur)),
    });
    if (!ok) setSpeakingId(null);
  };

  const handleShuffle = () => {
    if (allItems.length <= 1) return;
    const randomIdx = Math.floor(Math.random() * allItems.length);
    setSpotlightId(allItems[randomIdx].id);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = newText.trim();
    if (!trimmed) {
      setErrorMsg(`Please write your ${isShayari ? 'shayari' : 'joke'} first.`);
      return;
    }
    const chosenCat =
      newCategory || (isShayari ? SHAYARI_CATEGORIES[1] : JOKE_CATEGORIES[1]);
    const entry: ShortTextItem = {
      id: `${mode}-custom-${Date.now()}`,
      category: chosenCat,
      text: trimmed,
      author: newAuthor.trim() || undefined,
      isCustom: true,
    };
    if (isShayari) {
      const next = [entry, ...customShayari];
      setCustomShayari(next);
      saveShortList('shayari', next);
    } else {
      const next = [entry, ...customJokes];
      setCustomJokes(next);
      saveShortList('jokes', next);
    }
    setNewText('');
    setNewAuthor('');
    setShowAddForm(false);
    setFeedback(`Added your ${isShayari ? 'shayari' : 'joke'} to the collection.`);
  };

  const handleDeleteCustom = (id: string) => {
    if (isShayari) {
      const next = customShayari.filter((x) => x.id !== id);
      setCustomShayari(next);
      saveShortList('shayari', next);
    } else {
      const next = customJokes.filter((x) => x.id !== id);
      setCustomJokes(next);
      saveShortList('jokes', next);
    }
  };

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      {/* Header & Mode Switch */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-[#17211F] dark:text-[#F0ECE2]">
            {isShayari ? 'हिंदी शायरी संग्रह' : 'हिंदी चुटकुले'}
          </h1>
          <p className="text-sm text-[#55635F] tabular-nums dark:text-[#9EB0AA]">
            {allItems.length} {isShayari ? 'shayari' : 'jokes'} ready to read, copy, share, and listen offline.
          </p>
        </div>

        <div
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-xl bg-[#ECE8DF] p-1 sm:self-auto dark:bg-[#18211F]"
          role="tablist"
          aria-label="Switch between Shayari and Jokes"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isShayari}
            onClick={() => switchMode('shayari')}
            className={`min-h-[40px] rounded-lg px-4 text-sm font-medium transition-colors cursor-pointer ${
              isShayari
                ? 'bg-white text-[#17211F] shadow-sm dark:bg-[#263430] dark:text-[#F0ECE2]'
                : 'text-[#55635F] hover:text-[#17211F] dark:text-[#9EB0AA]'
            }`}
          >
            Shayari ({INITIAL_SHAYARI.length + customShayari.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isShayari}
            onClick={() => switchMode('jokes')}
            className={`min-h-[40px] rounded-lg px-4 text-sm font-medium transition-colors cursor-pointer ${
              !isShayari
                ? 'bg-white text-[#17211F] shadow-sm dark:bg-[#263430] dark:text-[#F0ECE2]'
                : 'text-[#55635F] hover:text-[#17211F] dark:text-[#9EB0AA]'
            }`}
          >
            Jokes ({INITIAL_JOKES.length + customJokes.length})
          </button>
        </div>
      </div>

      {(feedback || errorMsg) && (
        <div
          role={errorMsg ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium ${
            errorMsg
              ? 'bg-[#8C3B32]/10 text-[#7B2D25] dark:bg-[#DF877D]/15 dark:text-[#F2ACA4]'
              : 'bg-[#1A4A43]/10 text-[#1A4A43] dark:bg-[#E2B459]/15 dark:text-[#EBC474]'
          }`}
        >
          <span>{errorMsg ?? feedback}</span>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setErrorMsg(null);
            }}
            className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg hover:bg-black/5"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Spotlight Card */}
      {spotlightItem && (
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8 dark:bg-[#18211F] dark:ring-white/8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE8DF] pb-4 dark:border-[#24312E]">
            <p className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
              Featured {isShayari ? 'shayari' : 'joke'} · {spotlightItem.category}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#ECE8DF]/80 px-3 text-xs font-medium text-[#17211F] hover:bg-[#E1DBD0] dark:bg-[#111716] dark:text-[#EAE6DC] cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Next random</span>
              </button>
              <button
                type="button"
                onClick={() => handleReadAloud(spotlightItem)}
                className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl cursor-pointer ${
                  speakingId === spotlightItem.id
                    ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                    : 'bg-[#ECE8DF]/80 text-[#17211F] hover:bg-[#E1DBD0] dark:bg-[#111716] dark:text-[#EAE6DC]'
                }`}
                aria-label={speakingId === spotlightItem.id ? 'Stop audio' : 'Listen aloud'}
              >
                {speakingId === spotlightItem.id ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => void handleShare(spotlightItem)}
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl bg-[#ECE8DF]/80 text-[#17211F] hover:bg-[#E1DBD0] dark:bg-[#111716] dark:text-[#EAE6DC] cursor-pointer"
                aria-label="Share"
              >
                <Share2 className="h-4 w-4" />
              </button>
              {onCreateCard && (
                <button
                  type="button"
                  onClick={() =>
                    onCreateCard({
                      id: `spot-${mode}-${spotlightItem.id}-${Date.now()}`,
                      source: mode,
                      category: spotlightItem.category,
                      text: spotlightItem.text,
                      author: spotlightItem.author,
                    })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-3 text-xs font-semibold text-[#F6F4EF] hover:opacity-90 dark:bg-[#E2B459] dark:text-[#101615] cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>कार्ड बनाएँ</span>
                </button>
              )}
            </div>
          </div>

          <p className="storybook-prose-hi mt-6 whitespace-pre-line text-xl font-medium leading-relaxed text-[#17211F] sm:text-2xl dark:text-[#F0ECE2]">
            {spotlightItem.text}
          </p>
          {spotlightItem.author && (
            <p className="mt-3 text-xs text-[#55635F] dark:text-[#9EB0AA]">
              — {spotlightItem.author}
            </p>
          )}
        </section>
      )}

      {/* Search, Actions & Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7A75]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={isShayari ? 'Search shayari or author' : 'Search jokes'}
              className="min-h-[44px] w-full rounded-xl bg-white py-2 pl-10 pr-4 text-sm text-[#17211F] ring-1 ring-[#DFD9CE] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#18211F] dark:text-[#EAE6DC] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowFavoritesOnly((prev) => !prev);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                showFavoritesOnly
                  ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                  : 'bg-[#ECE8DF]/80 text-[#3F4D49] hover:bg-[#E2DCD0] dark:bg-[#18211F] dark:text-[#B8C4BF]'
              }`}
            >
              <Heart className="h-3.5 w-3.5" fill={showFavoritesOnly ? 'currentColor' : 'none'} />
              <span>Saved ({activeFavs.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1A4A43] px-3.5 text-xs font-medium text-[#1A4A43] hover:bg-[#1A4A43]/8 dark:border-[#E2B459] dark:text-[#E2B459] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add {isShayari ? 'Shayari' : 'Joke'}</span>
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => {
            const count =
              cat === 'All'
                ? allItems.length
                : allItems.filter((item) => item.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl px-4 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                    : 'bg-[#ECE8DF]/80 text-[#3F4D49] hover:bg-[#E1DBD0] dark:bg-[#18211F] dark:text-[#B8C4BF]'
                }`}
              >
                {cat === 'All' ? `All (${count})` : `${cat} (${count})`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Custom Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCustom}
          className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6 dark:bg-[#18211F] dark:ring-white/8"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              Add your own {isShayari ? 'Shayari' : 'Joke'}
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <textarea
            rows={4}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder={
              isShayari
                ? 'यहाँ अपनी शायरी लिखें…'
                : 'यहाँ अपना चुटकुला लिखें…'
            }
            className="storybook-prose-hi w-full rounded-xl bg-[#F6F4EF] px-4 py-3 text-base text-[#17211F] ring-1 ring-[#DED8CB] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={newCategory || categories[1]}
              onChange={(e) => setNewCategory(e.target.value)}
              className="min-h-[44px] rounded-xl bg-[#F6F4EF] px-3 text-sm text-[#17211F] ring-1 ring-[#DED8CB] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733]"
            >
              {categories.slice(1).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              placeholder="Author / Name (optional)"
              className="min-h-[44px] rounded-xl bg-[#F6F4EF] px-4 text-sm text-[#17211F] ring-1 ring-[#DED8CB] dark:bg-[#111716] dark:text-[#EAE6DC] dark:ring-[#2A3733]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[40px] rounded-xl border border-[#D7D1C5] px-4 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-xl bg-[#1A4A43] px-5 text-xs font-semibold text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615] cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Card Grid */}
      {visibleItems.length === 0 ? (
        <div className="rounded-3xl bg-white/70 px-6 py-14 text-center ring-1 ring-black/5 dark:bg-[#18211F]/70 dark:ring-white/8">
          <p className="text-base font-medium text-[#17211F] dark:text-[#F0ECE2]">
            No matching {isShayari ? 'shayari' : 'jokes'} found
          </p>
          <p className="mt-1 text-sm text-[#55635F] dark:text-[#9EB0AA]">
            Try another category, clear the search box, or add your own.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleItems.map((item) => {
              const isFav = activeFavs.includes(item.id);
              const isCopied = copiedId === item.id;
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 dark:bg-[#18211F] dark:ring-white/8"
                >
                  <div className="space-y-2.5">
                    <p className="storybook-prose-hi whitespace-pre-line text-[17px] leading-relaxed text-[#17211F] dark:text-[#F0ECE2]">
                      {item.text}
                    </p>
                    <p className="text-xs text-[#5E6C68] dark:text-[#8E9E99]">
                      {item.category}
                      {item.author ? ` · ${item.author}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#ECE8DF] pt-3 dark:border-[#24312E]">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.id)}
                        className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer ${
                          isFav
                            ? 'text-[#8C3B32] dark:text-[#E2B459]'
                            : 'text-[#5E6C68] dark:text-[#8E9E99]'
                        }`}
                        aria-label={isFav ? 'Remove favorite' : 'Save favorite'}
                        aria-pressed={isFav}
                      >
                        <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReadAloud(item)}
                        className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg cursor-pointer ${
                          speakingId === item.id
                            ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                            : 'text-[#5E6C68] hover:bg-black/5 dark:text-[#8E9E99] dark:hover:bg-white/10'
                        }`}
                        aria-label={speakingId === item.id ? 'Stop audio' : 'Read aloud'}
                      >
                        {speakingId === item.id ? (
                          <Square className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopy(item)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#5E6C68] hover:bg-black/5 dark:text-[#8E9E99] dark:hover:bg-white/10 cursor-pointer"
                        aria-label="Copy text"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1A4A43] dark:text-[#E2B459]" />
                            <span className="text-[#1A4A43] dark:text-[#E2B459]">Copied</span>
                          </>
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleShare(item)}
                        className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#5E6C68] hover:bg-black/5 dark:text-[#8E9E99] dark:hover:bg-white/10 cursor-pointer"
                        aria-label="Share"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {onCreateCard && (
                        <button
                          type="button"
                          onClick={() =>
                            onCreateCard({
                              id: `item-${mode}-${item.id}-${Date.now()}`,
                              source: mode,
                              category: item.category,
                              text: item.text,
                              author: item.author,
                            })
                          }
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1A4A43]/10 px-2.5 text-xs font-semibold text-[#1A4A43] hover:bg-[#1A4A43]/20 dark:bg-[#E2B459]/15 dark:text-[#E2B459] cursor-pointer"
                          aria-label="Create card"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          <span>कार्ड बनाएँ</span>
                        </button>
                      )}
                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustom(item.id)}
                          className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#8C3B32] hover:bg-[#8C3B32]/10 dark:text-[#DF877D] cursor-pointer"
                          aria-label="Delete custom entry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredItems.length > visibleItems.length && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <p className="text-xs text-[#5E6C68] tabular-nums dark:text-[#8E9E99]">
                Showing {visibleItems.length} of {filteredItems.length}
              </p>
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D7D1C5] bg-white px-6 py-2.5 text-sm font-medium text-[#17211F] hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#18211F] dark:text-[#EAE6DC] cursor-pointer"
              >
                Show more ({filteredItems.length - visibleItems.length} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      <AdUnit slot={ADSENSE_SLOTS.shayari} />
    </div>
  );
};
