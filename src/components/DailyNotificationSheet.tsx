import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Flame,
  Quote,
  Send,
  Share2,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {speakText, stopSpeech} from '../lib/speech';
import {
  buildCombinedNotificationContent,
  buildDailyDigest,
  getNotificationPermissionStatus,
  requestNotificationPermission,
  sendSystemNotification,
  type DailyNotificationPrefs,
  type DailyStreakState,
} from '../lib/dailyNotifications';
import {
  isNativePlatform,
  requestNativeNotificationPermission,
  scheduleNativeDailyNotification,
  sendNativeTestNotification,
} from '../lib/nativeBridge';
import {subscribeOneSignalPush} from '../lib/onesignal';
import type {FaithMode} from '../lib/appPreferences';
import {ISLAMIC_ALLAH_LOGO_PATH} from '../data/islamicData';
import {PWAInstallButton} from './PWAInstallButton';

interface DailyNotificationSheetProps {
  open: boolean;
  prefs: DailyNotificationPrefs;
  streak: DailyStreakState;
  faithMode?: FaithMode;
  initialTab?: 'feed' | 'settings';
  onChangePrefs: (next: DailyNotificationPrefs) => void;
  onClose: () => void;
  onOpenRashifal: () => void;
  onOpenKundli: () => void;
  onOpenBhakti: () => void;
}

const TIME_PRESETS = ['06:00', '07:00', '08:00', '09:00'];

export const DailyNotificationSheet: React.FC<DailyNotificationSheetProps> = ({
  open,
  prefs,
  streak,
  faithMode = 'hindu',
  initialTab = 'feed',
  onChangePrefs,
  onClose,
  onOpenRashifal,
  onOpenKundli,
  onOpenBhakti,
}) => {
  const isMuslim = faithMode === 'muslim';
  const [tab, setTab] = useState<'feed' | 'settings'>(initialTab);
  const [permission, setPermission] = useState(getNotificationPermissionStatus);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [speakingSuvichar, setSpeakingSuvichar] = useState(false);

  const digest = useMemo(() => buildDailyDigest(new Date(), prefs, faithMode), [faithMode, open, prefs]);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setPermission(getNotificationPermissionStatus());
      setFeedback(null);
    }
    return () => {
      stopSpeech();
      setSpeakingSuvichar(false);
    };
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  const showTempMsg = useCallback((msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 4000);
  }, []);

  const handleToggleSpeak = useCallback(() => {
    if (speakingSuvichar) {
      stopSpeech();
      setSpeakingSuvichar(false);
      return;
    }
    const spoken = isMuslim
      ? `${digest.greeting}। आज की हिकमत। ${digest.hikmat.thoughtHi}। ${digest.hikmat.sourceHi}। आज का सुन्नत अमल: ${digest.sunnahGuidance.sunnahDeedHi}`
      : `${digest.greeting}। आज का सुविचार। ${digest.suvichar.thought}। आज का राशिफल, ${digest.rashifal.rashiNameHi}: ${digest.rashifal.moodTitle}। शुभ रंग: ${digest.rashifal.dressAdvice.primaryColorName}।`;
    setSpeakingSuvichar(true);
    const started = speakText(spoken, {
      fallbackLang: 'hi-IN',
      onEnd: () => setSpeakingSuvichar(false),
      onError: () => setSpeakingSuvichar(false),
    });
    if (!started) setSpeakingSuvichar(false);
  }, [digest, isMuslim, speakingSuvichar]);

  const handleShareSuvichar = useCallback(async () => {
    const text = isMuslim
      ? `${digest.greeting} (${digest.hijri.formattedHi})\n\nआज की हिकमत:\n“${digest.hikmat.thoughtHi}”\n— ${digest.hikmat.sourceHi}\n\nआज का सुन्नत अमल: ${digest.sunnahGuidance.sunnahDeedHi}\n\n— Lanternleaf`
      : `${digest.greeting} (${digest.dateLabelHi})\n\nआज का सुविचार:\n“${digest.suvichar.thought}”\n\n${digest.rashifal.rashiSymbol} ${digest.rashifal.rashiNameHi}: ${digest.rashifal.moodTitle}\nशुभ रंग: ${digest.rashifal.dressAdvice.primaryColorName}\n\n— Lanternleaf`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({title: 'Lanternleaf दैनिक अपडेट', text});
        return;
      } catch {
        // Cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showTempMsg('आज का अपडेट कॉपी हो गया — WhatsApp पर शेयर करें।');
    } catch {
      // Ignore
    }
  }, [digest, isMuslim, showTempMsg]);

  const handleRequestPermission = async () => {
    if (isNativePlatform()) {
      const nativePerm = await requestNativeNotificationPermission();
      setPermission(nativePerm);
      if (nativePerm === 'granted') {
        onChangePrefs({...prefs, enabled: true});
        const content = buildCombinedNotificationContent(digest, prefs);
        await scheduleNativeDailyNotification(prefs, content.title, content.body);
        await sendNativeTestNotification(content.title, content.body);
        showTempMsg('बढ़िया! दैनिक ऑफ़लाइन अलार्म नोटिफ़िकेशन चालू हो गए हैं।');
      } else {
        showTempMsg('नोटिफ़िकेशन अनुमति बंद है — फोन की App Settings से Allow करें।');
      }
      return;
    }

    const next = await requestNotificationPermission();
    setPermission(next);
    if (next === 'granted') {
      onChangePrefs({...prefs, enabled: true});
      void subscribeOneSignalPush();
      const content = buildCombinedNotificationContent(digest, prefs);
      await sendSystemNotification(content.title, content.body, 'lanternleaf-welcome');
      showTempMsg('बढ़िया! नोटिफ़िकेशन चालू हो गए हैं और एक नमूना भेजा गया है।');
    } else if (next === 'denied') {
      showTempMsg('नोटिफ़िकेशन ब्लॉक हैं — ब्राउज़र/फोन सेटिंग्स से Allow करें।');
    } else if (next === 'unsupported') {
      showTempMsg('इस डिवाइस पर सिस्टम नोटिफ़िकेशन उपलब्ध नहीं है — ऐप के भीतर सभी अपडेट दिखेंगे।');
    }
  };

  const handleSendTest = async () => {
    if (isNativePlatform()) {
      const content = buildCombinedNotificationContent(digest, prefs);
      const ok = await sendNativeTestNotification(content.title, content.body);
      if (ok) {
        showTempMsg('टेस्ट नोटिफ़िकेशन भेज दिया गया — ऊपर नोटिफ़िकेशन बार देखें!');
      } else {
        showTempMsg('नोटिफ़िकेशन अनुमति बंद है — फोन की App Settings से चालू करें।');
      }
      return;
    }

    const currentPerm = getNotificationPermissionStatus();
    if (currentPerm === 'default') {
      await handleRequestPermission();
      return;
    }
    const content = buildCombinedNotificationContent(digest, prefs);
    const status = await sendSystemNotification(
      content.title,
      content.body,
      `lanternleaf-test-${Date.now()}`
    );
    if (status === 'sent') {
      showTempMsg('टेस्ट नोटिफ़िकेशन भेज दिया गया — ऊपर नोटिफ़िकेशन बार देखें!');
    } else if (status === 'denied') {
      showTempMsg('नोटिफ़िकेशन अनुमति बंद है — फोन की App Settings से चालू करें।');
    } else {
      showTempMsg('इस ब्राउज़र/WebView में सिस्टम पॉप-अप समर्थित नहीं है।');
    }
  };

  if (!open) return null;

  const permLabel =
    permission === 'granted'
      ? 'सिस्टम नोटिफ़िकेशन चालू हैं'
      : permission === 'denied'
        ? 'अनुमति ब्लॉक है'
        : permission === 'default'
          ? 'अनुमति अभी नहीं ली गई'
          : 'इन-ऐप मोड सक्रिय';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="दैनिक अपडेट और नोटिफ़िकेशन"
      onClick={onClose}
    >
      <div
        className="sheet-enter flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#DFD6C3] bg-[#FAF7F0] shadow-2xl sm:rounded-3xl dark:border-[#24322E] dark:bg-[#141C1A]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Greeting Header */}
        <header className="relative bg-[#1A4A43] px-5 pb-4 pt-5 text-[#F6F4EF] dark:bg-[#163833]">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25 sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              {isMuslim && (
                <img
                  src={ISLAMIC_ALLAH_LOGO_PATH}
                  alt="Allah Emblem"
                  className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#E2B459]/75"
                />
              )}
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#E8C97E]">
                  {isMuslim
                    ? `${digest.hijri.formattedHi} · ${digest.dateLabelHi}`
                    : `${digest.dateLabelHi} · ${digest.panchang.tithi}`}
                </p>
                <h2 className="font-display mt-0.5 text-2xl font-semibold leading-tight">
                  {digest.greeting}!
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#DCE8E4]">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Flame className="h-3.5 w-3.5 text-[#F5A623]" />
                    {streak.count} दिन लगातार
                  </span>
                  <span className="text-white/30">·</span>
                  {isMuslim ? (
                    <span>फ़ज्र: {digest.salah.fajr}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="h-2.5 w-2.5 rounded-full ring-1 ring-white/50"
                        style={{backgroundColor: digest.rashifal.dressAdvice.primaryHex}}
                      />
                      शुभ रंग: {digest.rashifal.dressAdvice.primaryColorName}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="बंद करें"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 2-Tab Switcher */}
          <div
            role="tablist"
            className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-black/20 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'feed'}
              onClick={() => setTab('feed')}
              className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'feed'
                  ? 'bg-[#FFFDF8] text-[#1A4A43] shadow-sm'
                  : 'text-[#DCE8E4] hover:bg-white/10'
              }`}
            >
              आज का अपडेट ({digest.activeTopics.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'settings'}
              onClick={() => setTab('settings')}
              className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'settings'
                  ? 'bg-[#FFFDF8] text-[#1A4A43] shadow-sm'
                  : 'text-[#DCE8E4] hover:bg-white/10'
              }`}
            >
              रिमाइंडर सेटिंग्स
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="pb-safe flex-1 space-y-3.5 overflow-y-auto px-4 py-4 sm:px-5">
          {feedback && (
            <div className="rounded-2xl border border-[#B9DAC9] bg-[#ECF8F1] px-4 py-2.5 text-xs font-semibold text-[#14472D] dark:border-[#244234] dark:bg-[#13231C] dark:text-[#B9F3D2]">
              {feedback}
            </div>
          )}

          {tab === 'feed' ? (
            isMuslim ? (
              <>
                {/* Muslim Mode: 1. Today's Hikmat */}
                <article className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 shadow-xs dark:border-[#26332F] dark:bg-[#182220]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                      <Quote className="h-4 w-4" />
                      <span>आज की हिकमत · {digest.hikmat.theme}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleToggleSpeak}
                        aria-label={speakingSuvichar ? 'आवाज़ रोकें' : 'सुनें'}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 cursor-pointer dark:text-[#A9B8B2] dark:hover:bg-white/10"
                      >
                        {speakingSuvichar ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleShareSuvichar()}
                        aria-label="शेयर करें"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 cursor-pointer dark:text-[#A9B8B2] dark:hover:bg-white/10"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="font-display mt-2.5 text-base font-medium leading-relaxed text-[#17211F] dark:text-[#F0ECE2]">
                    “{digest.hikmat.thoughtHi}”
                  </p>
                  <p className="mt-1.5 text-xs text-[#55635F] dark:text-[#A5B4AE]">
                    {digest.hikmat.sourceHi} — {digest.hikmat.reflectionHi}
                  </p>
                </article>

                {/* Muslim Mode: 2. Daily Sunnah Guidance */}
                <article className="rounded-2xl border border-[#C5DCD7] bg-[#F1F7F5] p-4 shadow-xs dark:border-[#2C4742] dark:bg-[#182724]">
                  <p className="text-xs font-semibold text-[#1A4A43] dark:text-[#86C5BA]">
                    {digest.sunnahGuidance.titleHi}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#17211F] dark:text-[#F0ECE2]">
                    {digest.sunnahGuidance.sunnahDeedHi}
                  </p>
                  <p className="mt-1 text-xs text-[#4B5955] dark:text-[#B8C4BF]">
                    ज़िक्र: {digest.sunnahGuidance.dhikrHi} ({digest.sunnahGuidance.dhikrCount})
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenKundli();
                      }}
                      className="min-h-[34px] rounded-xl bg-[#1A4A43] px-3 text-xs font-semibold text-white cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                    >
                      हिजरी व तस्बीह खोलें
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenBhakti();
                      }}
                      className="min-h-[34px] rounded-xl border border-[#1A4A43]/25 bg-white px-3 text-xs font-semibold text-[#1A4A43] cursor-pointer dark:border-[#3A524C] dark:bg-[#1E2E29] dark:text-[#E2B459]"
                    >
                      क़ुरआन व हदीस खोलें
                    </button>
                  </div>
                </article>

                {/* Muslim Mode: 3. Hijri & Salah Timings */}
                <article className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 shadow-xs dark:border-[#26332F] dark:bg-[#182220]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                    <Calendar className="h-4 w-4" />
                    <span>{digest.hijri.moonEmoji} {digest.hijri.formattedHi} · नमाज़ के वक़्त</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
                    <div className="rounded-xl bg-[#F5F1E7] px-2 py-2 dark:bg-[#1E2A26]">
                      <p className="text-[10px] text-[#66736E] dark:text-[#9AA9A3]">फ़ज्र</p>
                      <p className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">{digest.salah.fajr}</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F1E7] px-2 py-2 dark:bg-[#1E2A26]">
                      <p className="text-[10px] text-[#66736E] dark:text-[#9AA9A3]">ज़ुहर</p>
                      <p className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">{digest.salah.dhuhr}</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F1E7] px-2 py-2 dark:bg-[#1E2A26]">
                      <p className="text-[10px] text-[#66736E] dark:text-[#9AA9A3]">असर</p>
                      <p className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">{digest.salah.asr}</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F1E7] px-2 py-2 dark:bg-[#1E2A26]">
                      <p className="text-[10px] text-[#66736E] dark:text-[#9AA9A3]">मग़रिब</p>
                      <p className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">{digest.salah.maghrib}</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F1E7] px-2 py-2 dark:bg-[#1E2A26]">
                      <p className="text-[10px] text-[#66736E] dark:text-[#9AA9A3]">इशा</p>
                      <p className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">{digest.salah.isha}</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F1E7] px-2 py-2 dark:bg-[#1E2A26]">
                      <p className="text-[10px] text-[#66736E] dark:text-[#9AA9A3]">तहज्जुद</p>
                      <p className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">{digest.salah.tahajjudHint}</p>
                    </div>
                  </div>
                </article>
                <div className="pt-1">
                  <PWAInstallButton variant="subtle" showFallbackHint={false} />
                </div>
              </>
            ) : (
            <>
              {/* 1. Today's Suvichar */}
              <article className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 shadow-xs dark:border-[#26332F] dark:bg-[#182220]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                    <Quote className="h-4 w-4" />
                    <span>आज का सुविचार · {digest.suvicharTitle}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleToggleSpeak}
                      aria-label={speakingSuvichar ? 'आवाज़ रोकें' : 'सुनें'}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 cursor-pointer dark:text-[#A9B8B2] dark:hover:bg-white/10"
                    >
                      {speakingSuvichar ? (
                        <Square className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShareSuvichar()}
                      aria-label="शेयर करें"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 cursor-pointer dark:text-[#A9B8B2] dark:hover:bg-white/10"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="font-display mt-2.5 text-base font-medium leading-relaxed text-[#17211F] dark:text-[#F0ECE2]">
                  “{digest.suvichar.thought}”
                </p>
                {digest.suvichar.subline && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#55635F] dark:text-[#A5B4AE]">
                    {digest.suvichar.subline}
                  </p>
                )}
              </article>

              {/* 2. Today's Rashifal */}
              <article className="rounded-2xl border border-[#E6D4AC] bg-[#FFF8EB] p-4 shadow-xs dark:border-[#3A311D] dark:bg-[#221D14]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#9A4212] dark:text-[#F1C974]">
                    <Sparkles className="h-4 w-4" />
                    <span>
                      आज का राशिफल · {digest.rashifal.rashiSymbol} {digest.rashifal.rashiNameHi}
                      {digest.rashiOwnerName ? ` (${digest.rashiOwnerName})` : ''}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium tabular-nums text-[#7C4710] dark:text-[#E2B459]">
                    अंक {digest.rashifal.auspicious.luckyNumber}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#2D1C10] dark:text-[#F7EFE0]">
                  {digest.rashifal.moodTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5C3D24] dark:text-[#D5C3A1]">
                  {digest.rashifal.summary}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6D4AC]/70 pt-3 dark:border-[#3A311D]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C3D24] dark:text-[#E5D5B5]">
                    <span
                      className="h-3 w-3 rounded-full ring-1 ring-black/15"
                      style={{backgroundColor: digest.rashifal.dressAdvice.primaryHex}}
                    />
                    शुभ समय: {digest.rashifal.auspicious.luckyTime}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRashifal();
                      }}
                      className="min-h-[34px] rounded-xl bg-[#F5820D] px-3 text-xs font-semibold text-white hover:bg-[#DC7208] cursor-pointer"
                    >
                      पूरा राशिफल
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenKundli();
                      }}
                      className="min-h-[34px] rounded-xl border border-[#D9B675] bg-white px-2.5 text-xs font-semibold text-[#7C4710] hover:bg-[#FFF2D4] cursor-pointer dark:border-[#4F4023] dark:bg-[#2C2416] dark:text-[#F1C974]"
                    >
                      कुंडली
                    </button>
                  </div>
                </div>
              </article>

              {/* 3. Today's Panchang */}
              <article className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 shadow-xs dark:border-[#26332F] dark:bg-[#182220]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                  <Calendar className="h-4 w-4" />
                  <span>आज का पंचांग · {digest.panchang.moonEmoji} {digest.panchang.vaar}</span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-[#F5F1E7] px-3 py-2 dark:bg-[#1E2A26]">
                    <p className="text-[11px] text-[#66736E] dark:text-[#9AA9A3]">तिथि व पक्ष</p>
                    <p className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      {digest.panchang.paksha} {digest.panchang.tithi}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F5F1E7] px-3 py-2 dark:bg-[#1E2A26]">
                    <p className="text-[11px] text-[#66736E] dark:text-[#9AA9A3]">नक्षत्र व योग</p>
                    <p className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      {digest.panchang.nakshatra} · {digest.panchang.yoga}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-[#55635F] tabular-nums dark:text-[#A0B0AA]">
                  सूर्योदय {digest.panchang.sunrise} · सूर्यास्त {digest.panchang.sunset} · राहुकाल{' '}
                  {digest.panchang.rahukaal}
                </p>
                {digest.panchang.specialNote && (
                  <p className="mt-1.5 text-xs font-semibold text-[#B35A14] dark:text-[#F1C974]">
                    {digest.panchang.specialNote}
                  </p>
                )}
              </article>

              {/* 4. Today's Gita Shloka */}
              <article className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 shadow-xs dark:border-[#26332F] dark:bg-[#182220]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                    <BookOpen className="h-4 w-4" />
                    <span>
                      गीता श्लोक · {digest.gitaShloka.chapter}.{digest.gitaShloka.verse} ({digest.gitaChapterTitle})
                    </span>
                  </div>
                </div>
                <p className="font-display mt-2 text-sm font-semibold leading-relaxed text-[#17211F] dark:text-[#F0ECE2]">
                  {digest.gitaShloka.sanskrit}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#55635F] dark:text-[#A5B4AE]">
                  {digest.gitaShloka.sutra}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBhakti();
                  }}
                  className="mt-3 min-h-[34px] rounded-xl border border-[#1A4A43]/20 bg-[#F2F7F5] px-3 text-xs font-semibold text-[#1A4A43] hover:bg-[#E4EFEA] cursor-pointer dark:border-[#2D4740] dark:bg-[#1C2C27] dark:text-[#C5E4D9]"
                >
                  भक्ति व गीता खोलें
                </button>
              </article>

              {/* Subtle Home Screen Install CTA when running in browser */}
              <div className="pt-1">
                <PWAInstallButton variant="subtle" showFallbackHint={false} />
              </div>
            </>
            )
          ) : (
            <div className="space-y-4">
              {/* System Notification Permission Card */}
              <section className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 dark:border-[#26332F] dark:bg-[#182220]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      {permission === 'granted' ? (
                        <Bell className="h-4 w-4 text-[#1F7A4C] dark:text-[#6EE7A6]" />
                      ) : (
                        <BellOff className="h-4 w-4 text-[#B35A14] dark:text-[#E2B459]" />
                      )}
                      <span>{permLabel}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#55635F] dark:text-[#A5B4AE]">
                      {isMuslim
                        ? 'हर सुबह चुने हुए समय पर हिकमत, हिजरी तारीख़ और नमाज़ के वक़्त की सूचना पाएँ।'
                        : 'हर सुबह चुने हुए समय पर सुविचार, राशिफल, शुभ रंग और पंचांग की सूचना पाएँ।'}
                    </p>
                  </div>
                </div>
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  {permission !== 'granted' && permission !== 'unsupported' && (
                    <button
                      type="button"
                      onClick={() => void handleRequestPermission()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-white hover:bg-[#133833] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      <span>नोटिफ़िकेशन चालू करें</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleSendTest()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D9822B]/50 bg-[#FFF8EB] px-4 text-xs font-semibold text-[#9A4212] hover:bg-[#FDEFD4] cursor-pointer dark:border-[#E2B459]/40 dark:bg-[#272015] dark:text-[#F1C974]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>अभी टेस्ट नोटिफ़िकेशन भेजें</span>
                  </button>
                </div>
              </section>

              {/* Time Selector */}
              <section className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 dark:border-[#26332F] dark:bg-[#182220]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  <Clock className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                  <span>दैनिक रिमाइंडर का समय</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {TIME_PRESETS.map((t) => {
                    const active = prefs.timeHHMM === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => onChangePrefs({...prefs, timeHHMM: t})}
                        className={`min-h-[36px] rounded-xl px-3 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1A4A43] text-white dark:bg-[#E2B459] dark:text-[#101615]'
                            : 'border border-[#DFD6C3] bg-[#F6F2E9] text-[#3B4A45] hover:bg-[#ECE6D8] dark:border-[#2C3A35] dark:bg-[#1E2A26] dark:text-[#C5D1CC]'
                        }`}
                      >
                        {t} AM
                      </button>
                    );
                  })}
                  <input
                    type="time"
                    value={prefs.timeHHMM}
                    onChange={(e) => {
                      if (e.target.value) {
                        onChangePrefs({...prefs, timeHHMM: e.target.value});
                      }
                    }}
                    aria-label="कस्टम समय चुनें"
                    className="min-h-[36px] rounded-xl border border-[#DFD6C3] bg-white px-2.5 text-xs font-semibold tabular-nums text-[#17211F] dark:border-[#2C3A35] dark:bg-[#111817] dark:text-[#F0ECE2]"
                  />
                </div>
              </section>

              {/* Topic Toggles */}
              <section className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 dark:border-[#26332F] dark:bg-[#182220]">
                <p className="text-xs font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  नोटिफ़िकेशन में क्या शामिल करें
                </p>
                <div className="mt-3 divide-y divide-[#EAE2D2] dark:divide-[#26332F]">
                  {(
                    isMuslim
                      ? ([
                          {
                            key: 'includeSuvichar',
                            label: 'आज की हिकमत',
                            desc: 'क़ुरआन व हदीस से रोज़ाना एक रोशन पैग़ाम',
                          },
                          {
                            key: 'includeRashifal',
                            label: 'आज की सुन्नत रहनुमाई',
                            desc: 'रोज़ का नेक अमल व ज़िक्र सुझाव',
                          },
                          {
                            key: 'includePanchang',
                            label: 'हिजरी तारीख़ व नमाज़ वक़्त',
                            desc: 'हिजरी कैलेंडर व पाँचों वक़्त की नमाज़',
                          },
                          {
                            key: 'includeGita',
                            label: 'क़ुरआन व हदीस याददिहानी',
                            desc: 'तिलावत व दुआ के लिए दैनिक रिमाइंडर',
                          },
                        ] as const)
                      : ([
                          {
                            key: 'includeSuvichar',
                            label: 'आज का सुविचार',
                            desc: 'प्रेरणादायक दैनिक विचार और सीख',
                          },
                          {
                            key: 'includeRashifal',
                            label: 'आज का राशिफल व शुभ रंग',
                            desc: 'आपकी जन्म राशि के अनुसार दैनिक मार्गदर्शन',
                          },
                          {
                            key: 'includePanchang',
                            label: 'पंचांग व त्योहार',
                            desc: 'तिथि, नक्षत्र, राहुकाल और व्रत सूचना',
                          },
                          {
                            key: 'includeGita',
                            label: 'गीता श्लोक',
                            desc: 'श्रीमद्भगवद्गीता से प्रतिदिन एक दिव्य सूत्र',
                          },
                        ] as const)
                  ).map((item) => {
                    const checked = prefs[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          onChangePrefs({...prefs, [item.key]: !checked})
                        }
                        className="flex w-full items-center justify-between gap-3 py-3 text-left cursor-pointer"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                            {item.label}
                          </p>
                          <p className="text-[11px] text-[#66736E] dark:text-[#98A8A2]">
                            {item.desc}
                          </p>
                        </div>
                        <span
                          className={`flex h-6 w-11 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                            checked
                              ? 'justify-end bg-[#1A4A43] dark:bg-[#E2B459]'
                              : 'justify-start bg-[#D6CFC0] dark:bg-[#2C3A35]'
                          }`}
                        >
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-xs">
                            {checked && (
                              <Check className="h-3 w-3 text-[#1A4A43] dark:text-[#101615]" />
                            )}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <p className="px-1 text-[11px] leading-relaxed text-[#66736E] dark:text-[#95A49E]">
                OneSignal बैकग्राउंड पुश जुड़ा है — एक बार अनुमति देने के बाद बंद ऐप में भी भेजे गए सभी दैनिक सुविचार व राशिफल नोटिफ़िकेशन मिलेंगे।
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
