import React, {useState} from 'react';
import {Bookmark, BookOpen, Check, Trash2} from 'lucide-react';
import type {ReadingProgress, SavedPassage, Story} from '../types';
import {IllustratedScene} from './IllustratedScene';

interface BookmarksViewProps {
  stories: Story[];
  progressMap: Record<string, ReadingProgress>;
  bookmarkedIds: string[];
  savedPassages: SavedPassage[];
  onOpenStory: (story: Story, startPage?: number) => void;
  onToggleBookmark: (storyId: string) => void;
  onRemovePassage: (passageId: string) => void;
}

type ShelfFilter = 'saved' | 'in-progress' | 'finished' | 'passages';

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  stories,
  progressMap,
  bookmarkedIds,
  savedPassages,
  onOpenStory,
  onToggleBookmark,
  onRemovePassage,
}) => {
  const [filter, setFilter] = useState<ShelfFilter>('saved');

  const savedBooks = stories.filter((s) => bookmarkedIds.includes(s.id));
  const inProgressBooks = stories.filter((s) => {
    const p = progressMap[s.id];
    return p && !p.completed;
  });
  const finishedBooks = stories.filter((s) => progressMap[s.id]?.completed);

  const totalPagesRead = Object.values(progressMap).reduce((sum, p) => {
    if (p.completed) return sum + p.totalPages;
    return sum + Math.max(0, p.currentPage + 1);
  }, 0);

  const activeList =
    filter === 'saved'
      ? savedBooks
      : filter === 'in-progress'
        ? inProgressBooks
        : finishedBooks;

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-[#17211F] dark:text-[#F0ECE2]">
          Bookmarks & Reading Log
        </h1>
        <p className="text-sm text-[#55635F] dark:text-[#9EB0AA]">
          Everything you save and read stays synced locally on this device.
        </p>
      </header>

      {/* Clean unboxed reading summary strip */}
      <div className="grid grid-cols-3 gap-4 border-y border-[#E2DCD0] py-5 dark:border-[#24312E]">
        <div>
          <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] sm:text-3xl dark:text-[#F0ECE2]">
            {savedBooks.length}
          </p>
          <p className="mt-0.5 text-xs text-[#55635F] dark:text-[#9EB0AA]">Saved books</p>
        </div>
        <div>
          <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] sm:text-3xl dark:text-[#F0ECE2]">
            {finishedBooks.length}
          </p>
          <p className="mt-0.5 text-xs text-[#55635F] dark:text-[#9EB0AA]">Finished</p>
        </div>
        <div>
          <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] sm:text-3xl dark:text-[#F0ECE2]">
            {totalPagesRead}
          </p>
          <p className="mt-0.5 text-xs text-[#55635F] dark:text-[#9EB0AA]">Pages read</p>
        </div>
      </div>

      {/* Filter Segmented Control */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            {id: 'saved', label: `Saved (${savedBooks.length})`},
            {id: 'in-progress', label: `Reading (${inProgressBooks.length})`},
            {id: 'finished', label: `Finished (${finishedBooks.length})`},
            {id: 'passages', label: `Saved Pages (${savedPassages.length})`},
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 text-sm font-medium transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                : 'bg-[#ECE8DF]/80 text-[#3F4D49] hover:bg-[#E1DBD0] dark:bg-[#18211F] dark:text-[#B8C4BF]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filter === 'passages' ? (
        savedPassages.length === 0 ? (
          <div className="rounded-3xl bg-white/70 px-6 py-14 text-center ring-1 ring-black/5 dark:bg-[#18211F]/70 dark:ring-white/8">
            <Bookmark className="mx-auto h-7 w-7 text-[#55635F] dark:text-[#9EB0AA]" />
            <p className="mt-3 text-base font-medium text-[#17211F] dark:text-[#F0ECE2]">
              No saved pages yet
            </p>
            <p className="mt-1 text-sm text-[#55635F] dark:text-[#9EB0AA]">
              Tap “Save page” inside any story to keep a favorite moment here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E2DCD0] dark:divide-[#24312E]">
            {savedPassages.map((passage) => {
              const story = stories.find((s) => s.id === passage.storyId);
              if (!story) return null;
              return (
                <div
                  key={passage.id}
                  className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <button
                    type="button"
                    onClick={() => onOpenStory(story, passage.pageIndex)}
                    className="flex-1 text-left focus-visible:outline-none focus-visible:underline cursor-pointer"
                  >
                    <p className="text-xs font-medium text-[#55635F] tabular-nums dark:text-[#9EB0AA]">
                      {story.title} · Page {passage.pageIndex + 1}
                      {passage.chapterTitle ? ` · ${passage.chapterTitle}` : ''}
                    </p>
                    <p className="storybook-prose mt-2 text-base text-[#17211F] dark:text-[#EAE6DC]">
                      “{passage.excerpt}…”
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemovePassage(passage.id)}
                    className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center self-start rounded-lg text-[#55635F] hover:bg-black/5 hover:text-[#8C3B32] dark:text-[#9EB0AA] dark:hover:bg-white/10 cursor-pointer"
                    aria-label="Remove saved page"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : activeList.length === 0 ? (
        <div className="rounded-3xl bg-white/70 px-6 py-14 text-center ring-1 ring-black/5 dark:bg-[#18211F]/70 dark:ring-white/8">
          <BookOpen className="mx-auto h-7 w-7 text-[#55635F] dark:text-[#9EB0AA]" />
          <p className="mt-3 text-base font-medium text-[#17211F] dark:text-[#F0ECE2]">
            {filter === 'saved'
              ? 'No bookmarked stories yet'
              : filter === 'in-progress'
                ? 'Nothing in progress right now'
                : 'No finished stories yet'}
          </p>
          <p className="mt-1 text-sm text-[#55635F] dark:text-[#9EB0AA]">
            Open any book from the Library to start tracking your reading.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E2DCD0] dark:divide-[#24312E]">
          {activeList.map((story) => {
            const p = progressMap[story.id];
            const isBookmarked = bookmarkedIds.includes(story.id);
            return (
              <div
                key={story.id}
                className="flex items-center gap-4 py-4 sm:gap-5"
              >
                <button
                  type="button"
                  onClick={() => onOpenStory(story, p && !p.completed ? p.currentPage : 0)}
                  className="book-card-shadow h-24 w-[72px] shrink-0 overflow-hidden rounded-r-xl rounded-l-sm cursor-pointer"
                >
                  <IllustratedScene
                    src={story.coverUrl ?? story.pages[0]?.illustrationUrl}
                    scenePreset={story.scenePreset ?? story.pages[0]?.scenePreset}
                    alt={story.title}
                    className="h-full w-full"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenStory(story, p && !p.completed ? p.currentPage : 0)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <h3 className="truncate font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    {story.title}
                  </h3>
                  <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">{story.author}</p>
                  <p className="mt-1.5 text-xs text-[#5E6C68] tabular-nums dark:text-[#8E9E99]">
                    {p?.completed ? (
                      <span className="inline-flex items-center gap-1 font-medium text-[#1A4A43] dark:text-[#E2B459]">
                        <Check className="h-3.5 w-3.5" />
                        Completed · {story.pages.length} pages
                      </span>
                    ) : p ? (
                      `Page ${p.currentPage + 1} of ${story.pages.length}`
                    ) : (
                      `${story.category} · ${story.pages.length} pages`
                    )}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(story.id)}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#1A4A43] hover:bg-black/5 dark:text-[#E2B459] dark:hover:bg-white/10 cursor-pointer"
                  aria-label={isBookmarked ? `Remove ${story.title} bookmark` : `Bookmark ${story.title}`}
                >
                  <Bookmark className="h-5 w-5" fill={isBookmarked ? 'currentColor' : 'none'} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
