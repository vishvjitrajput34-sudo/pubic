import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  LayoutPanelTop,
  Palette,
  RefreshCw,
  RotateCcw,
  Square,
  Type,
  User,
  Volume2,
  X,
} from 'lucide-react';
import {AboutDeveloperCard} from './AboutDeveloper';
import {ISLAMIC_ALLAH_LOGO_PATH} from '../data/islamicData';
import {
  type AppPreferences,
  DEFAULT_APP_PREFERENCES,
  FONT_OPTIONS,
  FONT_SCALE_OPTIONS,
  type HomeSectionId,
  SPEECH_LANG_OPTIONS,
  THEME_OPTIONS,
} from '../lib/appPreferences';
import {isNativePlatform} from '../lib/nativeBridge';
import {
  listAvailableVoices,
  openNativeTtsInstall,
  speakText,
  stopSpeech,
  type SpeechVoiceInfo,
} from '../lib/speech';
import {
  applyAppUpdate,
  checkForAppUpdate,
  forceRefreshApp,
  useAppUpdate,
  usePWAInstall,
} from '../lib/appUpdater';
import type {NavTab} from '../types';

interface AppSettingsModalProps {
  prefs: AppPreferences;
  totalStories?: number;
  onChangePrefs: (next: AppPreferences) => void;
  onClose: () => void;
}

type SettingsTab = 'layout' | 'theme' | 'font' | 'voice' | 'update' | 'developer';

const HOME_SECTION_LABELS: Record<HomeSectionId, {title: string; desc: string}> = {
  panchang: {
    title: 'पंचांग, घड़ी व दैनिक सुविचार',
    desc: 'शीर्ष पर लाइव घड़ी, कैलेंडर, त्योहार व सुविचार बोर्ड',
  },
  featured: {
    title: 'मुख्य कहानी हाइलाइट',
    desc: 'जारी कहानी / फ़ीचर्ड स्टोरी बैनर',
  },
  bookshelf: {
    title: 'बुकशेल्फ़ व सभी संग्रह',
    desc: 'खोज, संग्रह टैब व कहानियों की ग्रिड',
  },
};

const NAV_TAB_LABELS: Record<NavTab, string> = {
  library: 'Library (कहानियाँ)',
  bhakti: 'Bhakti (गीता / वेद / चालीसा)',
  kundli: 'Kundli (जन्म कुंडली)',
  shayari: 'Shayari (शायरी व चुटकुले)',
  create: 'Create (नई कहानी लिखें)',
  bookmarks: 'Bookmarks (सहेजी गई)',
};

const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
  const target = idx + dir;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(idx, 1);
  copy.splice(target, 0, item);
  return copy;
};

export const AppSettingsModal: React.FC<AppSettingsModalProps> = ({
  prefs,
  totalStories,
  onChangePrefs,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('layout');
  const [voices, setVoices] = useState<SpeechVoiceInfo[]>([]);
  const [testingVoice, setTestingVoice] = useState(false);
  const {updateAvailable, lastCheckedAt} = useAppUpdate();
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const [applyingUpdate, setApplyingUpdate] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Close on Escape and stop test voice on unmount
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopSpeech();
    };
  }, [onClose]);

  // Populate installed native Android TTS / web speechSynthesis voices
  useEffect(() => {
    let active = true;
    const loadVoices = () => {
      void listAvailableVoices().then((list) => {
        if (active) setVoices(list);
      });
    };
    loadVoices();
    if (!isNativePlatform() && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => {
        active = false;
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      };
    }
    return () => {
      active = false;
    };
  }, []);

  const sortedVoices = useMemo(() => {
    const prefix =
      prefs.speech.lang === 'auto' ? 'hi' : prefs.speech.lang.toLowerCase().split('-')[0];
    return [...voices].sort((a, b) => {
      const aMatch = a.lang.toLowerCase().startsWith(prefix) ? 0 : 1;
      const bMatch = b.lang.toLowerCase().startsWith(prefix) ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return a.name.localeCompare(b.name);
    });
  }, [voices, prefs.speech.lang]);

  const handleToggleSectionVisible = (id: HomeSectionId) => {
    const isHidden = prefs.hiddenHomeSections.includes(id);
    if (!isHidden) {
      // Prevent hiding all sections
      if (prefs.hiddenHomeSections.length >= prefs.homeSectionOrder.length - 1) return;
      onChangePrefs({
        ...prefs,
        hiddenHomeSections: [...prefs.hiddenHomeSections, id],
      });
    } else {
      onChangePrefs({
        ...prefs,
        hiddenHomeSections: prefs.hiddenHomeSections.filter((s) => s !== id),
      });
    }
  };

  const handleTestVoice = () => {
    if (testingVoice) {
      stopSpeech();
      setTestingVoice(false);
      return;
    }
    const isEnglish = prefs.speech.lang === 'en-IN' || prefs.speech.lang === 'en-US';
    const sample = isEnglish
      ? 'Namaste! Your reading voice speed, language, and pitch settings are ready.'
      : 'नमस्ते! आपकी आवाज़, भाषा, गति और पिच की सेटिंग सफलतापूर्वक लागू हो गई है।';
    setTestingVoice(true);
    const started = speakText(sample, {
      fallbackLang: isEnglish ? 'en-IN' : 'hi-IN',
      onEnd: () => setTestingVoice(false),
      onError: () => setTestingVoice(false),
    });
    if (!started) setTestingVoice(false);
  };

  const handleResetDefaults = () => {
    onChangePrefs(DEFAULT_APP_PREFERENCES);
  };

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateMsg(null);
    const result = await checkForAppUpdate();
    setCheckingUpdate(false);
    if (result === 'update-available') {
      setUpdateMsg('नया अपडेट मिल गया! नीचे “अपडेट लागू करें” दबाएँ।');
    } else if (result === 'up-to-date') {
      setUpdateMsg('आप पहले से सबसे नया (Updated) वर्ज़न इस्तेमाल कर रहे हैं।');
    } else if (result === 'offline') {
      setUpdateMsg('इंटरनेट बंद है — ऑनलाइन आकर दोबारा अपडेट जाँचें।');
    } else {
      setUpdateMsg('अपडेट जाँच अभी उपलब्ध नहीं है। “फ़ोर्स रिफ़्रेश” आज़माएँ।');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="सेटिंग्स / Settings"
    >
      <div
        className="sheet-enter flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-ink)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--app-border)] px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-xl font-semibold">सेटिंग्स व अनुकूलन</h2>
            <p className="text-xs text-[var(--app-muted)]">
              रीबन/लेआउट क्रम, थीम, फ़ॉन्ट और आवाज़ (Speak) को अपने अनुसार बदलें
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/5 text-[var(--app-ink)] transition-colors hover:bg-black/10 cursor-pointer dark:bg-white/10 dark:hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Faith / Content Mode Switcher — Hindu (Default) | Muslim */}
        <div className="border-b border-[var(--app-border)] bg-black/[0.025] px-5 py-3 sm:px-6 dark:bg-white/[0.03]">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <p className="text-xs font-bold text-[var(--app-ink)]">
                धर्म व सामग्री मोड (Hindu / Muslim)
              </p>
              <p className="text-[11px] text-[var(--app-muted)]">
                {prefs.faithMode === 'muslim'
                  ? 'क़ुरआन, हदीस, तौरत-ज़बूर-इंजील व हिजरी कैलेंडर सक्रिय'
                  : 'डिफ़ॉल्ट: गीता, चालीसा, पुराण, कुंडली व हिंदी पंचांग'}
              </p>
            </div>
            <div
              role="group"
              aria-label="Select Hindu or Muslim mode"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1"
            >
              <button
                type="button"
                onClick={() => onChangePrefs({...prefs, faithMode: 'hindu'})}
                className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  prefs.faithMode === 'hindu'
                    ? 'bg-[#9A4212] text-white shadow-xs'
                    : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                हिंदू (Default)
              </button>
              <button
                type="button"
                onClick={() => onChangePrefs({...prefs, faithMode: 'muslim'})}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  prefs.faithMode === 'muslim'
                    ? 'bg-[#1A4A43] text-[#F6F4EF] shadow-xs dark:bg-[#E2B459] dark:text-[#101615]'
                    : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <img
                  src={ISLAMIC_ALLAH_LOGO_PATH}
                  alt=""
                  className="h-4 w-4 rounded-full object-cover"
                />
                <span>मुस्लिम</span>
              </button>
            </div>
          </div>
        </div>

        {/* Settings Tab Bar */}
        <div className="grid grid-cols-3 gap-1 border-b border-[var(--app-border)] bg-black/[0.02] p-2 sm:grid-cols-6 sm:px-6 dark:bg-white/[0.03]">
          {(
            [
              {id: 'layout', label: 'रीबन व क्रम', icon: LayoutPanelTop},
              {id: 'theme', label: 'थीम', icon: Palette},
              {id: 'font', label: 'फ़ॉन्ट', icon: Type},
              {id: 'voice', label: 'आवाज़', icon: Volume2},
              {id: 'update', label: 'अपडेट', icon: RefreshCw},
              {id: 'developer', label: 'डेवलपर', icon: User},
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const showDot = tab.id === 'update' && updateAvailable;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-h-[42px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10.5px] font-semibold transition-colors cursor-pointer sm:flex-row sm:gap-1.5 sm:text-xs ${
                  active
                    ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)] shadow-xs'
                    : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{tab.label}</span>
                {showDot && (
                  <span
                    className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400"
                    aria-label="अपडेट उपलब्ध"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* === TAB 1: LAYOUT & RIBBON ORDER === */}
          {activeTab === 'layout' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold">होम पेज सेक्शन का क्रम व दिखाएँ/छुपाएँ</h3>
                <p className="mt-0.5 text-xs text-[var(--app-muted)]">
                  तीर बटन (↑ / ↓) दबाकर पंचांग, कहानी हाइलाइट या बुकशेल्फ़ को अपनी पसंद की जगह पर रखें।
                </p>
                <div className="mt-3 divide-y divide-[var(--app-border)] rounded-2xl border border-[var(--app-border)]">
                  {prefs.homeSectionOrder.map((secId, idx) => {
                    const baseMeta = HOME_SECTION_LABELS[secId];
                    const meta =
                      prefs.faithMode === 'muslim' && secId === 'panchang'
                        ? {
                            title: 'हिजरी कैलेंडर, नमाज़ व हिकमत',
                            desc: 'शीर्ष पर लाइव घड़ी, हिजरी कैलेंडर, नमाज़ वक़्त व हिकमत बोर्ड',
                          }
                        : baseMeta;
                    const hidden = prefs.hiddenHomeSections.includes(secId);
                    const onlyOneVisible =
                      !hidden &&
                      prefs.hiddenHomeSections.length >= prefs.homeSectionOrder.length - 1;
                    return (
                      <div
                        key={secId}
                        className="flex items-center justify-between gap-3 px-3.5 py-3"
                      >
                        <div className={`min-w-0 flex-1 ${hidden ? 'opacity-50' : ''}`}>
                          <p className="text-sm font-semibold">
                            {idx + 1}. {meta.title}
                          </p>
                          <p className="truncate text-xs text-[var(--app-muted)]">{meta.desc}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleSectionVisible(secId)}
                            disabled={onlyOneVisible}
                            aria-label={hidden ? 'दिखाएँ' : 'छुपाएँ'}
                            title={hidden ? 'दिखाएँ' : 'छुपाएँ'}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] text-[var(--app-ink)] transition-colors hover:bg-black/5 disabled:opacity-35 cursor-pointer dark:hover:bg-white/10"
                          >
                            {hidden ? (
                              <EyeOff className="h-4 w-4 text-[var(--app-muted)]" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChangePrefs({
                                ...prefs,
                                homeSectionOrder: moveItem(prefs.homeSectionOrder, idx, -1),
                              })
                            }
                            disabled={idx === 0}
                            aria-label="ऊपर ले जाएँ"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] transition-colors hover:bg-black/5 disabled:opacity-30 cursor-pointer dark:hover:bg-white/10"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChangePrefs({
                                ...prefs,
                                homeSectionOrder: moveItem(prefs.homeSectionOrder, idx, 1),
                              })
                            }
                            disabled={idx === prefs.homeSectionOrder.length - 1}
                            aria-label="नीचे ले जाएँ"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] transition-colors hover:bg-black/5 disabled:opacity-30 cursor-pointer dark:hover:bg-white/10"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold">मुख्य नेविगेशन रीबन (टैब क्रम)</h3>
                <p className="mt-0.5 text-xs text-[var(--app-muted)]">
                  ऊपर व मोबाइल के निचले बार के टैब अपनी ज़रूरत के अनुसार बाएँ/दाएँ क्रम में लगाएँ।
                </p>
                <div className="mt-3 divide-y divide-[var(--app-border)] rounded-2xl border border-[var(--app-border)]">
                  {prefs.navOrder.map((tabId, idx) => {
                    const tabLabel =
                      prefs.faithMode === 'muslim' && tabId === 'bhakti'
                        ? 'Ibadat (क़ुरआन / हदीस / तौरत-ज़बूर-इंजील)'
                        : prefs.faithMode === 'muslim' && tabId === 'kundli'
                          ? 'Hijri (कैलेंडर / नमाज़ / तस्बीह)'
                          : NAV_TAB_LABELS[tabId];
                    return (
                    <div
                      key={tabId}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <span className="text-sm font-medium">
                        {idx + 1}. {tabLabel}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onChangePrefs({
                              ...prefs,
                              navOrder: moveItem(prefs.navOrder, idx, -1),
                            })
                          }
                          disabled={idx === 0}
                          aria-label="पहले रखें"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--app-border)] transition-colors hover:bg-black/5 disabled:opacity-30 cursor-pointer dark:hover:bg-white/10"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangePrefs({
                              ...prefs,
                              navOrder: moveItem(prefs.navOrder, idx, 1),
                            })
                          }
                          disabled={idx === prefs.navOrder.length - 1}
                          aria-label="बाद में रखें"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--app-border)] transition-colors hover:bg-black/5 disabled:opacity-30 cursor-pointer dark:hover:bg-white/10"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );})}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 2: THEME === */}
          {activeTab === 'theme' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold">ऐप की थीम चुनें</h3>
                <p className="mt-0.5 text-xs text-[var(--app-muted)]">
                  दिन में पढ़ने के लिए उजली या रात के लिए डार्क/सेपिया थीम तुरंत बदलती है।
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {THEME_OPTIONS.map((t) => {
                  const selected = prefs.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangePrefs({...prefs, theme: t.id})}
                      className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[var(--app-accent)] ring-2 ring-[var(--app-accent)]/30'
                          : 'border-[var(--app-border)] hover:border-[var(--app-accent)]/50'
                      }`}
                    >
                      <div
                        className="relative flex h-12 w-12 shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-black/10 p-1.5"
                        style={{backgroundColor: t.bg}}
                      >
                        <div className="h-2.5 w-full rounded-sm" style={{backgroundColor: t.accent}} />
                        <div
                          className="h-4 w-full rounded-sm border border-black/5"
                          style={{backgroundColor: t.surface}}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{t.labelHi}</p>
                        <p className="text-xs text-[var(--app-muted)]">{t.labelEn}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 3: FONT & SIZE === */}
          {activeTab === 'font' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold">फ़ॉन्ट स्टाइल (हिंदी व अंग्रेज़ी)</h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {FONT_OPTIONS.map((f) => {
                    const selected = prefs.font === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onChangePrefs({...prefs, font: f.id})}
                        className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--app-accent)] bg-black/[0.02] ring-2 ring-[var(--app-accent)]/30 dark:bg-white/[0.04]'
                            : 'border-[var(--app-border)] hover:border-[var(--app-accent)]/50'
                        }`}
                      >
                        <p className="text-sm font-semibold">{f.labelHi}</p>
                        <p className="text-[11px] text-[var(--app-muted)]">{f.labelEn}</p>
                        <p className={`mt-2 text-base ${f.sampleClass}`}>
                          अ आ इ ई · Read with peace
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold">अक्षर का आकार (Font Size)</h3>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {FONT_SCALE_OPTIONS.map((s) => {
                    const selected = prefs.fontScale === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onChangePrefs({...prefs, fontScale: s.id})}
                        className={`min-h-[44px] rounded-xl border px-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                          selected
                            ? 'border-[var(--app-accent)] bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                            : 'border-[var(--app-border)] hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                      >
                        {s.labelHi}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 4: SPEECH / VOICE === */}
          {activeTab === 'voice' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold">Speak बटन की भाषा व आवाज़ (Sound & Voice)</h3>
                <p className="mt-0.5 text-xs text-[var(--app-muted)]">
                  {prefs.faithMode === 'muslim'
                    ? 'यह सेटिंग क़ुरआन, हदीस, तौरत-ज़बूर-इंजील, हिकमत, दुआ और कहानी के सभी Speak बटन पर लागू होगी।'
                    : 'यह सेटिंग कहानी, सुविचार, गीता, दुर्गा सप्तशती, चालीसा, ग्रंथ और शायरी के सभी Speak बटन पर लागू होगी।'}
                </p>
              </div>

              <div className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold">भाषा (Language)</span>
                  <select
                    value={prefs.speech.lang}
                    onChange={(e) =>
                      onChangePrefs({
                        ...prefs,
                        speech: {
                          ...prefs.speech,
                          lang: e.target.value as AppPreferences['speech']['lang'],
                          voiceURI: '',
                        },
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 text-sm text-[var(--app-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                  >
                    {SPEECH_LANG_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold">
                    आवाज़ चुनें (Voice — {sortedVoices.length} उपलब्ध)
                  </span>
                  <select
                    value={prefs.speech.voiceURI}
                    onChange={(e) =>
                      onChangePrefs({
                        ...prefs,
                        speech: {...prefs.speech, voiceURI: e.target.value},
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 text-sm text-[var(--app-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                  >
                    <option value="">स्वतः सर्वोत्तम आवाज़ (Auto)</option>
                    {sortedVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>गति (Speed / Rate)</span>
                    <span className="tabular-nums">{prefs.speech.rate.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={1.6}
                    step={0.05}
                    value={prefs.speech.rate}
                    onChange={(e) =>
                      onChangePrefs({
                        ...prefs,
                        speech: {...prefs.speech, rate: Number(e.target.value)},
                      })
                    }
                    className="w-full accent-[var(--app-accent)] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[var(--app-muted)]">
                    <span>धीमी (0.6×)</span>
                    <span>सामान्य (1.0×)</span>
                    <span>तेज़ (1.6×)</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>पिच (Pitch / स्वर)</span>
                    <span className="tabular-nums">{prefs.speech.pitch.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1.6}
                    step={0.05}
                    value={prefs.speech.pitch}
                    onChange={(e) =>
                      onChangePrefs({
                        ...prefs,
                        speech: {...prefs.speech, pitch: Number(e.target.value)},
                      })
                    }
                    className="w-full accent-[var(--app-accent)] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[var(--app-muted)]">
                    <span>गहरी (0.5)</span>
                    <span>सामान्य (1.0)</span>
                    <span>तीखी/हल्की (1.6)</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTestVoice}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--app-accent)] px-5 text-sm font-semibold text-[var(--app-accent-fg)] transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    {testingVoice ? (
                      <>
                        <Square className="h-4 w-4" />
                        <span>आवाज़ रोकें</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" />
                        <span>आवाज़ जाँचें (Test Voice)</span>
                      </>
                    )}
                  </button>
                  {isNativePlatform() && (
                    <button
                      type="button"
                      onClick={() => void openNativeTtsInstall()}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--app-border)] px-4 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                    >
                      <Download className="h-4 w-4" />
                      <span>हिंदी आवाज़ पैक जाँचें</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 5: APP UPDATE & INSTALL === */}
          {activeTab === 'update' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold">ऐप अपडेट व इंस्टॉल</h3>
                <p className="mt-0.5 text-xs text-[var(--app-muted)]">
                  नए फ़ीचर, टेम्पलेट और सुधार तुरंत पाने के लिए यहाँ से एक टैप में अपडेट करें।
                </p>
              </div>

              <div className="space-y-3 rounded-2xl border border-[var(--app-border)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">
                      {updateAvailable ? 'नया अपडेट तैयार है!' : 'ऑटो-अपडेट चालू है'}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--app-muted)]">
                      {updateAvailable
                        ? 'नीचे बटन दबाते ही नया वर्ज़न चालू हो जाएगा।'
                        : 'ऐप खोलने या इंटरनेट जुड़ने पर अपडेट अपने आप जाँचा जाता है।'}
                    </p>
                    {lastCheckedAt && (
                      <p className="mt-1 text-[11px] text-[var(--app-muted)]">
                        आख़िरी जाँच: {new Date(lastCheckedAt).toLocaleTimeString('hi-IN')}
                      </p>
                    )}
                  </div>
                  {updateAvailable ? (
                    <RefreshCw className="h-5 w-5 shrink-0 text-amber-500" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>

                {updateMsg && (
                  <p className="rounded-xl bg-black/[0.04] px-3 py-2 text-xs font-medium text-[var(--app-ink)] dark:bg-white/[0.06]">
                    {updateMsg}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {updateAvailable && (
                    <button
                      type="button"
                      disabled={applyingUpdate}
                      onClick={() => {
                        setApplyingUpdate(true);
                        void applyAppUpdate();
                      }}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[var(--app-accent)] px-4 text-xs font-semibold text-[var(--app-accent-fg)] cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`h-4 w-4 ${applyingUpdate ? 'animate-spin' : ''}`} />
                      <span>{applyingUpdate ? 'अपडेट हो रहा है...' : 'नया अपडेट लागू करें'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={checkingUpdate}
                    onClick={() => void handleCheckUpdate()}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                      updateAvailable
                        ? 'border border-[var(--app-border)] text-[var(--app-ink)] hover:bg-black/5 dark:hover:bg-white/10'
                        : 'bg-[var(--app-accent)] text-[var(--app-accent-fg)] hover:opacity-90'
                    }`}
                  >
                    <RefreshCw className={`h-4 w-4 ${checkingUpdate ? 'animate-spin' : ''}`} />
                    <span>{checkingUpdate ? 'जाँच हो रही है...' : 'अपडेट जाँचें'}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-[var(--app-border)] p-4">
                <p className="text-xs font-bold">यदि पुराना वर्ज़न अटका दिखे (Force Refresh)</p>
                <p className="text-xs text-[var(--app-muted)]">
                  यह सिर्फ़ पुरानी ऐप कैश फ़ाइलें हटाकर ताज़ा वर्ज़न लोड करेगा — आपकी सहेजी गई कहानियाँ, बुकमार्क और सेटिंग्स पूरी तरह सुरक्षित रहेंगी।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setApplyingUpdate(true);
                    void forceRefreshApp();
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--app-border)] px-4 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>कैश साफ़ करें व ताज़ा लोड करें</span>
                </button>
              </div>

              {!isInstalled && (isInstallable || isIOS) && (
                <div className="space-y-2.5 rounded-2xl border border-[var(--app-border)] p-4">
                  <p className="text-xs font-bold">फ़ोन पर ऐप के रूप में इंस्टॉल करें</p>
                  {isInstallable ? (
                    <button
                      type="button"
                      onClick={() => void install()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--app-accent)] px-4 text-xs font-semibold text-[var(--app-accent-fg)] cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      <span>होम स्क्रीन पर इंस्टॉल करें</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowIOSGuide((p) => !p)}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--app-border)] px-4 text-xs font-semibold text-[var(--app-ink)] cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                        <span>iPhone / iPad पर इंस्टॉल कैसे करें</span>
                      </button>
                      {showIOSGuide && (
                        <p className="text-xs leading-relaxed text-[var(--app-muted)]">
                          1. Safari में नीचे <strong>Share</strong> बटन दबाएँ।<br />
                          2. थोड़ा नीचे स्क्रॉल करके <strong>Add to Home Screen</strong> चुनें।
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* === TAB 6: ABOUT DEVELOPER === */}
          {activeTab === 'developer' && (
            <div className="space-y-3">
              <AboutDeveloperCard totalStories={totalStories} compact />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--app-border)] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--app-border)] px-3.5 text-xs font-semibold text-[var(--app-muted)] transition-colors hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>डिफ़ॉल्ट रीसेट</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl bg-[var(--app-accent)] px-5 text-sm font-semibold text-[var(--app-accent-fg)] transition-opacity hover:opacity-90 cursor-pointer"
          >
            पूर्ण (Done)
          </button>
        </div>
      </div>
    </div>
  );
};
