import React, {lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Check,
  Copy,
  Eye,
  FileDown,
  Hand,
  Loader2,
  Printer,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {BIRTH_CITIES} from '../data/kundliData';
import {ADSENSE_SLOTS} from '../lib/adsense';
import {generateKundliReport, type KundliInput, type KundliReport} from '../lib/kundli';
import {buildKundliPatrikaHtml, exportKundliPdf} from '../lib/kundliPdf';
import {shareTextNative} from '../lib/nativeBridge';
import {speakText, stopSpeech} from '../lib/speech';
import {
  getOptimizedPdfAssets,
  isMobileOrStandaloneApp,
  type GeneratedPdfResult,
  type OptimizedPdfAssets,
  type PdfExportMode,
  printPreviewIframe,
} from '../lib/pdfExport';
import {AdUnit} from './AdUnit';
import {DailyRashifalWidget} from './DailyRashifalPanel';
import {KundliChartSvg} from './KundliChartSvg';
import {PdfReadyBar} from './PdfReadyBar';

const HastRekhaAiView = lazy(() =>
  import('./HastRekhaAiView').then((mod) => ({default: mod.HastRekhaAiView}))
);

interface JanamKundliViewProps {
  onOpenBhakti?: () => void;
}

type KundliMode = 'kundli' | 'hast-rekha';
type ReportTab = 'overview' | 'bhava' | 'dasha' | 'predictions' | 'extras' | 'pastlife';

const STORAGE_KEY = 'lanternleaf:savedKundlis';

const loadSavedKundlis = (): KundliInput[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveSavedKundlis = (list: KundliInput[]): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    // Ignore storage failures
  }
};

const REPORT_TABS: Array<{id: ReportTab; label: string}> = [
  {id: 'overview', label: 'कुंडली व राशि'},
  {id: 'bhava', label: '12 भाव, पंचांग व घात'},
  {id: 'dasha', label: 'सभी ग्रह व महादशा'},
  {id: 'predictions', label: 'भविष्यफल व दोष'},
  {id: 'extras', label: 'रत्न, अंक व वर्ग'},
  {id: 'pastlife', label: 'पिछला जन्म व उपाय'},
];

export const JanamKundliView: React.FC<JanamKundliViewProps> = ({onOpenBhakti}) => {
  const [kundliMode, setKundliMode] = useState<KundliMode>('kundli');
  const [name, setName] = useState('');
  const [dob, setDob] = useState('1998-05-15');
  const [birthTime, setBirthTime] = useState('06:30');
  const [birthPlace, setBirthPlace] = useState('खगड़िया (Khagaria)');
  const [savedProfiles, setSavedProfiles] = useState<KundliInput[]>(loadSavedKundlis);
  const [report, setReport] = useState<KundliReport | null>(null);
  const [reportTab, setReportTab] = useState<ReportTab>('overview');
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{done: number; total: number} | null>(null);
  const [readyPdf, setReadyPdf] = useState<GeneratedPdfResult | null>(null);
  const [pdfAssets, setPdfAssets] = useState<OptimizedPdfAssets | null>(null);
  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const currentUrl = readyPdf?.url;
    return () => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [readyPdf]);

  useEffect(() => {
    setReadyPdf(null);
  }, [report]);

  useEffect(() => {
    if (!showPdfPreview || pdfAssets) return;
    let cancelled = false;
    void getOptimizedPdfAssets().then((assets) => {
      if (!cancelled) setPdfAssets(assets);
    });
    return () => {
      cancelled = true;
    };
  }, [showPdfPreview, pdfAssets]);

  const handleGenerate = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!dob) return;
      const entry: KundliInput = {
        id: `kundli-${Date.now()}`,
        name: name.trim() || 'जातक',
        dob,
        birthTime: birthTime || '06:00',
        birthPlace: birthPlace.trim() || 'खगड़िया (Khagaria)',
      };
      const generated = generateKundliReport(entry);
      setReport(generated);
      setReportTab('overview');

      setSavedProfiles((prev) => {
        const filtered = prev.filter(
          (p) =>
            !(
              p.name.toLowerCase() === entry.name.toLowerCase() &&
              p.dob === entry.dob &&
              p.birthTime === entry.birthTime
            )
        );
        const next = [entry, ...filtered].slice(0, 12);
        saveSavedKundlis(next);
        return next;
      });
    },
    [birthPlace, birthTime, dob, name]
  );

  const handleOpenSaved = useCallback((entry: KundliInput) => {
    setName(entry.name);
    setDob(entry.dob);
    setBirthTime(entry.birthTime);
    setBirthPlace(entry.birthPlace);
    setReport(generateKundliReport(entry));
    setReportTab('overview');
  }, []);

  const handleDeleteSaved = useCallback((id?: string) => {
    if (!id) return;
    setSavedProfiles((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveSavedKundlis(next);
      return next;
    });
  }, []);

  const handleQuickSaveDob = useCallback(
    (dobVal: string) => {
      if (!dobVal) return;
      const entry: KundliInput = {
        id: `kundli-${Date.now()}`,
        name: name.trim() || 'जातक',
        dob: dobVal,
        birthTime: birthTime || '06:00',
        birthPlace: birthPlace.trim() || 'खगड़िया (Khagaria)',
      };
      setDob(dobVal);
      setSavedProfiles((prev) => {
        const next = [entry, ...prev].slice(0, 12);
        saveSavedKundlis(next);
        return next;
      });
    },
    [birthPlace, birthTime, name]
  );

  const shareSummary = useMemo(() => {
    if (!report) return '';
    return [
      `श्री जन्म कुंडली — ${report.name}`,
      `जन्म तिथि: ${report.dob} | समय: ${report.birthTime} | स्थान: ${report.resolvedCityNote}`,
      `लग्न राशि: ${report.lagnaRashi.nameHi} | जन्म राशि: ${report.moonRashi.nameHi} | सूर्य राशि: ${report.sunRashi.nameHi}`,
      `जन्म नक्षत्र: ${report.moonNakshatra.name} (चरण ${report.moonPada}) | नामाक्षर: ${report.luckyLetter}`,
      `वर्तमान महादशा: ${report.activeMahadasha.planet} (${report.activeMahadasha.startDateLabel} – ${report.activeMahadasha.endDateLabel})`,
      `अंतर्दशा: ${report.activeAntardasha.planet} (${report.activeAntardasha.startDateLabel} – ${report.activeAntardasha.endDateLabel})`,
      `शनि साढ़े साती: ${report.sadeSati.phaseLabel}`,
      `मांगलिक विचार: ${report.manglik.isManglik ? 'हाँ (आंशिक/पारंपरिक)' : 'नहीं (अमांगलिक)'}`,
      `\nपिछला जन्म संस्कार: ${report.pastLife.title}\n${report.pastLife.insight}`,
    ].join('\n');
  }, [report]);

  const handleExportPdf = useCallback(
    async (mode: PdfExportMode = 'auto') => {
      if (!report || isExportingPdf) return;
      const shouldPrintDirectly =
        mode === 'print' || (mode === 'auto' && !isMobileOrStandaloneApp());

      if (shouldPrintDirectly && showPdfPreview && printPreviewIframe(previewIframeRef.current)) {
        setPdfNotice('प्रिंट विंडो में “Save as PDF” चुनकर संपूर्ण 17-पृष्ठ जन्म पत्रिका सेव करें।');
        window.setTimeout(() => setPdfNotice(null), 5000);
        return;
      }

      setIsExportingPdf(true);
      setPdfProgress(null);
      try {
        await exportKundliPdf(
          report,
          (msg) => {
            setPdfNotice(msg);
            window.setTimeout(() => setPdfNotice(null), 5000);
          },
          {
            mode,
            onProgress: (done, total) => setPdfProgress({done, total}),
            onReady: (result) => setReadyPdf(result),
          }
        );
      } catch {
        setPdfNotice('PDF बनाने में समस्या आई — कृपया दोबारा प्रयास करें या “प्रिंट” चुनें।');
        window.setTimeout(() => setPdfNotice(null), 6000);
      } finally {
        setIsExportingPdf(false);
        setPdfProgress(null);
      }
    },
    [isExportingPdf, report, showPdfPreview]
  );

  const pdfPreviewHtml = useMemo(
    () =>
      report && showPdfPreview && pdfAssets
        ? buildKundliPatrikaHtml(report, {
            ganeshSrc: pdfAssets.ganeshSrc,
            devPhotoSrc: pdfAssets.devPhotoSrc,
          })
        : '',
    [pdfAssets, report, showPdfPreview]
  );

  const handleCopy = useCallback(async () => {
    if (!shareSummary) return;
    try {
      await navigator.clipboard.writeText(shareSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, [shareSummary]);

  const handleToggleSpeak = useCallback(() => {
    if (!shareSummary) return;
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    stopSpeech();
    setIsSpeaking(true);
    const ok = speakText(shareSummary, {
      fallbackLang: 'hi-IN',
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
    if (!ok) setIsSpeaking(false);
  }, [isSpeaking, shareSummary]);

  const handleShare = useCallback(async () => {
    if (!report || !shareSummary) return;
    const outcome = await shareTextNative(`${report.name} की जन्म कुंडली`, shareSummary);
    if (outcome === 'copied') {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, [report, shareSummary]);

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      {/* Mode Switcher: Janam Kundli vs Hast Rekha AI */}
      <div
        role="tablist"
        aria-label="कुंडली और हस्तरेखा विकल्प"
        className="grid grid-cols-2 gap-2 rounded-2xl border border-[#DFD6C3] bg-[#FAF5E9] p-1.5 dark:border-[#24322E] dark:bg-[#17201E]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={kundliMode === 'kundli'}
          onClick={() => setKundliMode('kundli')}
          className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors cursor-pointer ${
            kundliMode === 'kundli'
              ? 'bg-[#1A4A43] text-[#F6F4EF] shadow-xs dark:bg-[#E2B459] dark:text-[#101615]'
              : 'text-[#4B5955] hover:bg-black/5 dark:text-[#B8C4BF] dark:hover:bg-white/5'
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>जन्म कुंडली</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={kundliMode === 'hast-rekha'}
          onClick={() => setKundliMode('hast-rekha')}
          className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors cursor-pointer ${
            kundliMode === 'hast-rekha'
              ? 'bg-[#C85A17] text-white shadow-xs dark:bg-[#E2B459] dark:text-[#101615]'
              : 'text-[#4B5955] hover:bg-black/5 dark:text-[#B8C4BF] dark:hover:bg-white/5'
          }`}
        >
          <Hand className="h-4 w-4 shrink-0" />
          <span>हस्तरेखा AI</span>
        </button>
      </div>

      {kundliMode === 'hast-rekha' ? (
        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] p-12 text-sm text-[#4B5955] dark:border-[#24322E] dark:bg-[#17201E] dark:text-[#B8C4BF]">
              <Loader2 className="h-6 w-6 animate-spin text-[#C85A17] dark:text-[#E2B459]" />
              <span>हस्तरेखा AI खुल रहा है...</span>
            </div>
          }
        >
          <HastRekhaAiView />
        </Suspense>
      ) : (
        <>
          {/* Personalized Daily Rashifal based on saved DOB */}
          <DailyRashifalWidget
            savedProfiles={savedProfiles}
            activeReportName={report?.name}
            activeMoonRashiIndex={report?.moonRashi.index}
            onQuickSaveDob={handleQuickSaveDob}
          />

          {/* Header + Form Section */}
          <section className="overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-sm dark:border-[#24322E] dark:bg-[#17201E]">
        <div className="border-b border-[#EAE2D2] bg-[#FAF5E9] px-6 py-6 sm:px-8 dark:border-[#26322D] dark:bg-[#1C2521]">
          <p className="text-xs font-semibold tracking-wide text-[#8C5A1E] dark:text-[#E2B459]">
            वैदिक ज्योतिष · लाहिड़ी अयनांश · 100% ऑफ़लाइन गणना
          </p>
          <h1 className="font-display mt-1 text-[clamp(1.75rem,3.2vw,2.45rem)] font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
            श्री जन्म कुंडली निर्माण एवं विश्लेषण
          </h1>
          <p className="storybook-prose-hi mt-2 max-w-[64ch] text-sm leading-relaxed text-[#4B5955] sm:text-[15px] dark:text-[#B8C4BF]">
            नाम, जन्म तिथि, समय और जन्म स्थान भरें — पाएँ लग्न व चंद्र कुंडली चक्र, सभी 9 ग्रहों की स्थिति व 120 वर्षीय विंशोत्तरी महादशा, विस्तृत भविष्यफल, मांगलिक व कालसर्प विचार, पिछला जन्म (पूर्व पुण्य) और सरल उपाय।
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-5 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#3B4945] dark:text-[#C5CFCC]">
                पूरा नाम (Name)
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="उदाहरण: राहुल कुमार"
                className="min-h-[44px] w-full rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-sm text-[#17211F] placeholder:text-[#8A9692] focus:border-[#1A4A43] focus:outline-none dark:border-[#2C3A35] dark:bg-[#111817] dark:text-[#F0ECE2] dark:focus:border-[#E2B459]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#3B4945] dark:text-[#C5CFCC]">
                जन्म तिथि (Date of Birth)
              </span>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-sm tabular-nums text-[#17211F] focus:border-[#1A4A43] focus:outline-none dark:border-[#2C3A35] dark:bg-[#111817] dark:text-[#F0ECE2] dark:focus:border-[#E2B459]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#3B4945] dark:text-[#C5CFCC]">
                जन्म समय (Birth Time)
              </span>
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-sm tabular-nums text-[#17211F] focus:border-[#1A4A43] focus:outline-none dark:border-[#2C3A35] dark:bg-[#111817] dark:text-[#F0ECE2] dark:focus:border-[#E2B459]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#3B4945] dark:text-[#C5CFCC]">
                जन्म स्थान (Birth Place)
              </span>
              <input
                type="text"
                list="kundli-birth-cities"
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                placeholder="शहर चुनें या लिखें..."
                className="min-h-[44px] w-full rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-sm text-[#17211F] placeholder:text-[#8A9692] focus:border-[#1A4A43] focus:outline-none dark:border-[#2C3A35] dark:bg-[#111817] dark:text-[#F0ECE2] dark:focus:border-[#E2B459]"
              />
              <datalist id="kundli-birth-cities">
                {BIRTH_CITIES.map((city) => (
                  <option key={`${city.name}-${city.state}`} value={city.name}>
                    {city.state}
                  </option>
                ))}
              </datalist>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#6E7C78] dark:text-[#8E9E99]">
              यदि सटीक जन्म समय ज्ञात न हो तो सूर्योदय समय (06:00) मानकर भी राशि व दशा देखी जा सकती है।
            </p>
            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1A4A43] px-6 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474]"
            >
              <Sparkles className="h-4 w-4" />
              <span>विस्तृत कुंडली बनाएँ</span>
            </button>
          </div>
        </form>

        {/* Saved Profiles (localStorage) */}
        {savedProfiles.length > 0 && (
          <div className="border-t border-[#EFE8DA] px-6 py-4 sm:px-8 dark:border-[#24322E]">
            <p className="mb-2.5 text-xs font-semibold text-[#55635F] dark:text-[#9EB0AA]">
              सहेजी गई कुंडलियाँ (इस डिवाइस पर)
            </p>
            <div className="flex flex-wrap gap-2">
              {savedProfiles.map((p) => (
                <div
                  key={p.id ?? `${p.name}-${p.dob}`}
                  className="inline-flex items-center overflow-hidden rounded-xl border border-[#DFD8C8] bg-[#FAF8F2] dark:border-[#2C3A35] dark:bg-[#111817]"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenSaved(p)}
                    className="min-h-[38px] px-3 text-xs font-medium text-[#17211F] hover:bg-black/5 cursor-pointer dark:text-[#EAE6DC] dark:hover:bg-white/5"
                  >
                    {p.name} · <span className="tabular-nums">{p.dob}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(p.id)}
                    aria-label={`Remove ${p.name}`}
                    className="flex min-h-[38px] min-w-[34px] items-center justify-center border-l border-[#DFD8C8] text-[#8C3B32] hover:bg-[#8C3B32]/10 cursor-pointer dark:border-[#2C3A35] dark:text-[#DF877D]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Generated Detailed Report */}
      {report && (
        <section
          aria-label="Detailed Janam Kundli Report"
          className="overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-sm dark:border-[#24322E] dark:bg-[#17201E]"
        >
          {/* Report Header Bar */}
          <header className="flex flex-col gap-4 border-b border-[#EAE2D2] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-[#24322E]">
            <div>
              <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                संपूर्ण जन्म पत्रिका · {report.resolvedCityNote}
              </p>
              <h2 className="font-display mt-0.5 text-2xl font-semibold text-[#17211F] sm:text-3xl dark:text-[#F0ECE2]">
                {report.name}
              </h2>
              <p className="mt-0.5 text-xs tabular-nums text-[#55635F] dark:text-[#9EB0AA]">
                जन्म तिथि: {report.dob} · समय: {report.birthTime} · लग्न: {report.lagnaRashi.nameHi} · जन्म राशि: {report.moonRashi.nameHi}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={handleToggleSpeak}
                className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold cursor-pointer ${
                  isSpeaking
                    ? 'bg-[#C85A17] text-white'
                    : 'border border-[#DFD8C8] bg-white text-[#17211F] dark:border-[#2C3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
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
                onClick={() => void handleCopy()}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] cursor-pointer dark:border-[#2C3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
              >
                {copied ? (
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
                onClick={() => void handleShare()}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] cursor-pointer dark:border-[#2C3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#1A4A43] dark:text-[#E2B459]" />
                <span>शेयर</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPdfPreview(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] cursor-pointer dark:border-[#2C3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
              >
                <Eye className="h-3.5 w-3.5 text-[#8C3B2B] dark:text-[#E2B459]" />
                <span>PDF प्रीव्यू</span>
              </button>
              <button
                type="button"
                disabled={isExportingPdf}
                onClick={() => void handleExportPdf('auto')}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#F5820D] px-4 text-xs font-semibold text-white cursor-pointer hover:bg-[#DC7208] disabled:opacity-70 tabular-nums"
              >
                {isExportingPdf ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileDown className="h-3.5 w-3.5" />
                )}
                <span>
                  {isExportingPdf
                    ? pdfProgress
                      ? `PDF ${pdfProgress.done}/${pdfProgress.total}`
                      : 'तैयार हो रहा है...'
                    : 'संपूर्ण 17-पृष्ठ PDF'}
                </span>
              </button>
            </div>
          </header>

          {readyPdf && (
            <PdfReadyBar
              pdf={readyPdf}
              title={`${report.name} की जन्म कुंडली`}
              onClose={() => setReadyPdf(null)}
            />
          )}

          {pdfNotice && !readyPdf && (
            <div className="border-b border-[#E5D2A6] bg-[#FFF5DF] px-6 py-2.5 text-xs font-semibold text-[#7C1D13] sm:px-8 print:hidden dark:border-[#3A3524] dark:bg-[#232118] dark:text-[#F0D388]">
              {pdfNotice}
            </div>
          )}

          {/* Report Sub-tabs */}
          <div className="border-b border-[#EAE2D2] px-6 sm:px-8 print:hidden dark:border-[#24322E]">
            <div
              role="tablist"
              aria-label="Kundli report sections"
              className="no-scrollbar flex items-center gap-6 overflow-x-auto sm:gap-8"
            >
              {REPORT_TABS.map((t) => {
                const active = reportTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setReportTab(t.id)}
                    className={`relative min-h-[46px] shrink-0 whitespace-nowrap pb-2.5 pt-2 text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'text-[#1A4A43] dark:text-[#E2B459]'
                        : 'text-[#55635F] hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
                    }`}
                  >
                    {t.label}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#1A4A43] dark:bg-[#E2B459]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-8 p-6 sm:p-8">
            {/* TAB 1: Overview — Charts & Basic Details */}
            {reportTab === 'overview' && (
              <div className="space-y-8">
                {/* Summary Strip */}
                <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#EAE2D2] bg-[#FAF5E9] p-5 sm:grid-cols-4 dark:border-[#333B2E] dark:bg-[#1C241E]">
                  <div>
                    <p className="text-[11px] font-medium text-[#6E5C3E] dark:text-[#C8B88E]">
                      लग्न राशि
                    </p>
                    <p className="font-display mt-0.5 text-lg font-semibold text-[#17211F] dark:text-[#F4EEDB]">
                      {report.lagnaRashi.symbol} {report.lagnaRashi.nameHi}
                    </p>
                    <p className="text-[11px] text-[#6E5C3E] dark:text-[#C8B88E]">
                      स्वामी: {report.lagnaRashi.lord}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#6E5C3E] dark:text-[#C8B88E]">
                      जन्म राशि (चंद्र)
                    </p>
                    <p className="font-display mt-0.5 text-lg font-semibold text-[#17211F] dark:text-[#F4EEDB]">
                      {report.moonRashi.symbol} {report.moonRashi.nameHi}
                    </p>
                    <p className="text-[11px] text-[#6E5C3E] dark:text-[#C8B88E]">
                      स्वामी: {report.moonRashi.lord}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#6E5C3E] dark:text-[#C8B88E]">
                      जन्म नक्षत्र
                    </p>
                    <p className="font-display mt-0.5 text-lg font-semibold text-[#17211F] dark:text-[#F4EEDB]">
                      {report.moonNakshatra.name}
                    </p>
                    <p className="text-[11px] tabular-nums text-[#6E5C3E] dark:text-[#C8B88E]">
                      चरण {report.moonPada} · नामाक्षर: {report.luckyLetter}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#6E5C3E] dark:text-[#C8B88E]">
                      वर्तमान महादशा
                    </p>
                    <p className="font-display mt-0.5 text-lg font-semibold text-[#8C3B2B] dark:text-[#E2B459]">
                      {report.activeMahadasha.planet}
                    </p>
                    <p className="text-[11px] tabular-nums text-[#6E5C3E] dark:text-[#C8B88E]">
                      {report.activeMahadasha.startYear}–{report.activeMahadasha.endYear}
                    </p>
                  </div>
                </div>

                {/* North Indian Diamond Charts (D1, Moon & D9 Navamsa) */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <KundliChartSvg
                    title="लग्न कुंडली चक्र (D1)"
                    subtitle={`लग्न: ${report.lagnaRashi.nameHi} · प्रथम भाव शीर्ष मध्य`}
                    baseRashiIndex={report.lagnaIndex}
                    planets={report.planets}
                  />
                  <KundliChartSvg
                    title="चंद्र कुंडली चक्र"
                    subtitle={`चंद्र राशि: ${report.moonRashi.nameHi} · मन एवं दशा विचार`}
                    baseRashiIndex={report.moonRashi.index}
                    planets={report.planets}
                  />
                  <KundliChartSvg
                    title="नवांश कुंडली चक्र (D9)"
                    subtitle={`नवांश लग्न: ${report.navamsaLagnaRashi.nameHi} · विवाह व ग्रह बल`}
                    baseRashiIndex={report.navamsaLagnaIndex}
                    planets={report.navamsaPlanets}
                  />
                </div>

                {/* Avakhada & Lucky Details */}
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    विस्तृत अवकहड़ा चक्र एवं शुभ संकेत
                  </h3>
                  <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-[#EAE2D2] bg-white p-5 text-sm sm:grid-cols-3 lg:grid-cols-4 dark:border-[#24322E] dark:bg-[#111817]">
                    <div>
                      <dt className="text-xs text-[#6E7C78]">सूर्य राशि</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.sunRashi.nameHi} ({report.sunRashi.nameEn})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">नवांश लग्न (D9)</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.navamsaLagnaRashi.nameHi} ({report.navamsaLagnaRashi.lord})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">गण / योनि / नाड़ी</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.moonNakshatra.gana} · {report.moonNakshatra.yoni} · {report.moonNakshatra.nadi}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">वर्ण / वश्य / पाया</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.avakhada.varna} · {report.avakhada.vashya} · {report.avakhada.paya}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">राशि तत्व</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.moonRashi.element} ({report.moonRashi.quality})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">शुभ रंग / दिशा</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.moonRashi.luckyColor} · {report.avakhada.luckyDirection}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">शुभ वार / अंक</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                        {report.moonRashi.luckyDay} · {report.moonRashi.luckyNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">पारंपरिक शुभ रत्न</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.moonRashi.luckyGem}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">इष्ट देव</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.avakhada.ishtaDevta}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">शुभ रुद्राक्ष</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.avakhada.rudraksha}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">भाग्योदय वर्ष</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.avakhada.bhagyodayaYears}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E7C78]">शनि साढ़े साती</dt>
                      <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.sadeSati.phaseLabel}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {/* TAB 2: Birth Panchang & Complete 12 Houses (Bhava Phal) */}
            {reportTab === 'bhava' && (
              <div className="space-y-8">
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    जन्म पंचांग विवरण (अयनांश व निर्देशांक सहित)
                  </h3>
                  <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-[#EAE2D2] bg-[#FAF5E9] p-5 text-sm sm:grid-cols-3 lg:grid-cols-4 dark:border-[#333B2E] dark:bg-[#1C241E]">
                    <div>
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">जन्म वार</dt>
                      <dd className="mt-0.5 font-semibold">{report.birthPanchang.vara}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">पक्ष व तिथि</dt>
                      <dd className="mt-0.5 font-semibold">
                        {report.birthPanchang.paksha} — {report.birthPanchang.tithi}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">योग</dt>
                      <dd className="mt-0.5 font-semibold">{report.birthPanchang.yoga}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">करण</dt>
                      <dd className="mt-0.5 font-semibold">{report.birthPanchang.karana}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">अयनांश</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">{report.birthPanchang.ayanamshaLabel}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">निर्देशांक</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">{report.birthPanchang.coordinatesLabel}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">सूर्योदय / सूर्यास्त</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">
                        {report.sunriseSunset.sunrise} / {report.sunriseSunset.sunset}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">लग्न अंश</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">{report.ascendantDms}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-xs text-[#6E5C3E] dark:text-[#C8B88E]">मुख्य बीज मंत्र</dt>
                      <dd className="mt-0.5 font-semibold text-[#C95B14] dark:text-[#E2B459]">
                        {report.avakhada.beejMantra}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Ghat Chakra */}
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    घात चक्र (चंद्र राशि अनुसार सावधानी संकेत)
                  </h3>
                  <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-[#EAE2D2] bg-white p-5 text-sm sm:grid-cols-4 lg:grid-cols-7 dark:border-[#24322E] dark:bg-[#111817]">
                    <div><dt className="text-xs text-[#6E7C78]">मास</dt><dd className="mt-0.5 font-semibold">{report.ghatChakra.month}</dd></div>
                    <div><dt className="text-xs text-[#6E7C78]">तिथि</dt><dd className="mt-0.5 font-semibold tabular-nums">{report.ghatChakra.tithi}</dd></div>
                    <div><dt className="text-xs text-[#6E7C78]">वार</dt><dd className="mt-0.5 font-semibold">{report.ghatChakra.day}</dd></div>
                    <div><dt className="text-xs text-[#6E7C78]">नक्षत्र</dt><dd className="mt-0.5 font-semibold">{report.ghatChakra.nakshatra}</dd></div>
                    <div><dt className="text-xs text-[#6E7C78]">योग</dt><dd className="mt-0.5 font-semibold">{report.ghatChakra.yoga}</dd></div>
                    <div><dt className="text-xs text-[#6E7C78]">करण</dt><dd className="mt-0.5 font-semibold">{report.ghatChakra.karana}</dd></div>
                    <div><dt className="text-xs text-[#6E7C78]">प्रहर</dt><dd className="mt-0.5 font-semibold tabular-nums">{report.ghatChakra.prahar}</dd></div>
                  </dl>
                </div>

                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    संपूर्ण द्वादश भाव फल (1 से 12 भाव विश्लेषण)
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border border-[#EAE2D2] dark:border-[#24322E]">
                    <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#EAE2D2] bg-[#FAF5E9] text-xs font-semibold text-[#5A4C35] dark:border-[#24322E] dark:bg-[#1C241E] dark:text-[#D4C7A6]">
                          <th className="px-4 py-3">भाव</th>
                          <th className="px-4 py-3">राशि (स्वामी)</th>
                          <th className="px-4 py-3">स्थित ग्रह</th>
                          <th className="px-4 py-3">संक्षिप्त फल व महत्व</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEAE0] bg-white dark:divide-[#24322E] dark:bg-[#111817]">
                        {report.bhavaPhal.map((b) => (
                          <tr key={b.house}>
                            <td className="px-4 py-3 font-semibold whitespace-nowrap text-[#17211F] dark:text-[#F0ECE2]">
                              {b.house}. {b.nameHi}
                            </td>
                            <td className="px-4 py-3 text-[#3E4C48] dark:text-[#C8D2CE]">
                              {b.rashiName} ({b.lord})
                            </td>
                            <td className="px-4 py-3 text-[#1A4A43] font-medium dark:text-[#E2B459]">
                              {b.planetsHere.length ? b.planetsHere.join(', ') : '—'}
                            </td>
                            <td className="px-4 py-3 text-xs leading-relaxed text-[#3D4B47] dark:text-[#C5CFCC]">
                              {b.summaryHi}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: All 9 Planets Table & Complete 120-Year Vimshottari Mahadasha */}
            {reportTab === 'dasha' && (
              <div className="space-y-8">
                {/* Active Mahadasha Spotlight */}
                <div className="rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-5 sm:p-6 dark:border-[#333B2E] dark:bg-[#1C241E]">
                  <p className="text-xs font-semibold text-[#8C3B2B] dark:text-[#E2B459]">
                    वर्तमान सक्रिय महादशा ({report.activeMahadasha.startDateLabel} से {report.activeMahadasha.endDateLabel})
                  </p>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-[#17211F] dark:text-[#F4EEDB]">
                    {report.activeMahadasha.planet} की महादशा
                  </h3>
                  <p className="storybook-prose-hi mt-2 text-sm leading-relaxed text-[#4E4638] sm:text-[15px] dark:text-[#C8C3B3]">
                    {report.activeMahadasha.phal}
                  </p>
                  <p className="storybook-prose-hi mt-3 border-t border-[#E4D7BD] pt-3 text-xs leading-relaxed text-[#5A4423] dark:border-[#333B2E] dark:text-[#E2B459]">
                    <span className="font-semibold">वर्तमान अंतर्दशा: </span>
                    {report.activeMahadasha.planet} – {report.activeAntardasha.planet} ({report.activeAntardasha.startDateLabel} से {report.activeAntardasha.endDateLabel})
                  </p>
                  <p className="storybook-prose-hi mt-2 text-xs leading-relaxed text-[#5A4423] dark:text-[#E2B459]">
                    <span className="font-semibold">महादशा उपाय: </span>
                    {report.activeMahadasha.remedy}
                  </p>
                </div>

                {/* Active Antardasha Breakdown Table */}
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    सक्रिय {report.activeMahadasha.planet} महादशा की अंतर्दशाएँ (उप-दशाएँ)
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border border-[#EAE2D2] dark:border-[#24322E]">
                    <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#EAE2D2] bg-[#FAF5E9] text-xs font-semibold text-[#5A4C35] dark:border-[#24322E] dark:bg-[#1C241E] dark:text-[#D4C7A6]">
                          <th className="px-4 py-2.5">महादशा – अंतर्दशा</th>
                          <th className="px-4 py-2.5">समयावधि</th>
                          <th className="px-4 py-2.5">माह</th>
                          <th className="px-4 py-2.5">स्थिति</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEAE0] bg-white dark:divide-[#24322E] dark:bg-[#111817]">
                        {report.activeAntardashas.map((ad) => (
                          <tr
                            key={`${ad.planet}-${ad.startDateLabel}`}
                            className={ad.status === 'active' ? 'bg-[#1A4A43]/8 dark:bg-[#E2B459]/12' : ''}
                          >
                            <td className="px-4 py-2.5 font-semibold">
                              {report.activeMahadasha.planet} – {ad.planet}
                            </td>
                            <td className="px-4 py-2.5 tabular-nums text-xs">
                              {ad.startDateLabel} – {ad.endDateLabel}
                            </td>
                            <td className="px-4 py-2.5 tabular-nums text-xs">{ad.months}</td>
                            <td className="px-4 py-2.5 text-xs font-semibold">
                              {ad.status === 'active' ? 'वर्तमान' : ad.status === 'past' ? 'बीत चुकी' : 'आगामी'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* All 9 Planets Vimshottari Mahadasha Timeline */}
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    सभी 9 ग्रहों की विंशोत्तरी महादशा (120 वर्षीय चक्र)
                  </h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {report.mahadashas.map((m) => {
                      const isActive = m.status === 'active';
                      return (
                        <article
                          key={`${m.planet}-${m.startYear}`}
                          className={`rounded-2xl border p-4 space-y-2 ${
                            isActive
                              ? 'border-[#1A4A43] bg-[#1A4A43]/6 dark:border-[#E2B459] dark:bg-[#E2B459]/10'
                              : 'border-[#EAE2D2] bg-white dark:border-[#24322E] dark:bg-[#111817]'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <h4 className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                              {m.planet} महादशा
                            </h4>
                            <span
                              className={`text-[11px] font-semibold ${
                                isActive
                                  ? 'text-[#1A4A43] dark:text-[#E2B459]'
                                  : m.status === 'past'
                                    ? 'text-[#7A8783]'
                                    : 'text-[#8C5A1E] dark:text-[#C8B88E]'
                              }`}
                            >
                              {isActive ? 'वर्तमान' : m.status === 'past' ? 'बीत चुकी' : 'आगामी'}
                            </span>
                          </div>
                          <p className="text-xs tabular-nums text-[#55635F] dark:text-[#9EB0AA]">
                            {m.startDateLabel} – {m.endDateLabel} ({m.years} वर्ष)
                          </p>
                          <p className="storybook-prose-hi text-xs leading-relaxed text-[#45534F] dark:text-[#C2CCC8]">
                            {m.phal}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </div>

                {/* All 9 Planets Position Table */}
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    नवग्रह स्थिति तालिका (निरयण लाहिड़ी)
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border border-[#EAE2D2] dark:border-[#24322E]">
                    <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#EAE2D2] bg-[#FAF5E9] text-xs font-semibold text-[#5A4C35] dark:border-[#24322E] dark:bg-[#1C241E] dark:text-[#D4C7A6]">
                          <th className="px-3 py-3">ग्रह</th>
                          <th className="px-3 py-3">वक्र</th>
                          <th className="px-3 py-3">राशि</th>
                          <th className="px-3 py-3">अंश (DMS)</th>
                          <th className="px-3 py-3">स्वामी</th>
                          <th className="px-3 py-3">भाव</th>
                          <th className="px-3 py-3">नक्षत्र / चरण</th>
                          <th className="px-3 py-3">अवस्था</th>
                          <th className="px-3 py-3">नवांश (D9)</th>
                          <th className="px-3 py-3">स्थिति</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEAE0] bg-white dark:divide-[#24322E] dark:bg-[#111817]">
                        {report.planets.map((p) => (
                          <tr key={p.key}>
                            <td className="px-3 py-3 font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                              {p.nameHi}
                            </td>
                            <td className="px-3 py-3 text-xs font-semibold text-[#C95B14]">
                              {p.isRetrograde ? 'व' : '—'}
                            </td>
                            <td className="px-3 py-3 text-[#3E4C48] dark:text-[#C8D2CE]">
                              {p.rashiName}
                            </td>
                            <td className="px-3 py-3 tabular-nums text-xs text-[#3E4C48] dark:text-[#C8D2CE]">
                              {p.dmsLabel}
                            </td>
                            <td className="px-3 py-3 text-xs text-[#3E4C48] dark:text-[#C8D2CE]">
                              {p.signLord}
                            </td>
                            <td className="px-3 py-3 tabular-nums text-[#3E4C48] dark:text-[#C8D2CE]">
                              {p.houseFromLagna}वाँ
                            </td>
                            <td className="px-3 py-3 text-xs text-[#3E4C48] dark:text-[#C8D2CE]">
                              {p.nakshatraName} ({p.nakshatraPada})
                            </td>
                            <td className="px-3 py-3 text-xs text-[#3E4C48] dark:text-[#C8D2CE]">
                              {p.awastha}
                            </td>
                            <td className="px-3 py-3 text-xs text-[#3E4C48] dark:text-[#C8D2CE]">
                              {p.navamsaRashiName}
                            </td>
                            <td
                              className={`px-3 py-3 font-semibold text-xs ${
                                p.dignity === 'उच्च' || p.dignity === 'स्वगृही'
                                  ? 'text-[#1A4A43] dark:text-[#E2B459]'
                                  : p.dignity === 'नीच'
                                    ? 'text-[#8C3B2B] dark:text-[#DF877D]'
                                    : 'text-[#55635F] dark:text-[#9EB0AA]'
                              }`}
                            >
                              {p.dignity}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Detailed Predictions, Mangal Dosh, Kaal Sarp & Yogas */}
            {reportTab === 'predictions' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {(
                    [
                      {title: 'स्वभाव एवं व्यक्तित्व', text: report.predictions.nature},
                      {title: 'शिक्षा एवं विद्या', text: report.predictions.education},
                      {title: 'करियर एवं आजीविका', text: report.predictions.career},
                      {title: 'धन एवं आर्थिक स्थिति', text: report.predictions.wealth},
                      {title: 'विवाह एवं पारिवारिक जीवन', text: report.predictions.marriage},
                      {title: 'स्वास्थ्य एवं जीवन-ऊर्जा', text: report.predictions.health},
                      {title: 'भाग्योदय वर्ष एवं समय', text: report.predictions.fortuneYears},
                      {title: 'वर्तमान समय का मार्गदर्शन', text: report.predictions.currentGuidance},
                    ] as const
                  ).map((item) => (
                    <article
                      key={item.title}
                      className="space-y-2 rounded-2xl border border-[#EAE2D2] bg-white p-5 dark:border-[#24322E] dark:bg-[#111817]"
                    >
                      <h3 className="font-display text-lg font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                        {item.title}
                      </h3>
                      <p className="storybook-prose-hi text-sm leading-relaxed text-[#3D4B47] dark:text-[#C5CFCC]">
                        {item.text}
                      </p>
                    </article>
                  ))}
                </div>

                {/* Dosha & Sade Sati Checks */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <article className="space-y-2.5 rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-5 dark:border-[#333B2E] dark:bg-[#1C241E]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#C95B14] dark:text-[#E2B459]">
                        मांगलिक विचार · {report.manglik.isManglik ? 'उपस्थित' : 'अमांगलिक'}
                      </p>
                      <span className="rounded-md bg-[#F5820D] px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
                        {report.manglik.percentage}%
                      </span>
                    </div>
                    <p className="storybook-prose-hi text-sm leading-relaxed text-[#4E4638] dark:text-[#C8C3B3]">
                      {report.manglik.summary}
                    </p>
                    <ul className="space-y-1 border-t border-[#E6DAC2] pt-2 text-xs text-[#5A4423] dark:border-[#333B2E] dark:text-[#C8B88E]">
                      {report.manglik.remedies.map((rem) => (
                        <li key={rem}>• {rem}</li>
                      ))}
                    </ul>
                  </article>

                  <article className="space-y-2.5 rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-5 dark:border-[#333B2E] dark:bg-[#1C241E]">
                    <p className="text-xs font-semibold text-[#C95B14] dark:text-[#E2B459]">
                      कालसर्प योग · {report.kaalSarp.present ? report.kaalSarp.typeNameHi : 'दोष मुक्त'}
                    </p>
                    <p className="storybook-prose-hi text-sm leading-relaxed text-[#4E4638] dark:text-[#C8C3B3]">
                      {report.kaalSarp.summary}
                    </p>
                    <ul className="space-y-1 border-t border-[#E6DAC2] pt-2 text-xs text-[#5A4423] dark:border-[#333B2E] dark:text-[#C8B88E]">
                      {report.kaalSarp.remedies.map((rem) => (
                        <li key={rem}>• {rem}</li>
                      ))}
                    </ul>
                  </article>

                  <article className="space-y-2.5 rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-5 dark:border-[#333B2E] dark:bg-[#1C241E]">
                    <p className="text-xs font-semibold text-[#C95B14] dark:text-[#E2B459]">
                      शनि गोचर · {report.sadeSati.phaseLabel}
                    </p>
                    <p className="storybook-prose-hi text-sm leading-relaxed text-[#4E4638] dark:text-[#C8C3B3]">
                      {report.sadeSati.summary}
                    </p>
                    <ul className="space-y-1 border-t border-[#E6DAC2] pt-2 text-xs text-[#5A4423] dark:border-[#333B2E] dark:text-[#C8B88E]">
                      {report.sadeSati.remedies.map((rem) => (
                        <li key={rem}>• {rem}</li>
                      ))}
                    </ul>
                  </article>
                </div>

                {/* Positive Yogas */}
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    कुंडली के प्रमुख शुभ योग
                  </h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {report.yogas.map((yoga) => (
                      <article
                        key={yoga.title}
                        className="rounded-2xl border border-[#DCE5DF] bg-[#F3F8F5] p-4 dark:border-[#243B34] dark:bg-[#14231F]"
                      >
                        <h4 className="font-display text-base font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                          {yoga.title}
                        </h4>
                        <p className="storybook-prose-hi mt-1 text-xs leading-relaxed text-[#3F514B] sm:text-sm dark:text-[#C2D0CB]">
                          {yoga.description}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: Gemstones, Rudraksha, Numerology, Divisional Charts, Friendship & Planet Profiles */}
            {reportTab === 'extras' && (
              <div className="space-y-10">
                {/* 3-Tier Gemstone Suggestions */}
                <div className="space-y-4">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    रत्न सुझाव (जीवन · शुभ · भाग्य रत्न)
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {report.gemstones.map((g) => (
                      <article
                        key={g.roleHi}
                        className="overflow-hidden rounded-2xl border border-[#EAE2D2] bg-white dark:border-[#24322E] dark:bg-[#111817]"
                      >
                        <div
                          className="px-4 py-2.5 text-center text-sm font-bold text-white"
                          style={{backgroundColor: g.accentHex}}
                        >
                          {g.roleHi}
                        </div>
                        <div
                          className="px-4 py-2 text-center text-sm font-bold text-[#17211F] dark:text-[#F0ECE2]"
                          style={{backgroundColor: `${g.accentHex}22`}}
                        >
                          {g.nameHi}
                        </div>
                        <div className="space-y-2 p-4 text-xs leading-relaxed text-[#3D4B47] dark:text-[#C5CFCC]">
                          <p><span className="font-semibold">आधार:</span> {g.houseBasisHi}</p>
                          <p>{g.description}</p>
                          <dl className="grid grid-cols-2 gap-1.5 border-t border-[#EFEAE0] pt-2 dark:border-[#24322E]">
                            <div><dt className="text-[#6E7C78]">वज़न</dt><dd className="font-semibold">{g.weight}</dd></div>
                            <div><dt className="text-[#6E7C78]">धातु</dt><dd className="font-semibold">{g.metal}</dd></div>
                            <div><dt className="text-[#6E7C78]">अंगुली</dt><dd className="font-semibold">{g.finger}</dd></div>
                            <div><dt className="text-[#6E7C78]">दिन</dt><dd className="font-semibold">{g.day}</dd></div>
                            <div className="col-span-2"><dt className="text-[#6E7C78]">उपरत्न</dt><dd className="font-semibold">{g.substitutes}</dd></div>
                          </dl>
                          <p className="rounded-lg bg-[#FFF5D8] p-2 font-semibold text-[#6B3E00]">
                            मंत्र: {g.mantra}
                          </p>
                          <p className="text-[11px] text-[#8C3B2B] dark:text-[#DF877D]">
                            सावधानी: {g.caution}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Rudraksha Report */}
                <div className="space-y-2 rounded-2xl border border-[#E8C5A0] bg-[#FFF8EE] p-6 text-center dark:border-[#493D2D] dark:bg-[#211C15]">
                  <p className="text-xs font-semibold text-[#C95B14] dark:text-[#E2B459]">रुद्राक्ष परामर्श रिपोर्ट</p>
                  <h3 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F4EEDB]">
                    {report.rudrakshaReport.comboTitle}
                  </h3>
                  <p className="text-sm font-bold text-[#C95B14] dark:text-[#F0D388]">
                    {report.rudrakshaReport.mantra}
                  </p>
                  <p className="mx-auto max-w-[60ch] text-sm leading-relaxed text-[#4E4638] dark:text-[#C8C3B3]">
                    {report.rudrakshaReport.summary}
                  </p>
                  <p className="mx-auto max-w-[60ch] text-xs font-medium text-[#5A4423] dark:text-[#E2B459]">
                    लाभ: {report.rudrakshaReport.benefits}
                  </p>
                </div>

                {/* Numerology Report */}
                <div className="space-y-4">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    अंक ज्योतिष (Numerology Report)
                  </h3>
                  <div className="grid grid-cols-3 gap-4 rounded-2xl border border-[#EAE2D2] bg-white p-5 text-center dark:border-[#24322E] dark:bg-[#111817]">
                    <div>
                      <p className="text-4xl font-bold tabular-nums text-[#2E9B5C] sm:text-5xl">
                        {report.numerology.destinyNumber}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#2E9B5C]">भाग्यांक</p>
                    </div>
                    <div>
                      <p className="text-4xl font-bold tabular-nums text-[#E6492D] sm:text-5xl">
                        {report.numerology.radicalNumber}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#E6492D]">मूलांक</p>
                    </div>
                    <div>
                      <p className="text-4xl font-bold tabular-nums text-[#1E6BC4] sm:text-5xl">
                        {report.numerology.nameNumber}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#1E6BC4]">नामांक</p>
                    </div>
                  </div>
                  <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-[#EAE2D2] bg-[#FAF5E9] p-5 text-sm sm:grid-cols-3 lg:grid-cols-4 dark:border-[#333B2E] dark:bg-[#1C241E]">
                    <div><dt className="text-xs text-[#6E5C3E]">स्वामी ग्रह</dt><dd className="font-semibold">{report.numerology.radicalRuler}</dd></div>
                    <div><dt className="text-xs text-[#6E5C3E]">मित्र अंक</dt><dd className="font-semibold tabular-nums">{report.numerology.friendlyNums}</dd></div>
                    <div><dt className="text-xs text-[#6E5C3E]">सम / अशुभ अंक</dt><dd className="font-semibold tabular-nums">{report.numerology.neutralNums} / {report.numerology.evilNums}</dd></div>
                    <div><dt className="text-xs text-[#6E5C3E]">शुभ वार</dt><dd className="font-semibold">{report.numerology.luckyDays}</dd></div>
                    <div><dt className="text-xs text-[#6E5C3E]">शुभ रंग</dt><dd className="font-semibold">{report.numerology.luckyColor}</dd></div>
                    <div><dt className="text-xs text-[#6E5C3E]">शुभ रत्न / उपरत्न</dt><dd className="font-semibold">{report.numerology.luckyStone} / {report.numerology.subStone}</dd></div>
                    <div><dt className="text-xs text-[#6E5C3E]">इष्ट देव</dt><dd className="font-semibold">{report.numerology.luckyGod}</dd></div>
                    <div><dt className="text-xs text-[#6E5C3E]">शुभ धातु</dt><dd className="font-semibold">{report.numerology.luckyMetal}</dd></div>
                    <div className="col-span-full border-t border-[#E6DAC2] pt-3 text-xs leading-relaxed text-[#4E4638] dark:border-[#333B2E] dark:text-[#C8C3B3]">
                      <p>{report.numerology.aboutText}</p>
                      <p className="mt-1"><strong>व्रत:</strong> {report.numerology.fastNote} &nbsp;|&nbsp; <strong>वास्तु:</strong> {report.numerology.vastuNote}</p>
                    </div>
                  </dl>
                </div>

                {/* Divisional Charts (Vargas) */}
                <div className="space-y-4">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    विभागीय चक्र (षोडशवर्ग — D2, D3, D4, D7, D10, D12)
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {report.divisionalCharts
                      .filter((c) => c.id !== 'D9')
                      .map((chart) => (
                        <KundliChartSvg
                          key={chart.id}
                          title={chart.titleHi}
                          subtitle={chart.significanceHi}
                          baseRashiIndex={chart.lagnaIndex}
                          planets={chart.planets}
                        />
                      ))}
                  </div>
                </div>

                {/* Composite Planetary Friendship (Five-Fold) */}
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    पंचधा ग्रह मैत्री चक्र (Five-Fold Friendship)
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border border-[#EAE2D2] dark:border-[#24322E]">
                    <table className="w-full min-w-[560px] border-collapse text-center text-xs">
                      <thead>
                        <tr className="bg-[#F5820D] text-white font-semibold">
                          <th className="px-3 py-2.5 text-left">ग्रह</th>
                          {report.friendship.planets.map((pl) => (
                            <th key={pl} className="px-2 py-2.5">{pl}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F7E8EA] bg-white dark:divide-[#24322E] dark:bg-[#111817]">
                        {report.friendship.planets.map((rowPl, i) => (
                          <tr key={rowPl} className={i % 2 === 1 ? 'bg-[#FDEEEF] dark:bg-[#1A1A1D]' : ''}>
                            <td className="px-3 py-2 text-left font-bold text-[#17211F] dark:text-[#F0ECE2]">{rowPl}</td>
                            {report.friendship.fiveFold[i].map((cell, j) => (
                              <td
                                key={`${rowPl}-${j}`}
                                className={`px-2 py-2 font-semibold ${
                                  cell === 'अधिमित्र' || cell === 'मित्र'
                                    ? 'text-[#1F7A4C]'
                                    : cell === 'अधिशत्रु' || cell === 'शत्रु'
                                      ? 'text-[#C93A2B]'
                                      : 'text-[#666B7A]'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Individual Planet Profiles (All 9 Planets) */}
                <div className="space-y-4">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    नवग्रह व्यक्तिगत प्रोफ़ाइल (सभी 9 ग्रह)
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {report.planetProfiles.map((pp) => (
                      <article
                        key={pp.key}
                        className="overflow-hidden rounded-2xl border border-[#EAE2D2] bg-white dark:border-[#24322E] dark:bg-[#111817]"
                      >
                        <div
                          className="flex items-center gap-3 px-4 py-3 text-white"
                          style={{backgroundColor: pp.accentHex}}
                        >
                          <span className="text-2xl font-bold leading-none">{pp.symbol}</span>
                          <div>
                            <h4 className="text-sm font-bold">{pp.nameHi} ({pp.englishName})</h4>
                            <p className="text-[11px] opacity-90">{pp.rashiName} · {pp.dmsLabel}</p>
                          </div>
                        </div>
                        <div className="space-y-2 p-4 text-xs leading-relaxed text-[#3D4B47] dark:text-[#C5CFCC]">
                          <p className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                            {pp.housePlacedName} · {pp.nakshatraLabel}
                          </p>
                          <p>{pp.houseInsight}</p>
                          <p className="rounded-lg bg-[#FAF5E9] p-2 font-semibold text-[#C95B14] dark:bg-[#1C241E] dark:text-[#E2B459]">
                            {pp.mantra}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: Past Life (Purva Janma / Ketu) & Simple Remedies */}
            {reportTab === 'pastlife' && (
              <div className="space-y-8">
                <section className="space-y-4 rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-6 sm:p-7 dark:border-[#333B2E] dark:bg-[#1C241E]">
                  <p className="text-xs font-semibold tracking-wide text-[#8C5A1E] dark:text-[#E2B459]">
                    पूर्व जन्म व कर्म-संस्कार चिंतन · केतु भाव {report.pastLife.ketuHouse} ({report.pastLife.ketuRashi} राशि)
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F4EEDB]">
                    {report.pastLife.title}
                  </h3>
                  <p className="storybook-prose-hi text-[15px] leading-relaxed text-[#463F33] dark:text-[#CEC8B6]">
                    {report.pastLife.insight}
                  </p>
                  <p className="storybook-prose-hi border-t border-[#E4D7BD] pt-3 text-sm leading-relaxed text-[#5A4423] dark:border-[#333B2E] dark:text-[#E2B459]">
                    <span className="font-semibold">इस जन्म का मुख्य कर्म-पाठ: </span>
                    {report.pastLife.lesson}
                  </p>
                </section>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <article className="rounded-2xl border border-[#EAE2D2] bg-white p-5 dark:border-[#24322E] dark:bg-[#111817]">
                    <h4 className="font-display text-base font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                      पूर्व पुण्य विश्लेषण (पंचम भाव)
                    </h4>
                    <p className="storybook-prose-hi mt-2 text-sm leading-relaxed text-[#45534F] dark:text-[#C2CCC8]">
                      {report.pastLife.fifthHouseNote}
                    </p>
                  </article>
                  <article className="rounded-2xl border border-[#EAE2D2] bg-white p-5 dark:border-[#24322E] dark:bg-[#111817]">
                    <h4 className="font-display text-base font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                      भाग्य एवं गुरु संस्कार (नवम भाव)
                    </h4>
                    <p className="storybook-prose-hi mt-2 text-sm leading-relaxed text-[#45534F] dark:text-[#C2CCC8]">
                      {report.pastLife.ninthHouseNote}
                    </p>
                  </article>
                </div>

                {/* Simple Remedies */}
                <section className="space-y-4">
                  <h3 className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    सरल वैदिक उपाय एवं जीवन सुझाव
                  </h3>
                  <ul className="space-y-2.5 rounded-2xl border border-[#EAE2D2] bg-white p-5 dark:border-[#24322E] dark:bg-[#111817]">
                    {report.remedies.map((rem, idx) => (
                      <li
                        key={`rem-${idx}`}
                        className="storybook-prose-hi flex items-start gap-3 text-sm leading-relaxed text-[#3D4B47] dark:text-[#C5CFCC]"
                      >
                        <span className="mt-0.5 text-xs font-semibold tabular-nums text-[#8C5A1E] dark:text-[#E2B459]">
                          {idx + 1}.
                        </span>
                        <span>{rem}</span>
                      </li>
                    ))}
                  </ul>

                  {onOpenBhakti && (
                    <button
                      type="button"
                      onClick={onOpenBhakti}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1A4A43] px-5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                    >
                      चालीसा, आदित्य स्तोत्र व मंत्र के लिए Bhakti टैब खोलें
                    </button>
                  )}
                </section>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Respectful Transparency Disclaimer */}
      <p className="text-center text-xs leading-relaxed text-[#6E7C78] dark:text-[#8E9E99]">
        नोट: यह जन्म कुंडली पारंपरिक वैदिक ज्योतिष एवं लाहिड़ी निरयण अयनांश के आधार पर आपके डिवाइस पर ऑफ़लाइन तैयार की जाती है। ग्रह अंश ~1° तक अनुमानित हैं। इसे आत्मचिंतन व आध्यात्मिक मार्गदर्शन के रूप में पढ़ें — किसी चिकित्सा, कानूनी या वित्तीय निर्णय हेतु विशेषज्ञ की सलाह अवश्य लें।
      </p>

      <AdUnit slot={ADSENSE_SLOTS.library} />

      {/* Royal Vedic Patrika PDF Preview Modal */}
      {showPdfPreview && report && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6"
          onClick={() => setShowPdfPreview(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Kundli PDF Preview"
        >
          <div
            className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EAE2D2] bg-[#F5820D] px-5 py-3.5 text-white">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">॥ श्री गणेशाय नमः ॥ — संपूर्ण जन्म पत्रिका प्रीव्यू</p>
                <p className="truncate text-[11px] text-[#FFF4D6]">
                  सभी 17 पृष्ठ · सभी 6 टैब शामिल ({report.name})
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={isExportingPdf || !pdfPreviewHtml}
                  onClick={() => void handleExportPdf('download')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-[#C95B14] cursor-pointer disabled:opacity-65 tabular-nums"
                >
                  {isExportingPdf ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileDown className="h-4 w-4" />
                  )}
                  <span>
                    {isExportingPdf
                      ? pdfProgress
                        ? `${pdfProgress.done}/${pdfProgress.total}`
                        : 'तैयार...'
                      : 'PDF डाउनलोड'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isExportingPdf || !pdfPreviewHtml}
                  onClick={() => void handleExportPdf('print')}
                  aria-label="प्रिंट करें"
                  className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white/15 px-3 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer disabled:opacity-50"
                >
                  <Printer className="h-4 w-4" />
                  <span>प्रिंट</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPdfPreview(false)}
                  aria-label="बंद करें"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            {readyPdf && (
              <PdfReadyBar
                pdf={readyPdf}
                title={`${report.name} की जन्म कुंडली`}
                onClose={() => setReadyPdf(null)}
                compact
              />
            )}
            {pdfPreviewHtml ? (
              <iframe
                ref={previewIframeRef}
                title="Kundli Patrika PDF Preview"
                srcDoc={pdfPreviewHtml}
                className="h-full w-full flex-1 bg-[#FFFBF0]"
              />
            ) : (
              <div className="flex flex-1 items-center justify-center gap-2 text-sm font-medium text-[#7C4710]">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>पत्रिका तैयार हो रही है...</span>
              </div>
            )}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
