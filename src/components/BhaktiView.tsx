import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {applySpeechPreferences} from '../lib/appPreferences';
import {
  Check,
  Copy,
  Search,
  Share2,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {CHALISA_LIST} from '../data/chalisaData';
import type {ChalisaItem, MantraItem, StotraVerse} from '../data/bhaktiTypes';
import {
  ADITYA_HRIDAYA_AVAHAN,
  ADITYA_HRIDAYA_AVAHAN_MEANING,
  ADITYA_HRIDAYA_SUBTITLE,
  ADITYA_HRIDAYA_TITLE,
  ADITYA_HRIDAYA_VERSES,
  AVAHAN_MANTRAS,
  NAVAGRAHA_COMBINED_MEANING,
  NAVAGRAHA_COMBINED_SHANTI,
  NAVAGRAHA_MANTRAS,
} from '../data/stotraMantraData';
import {ADSENSE_SLOTS} from '../lib/adsense';
import {AdUnit} from './AdUnit';
import {DurgaSaptashatiView} from './DurgaSaptashatiView';
import {GitaView, type CreateCardFromGitaPayload} from './GitaView';
import {GranthLibraryView} from './GranthLibraryView';

type BhaktiSubTab = 'gita' | 'granth' | 'saptashati' | 'chalisa' | 'stotra' | 'mantra';
type MantraFilter = 'all' | 'avahan' | 'navagraha';
type ReaderScale = 'sm' | 'md' | 'lg';

const TEMPLE_HERO_ART = '/src/assets/images/bhakti_diya_temple_1798325654529.jpg';
const SURYA_NAVAGRAHA_ART = '/src/assets/images/bhakti_surya_navagraha_1798325656673.jpg';

const SCALE_CLASSES: Record<ReaderScale, {verse: string; prose: string}> = {
  sm: {verse: 'text-[16px] leading-[1.9]', prose: 'text-[14px] leading-relaxed'},
  md: {verse: 'text-[18px] leading-[2]', prose: 'text-[15px] leading-relaxed'},
  lg: {verse: 'text-[21px] leading-[2.05]', prose: 'text-[16.5px] leading-relaxed'},
};

const SUB_TABS: Array<{id: BhaktiSubTab; label: string; count?: string}> = [
  {id: 'gita', label: 'गीता', count: '200'},
  {id: 'granth', label: 'ग्रंथ व वेद', count: '4'},
  {id: 'saptashati', label: 'दुर्गा सप्तशती', count: '13'},
  {id: 'chalisa', label: 'चालीसा', count: '5'},
  {id: 'stotra', label: 'आदित्य स्तोत्र', count: '31'},
  {id: 'mantra', label: 'आवाहन व नवग्रह', count: '18'},
];

const SHORT_DEITY_LABELS: Record<string, string> = {
  'chalisa-hanuman': 'हनुमान',
  'chalisa-durga': 'दुर्गा',
  'chalisa-ganesh': 'गणेश',
  'chalisa-shiv': 'शिव',
  'chalisa-shani': 'शनि',
};

interface BhaktiViewProps {
  onCreateGitaCard?: (payload: CreateCardFromGitaPayload) => void;
}

export const BhaktiView: React.FC<BhaktiViewProps> = ({onCreateGitaCard}) => {
  const [subTab, setSubTab] = useState<BhaktiSubTab>('chalisa');
  const [selectedChalisaId, setSelectedChalisaId] = useState<string>(CHALISA_LIST[0].id);
  const [fontScale, setFontScale] = useState<ReaderScale>('md');
  const [stotraSearch, setStotraSearch] = useState('');
  const [mantraFilter, setMantraFilter] = useState<MantraFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleSpeak = useCallback(
    (id: string, text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (speakingId === id) {
        stopSpeech();
        return;
      }
      window.speechSynthesis.cancel();
      const cleaned = text.replace(/\n+/g, ' ').trim();
      const utterance = new SpeechSynthesisUtterance(cleaned);
      applySpeechPreferences(utterance, 'hi-IN');
      utterance.onend = () => setSpeakingId((curr) => (curr === id ? null : curr));
      utterance.onerror = () => setSpeakingId((curr) => (curr === id ? null : curr));
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId, stopSpeech]
  );

  const handleCopyText = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const handleShareText = useCallback(
    async (id: string, title: string, text: string) => {
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({title, text});
          return;
        } catch {
          // Cancelled; fall back to copy
        }
      }
      await handleCopyText(id, text);
    },
    [handleCopyText]
  );

  const selectedChalisa: ChalisaItem = useMemo(
    () => CHALISA_LIST.find((c) => c.id === selectedChalisaId) ?? CHALISA_LIST[0],
    [selectedChalisaId]
  );

  const formatChalisaText = useCallback((c: ChalisaItem) => {
    const parts = [
      c.title,
      c.tradition,
      `\nआवाहन मंत्र:\n${c.avahanMantra}\nअर्थ: ${c.avahanMeaning}`,
    ];
    if (c.openingDoha) parts.push(`\nदोहा:\n${c.openingDoha}`);
    parts.push(`\nचौपाई:\n${c.chaupai}`);
    parts.push(`\nदोहा:\n${c.closingDoha}`);
    if (c.phalashruti) parts.push(`\nफलश्रुति:\n${c.phalashruti}`);
    return parts.join('\n');
  }, []);

  const formatStotraVerseText = useCallback(
    (v: StotraVerse) =>
      `${ADITYA_HRIDAYA_TITLE} · श्लोक ${v.number}\n\n${v.sanskrit}\n\nभावार्थ:\n${v.bhavarth}`,
    []
  );

  const formatMantraText = useCallback((m: MantraItem) => {
    const lines = [m.title, m.subtitle];
    if (m.dayOrMeta) lines.push(m.dayOrMeta);
    lines.push(`\nआवाहन मंत्र:\n${m.sanskrit}`);
    if (m.beejMantra) lines.push(`\nबीज मंत्र:\n${m.beejMantra}`);
    lines.push(`\nभावार्थ:\n${m.bhavarth}`);
    return lines.join('\n');
  }, []);

  const filteredStotraVerses = useMemo(() => {
    const q = stotraSearch.trim().toLowerCase();
    if (!q) return ADITYA_HRIDAYA_VERSES;
    return ADITYA_HRIDAYA_VERSES.filter(
      (v) =>
        String(v.number).includes(q) ||
        v.sanskrit.toLowerCase().includes(q) ||
        v.bhavarth.toLowerCase().includes(q)
    );
  }, [stotraSearch]);

  const visibleMantras = useMemo(() => {
    if (mantraFilter === 'avahan') return AVAHAN_MANTRAS;
    if (mantraFilter === 'navagraha') return NAVAGRAHA_MANTRAS;
    return [...AVAHAN_MANTRAS, ...NAVAGRAHA_MANTRAS];
  }, [mantraFilter]);

  const chaupaiBlocks = useMemo(() => {
    return selectedChalisa.chaupai
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean);
  }, [selectedChalisa]);

  const scale = SCALE_CLASSES[fontScale];

  return (
    <div className="space-y-8">
      {/* Unified Bhakti Sub-navigation */}
      <div className="border-b border-[#E2DCD0] dark:border-[#24322E]">
        <div
          role="tablist"
          aria-label="Bhakti sections"
          className="no-scrollbar flex items-center gap-6 overflow-x-auto sm:gap-8"
        >
          {SUB_TABS.map((tab) => {
            const isActive = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  stopSpeech();
                  setSubTab(tab.id);
                }}
                className={`relative flex min-h-[44px] shrink-0 items-baseline gap-1.5 whitespace-nowrap pb-3 pt-1 text-sm font-semibold transition-colors cursor-pointer sm:text-[15px] ${
                  isActive
                    ? 'text-[#1A4A43] dark:text-[#E2B459]'
                    : 'text-[#55635F] hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count && (
                  <span
                    className={`text-xs font-normal tabular-nums ${
                      isActive
                        ? 'text-[#1A4A43]/80 dark:text-[#E2B459]/80'
                        : 'text-[#6E7C78] dark:text-[#7E8F8A]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#1A4A43] dark:bg-[#E2B459]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 1: Bhagavad Gita (200 Shlokas) */}
      {subTab === 'gita' && <GitaView onCreateCard={onCreateGitaCard} />}

      {/* Section 1b: Ramayana (7), Bhagavata Mahapuran (12), Devi Bhagavata (12) & 4 Vedas */}
      {subTab === 'granth' && <GranthLibraryView />}

      {/* Section 2: Shri Durga Saptashati Book + Aarti */}
      {subTab === 'saptashati' && <DurgaSaptashatiView />}

      {/* Section 2: 5 Complete Hindi Chalisas with Avahan Mantras */}
      {subTab === 'chalisa' && (
        <div className="space-y-8 pb-24 md:pb-12">
          {/* Serene Temple Hero Banner */}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#18211F] dark:ring-white/8">
            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              <div className="relative lg:col-span-6">
                <img
                  src={TEMPLE_HERO_ART}
                  alt="Sandstone temple courtyard at dawn with glowing oil lamps, brass bell, and marigold garlands"
                  className="aspect-[16/9] h-full w-full object-cover object-center lg:aspect-auto"
                />
              </div>
              <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-6 lg:p-10">
                <p className="text-xs font-medium tracking-wide text-[#1A4A43] dark:text-[#E2B459]">
                  भक्ति संग्रह · 5 संपूर्ण चालीसा · आवाहन मंत्र सहित
                </p>
                <h1 className="font-display text-[clamp(1.75rem,3.2vw,2.45rem)] font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
                  श्री चालीसा पाठ संग्रह
                </h1>
                <p className="storybook-prose-hi max-w-[54ch] text-[15px] leading-relaxed text-[#4B5955] dark:text-[#B8C4BF]">
                  हनुमान, दुर्गा, गणेश, शिव और शनि चालीसा — प्रत्येक पाठ से पूर्व आवाहन मंत्र, अर्थ, संपूर्ण 40 चौपाई, दोहा और फलश्रुति एक ही शांत पन्ने पर।
                </p>
                <div className="grid grid-cols-3 gap-4 border-t border-[#E6E0D4] pt-4 text-left dark:border-[#24322E]">
                  <div>
                    <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                      5
                    </p>
                    <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">संपूर्ण चालीसा</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                      40
                    </p>
                    <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">चौपाई प्रति पाठ</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                      100%
                    </p>
                    <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">ऑफ़लाइन उपलब्ध</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5 Deity Selector Tabs */}
          <div
            role="tablist"
            aria-label="Choose a Chalisa"
            className="grid grid-cols-2 gap-3 sm:grid-cols-5"
          >
            {CHALISA_LIST.map((item) => {
              const isSelected = item.id === selectedChalisa.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    stopSpeech();
                    setSelectedChalisaId(item.id);
                  }}
                  className={`flex min-h-[52px] flex-col items-start justify-center rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer sm:items-center sm:text-center ${
                    isSelected
                      ? 'border-[#1A4A43] bg-[#1A4A43] text-[#F6F4EF] dark:border-[#E2B459] dark:bg-[#E2B459] dark:text-[#101615]'
                      : 'border-[#E2DCD0] bg-white text-[#17211F] hover:border-[#1A4A43]/50 dark:border-[#24322E] dark:bg-[#18211F] dark:text-[#EAE6DC] dark:hover:border-[#E2B459]/50'
                  }`}
                >
                  <span className="text-[15px] font-semibold">
                    {SHORT_DEITY_LABELS[item.id] ?? item.deity} चालीसा
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] ${
                      isSelected
                        ? 'text-[#F6F4EF]/85 dark:text-[#101615]/80'
                        : 'text-[#55635F] dark:text-[#9EB0AA]'
                    }`}
                  >
                    आवाहन सहित
                  </span>
                </button>
              );
            })}
          </div>

          {/* Full Chalisa Reading Sheet */}
          <article className="overflow-hidden rounded-3xl bg-[#FFFDF8] shadow-sm ring-1 ring-[#E2DCD0] dark:bg-[#161F1D] dark:ring-[#24322E]">
            {/* Reading Toolbar */}
            <header className="flex flex-col gap-4 border-b border-[#E6E0D4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-[#24322E]">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#1A4A43] dark:text-[#E2B459]">
                  {selectedChalisa.tradition}
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold text-[#17211F] sm:text-3xl dark:text-[#F0ECE2]">
                  {selectedChalisa.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Font Size Controls */}
                <div
                  className="flex items-center rounded-xl border border-[#DFD8C8] bg-[#F6F4EF] p-0.5 dark:border-[#2A3A35] dark:bg-[#101615]"
                  role="group"
                  aria-label="Text size"
                >
                  {(
                    [
                      {id: 'sm', label: 'अ-'},
                      {id: 'md', label: 'अ'},
                      {id: 'lg', label: 'अ+'},
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFontScale(opt.id)}
                      className={`min-h-[36px] min-w-[36px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer ${
                        fontScale === opt.id
                          ? 'bg-white text-[#1A4A43] shadow-xs dark:bg-[#1F2C28] dark:text-[#E2B459]'
                          : 'text-[#55635F] hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleToggleSpeak(selectedChalisa.id, formatChalisaText(selectedChalisa))
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] transition-colors hover:bg-[#F6F4EF] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2] dark:hover:bg-[#25332E]"
                >
                  {speakingId === selectedChalisa.id ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current text-[#8C3B2B] dark:text-[#E2B459]" />
                      <span>रोकें</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                      <span>सुनें</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void handleCopyText(selectedChalisa.id, formatChalisaText(selectedChalisa))
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] transition-colors hover:bg-[#F6F4EF] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2] dark:hover:bg-[#25332E]"
                >
                  {copiedId === selectedChalisa.id ? (
                    <>
                      <Check className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                      <span>कॉपी हुआ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#55635F] dark:text-[#9EB0AA]" />
                      <span>कॉपी</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void handleShareText(
                      selectedChalisa.id,
                      selectedChalisa.title,
                      formatChalisaText(selectedChalisa)
                    )
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1A4A43] px-3.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>शेयर</span>
                </button>
              </div>
            </header>

            <div className="mx-auto max-w-[68ch] space-y-10 px-5 py-8 sm:px-10 sm:py-10">
              {/* Avahan Mantra Section */}
              <section
                aria-label="Avahan mantra"
                className="rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-5 text-center sm:p-7 dark:border-[#333B2E] dark:bg-[#1C241E]"
              >
                <p className="text-xs font-semibold tracking-wider text-[#8C5A1E] dark:text-[#E2B459]">
                  ॥ आवाहन मंत्र ॥
                </p>
                <p
                  className={`storybook-prose-hi mt-3 whitespace-pre-line font-semibold text-[#231E14] dark:text-[#F4EEDB] ${scale.verse}`}
                >
                  {selectedChalisa.avahanMantra}
                </p>
                <p
                  className={`storybook-prose-hi mx-auto mt-4 max-w-[56ch] text-[#4E4638] dark:text-[#C8C3B3] ${scale.prose}`}
                >
                  <span className="font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                    अर्थ:{' '}
                  </span>
                  {selectedChalisa.avahanMeaning}
                </p>
              </section>

              {/* Opening Doha */}
              {selectedChalisa.openingDoha && (
                <section aria-label="Opening doha" className="text-center">
                  <p className="text-xs font-semibold tracking-wider text-[#1A4A43] dark:text-[#E2B459]">
                    ॥ दोहा ॥
                  </p>
                  <p
                    className={`storybook-prose-hi mt-3 whitespace-pre-line font-medium text-[#17211F] dark:text-[#F0ECE2] ${scale.verse}`}
                  >
                    {selectedChalisa.openingDoha}
                  </p>
                </section>
              )}

              {/* 40 Chaupais */}
              <section aria-label="Chaupai" className="space-y-6 border-t border-[#EAE4D7] pt-8 text-center dark:border-[#24322E]">
                <p className="text-xs font-semibold tracking-wider text-[#1A4A43] dark:text-[#E2B459]">
                  ॥ चौपाई ॥
                </p>
                <div className="space-y-5">
                  {chaupaiBlocks.map((stanza, index) => (
                    <p
                      key={`${selectedChalisa.id}-stanza-${index}`}
                      className={`storybook-prose-hi whitespace-pre-line text-[#1E2826] dark:text-[#EAE6DC] ${scale.verse}`}
                    >
                      {stanza}
                    </p>
                  ))}
                </div>
              </section>

              {/* Closing Doha */}
              <section
                aria-label="Closing doha"
                className="border-t border-[#EAE4D7] pt-8 text-center dark:border-[#24322E]"
              >
                <p className="text-xs font-semibold tracking-wider text-[#1A4A43] dark:text-[#E2B459]">
                  ॥ दोहा ॥
                </p>
                <p
                  className={`storybook-prose-hi mt-3 whitespace-pre-line font-medium text-[#17211F] dark:text-[#F0ECE2] ${scale.verse}`}
                >
                  {selectedChalisa.closingDoha}
                </p>
              </section>

              {/* Phalashruti */}
              {selectedChalisa.phalashruti && (
                <section
                  aria-label="Phalashruti"
                  className="rounded-2xl border border-[#E2DCD0] bg-[#F6F4EF] p-5 text-center dark:border-[#24322E] dark:bg-[#111817]"
                >
                  <p className="text-xs font-semibold tracking-wider text-[#1A4A43] dark:text-[#E2B459]">
                    फलश्रुति
                  </p>
                  <p
                    className={`storybook-prose-hi mt-2 text-[#45534F] dark:text-[#B8C4BF] ${scale.prose}`}
                  >
                    {selectedChalisa.phalashruti}
                  </p>
                </section>
              )}
            </div>
          </article>

          <AdUnit slot={ADSENSE_SLOTS.library} />
        </div>
      )}

      {/* Section 3: Aditya Hridaya Stotra (31 Verses) */}
      {subTab === 'stotra' && (
        <div className="space-y-8 pb-24 md:pb-12">
          {/* Surya Stotra Hero */}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#18211F] dark:ring-white/8">
            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              <div className="relative lg:col-span-4">
                <img
                  src={SURYA_NAVAGRAHA_ART}
                  alt="Golden sunrise above calm lotus waters ringed by nine luminous celestial orbs"
                  className="aspect-[16/10] h-full w-full object-cover object-center lg:aspect-auto"
                />
              </div>
              <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-8 lg:p-10">
                <p className="text-xs font-medium tracking-wide text-[#8C5A1E] dark:text-[#E2B459]">
                  {ADITYA_HRIDAYA_SUBTITLE}
                </p>
                <h1 className="font-display text-[clamp(1.75rem,3.2vw,2.45rem)] font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
                  {ADITYA_HRIDAYA_TITLE}
                </h1>

                {/* Surya Avahan Banner */}
                <div className="rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-4 sm:p-5 dark:border-[#333B2E] dark:bg-[#1C241E]">
                  <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                    सूर्य आवाहन मंत्र
                  </p>
                  <p className="storybook-prose-hi mt-2 whitespace-pre-line text-[16px] font-semibold leading-relaxed text-[#231E14] dark:text-[#F4EEDB]">
                    {ADITYA_HRIDAYA_AVAHAN}
                  </p>
                  <p className="storybook-prose-hi mt-2 text-xs leading-relaxed text-[#4E4638] sm:text-[13.5px] dark:text-[#C8C3B3]">
                    {ADITYA_HRIDAYA_AVAHAN_MEANING}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleSpeak(
                        'stotra-avahan',
                        `${ADITYA_HRIDAYA_AVAHAN}। ${ADITYA_HRIDAYA_AVAHAN_MEANING}`
                      )
                    }
                    className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-4 text-xs font-semibold text-[#17211F] transition-colors hover:bg-[#F6F4EF] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                  >
                    {speakingId === 'stotra-avahan' ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current text-[#8C3B2B] dark:text-[#E2B459]" />
                        <span>रोकें</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                        <span>आवाहन सुनें</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const allText = [
                        ADITYA_HRIDAYA_TITLE,
                        ADITYA_HRIDAYA_SUBTITLE,
                        `\nआवाहन मंत्र:\n${ADITYA_HRIDAYA_AVAHAN}\n${ADITYA_HRIDAYA_AVAHAN_MEANING}`,
                        ...ADITYA_HRIDAYA_VERSES.map(
                          (v) => `\nश्लोक ${v.number}:\n${v.sanskrit}\nभावार्थ: ${v.bhavarth}`
                        ),
                      ].join('\n');
                      void handleCopyText('stotra-full', allText);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474]"
                  >
                    {copiedId === 'stotra-full' ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>संपूर्ण स्तोत्र कॉपी हुआ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>संपूर्ण स्तोत्र कॉपी करें</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Search Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              संपूर्ण श्लोक एवं हिंदी भावार्थ{' '}
              <span className="text-base font-normal tabular-nums text-[#55635F] dark:text-[#9EB0AA]">
                ({filteredStotraVerses.length}/{ADITYA_HRIDAYA_VERSES.length})
              </span>
            </h2>
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7C78]" />
              <input
                type="search"
                value={stotraSearch}
                onChange={(e) => setStotraSearch(e.target.value)}
                placeholder="श्लोक संख्या या भावार्थ खोजें..."
                className="min-h-[42px] w-full rounded-xl border border-[#DFD8C8] bg-white pl-10 pr-9 text-sm text-[#17211F] placeholder:text-[#7A8783] focus:border-[#1A4A43] focus:outline-none dark:border-[#24322E] dark:bg-[#18211F] dark:text-[#F0ECE2] dark:placeholder:text-[#7E8F8A] dark:focus:border-[#E2B459]"
              />
              {stotraSearch && (
                <button
                  type="button"
                  onClick={() => setStotraSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#6E7C78] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* 31 Verse Cards */}
          {filteredStotraVerses.length === 0 ? (
            <div className="rounded-2xl border border-[#E2DCD0] bg-white px-6 py-12 text-center dark:border-[#24322E] dark:bg-[#18211F]">
              <p className="text-sm text-[#55635F] dark:text-[#9EB0AA]">
                कोई श्लोक नहीं मिला। कृपया दूसरा शब्द खोजें।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredStotraVerses.map((verse) => {
                const vId = `aditya-${verse.number}`;
                const formatted = formatStotraVerseText(verse);
                return (
                  <article
                    key={vId}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6E0D4] bg-[#FFFDF8] p-5 shadow-xs dark:border-[#24322E] dark:bg-[#18211F]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 border-b border-[#EFEAE0] pb-2.5 dark:border-[#24322E]">
                        <span className="text-xs font-semibold tabular-nums text-[#8C5A1E] dark:text-[#E2B459]">
                          श्लोक {verse.number}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleSpeak(vId, `${verse.sanskrit}। भावार्थ। ${verse.bhavarth}`)
                            }
                            aria-label={`Listen to verse ${verse.number}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 hover:text-[#1A4A43] cursor-pointer dark:text-[#9EB0AA] dark:hover:bg-white/10 dark:hover:text-[#E2B459]"
                          >
                            {speakingId === vId ? (
                              <Square className="h-3.5 w-3.5 fill-current text-[#8C3B2B] dark:text-[#E2B459]" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopyText(vId, formatted)}
                            aria-label={`Copy verse ${verse.number}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 hover:text-[#1A4A43] cursor-pointer dark:text-[#9EB0AA] dark:hover:bg-white/10 dark:hover:text-[#E2B459]"
                          >
                            {copiedId === vId ? (
                              <Check className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleShareText(
                                vId,
                                `${ADITYA_HRIDAYA_TITLE} ${verse.number}`,
                                formatted
                              )
                            }
                            aria-label={`Share verse ${verse.number}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 hover:text-[#1A4A43] cursor-pointer dark:text-[#9EB0AA] dark:hover:bg-white/10 dark:hover:text-[#E2B459]"
                          >
                            <Share2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="storybook-prose-hi whitespace-pre-line text-[16.5px] font-semibold leading-[1.9] text-[#17211F] dark:text-[#F0ECE2]">
                        {verse.sanskrit}
                      </p>
                      <p className="storybook-prose-hi text-[14.5px] leading-relaxed text-[#45534F] dark:text-[#B8C4BF]">
                        <span className="font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                          भावार्थ:{' '}
                        </span>
                        {verse.bhavarth}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <AdUnit slot={ADSENSE_SLOTS.library} />
        </div>
      )}

      {/* Section 4: Devata Avahan & Navagraha Avahan Mantras */}
      {subTab === 'mantra' && (
        <div className="space-y-8 pb-24 md:pb-12">
          {/* Header & Filter */}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#18211F] dark:ring-white/8">
            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              <div className="relative lg:col-span-4">
                <img
                  src={SURYA_NAVAGRAHA_ART}
                  alt="Golden sun surrounded by nine luminous planetary orbs over calm lotus water"
                  className="aspect-[16/10] h-full w-full object-cover object-center lg:aspect-auto"
                />
              </div>
              <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-8 lg:p-10">
                <p className="text-xs font-medium tracking-wide text-[#1A4A43] dark:text-[#E2B459]">
                  वैदिक पूजा संग्रह · 9 देव आवाहन · 9 नवग्रह मंत्र
                </p>
                <h1 className="font-display text-[clamp(1.75rem,3.2vw,2.45rem)] font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
                  आवाहन एवं नवग्रह मंत्र
                </h1>
                <p className="storybook-prose-hi max-w-[58ch] text-[15px] leading-relaxed text-[#4B5955] dark:text-[#B8C4BF]">
                  प्रमुख देवी-देवताओं के पूजन-आवाहन मंत्र तथा सभी नौ ग्रहों (सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र, शनि, राहु और केतु) के आवाहन एवं बीज मंत्र — सरल हिंदी भावार्थ, वार, दिशा और रंग सहित।
                </p>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {(
                    [
                      {id: 'all', label: `सभी मंत्र (${AVAHAN_MANTRAS.length + NAVAGRAHA_MANTRAS.length})`},
                      {id: 'avahan', label: `देव आवाहन (${AVAHAN_MANTRAS.length})`},
                      {id: 'navagraha', label: `नवग्रह आवाहन (${NAVAGRAHA_MANTRAS.length})`},
                    ] as const
                  ).map((opt) => {
                    const active = mantraFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMantraFilter(opt.id)}
                        className={`min-h-[40px] whitespace-nowrap rounded-xl border px-4 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1A4A43] bg-[#1A4A43] text-[#F6F4EF] dark:border-[#E2B459] dark:bg-[#E2B459] dark:text-[#101615]'
                            : 'border-[#DFD8C8] bg-[#FAF8F4] text-[#45534F] hover:border-[#1A4A43]/45 dark:border-[#2A3A35] dark:bg-[#111817] dark:text-[#B8C4BF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Combined Navagraha Shanti Mantra */}
          {(mantraFilter === 'all' || mantraFilter === 'navagraha') && (
            <section
              aria-label="Combined Navagraha Shanti Mantra"
              className="rounded-3xl border border-[#E6DAC2] bg-[#FAF5E9] p-6 sm:p-8 dark:border-[#333B2E] dark:bg-[#1C241E]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <p className="text-xs font-semibold tracking-wider text-[#8C5A1E] dark:text-[#E2B459]">
                    संपूर्ण नवग्रह शांति मंत्र
                  </p>
                  <p className="storybook-prose-hi whitespace-pre-line text-[18px] font-semibold leading-[1.95] text-[#231E14] sm:text-[20px] dark:text-[#F4EEDB]">
                    {NAVAGRAHA_COMBINED_SHANTI}
                  </p>
                  <p className="storybook-prose-hi max-w-[65ch] pt-1 text-[14.5px] leading-relaxed text-[#4E4638] dark:text-[#C8C3B3]">
                    {NAVAGRAHA_COMBINED_MEANING}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleSpeak(
                        'navagraha-shanti',
                        `${NAVAGRAHA_COMBINED_SHANTI}। ${NAVAGRAHA_COMBINED_MEANING}`
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCCEB2] bg-white px-3.5 text-xs font-semibold text-[#231E14] cursor-pointer dark:border-[#3D4637] dark:bg-[#151D17] dark:text-[#F4EEDB]"
                  >
                    {speakingId === 'navagraha-shanti' ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current text-[#8C3B2B] dark:text-[#E2B459]" />
                        <span>रोकें</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4 text-[#8C5A1E] dark:text-[#E2B459]" />
                        <span>सुनें</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyText(
                        'navagraha-shanti',
                        `संपूर्ण नवग्रह शांति मंत्र\n\n${NAVAGRAHA_COMBINED_SHANTI}\n\nभावार्थ:\n${NAVAGRAHA_COMBINED_MEANING}`
                      )
                    }
                    aria-label="Copy Navagraha Shanti Mantra"
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DCCEB2] bg-white text-[#231E14] cursor-pointer dark:border-[#3D4637] dark:bg-[#151D17] dark:text-[#F4EEDB]"
                  >
                    {copiedId === 'navagraha-shanti' ? (
                      <Check className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Mantra Cards Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleMantras.map((mantra) => {
              const formatted = formatMantraText(mantra);
              const isNavagraha = mantra.group === 'navagraha';
              return (
                <article
                  key={mantra.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6E0D4] bg-[#FFFDF8] p-5 shadow-xs sm:p-6 dark:border-[#24322E] dark:bg-[#18211F]"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3 border-b border-[#EFEAE0] pb-3 dark:border-[#24322E]">
                      <div>
                        <p
                          className={`text-[11px] font-semibold tracking-wide ${
                            isNavagraha
                              ? 'text-[#8C5A1E] dark:text-[#E2B459]'
                              : 'text-[#1A4A43] dark:text-[#E2B459]'
                          }`}
                        >
                          {mantra.subtitle}
                        </p>
                        <h3 className="font-display mt-0.5 text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                          {mantra.title}
                        </h3>
                        {mantra.dayOrMeta && (
                          <p className="mt-0.5 text-xs text-[#5E6C68] dark:text-[#9EB0AA]">
                            {mantra.dayOrMeta}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleSpeak(
                              mantra.id,
                              `${mantra.title}। ${mantra.sanskrit}। ${
                                mantra.beejMantra ? `बीज मंत्र। ${mantra.beejMantra}। ` : ''
                              }भावार्थ। ${mantra.bhavarth}`
                            )
                          }
                          aria-label={`Listen to ${mantra.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 hover:text-[#1A4A43] cursor-pointer dark:text-[#9EB0AA] dark:hover:bg-white/10 dark:hover:text-[#E2B459]"
                        >
                          {speakingId === mantra.id ? (
                            <Square className="h-3.5 w-3.5 fill-current text-[#8C3B2B] dark:text-[#E2B459]" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopyText(mantra.id, formatted)}
                          aria-label={`Copy ${mantra.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 hover:text-[#1A4A43] cursor-pointer dark:text-[#9EB0AA] dark:hover:bg-white/10 dark:hover:text-[#E2B459]"
                        >
                          {copiedId === mantra.id ? (
                            <Check className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShareText(mantra.id, mantra.title, formatted)}
                          aria-label={`Share ${mantra.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 hover:text-[#1A4A43] cursor-pointer dark:text-[#9EB0AA] dark:hover:bg-white/10 dark:hover:text-[#E2B459]"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="storybook-prose-hi whitespace-pre-line text-[16.5px] font-semibold leading-[1.9] text-[#17211F] dark:text-[#F0ECE2]">
                      {mantra.sanskrit}
                    </p>

                    {mantra.beejMantra && (
                      <div className="rounded-xl border border-[#E6DAC2] bg-[#FAF5E9] px-3.5 py-2.5 dark:border-[#333B2E] dark:bg-[#1C241E]">
                        <p className="text-[11px] font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                          बीज मंत्र
                        </p>
                        <p className="storybook-prose-hi mt-0.5 text-[14.5px] font-semibold text-[#231E14] dark:text-[#F4EEDB]">
                          {mantra.beejMantra}
                        </p>
                      </div>
                    )}

                    <p className="storybook-prose-hi text-[14px] leading-relaxed text-[#45534F] dark:text-[#B8C4BF]">
                      <span className="font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                        भावार्थ:{' '}
                      </span>
                      {mantra.bhavarth}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <AdUnit slot={ADSENSE_SLOTS.library} />
        </div>
      )}
    </div>
  );
};
