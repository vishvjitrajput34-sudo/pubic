import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  CalendarDays,
  Check,
  Compass,
  Copy,
  Hand,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  DAILY_DUAS,
  getDailySunnahGuidance,
  HIJRI_CRESCENT_SKY_PATH,
  ISLAMIC_ALLAH_LOGO_PATH,
  ISLAMIC_NAMES,
  TASBIH_PRESETS,
} from '../data/islamicData';
import {triggerLightHaptic} from '../lib/nativeBridge';
import {speakText, stopSpeech} from '../lib/speech';
import {HijriCalendarPanel} from './HijriCalendarPanel';

interface IslamicCompanionViewProps {
  onOpenIbadat?: () => void;
}

type CompanionTab = 'hijri' | 'guidance' | 'tasbih' | 'names';

const TASBIH_STORAGE_KEY = 'lanternleaf:tasbihCount';

export const IslamicCompanionView: React.FC<IslamicCompanionViewProps> = ({onOpenIbadat}) => {
  const [activeTab, setActiveTab] = useState<CompanionTab>('hijri');
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  });
  const [presetId, setPresetId] = useState<string>(TASBIH_PRESETS[0].id);
  const [count, setCount] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(TASBIH_STORAGE_KEY);
      const n = saved ? parseInt(saved, 10) : 0;
      return Number.isFinite(n) && n >= 0 ? n : 0;
    } catch {
      return 0;
    }
  });
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [nameQuery, setNameQuery] = useState('');
  const [nameGender, setNameGender] = useState<'सभी' | 'लड़का' | 'लड़की'>('सभी');

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(TASBIH_STORAGE_KEY, String(count));
    } catch {
      // Ignore storage failure
    }
  }, [count]);

  const activePreset = useMemo(
    () => TASBIH_PRESETS.find((p) => p.id === presetId) ?? TASBIH_PRESETS[0],
    [presetId]
  );

  const guidance = useMemo(() => getDailySunnahGuidance(selectedDate), [selectedDate]);

  const filteredNames = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    return ISLAMIC_NAMES.filter((n) => {
      if (nameGender !== 'सभी' && n.gender !== nameGender) return false;
      if (!q) return true;
      return (
        n.nameHi.toLowerCase().includes(q) ||
        n.meaningHi.toLowerCase().includes(q) ||
        n.nameAr.includes(q)
      );
    });
  }, [nameGender, nameQuery]);

  const handleToggleSpeak = useCallback(
    (id: string, text: string) => {
      if (speakingId === id) {
        stopSpeech();
        setSpeakingId(null);
        return;
      }
      stopSpeech();
      setSpeakingId(id);
      const ok = speakText(text, {
        fallbackLang: 'hi-IN',
        onEnd: () => setSpeakingId(null),
        onError: () => setSpeakingId(null),
      });
      if (!ok) setSpeakingId(null);
    },
    [speakingId]
  );

  const handleCopy = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1800);
    } catch {
      // Ignore
    }
  }, []);

  const handleShare = useCallback(
    async (id: string, title: string, text: string) => {
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({title, text});
          return;
        } catch {
          // Cancelled
        }
      }
      await handleCopy(id, text);
    },
    [handleCopy]
  );

  const handleTasbihTap = () => {
    void triggerLightHaptic();
    setCount((prev) => prev + 1);
  };

  const progressPct = Math.min(100, Math.round(((count % activePreset.target) / activePreset.target) * 100));
  const completedRounds = Math.floor(count / activePreset.target);

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0F2C28] text-[#F6F4EF] shadow-md ring-1 ring-[#D4B574]/30">
        <img
          src={HIJRI_CRESCENT_SKY_PATH}
          alt="Crescent Moon Mosque Archway"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C2421]/95 via-[#11332E]/85 to-[#11332E]/60" />

        <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <img
              src={ISLAMIC_ALLAH_LOGO_PATH}
              alt="Allah Emblem"
              className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-[#E2B459]/75 shadow-md sm:h-20 sm:w-20"
            />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#E8C97E]">
                अस्सलामु अलैकुम · इस्लामी रहनुमा
              </p>
              <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                हिजरी, नमाज़, तस्बीह व गाइड
              </h1>
              <p className="max-w-xl text-xs leading-relaxed text-[#D8E6E1] sm:text-sm">
                इस्लामी हिजरी कैलेंडर, आपके शहर का नमाज़ वक़्त, आज की सुन्नत रहनुमाई, डिजिटल तस्बीह, रोज़मर्रा की दुआएँ, इस्लामी नाम व इस्तिख़ारा।
              </p>
            </div>
          </div>

          {onOpenIbadat && (
            <button
              type="button"
              onClick={onOpenIbadat}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#E2B459] px-4 text-xs font-semibold text-[#101615] hover:bg-[#EBC474] cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>क़ुरआन व हदीस खोलें</span>
            </button>
          )}
        </div>
      </section>

      {/* 4 Sub-tabs */}
      <div
        role="tablist"
        aria-label="Islamic companion sections"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1.5 sm:grid-cols-4"
      >
        {(
          [
            {id: 'hijri', label: 'हिजरी व नमाज़', icon: CalendarDays},
            {id: 'guidance', label: 'आज की रहनुमाई', icon: Sparkles},
            {id: 'tasbih', label: 'तस्बीह व दुआएँ', icon: Hand},
            {id: 'names', label: 'इस्लामी नाम व इस्तिख़ारा', icon: Compass},
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                  : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HIJRI CALENDAR & SALAH */}
      {activeTab === 'hijri' && (
        <div className="mx-auto max-w-2xl">
          <HijriCalendarPanel
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            compact={false}
          />
        </div>
      )}

      {/* TAB 2: DAILY SUNNAH & HIKMAT GUIDANCE (Respectful replacement for Rashifal) */}
      {activeTab === 'guidance' && (
        <div className="space-y-4">
          <section className="rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] p-5 shadow-xs sm:p-7 dark:border-[#2A3631] dark:bg-[#17201E]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--app-border)] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                  {guidance.themeHi}
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  {guidance.titleHi}
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleToggleSpeak(
                    'sunnah-guide',
                    `${guidance.titleHi}। ${guidance.focusHi}। आज का नेक अमल: ${guidance.sunnahDeedHi}। ज़िक्र: ${guidance.dhikrHi} ${guidance.dhikrCount}।`
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-white cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
              >
                {speakingId === 'sunnah-guide' ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>रोकें</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    <span>सुनें</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#32403C] dark:text-[#CFD7D3]">
              {guidance.focusHi}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#F2F7F5] p-4 dark:bg-[#1B2B27]">
                <p className="text-[11px] font-bold text-[#1A4A43] dark:text-[#86C5BA]">
                  आज का सुन्नत अमल
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#17211F] dark:text-[#EAE6DC]">
                  {guidance.sunnahDeedHi}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF5E9] p-4 dark:bg-[#242016]">
                <p className="text-[11px] font-bold text-[#8C5A1E] dark:text-[#E2B459]">
                  ज़िक्र व तस्बीह ({guidance.dhikrCount})
                </p>
                <p className="mt-1 text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  {guidance.dhikrHi}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--app-border)] p-4">
                <p className="text-[11px] font-bold text-[var(--app-muted)]">आज का अख़लाक़ व अदब</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--app-ink)]">
                  {guidance.etiquetteHi}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--app-border)] p-4">
                <p className="text-[11px] font-bold text-[var(--app-muted)]">बरकती वक़्त व तिलावत</p>
                <p className="mt-1 text-sm font-semibold text-[var(--app-ink)]">
                  {guidance.blessedMomentHi}
                </p>
                <p className="mt-1 text-xs text-[var(--app-muted)]">
                  पढ़ने योग्य: {guidance.recommendedSurahHi}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--app-border)] px-4 py-3 text-xs">
              <span
                className="h-5 w-5 shrink-0 rounded-full ring-1 ring-black/15"
                style={{backgroundColor: guidance.colorHex}}
              />
              <span className="text-[var(--app-ink)]">
                <strong>सुन्नत लिबास सुझाव:</strong> {guidance.colorAdabHi}
              </span>
            </div>

            <p className="mt-4 text-[11px] text-[var(--app-muted)]">
              नोट: इस्लाम में भविष्यवाणी या राशिफल की बजाय अल्लाह पर तवक्कुल, नेक अमल और सुन्नत की रहनुमाई को सबसे बेहतर माना गया है।
            </p>
          </section>
        </div>
      )}

      {/* TAB 3: DIGITAL TASBIH & DAILY DUAS */}
      {activeTab === 'tasbih' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Digital Tasbih */}
          <section className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-[#D4B574]/40 bg-[#133833] p-6 text-center text-[#F6F4EF] shadow-md lg:col-span-5">
            <div className="w-full space-y-2">
              <p className="text-xs font-semibold text-[#E8C97E]">डिजिटल तस्बीह काउंटर</p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {TASBIH_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPresetId(p.id);
                      setCount(0);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      presetId === p.id
                        ? 'bg-[#E2B459] text-[#101615]'
                        : 'bg-white/10 text-[#DCE8E4] hover:bg-white/20'
                    }`}
                  >
                    {p.labelHi}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <p dir="rtl" lang="ar" className="text-3xl font-semibold text-[#E8C97E]">
                {activePreset.arabic}
              </p>
              <p className="text-sm font-semibold text-white">{activePreset.transliterationHi}</p>
              <p className="text-xs text-[#C7DBD4]">{activePreset.meaningHi}</p>
            </div>

            <button
              type="button"
              onClick={handleTasbihTap}
              aria-label="तस्बीह गिनती बढ़ाएँ"
              className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 border-[#E2B459]/70 bg-[#1B4A43] shadow-xl transition-transform active:scale-95 cursor-pointer"
            >
              <span className="font-display text-5xl font-bold tabular-nums text-white">
                {count}
              </span>
              <span className="mt-1 text-xs font-medium text-[#E8C97E] tabular-nums">
                लक्ष्य: {activePreset.target} ({progressPct}%)
              </span>
              {completedRounds > 0 && (
                <span className="mt-0.5 text-[10.5px] text-[#CBE0D8]">
                  पूर्ण दौर: {completedRounds}
                </span>
              )}
            </button>

            <div className="flex w-full items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setCount(0)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/25 px-4 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>रीसेट करें</span>
              </button>
            </div>
          </section>

          {/* Daily Masnoon Duas */}
          <section className="space-y-3 lg:col-span-7">
            <h2 className="font-display px-1 text-xl font-semibold text-[var(--app-ink)]">
              रोज़मर्रा की मसनून दुआएँ
            </h2>
            <div className="space-y-3">
              {DAILY_DUAS.map((d) => {
                const did = `dua-${d.id}`;
                const shareText = `${d.occasionHi}\n\n${d.arabic}\n${d.transliterationHi}\n\nअर्थ: ${d.meaningHi}\n— Lanternleaf`;
                return (
                  <article
                    key={d.id}
                    className="space-y-2 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#1A4A43] dark:text-[#E2B459]">
                        {d.occasionHi}
                      </p>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleSpeak(
                              did,
                              `${d.occasionHi}। ${d.transliterationHi} अर्थ: ${d.meaningHi}`
                            )
                          }
                          aria-label="सुनें"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                        >
                          {speakingId === did ? (
                            <Square className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopy(did, shareText)}
                          aria-label="कॉपी"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                        >
                          {copiedId === did ? (
                            <Check className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShare(did, d.occasionHi, shareText)}
                          aria-label="शेयर"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-right text-xl leading-[2.0] text-[#17211F] dark:text-[#F0ECE2]"
                    >
                      {d.arabic}
                    </p>
                    <p className="text-xs font-medium text-[#1A4A43] dark:text-[#86C5BA]">
                      {d.transliterationHi}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--app-muted)]">{d.meaningHi}</p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: ISLAMIC NAMES & ISTIKHARA GUIDE (Respectful personal guide replacing Hast Rekha) */}
      {activeTab === 'names' && (
        <div className="space-y-6">
          {/* Istikhara Quick Guide */}
          <section className="rounded-3xl border border-[#DFD6C3] bg-[#FAF5E9] p-5 sm:p-6 dark:border-[#2C3A36] dark:bg-[#182421]">
            <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
              अहम फ़ैसलों में अल्लाह से मशवरा
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              नमाज़-ए-इस्तिख़ारा का आसान तरीक़ा
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#45534F] dark:text-[#C4CECA]">
              इस्लाम में हाथ की लकीरों या क़िस्मत देखने की बजाय किसी भी बड़े फ़ैसले (शादी, कारोबार, सफ़र या पढ़ाई) में अल्लाह से ख़ैर माँगने के लिए <strong>इस्तिख़ारा</strong> करने की सुन्नत है:
            </p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#32403C] dark:text-[#D5DDD8]">
              <li>वुज़ू करें और 2 रकात नफ़्ल नमाज़ इस नीयत से पढ़ें कि मैं इस्तिख़ारा कर रहा/रही हूँ।</li>
              <li>नमाज़ के बाद दरूद शरीफ़ पढ़ें और दिल से अल्लाह से अपने उस मामले में भलाई की दुआ करें।</li>
              <li>इसकी पाबंदी से दिल जिस रास्ते पर सुकून और आसानी महसूस करे, उस पर तवक्कुल करके आगे बढ़ें।</li>
            </ol>
          </section>

          {/* Searchable Islamic Names & Meanings */}
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-xl font-semibold text-[var(--app-ink)]">
                इस्लामी नाम और उनके ख़ूबसूरत अर्थ ({filteredNames.length})
              </h2>
              <div className="flex items-center gap-2">
                {(['सभी', 'लड़का', 'लड़की'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setNameGender(g)}
                    className={`min-h-[36px] rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      nameGender === g
                        ? 'bg-[#1A4A43] text-white dark:bg-[#E2B459] dark:text-[#101615]'
                        : 'bg-[var(--app-surface)] text-[var(--app-muted)] ring-1 ring-[var(--app-border)]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-muted)]" />
              <input
                type="search"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder="नाम या मतलब खोजें (जैसे नूर, अयान, आयशा)..."
                className="min-h-[44px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] pl-10 pr-4 text-sm text-[var(--app-ink)] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:focus:ring-[#E2B459]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredNames.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4 shadow-xs"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--app-ink)]">
                      {item.nameHi}{' '}
                      <span className="ml-1 text-[11px] font-medium text-[var(--app-muted)]">
                        · {item.gender}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--app-muted)]">{item.meaningHi}</p>
                  </div>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="shrink-0 text-xl font-medium text-[#1A4A43] dark:text-[#E2B459]"
                  >
                    {item.nameAr}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
