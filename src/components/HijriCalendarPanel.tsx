import React, {useEffect, useMemo, useState} from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Moon,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import {ISLAMIC_ALLAH_LOGO_PATH} from '../data/islamicData';
import {
  calculateHijriDate,
  calculateSalahTimings,
  getIslamicEventsForDate,
  getIslamicEventsForMonth,
  GREGORIAN_MONTHS_HI,
  INDIA_CITIES,
  type IslamicEventItem,
  loadHijriDayOffset,
  loadSavedCityId,
  saveCityId,
  saveHijriDayOffset,
  URDU_VAAR_SHORT,
} from '../lib/hijri';

interface HijriCalendarPanelProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  compact?: boolean;
}

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const HijriCalendarPanel: React.FC<HijriCalendarPanelProps> = ({
  selectedDate,
  onSelectDate,
  compact = true,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const [cityId, setCityId] = useState<string>(() => loadSavedCityId());
  const [dayOffset, setDayOffset] = useState<number>(() => loadHijriDayOffset());
  const [showCalendar, setShowCalendar] = useState(true);
  const [detailModal, setDetailModal] = useState<{
    date: Date;
    events: IslamicEventItem[];
  } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setViewMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  }, [selectedDate]);

  useEffect(() => {
    if (!detailModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailModal]);

  const city = useMemo(
    () => INDIA_CITIES.find((c) => c.id === cityId) ?? INDIA_CITIES[0],
    [cityId]
  );

  const hijri = useMemo(
    () => calculateHijriDate(selectedDate, dayOffset),
    [selectedDate, dayOffset]
  );
  const salah = useMemo(() => calculateSalahTimings(selectedDate, city, true), [selectedDate, city]);
  const selectedEvents = useMemo(
    () => getIslamicEventsForDate(selectedDate, dayOffset),
    [selectedDate, dayOffset]
  );
  const monthHighlights = useMemo(
    () => getIslamicEventsForMonth(viewMonth.getFullYear(), viewMonth.getMonth(), dayOffset),
    [viewMonth, dayOffset]
  );

  const digitalTime = useMemo(() => {
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    const h12 = h % 12 === 0 ? 12 : h % 12;
    const period = h >= 12 ? 'PM' : 'AM';
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${period}`;
  }, [now]);

  const today = useMemo(
    () => new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    [now]
  );
  const isTodaySelected = isSameDay(selectedDate, today);

  const calendarCells = useMemo(() => {
    const y = viewMonth.getFullYear();
    const m = viewMonth.getMonth();
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const cells: Array<{
      dayNum: number;
      date: Date;
      hijriDay: number;
      kind: 'eid' | 'holy' | 'fast' | null;
      isFriday: boolean;
      events: IslamicEventItem[];
    } | null> = [];
    for (let i = 0; i < first; i++) cells.push(null);
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d);
      const h = calculateHijriDate(dt, dayOffset);
      const evs = getIslamicEventsForDate(dt, dayOffset).filter((e) => e.id !== 'jumuah-blessed');
      cells.push({
        dayNum: d,
        date: dt,
        hijriDay: h.day,
        kind: evs[0]?.kind ?? null,
        isFriday: dt.getDay() === 5,
        events: evs,
      });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [dayOffset, viewMonth]);

  const handleCityChange = (nextId: string) => {
    setCityId(nextId);
    saveCityId(nextId);
  };

  const handleOffsetChange = (delta: number) => {
    const next = Math.max(-2, Math.min(2, dayOffset + delta));
    setDayOffset(next);
    saveHijriDayOffset(next);
  };

  return (
    <aside
      aria-label="Hijri Calendar and Salah Timings"
      className="flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-sm dark:border-[#2A3631] dark:bg-[#17201E]"
    >
      {/* Top Emerald Islamic Header with Allah Crescent Logo */}
      <div className="border-b border-[#1E4740] bg-[#133833] p-5 text-[#F6F4EF]">
        <div className="flex items-center gap-4">
          <img
            src={ISLAMIC_ALLAH_LOGO_PATH}
            alt="Allah Islamic Emblem"
            className="h-[74px] w-[74px] shrink-0 rounded-full object-cover ring-2 ring-[#E2B459]/80 shadow-md sm:h-[82px] sm:w-[82px]"
          />
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-[11px] font-semibold tracking-wide text-[#E8C97E]">
              इस्लामी हिजरी कैलेंडर व नमाज़ वक़्त
            </p>
            <p className="font-display text-xl font-semibold tabular-nums tracking-tight text-white">
              {digitalTime}
            </p>
            <p className="text-xs font-medium text-[#DDEBE6]">
              {hijri.moonEmoji} {hijri.formattedHi}
            </p>
            <p className="text-[11px] text-[#C7DBD4]">
              {hijri.weekdayHi} · {hijri.gregorianLabelHi}
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-4 p-5">
        {/* Selected Hijri Date + City & Moon Sighting Adjustment */}
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EFE8DA] pb-3 dark:border-[#24322E]">
          <div>
            <p className="text-[11px] font-semibold text-[#55635F] dark:text-[#9EB0AA]">
              {isTodaySelected ? 'आज की हिजरी तारीख़' : 'चयनित तारीख़'}
            </p>
            <p className="font-display mt-0.5 text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              {hijri.day} {hijri.monthNameHi} {hijri.year}
              <span className="ml-2 text-sm font-medium text-[#1A4A43] dark:text-[#E2B459]" dir="rtl" lang="ar">
                {hijri.monthNameAr}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {!isTodaySelected && (
              <button
                type="button"
                onClick={() => {
                  const t = new Date();
                  onSelectDate(new Date(t.getFullYear(), t.getMonth(), t.getDate()));
                  setViewMonth(new Date(t.getFullYear(), t.getMonth(), 1));
                }}
                className="min-h-[32px] rounded-lg border border-[#D8CEB8] bg-[#FAF5E9] px-2.5 text-xs font-semibold text-[#1A4A43] cursor-pointer dark:border-[#34423C] dark:bg-[#1E2A25] dark:text-[#E2B459]"
              >
                आज
              </button>
            )}
            <div className="inline-flex items-center rounded-lg border border-[#DFD6C3] bg-[#FAF5E9] text-[10.5px] font-semibold text-[#45534F] dark:border-[#30403A] dark:bg-[#1D2824] dark:text-[#C5D1CC]">
              <button
                type="button"
                onClick={() => handleOffsetChange(-1)}
                aria-label="चाँद के हिसाब से एक दिन पीछे"
                className="px-2 py-1 hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
              >
                −1
              </button>
              <span className="tabular-nums px-1 text-[#1A4A43] dark:text-[#E2B459]" title="चाँद दिखने के अनुसार तारीख़ बदलें">
                {dayOffset === 0 ? 'चाँद' : `${dayOffset > 0 ? '+' : ''}${dayOffset}द`}
              </span>
              <button
                type="button"
                onClick={() => handleOffsetChange(1)}
                aria-label="चाँद के हिसाब से एक दिन आगे"
                className="px-2 py-1 hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
              >
                +1
              </button>
            </div>
          </div>
        </div>

        {/* Highlight Event Card */}
        {selectedEvents.length > 0 && (
          <div className="space-y-2">
            {selectedEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setDetailModal({date: selectedDate, events: selectedEvents})}
                className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                  ev.kind === 'eid'
                    ? 'border-[#E8CBA0] bg-[#FDF5E4] hover:bg-[#F9ECD0] dark:border-[#5E4725] dark:bg-[#2D2315]'
                    : 'border-[#C5DCD7] bg-[#F1F7F5] hover:bg-[#E4F0EC] dark:border-[#2C4742] dark:bg-[#182724]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block text-[10.5px] font-bold ${
                      ev.kind === 'eid'
                        ? 'text-[#9A4212] dark:text-[#F5C670]'
                        : 'text-[#1A4A43] dark:text-[#86C5BA]'
                    }`}
                  >
                    {ev.badgeLabel}
                  </span>
                  <p className="mt-0.5 text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    {ev.titleHi}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] text-[#4B5955] dark:text-[#B8C4BF]">
                    {ev.summaryHi}
                  </p>
                </div>
                <span className="shrink-0 self-center text-[11px] font-semibold text-[#1A4A43] underline underline-offset-2 dark:text-[#E2B459]">
                  विवरण
                </span>
              </button>
            ))}
          </div>
        )}

        {/* City Selector & Daily Salah Times */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
              <Clock className="h-3.5 w-3.5" />
              <span>नमाज़ के वक़्त</span>
            </span>
            <label className="inline-flex items-center gap-1 text-[11px] text-[#55635F] dark:text-[#9EB0AA]">
              <MapPin className="h-3 w-3 text-[#8C5A1E] dark:text-[#E2B459]" />
              <select
                value={cityId}
                onChange={(e) => handleCityChange(e.target.value)}
                aria-label="शहर चुनें"
                className="rounded-lg border border-[#DFD6C3] bg-white px-2 py-1 text-[11px] font-semibold text-[#17211F] focus:outline-none dark:border-[#30403A] dark:bg-[#121A18] dark:text-[#EAE6DC]"
              >
                {INDIA_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameHi}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <dl className="grid grid-cols-3 gap-2 text-center text-xs">
            {[
              {label: 'फ़ज्र', time: salah.fajr},
              {label: 'तुलू-ए-आफ़ताब', time: salah.sunrise, icon: Sunrise},
              {label: 'ज़ुहर', time: salah.dhuhr},
              {label: 'असर', time: salah.asr},
              {label: 'मग़रिब', time: salah.maghrib, icon: Sunset},
              {label: 'इशा', time: salah.isha, icon: Moon},
            ].map((item) => {
              const isNext =
                salah.nextPrayer?.nameHi === item.label ||
                (salah.nextPrayer?.nameHi.startsWith('फ़ज्र') && item.label === 'फ़ज्र');
              return (
                <div
                  key={item.label}
                  className={`rounded-xl px-2 py-2 border ${
                    isNext
                      ? 'border-[#1A4A43] bg-[#E8F3F0] dark:border-[#E2B459] dark:bg-[#23342E]'
                      : 'border-[#EFE8DA] bg-[#FAF7F0] dark:border-[#24322E] dark:bg-[#1D2724]'
                  }`}
                >
                  <dt className="truncate text-[10px] font-medium text-[#55635F] dark:text-[#9EB0AA]">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-[11.5px] font-bold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                    {item.time}
                  </dd>
                </div>
              );
            })}
          </dl>

          {salah.nextPrayer && (
            <p className="text-center text-[11px] font-medium text-[#1A4A43] dark:text-[#E2B459]">
              अगली नमाज़: <strong>{salah.nextPrayer.nameHi}</strong> ({salah.nextPrayer.time})
            </p>
          )}
        </div>

        {/* Monthly Hijri + Gregorian Calendar */}
        <div className="border-t border-[#EFE8DA] pt-3 dark:border-[#24322E]">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowCalendar((p) => !p)}
              className="text-xs font-semibold text-[#1A4A43] hover:underline cursor-pointer dark:text-[#E2B459]"
            >
              {GREGORIAN_MONTHS_HI[viewMonth.getMonth()]} {viewMonth.getFullYear()} · {hijri.monthNameHi}{' '}
              {hijri.year}
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setViewMonth((p) => new Date(p.getFullYear(), p.getMonth() - 1, 1))
                }
                aria-label="पिछला महीना"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5955] hover:bg-black/5 cursor-pointer dark:text-[#B8C4BF] dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setViewMonth((p) => new Date(p.getFullYear(), p.getMonth() + 1, 1))
                }
                aria-label="अगला महीना"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5955] hover:bg-black/5 cursor-pointer dark:text-[#B8C4BF] dark:hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showCalendar && (
            <div className="space-y-1">
              <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-[#6E7C78] dark:text-[#8E9E99]">
                {URDU_VAAR_SHORT.map((d) => (
                  <div key={d} className={`py-1 ${d === 'जुमा' ? 'text-[#1A4A43] dark:text-[#E2B459]' : ''}`}>
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center">
                {calendarCells.map((cell, idx) => {
                  if (!cell) return <div key={`e-${idx}`} className="h-9" />;
                  const selected = isSameDay(cell.date, selectedDate);
                  const isTodayCell = isSameDay(cell.date, today);
                  const isEid = cell.kind === 'eid';
                  const isEvent = cell.kind !== null;
                  return (
                    <button
                      key={`d-${cell.dayNum}`}
                      type="button"
                      onClick={() => {
                        onSelectDate(cell.date);
                        if (cell.events.length > 0) {
                          setDetailModal({date: cell.date, events: cell.events});
                        }
                      }}
                      className={`relative mx-auto flex h-10 w-full max-w-[44px] flex-col items-center justify-center rounded-lg tabular-nums transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                          : isEid
                            ? 'bg-[#FDF0D5] text-[#9A4212] ring-1 ring-[#E8C996] dark:bg-[#3A2B16] dark:text-[#F6C873]'
                            : isEvent
                              ? 'bg-[#E6F2EE] text-[#1A4A43] ring-1 ring-[#BDDAD1] dark:bg-[#1B312C] dark:text-[#86C5BA]'
                              : isTodayCell
                                ? 'ring-1 ring-[#1A4A43] text-[#1A4A43] dark:ring-[#E2B459] dark:text-[#E2B459]'
                                : cell.isFriday
                                  ? 'text-[#1A4A43] hover:bg-[#EFEAE0] dark:text-[#96D0C5] dark:hover:bg-white/10'
                                  : 'text-[#2B3935] hover:bg-[#EFEAE0] dark:text-[#C8D2CE] dark:hover:bg-white/10'
                      }`}
                    >
                      <span className="text-[11px] font-bold leading-none">{cell.dayNum}</span>
                      <span
                        className={`mt-0.5 text-[9px] leading-none ${
                          selected
                            ? 'text-[#E8C97E] dark:text-[#101615]/80'
                            : 'text-[#7C8A85] dark:text-[#8E9E99]'
                        }`}
                      >
                        {cell.hijriDay}
                      </span>
                    </button>
                  );
                })}
              </div>

              {monthHighlights.length > 0 && (
                <div className="mt-3 border-t border-[#EFE8DA] pt-2.5 dark:border-[#24322E]">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#55635F] dark:text-[#9EB0AA]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#1A4A43] dark:text-[#E2B459]" />
                    <span>इस माह के इस्लामी ख़ास दिन ({monthHighlights.length})</span>
                  </p>
                  <ul className="max-h-36 divide-y divide-[#EFE8DA] overflow-y-auto pr-0.5 dark:divide-[#24322E]">
                    {monthHighlights.map((entry) => {
                      const ev = entry.events[0];
                      return (
                        <li key={`${entry.day}-${ev.id}`}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectDate(entry.date);
                              setDetailModal({date: entry.date, events: entry.events});
                            }}
                            className="flex w-full items-center gap-2.5 py-2 text-left hover:bg-[#FAF5E9] cursor-pointer dark:hover:bg-white/5"
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#E6F2EE] text-xs font-bold tabular-nums text-[#1A4A43] dark:bg-[#1E332E] dark:text-[#E2B459]">
                              {entry.day}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-[#17211F] dark:text-[#EAE6DC]">
                                {ev.titleHi}
                              </span>
                              <span className="block truncate text-[10.5px] text-[#6E7C78] dark:text-[#8E9E99]">
                                {entry.hijri.day} {entry.hijri.monthNameHi} · {ev.badgeLabel}
                              </span>
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8E9E99]" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {!compact && (
          <p className="text-[11px] text-[#6E7C78] dark:text-[#8E9E99]">
            तहज्जुद (आख़िरी तिहाई रात) लगभग: <strong className="tabular-nums">{salah.tahajjudHint}</strong>
          </p>
        )}

        <p className="text-[10.5px] leading-snug text-[#6E7C78] dark:text-[#8E9E99]">
          * कराची (18° फ़ज्र/इशा, हनफ़ी असर) मानक पर आधारित ऑफ़लाइन नमाज़ समय। चाँद दिखने के हिसाब से ऊपर से −1/+1 दिन समायोजित करें।
        </p>
      </div>

      {/* Event Detail Modal */}
      {detailModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={() => setDetailModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="sheet-enter max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] p-5 shadow-2xl dark:border-[#2E3C37] dark:bg-[#17201E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE8DA] pb-3 dark:border-[#24322E]">
              <div>
                <p className="text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                  {calculateHijriDate(detailModal.date, dayOffset).formattedHi}
                </p>
                <p className="text-[11px] text-[#6E7C78] dark:text-[#9EB0AA]">
                  {calculateHijriDate(detailModal.date, dayOffset).gregorianLabelHi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                aria-label="बंद करें"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 hover:bg-black/10 cursor-pointer dark:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {detailModal.events.map((ev) => (
                <article key={ev.id} className="space-y-2.5">
                  <span className="text-[11px] font-bold text-[#8C5A1E] dark:text-[#E2B459]">
                    {ev.badgeLabel}
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    {ev.titleHi}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#32403C] dark:text-[#CFD7D3]">
                    {ev.summaryHi}
                  </p>
                  <p className="text-xs leading-relaxed text-[#4B5955] dark:text-[#B8C4BF]">
                    <strong className="text-[#1A4A43] dark:text-[#E2B459]">अहमियत: </strong>
                    {ev.significanceHi}
                  </p>
                  <div className="rounded-2xl bg-[#FAF5E9] p-3.5 text-xs leading-relaxed text-[#3B4945] dark:bg-[#1E2A25] dark:text-[#D3DDD9]">
                    <strong className="text-[#8C5A1E] dark:text-[#E2B459]">मुस्तहब आमाल: </strong>
                    {ev.recommendedActsHi}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
