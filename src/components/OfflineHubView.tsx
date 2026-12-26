import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  CheckCircle2,
  CloudOff,
  Download,
  FileText,
  HardDrive,
  RefreshCw,
  Smartphone,
  Upload,
  Wifi,
} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {
  downloadBulkStoryTemplate,
  exportLibraryBackup,
  formatBytes,
  getOfflineCacheStats,
  parseBackupFile,
  parseBulkStoriesFile,
  warmOfflineIllustrations,
} from '../lib/storage';
import type {
  BackupPayload,
  ReaderSettings,
  ReadingProgress,
  SavedPassage,
  Story,
} from '../types';
import {AboutDeveloperCard} from './AboutDeveloper';
import {PWAInstallButton} from './PWAInstallButton';

interface OfflineHubViewProps {
  allStories: Story[];
  customStories: Story[];
  progressMap: Record<string, ReadingProgress>;
  bookmarkedIds: string[];
  savedPassages: SavedPassage[];
  readerSettings: ReaderSettings;
  onImportBackup: (payload: BackupPayload) => Promise<void>;
  onBulkImportStories: (stories: Story[]) => Promise<void>;
}

export const OfflineHubView: React.FC<OfflineHubViewProps> = ({
  allStories,
  customStories,
  progressMap,
  bookmarkedIds,
  savedPassages,
  readerSettings,
  onImportBackup,
  onBulkImportStories,
}) => {
  const isOnline = useOnlineStatus();
  const [cacheStats, setCacheStats] = useState<{
    cachedEntries: number;
    cacheNames: string[];
    estimatedBytes: number | null;
    quotaBytes: number | null;
  }>({cachedEntries: 0, cacheNames: [], estimatedBytes: null, quotaBytes: null});
  const [isWarming, setIsWarming] = useState(false);
  const [isBulkImporting, setIsBulkImporting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const bulkInputRef = useRef<HTMLInputElement | null>(null);

  const refreshStats = useCallback(async () => {
    const stats = await getOfflineCacheStats();
    setCacheStats(stats);
  }, []);

  useEffect(() => {
    void refreshStats();
  }, [refreshStats, customStories.length]);

  const handleWarmCache = async () => {
    setIsWarming(true);
    setFeedbackMessage(null);
    setErrorMessage(null);
    try {
      const urls = Array.from(
        new Set(
          allStories
            .flatMap((s) => [s.coverUrl, ...s.pages.map((p) => p.illustrationUrl)])
            .filter((u): u is string => Boolean(u && !u.startsWith('data:')))
        )
      );
      const count = await warmOfflineIllustrations(urls);
      await refreshStats();
      if (count > 0) {
        setFeedbackMessage(`Saved ${count} illustrations into offline cache for reading without internet.`);
      } else if (!isOnline) {
        setFeedbackMessage('Currently offline. Previously cached stories remain available to read.');
      } else {
        setFeedbackMessage('Offline cache verified and ready.');
      }
    } catch {
      setErrorMessage('Could not refresh the offline cache right now.');
    } finally {
      setIsWarming(false);
    }
  };

  const handleExport = () => {
    setErrorMessage(null);
    exportLibraryBackup({
      version: 1,
      exportedAt: new Date().toISOString(),
      customStories,
      progress: progressMap,
      bookmarkedIds,
      savedPassages,
      readerSettings,
    });
    setFeedbackMessage('Library backup downloaded as a portable JSON file.');
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setFeedbackMessage(null);
    setErrorMessage(null);
    try {
      const payload = await parseBackupFile(file);
      await onImportBackup(payload);
      await refreshStats();
      setFeedbackMessage(
        `Restored ${payload.customStories.length} custom ${
          payload.customStories.length === 1 ? 'story' : 'stories'
        } and reading progress.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to import backup file.');
    }
  };

  const handleBulkFile = async (file: File | undefined) => {
    if (!file) return;
    setIsBulkImporting(true);
    setFeedbackMessage(null);
    setErrorMessage(null);
    try {
      const parsed = await parseBulkStoriesFile(file);
      await onBulkImportStories(parsed);
      await refreshStats();
      setFeedbackMessage(
        `Imported ${parsed.length} ${parsed.length === 1 ? 'story' : 'stories'} into your library.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to import story pack.');
    } finally {
      setIsBulkImporting(false);
    }
  };

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-[#17211F] dark:text-[#F0ECE2]">
          Offline & Android App
        </h1>
        <p className="text-sm text-[#55635F] dark:text-[#9EB0AA]">
          Install Lanternleaf on your home screen, verify offline artwork cache, import story collections, and back up your library.
        </p>
      </header>

      {(feedbackMessage || errorMessage) && (
        <div
          role={errorMessage ? 'alert' : 'status'}
          className={`rounded-2xl px-4 py-3 text-sm font-medium ${
            errorMessage
              ? 'bg-[#8C3B32]/10 text-[#7B2D25] dark:bg-[#DF877D]/15 dark:text-[#F2ACA4]'
              : 'bg-[#1A4A43]/10 text-[#1A4A43] dark:bg-[#E2B459]/15 dark:text-[#EBC474]'
          }`}
        >
          {errorMessage ?? feedbackMessage}
        </div>
      )}

      {/* Install on Android Section */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8 dark:bg-[#18211F] dark:ring-white/8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1A4A43]/10 text-[#1A4A43] dark:bg-[#E2B459]/15 dark:text-[#E2B459]">
              <Smartphone className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                Install for Android Home Screen
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#55635F] dark:text-[#9EB0AA]">
                Run Lanternleaf as a full-screen standalone app with offline reading, swipe page turns, and local storage for all your custom illustrated books.
              </p>
              <div className="pt-2">
                <PWAInstallButton variant="primary" showFallbackHint />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bulk Story Pack Import (Supports 2,000+ Hindi/English stories) */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8 dark:bg-[#18211F] dark:ring-white/8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECE8DF] text-[#17211F] dark:bg-[#22302C] dark:text-[#EAE6DC]">
            <FileText className="h-5 w-5" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                Bulk Import Stories (Hindi & English)
              </h2>
              <p className="mt-1 text-sm text-[#55635F] dark:text-[#9EB0AA]">
                Load hundreds or thousands of stories at once from a <code className="font-mono text-xs">.json</code> array or a plain <code className="font-mono text-xs">.txt</code> file (separate stories with <code className="font-mono text-xs">---</code>, putting each story title on its first line).
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <input
                ref={bulkInputRef}
                type="file"
                accept=".json,.txt,application/json,text/plain"
                className="hidden"
                onChange={(e) => {
                  void handleBulkFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={isBulkImporting}
                onClick={() => bulkInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1A4A43] px-5 py-2.5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] disabled:opacity-60 dark:bg-[#E2B459] dark:text-[#101615] cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>{isBulkImporting ? 'Importing…' : 'Import Story Pack (.json / .txt)'}</span>
              </button>

              <button
                type="button"
                onClick={downloadBulkStoryTemplate}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7D1C5] bg-[#F6F4EF] px-5 py-2.5 text-sm font-medium text-[#17211F] hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#111716] dark:text-[#EAE6DC] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Template</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Offline Storage & Cache Verification */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8 dark:bg-[#18211F] dark:ring-white/8">
        <div className="flex flex-col gap-4 border-b border-[#ECE8DF] pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#24312E]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECE8DF] text-[#17211F] dark:bg-[#22302C] dark:text-[#EAE6DC]">
              {isOnline ? <Wifi className="h-5 w-5" /> : <CloudOff className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                Offline Library Cache
              </h2>
              <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">
                {isOnline
                  ? 'Connected · Ready to sync artwork locally'
                  : 'Offline mode · Reading from local device storage'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleWarmCache}
            disabled={isWarming}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1A4A43] px-5 py-2.5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] disabled:opacity-60 dark:bg-[#E2B459] dark:text-[#101615] cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${isWarming ? 'animate-spin' : ''}`} />
            <span>{isWarming ? 'Caching…' : 'Cache All Stories'}</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
              {allStories.length}
            </p>
            <p className="mt-0.5 text-xs text-[#55635F] dark:text-[#9EB0AA]">Total stories</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
              {customStories.length}
            </p>
            <p className="mt-0.5 text-xs text-[#55635F] dark:text-[#9EB0AA]">Custom stories</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
              {cacheStats.cachedEntries}
            </p>
            <p className="mt-0.5 text-xs text-[#55635F] dark:text-[#9EB0AA]">Cached assets</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
              {formatBytes(cacheStats.estimatedBytes)}
            </p>
            <p className="mt-0.5 text-xs text-[#55635F] dark:text-[#9EB0AA]">Storage used</p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs text-[#55635F] dark:text-[#9EB0AA]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1A4A43] dark:text-[#E2B459]" />
          <span>
            Custom stories and uploaded illustrations are stored locally in IndexedDB and never leave your device.
          </span>
        </div>
      </section>

      {/* Portable Backup */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8 dark:bg-[#18211F] dark:ring-white/8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECE8DF] text-[#17211F] dark:bg-[#22302C] dark:text-[#EAE6DC]">
            <HardDrive className="h-5 w-5" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                Backup & Transfer
              </h2>
              <p className="mt-1 text-sm text-[#55635F] dark:text-[#9EB0AA]">
                Export your custom stories, artwork, bookmarks, and reading progress as a single offline JSON file to share or move to another Android device.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7D1C5] bg-[#F6F4EF] px-5 py-2.5 text-sm font-medium text-[#17211F] hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#111716] dark:text-[#EAE6DC] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Export Library Backup</span>
              </button>

              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  void handleImportFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D7D1C5] bg-[#F6F4EF] px-5 py-2.5 text-sm font-medium text-[#17211F] hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#111716] dark:text-[#EAE6DC] cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>Import Backup File</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* About Developer */}
      <AboutDeveloperCard totalStories={allStories.length} />
    </div>
  );
};
