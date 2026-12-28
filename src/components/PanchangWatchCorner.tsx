import React, {useEffect, useMemo, useState} from 'react';
import {CalendarDays, ChevronLeft, ChevronRight, Sparkles, Sunrise, Sunset, X} from 'lucide-react';
import {
  type FestivalItem,
  type FestivalKind,
  getEventsForDate,
  getMajorEventsForMonth,
  getPrimaryHighlightKind,
} from '../data/festivalsData';
import {
  HINDI_MONTHS_GREGORIAN,
  HINDI_VAAR_SHORT,
  calculateHindiPanchang,
} from '../lib/panchang';

interface PanchangWatchCornerProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const PanchangWatchCorner: React.FC<PanchangWatchCornerProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const [showCalendar, setShowCalendar] = useState(true);
  const [detailModal, setDetailModal] = useState<{
    date: Date;
    events: FestivalItem[];
  } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Close festival detail sheet on Escape
  useEffect(() => {
    if (!detailModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailModal]);

  // Sync calendar month if user changes date externally (e.g. from Suvichar arrows)
  useEffect(() => {
    setViewMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  }, [selectedDate]);

  const panchang = useMemo(() => calculateHindiPanchang(selectedDate), [selectedDate]);
  const selectedEvents = useMemo(
    () => getEventsForDate(selectedDate, panchang),
    [selectedDate, panchang]
  );

  // Precompute festival/holiday/vrat highlights for every day in viewMonth
  const monthDayMeta = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const map = new Map<number, {events: FestivalItem[]; primaryKind: FestivalKind | null}>();
    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      const cellPanchang = calculateHindiPanchang(cellDate);
      const events = getEventsForDate(cellDate, cellPanchang);
      map.set(d, {events, primaryKind: getPrimaryHighlightKind(events)});
    }
    return map;
  }, [viewMonth]);

  const monthHighlights = useMemo(
    () => getMajorEventsForMonth(viewMonth.getFullYear(), viewMonth.getMonth(), calculateHindiPanchang),
    [viewMonth]
  );

  // Traditional Analog Watch hand angles
  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours();
  const secAngle = seconds * 6;
  const minAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = (hours % 12) * 30 + minutes * 0.5;

  const digitalTime = useMemo(() => {
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    const period = hours >= 12 ? 'PM' : 'AM';
    return `${String(h12).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} ${period}`;
  }, [hours, minutes, seconds]);

  const today = useMemo(
    () => new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    [now.getFullYear(), now.getMonth(), now.getDate()]
  );
  const isTodaySelected = isSameDay(selectedDate, today);

  // Calendar grid (Sun–Sat)
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewMonth]);

  const handlePrevMonth = () => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleGoToday = () => {
    const t = new Date();
    onSelectDate(new Date(t.getFullYear(), t.getMonth(), t.getDate()));
    setViewMonth(new Date(t.getFullYear(), t.getMonth(), 1));
  };

  return (
    <aside
      aria-label="Traditional watch, calendar and Hindi Panchang"
      className="flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-sm dark:border-[#2A3631] dark:bg-[#17201E]"
    >
      {/* Top Heritage Header with Traditional Analog Watch */}
      <div className="border-b border-[#EAE2D2] bg-[#FAF5E9] p-5 dark:border-[#26322D] dark:bg-[#1C2521]">
        <div className="flex items-center gap-4">
          {/* Traditional Brass-Rim Analog Watch */}
          <div className="shrink-0" aria-label={`Live analog clock showing ${digitalTime}`}>
            <svg
              viewBox="0 0 120 120"
              className="h-[88px] w-[88px] drop-shadow-xs sm:h-[94px] sm:w-[94px]"
              role="img"
              aria-hidden="true"
            >
              {/* Outer antique brass bezel */}
              <circle cx="60" cy="60" r="57" fill="#A68240" />
              <circle cx="60" cy="60" r="53.5" fill="#D4B574" />
              <circle cx="60" cy="60" r="50.5" fill="#FFFDF7" stroke="#8C6B2E" strokeWidth="1" />

              {/* Subtle inner heritage ring */}
              <circle
                cx="60"
                cy="60"
                r="42"
                fill="none"
                stroke="#DFD2B5"
                strokeWidth="0.7"
              />

              {/* 12 hour markers */}
              {Array.from({length: 12}).map((_, idx) => {
                const angle = (idx * 30 * Math.PI) / 180;
                const isCardinal = idx % 3 === 0;
                const rOuter = 48.5;
                const rInner = isCardinal ? 43.5 : 44.5;
                return (
                  <line
                    key={idx}
                    x1={60 + rInner * Math.sin(angle)}
                    y1={60 - rInner * Math.cos(angle)}
                    x2={60 + rOuter * Math.sin(angle)}
                    y2={60 - rOuter * Math.cos(angle)}
                    stroke={isCardinal ? '#6B4E1B' : '#9B8251'}
                    strokeWidth={isCardinal ? 2 : 1.1}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Devanagari Cardinal Numerals */}
              <text
                x="60"
                y="26"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#3E2E14"
              >
                १२
              </text>
              <text
                x="93"
                y="63.5"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#3E2E14"
              >
                ३
              </text>
              <text
                x="60"
                y="100"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#3E2E14"
              >
                ६
              </text>
              <text
                x="27"
                y="63.5"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#3E2E14"
              >
                ९
              </text>

              {/* Hour Hand */}
              <g transform={`rotate(${hourAngle} 60 60)`}>
                <line
                  x1="60"
                  y1="66"
                  x2="60"
                  y2="35"
                  stroke="#1B2A27"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
              </g>

              {/* Minute Hand */}
              <g transform={`rotate(${minAngle} 60 60)`}>
                <line
                  x1="60"
                  y1="68"
                  x2="60"
                  y2="24"
                  stroke="#1A4A43"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </g>

              {/* Second Hand */}
              <g transform={`rotate(${secAngle} 60 60)`}>
                <line
                  x1="60"
                  y1="72"
                  x2="60"
                  y2="20"
                  stroke="#9C3826"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </g>

              {/* Brass Center Pin */}
              <circle cx="60" cy="60" r="3.6" fill="#8C6B2E" />
              <circle cx="60" cy="60" r="1.5" fill="#FFFDF7" />
            </svg>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-[11px] font-semibold tracking-wide text-[#8C5A1E] dark:text-[#E2B459]">
              दैनिक पंचांग एवं समय
            </p>
            <p className="font-display text-xl font-semibold tabular-nums tracking-tight text-[#17211F] dark:text-[#F0ECE2]">
              {digitalTime}
            </p>
            <p className="text-xs font-medium text-[#4A5854] dark:text-[#B8C4BF]">
              {panchang.vaar}, {panchang.gregorianLabel}
            </p>
            <p className="text-[11px] tabular-nums text-[#7C5220] dark:text-[#E2B459]/90">
              विक्रम संवत {panchang.vikramSamvat} · {panchang.maas} {panchang.paksha}
            </p>
          </div>
        </div>
      </div>

      {/* Hindi Panchang Readout */}
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3 border-b border-[#EFE8DA] pb-3 dark:border-[#24322E]">
          <div>
            <p className="text-[11px] font-semibold text-[#55635F] dark:text-[#9EB0AA]">
              {isTodaySelected ? 'आज की तिथि' : 'चयनित तिथि'}
            </p>
            <p className="font-display mt-0.5 text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              <span aria-hidden="true" className="mr-1.5">
                {panchang.moonEmoji}
              </span>
              {panchang.maas} {panchang.paksha}, {panchang.tithi}
            </p>
            {panchang.specialNote && selectedEvents.length === 0 && (
              <p className="mt-0.5 text-xs font-semibold text-[#8C3B2B] dark:text-[#E2B459]">
                विशेष: {panchang.specialNote}
              </p>
            )}
          </div>

          {!isTodaySelected && (
            <button
              type="button"
              onClick={handleGoToday}
              className="min-h-[34px] shrink-0 whitespace-nowrap rounded-lg border border-[#D8CEB8] bg-[#FAF5E9] px-3 text-xs font-semibold text-[#1A4A43] cursor-pointer dark:border-[#34423C] dark:bg-[#1E2A25] dark:text-[#E2B459]"
            >
              आज
            </button>
          )}
        </div>

        {/* Selected Date Festival / Holiday / Vrat Highlight Card */}
        {selectedEvents.length > 0 && (
          <div className="space-y-2">
            {selectedEvents.map((ev) => {
              const isHoliday = ev.kind === 'holiday';
              const isTyohar = ev.kind === 'tyohar';
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setDetailModal({date: selectedDate, events: selectedEvents})}
                  className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                    isHoliday
                      ? 'border-[#E6B8B3] bg-[#FDF1EF] hover:bg-[#FAE4E0] dark:border-[#5C2D2B] dark:bg-[#2F1B1A] dark:hover:bg-[#3A2221]'
                      : isTyohar
                        ? 'border-[#E8CBA0] bg-[#FDF5E4] hover:bg-[#F9ECD0] dark:border-[#5E4725] dark:bg-[#2D2315] dark:hover:bg-[#382C1B]'
                        : 'border-[#C5DCD7] bg-[#F1F7F5] hover:bg-[#E4F0EC] dark:border-[#2C4742] dark:bg-[#182724] dark:hover:bg-[#1F322E]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block text-[10.5px] font-bold tracking-wide ${
                        isHoliday
                          ? 'text-[#9E2A2B] dark:text-[#F4978E]'
                          : isTyohar
                            ? 'text-[#9A4212] dark:text-[#F5C670]'
                            : 'text-[#1A4A43] dark:text-[#86C5BA]'
                      }`}
                    >
                      {ev.badgeLabel}
                    </span>
                    <p className="mt-0.5 text-sm font-semibold leading-snug text-[#17211F] dark:text-[#F0ECE2]">
                      {ev.titleHi}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-[#4B5955] dark:text-[#B8C4BF]">
                      {ev.summaryHi}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 self-center text-[11px] font-semibold underline underline-offset-2 ${
                      isHoliday
                        ? 'text-[#9E2A2B] dark:text-[#F4978E]'
                        : isTyohar
                          ? 'text-[#9A4212] dark:text-[#F5C670]'
                          : 'text-[#1A4A43] dark:text-[#86C5BA]'
                    }`}
                  >
                    विवरण
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Hairline Key-Value Panchang Grid */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
          <div>
            <dt className="text-[#6E7C78] dark:text-[#8E9E99]">नक्षत्र</dt>
            <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#EAE6DC]">
              {panchang.nakshatra}
            </dd>
          </div>
          <div>
            <dt className="text-[#6E7C78] dark:text-[#8E9E99]">योग</dt>
            <dd className="mt-0.5 font-semibold text-[#17211F] dark:text-[#EAE6DC]">
              {panchang.yoga}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-[#6E7C78] dark:text-[#8E9E99]">
              <Sunrise className="h-3.5 w-3.5 text-[#B47A29]" />
              <span>सूर्योदय</span>
            </dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-[#17211F] dark:text-[#EAE6DC]">
              {panchang.sunrise}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-[#6E7C78] dark:text-[#8E9E99]">
              <Sunset className="h-3.5 w-3.5 text-[#9C3826]" />
              <span>सूर्यास्त</span>
            </dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-[#17211F] dark:text-[#EAE6DC]">
              {panchang.sunset}
            </dd>
          </div>
          <div className="col-span-2 border-t border-[#EFE8DA] pt-2 dark:border-[#24322E]">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#6E7C78] dark:text-[#8E9E99]">राहुकाल</dt>
              <dd className="font-semibold tabular-nums text-[#8C3B2B] dark:text-[#E2B459]">
                {panchang.rahukaal}
              </dd>
            </div>
          </div>
        </dl>

        {/* Compact Interactive Calendar */}
        <div className="border-t border-[#EFE8DA] pt-3 dark:border-[#24322E]">
          <div className="mb-2.5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowCalendar((prev) => !prev)}
              className="text-xs font-semibold text-[#1A4A43] hover:underline cursor-pointer dark:text-[#E2B459]"
            >
              {HINDI_MONTHS_GREGORIAN[viewMonth.getMonth()]} {viewMonth.getFullYear()}
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5955] hover:bg-black/5 cursor-pointer dark:text-[#B8C4BF] dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5955] hover:bg-black/5 cursor-pointer dark:text-[#B8C4BF] dark:hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showCalendar && (
            <div className="space-y-1">
              <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-[#6E7C78] dark:text-[#8E9E99]">
                {HINDI_VAAR_SHORT.map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center">
                {calendarDays.map((dayNum, idx) => {
                  if (dayNum === null) {
                    return <div key={`empty-${idx}`} className="h-8" />;
                  }
                  const cellDate = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), dayNum);
                  const isSelected = isSameDay(cellDate, selectedDate);
                  const isTodayCell = isSameDay(cellDate, today);
                  const meta = monthDayMeta.get(dayNum);
                  const kind = meta?.primaryKind ?? null;
                  const eventTooltip = meta?.events.map((e) => e.titleHi).join(', ');
                  const isHoliday = kind === 'holiday';
                  const isTyohar = kind === 'tyohar';
                  const isVrat = kind === 'vrat';
                  return (
                    <button
                      key={`d-${dayNum}`}
                      type="button"
                      title={eventTooltip || undefined}
                      onClick={() => {
                        onSelectDate(cellDate);
                        if (meta && meta.events.length > 0) {
                          setDetailModal({date: cellDate, events: meta.events});
                        }
                      }}
                      aria-label={`${dayNum} ${HINDI_MONTHS_GREGORIAN[viewMonth.getMonth()]} ${viewMonth.getFullYear()}${eventTooltip ? ` — ${eventTooltip}` : ''}`}
                      aria-pressed={isSelected}
                      className={`relative mx-auto flex h-9 w-9 flex-col items-center justify-center rounded-lg text-xs tabular-nums transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#1A4A43] font-bold text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                          : isHoliday
                            ? 'bg-[#FDE9E6] font-bold text-[#9E2A2B] ring-1 ring-[#E9BEB8] hover:bg-[#FAD6D0] dark:bg-[#3B1E1D] dark:text-[#F4978E] dark:ring-[#6B3533]'
                            : isTyohar
                              ? 'bg-[#FDF0D5] font-bold text-[#9A4212] ring-1 ring-[#E8C996] hover:bg-[#F9E3B8] dark:bg-[#3A2B16] dark:text-[#F6C873] dark:ring-[#6B5028]'
                              : isTodayCell
                                ? 'font-semibold text-[#1A4A43] ring-1 ring-[#1A4A43] dark:text-[#E2B459] dark:ring-[#E2B459]'
                                : 'font-medium text-[#2B3935] hover:bg-[#EFEAE0] dark:text-[#C8D2CE] dark:hover:bg-white/10'
                      }`}
                    >
                      <span className="leading-none">{dayNum}</span>
                      {(isHoliday || isTyohar || isVrat) && (
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 h-1 w-1 rounded-full ${
                            isSelected
                              ? 'bg-[#F6F4EF] dark:bg-[#101615]'
                              : isHoliday
                                ? 'bg-[#B3261E] dark:bg-[#F4978E]'
                                : isTyohar
                                  ? 'bg-[#C85A17] dark:bg-[#F6C873]'
                                  : 'bg-[#1A6B60] dark:bg-[#7CC4B8]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Compact Highlight Legend */}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 pt-2 text-[10.5px] font-medium text-[#55635F] dark:text-[#9EB0AA]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#C85A17] dark:bg-[#F6C873]" />
                  त्योहार
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#B3261E] dark:bg-[#F4978E]" />
                  अवकाश
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#1A6B60] dark:bg-[#7CC4B8]" />
                  व्रत / तिथि
                </span>
              </div>

              {/* This Month's Major Festivals & Holidays List */}
              {monthHighlights.length > 0 && (
                <div className="mt-3 border-t border-[#EFE8DA] pt-3 dark:border-[#24322E]">
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#55635F] dark:text-[#9EB0AA]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#9A4212] dark:text-[#E2B459]" />
                    <span>इस माह के त्योहार व अवकाश ({monthHighlights.length})</span>
                  </p>
                  <ul className="max-h-40 divide-y divide-[#EFE8DA] overflow-y-auto pr-0.5 dark:divide-[#24322E]">
                    {monthHighlights.map((entry) => {
                      const primary = entry.events[0];
                      const isHol = entry.primaryKind === 'holiday';
                      return (
                        <li key={`${entry.day}-${primary.id}`}>
                          <button
                            type="button"
                            onClick={() => {
                              const fullEvents = getEventsForDate(
                                entry.date,
                                calculateHindiPanchang(entry.date)
                              );
                              onSelectDate(entry.date);
                              setDetailModal({date: entry.date, events: fullEvents});
                            }}
                            className="flex w-full items-center gap-2.5 py-2 text-left transition-colors hover:bg-[#FAF5E9] cursor-pointer dark:hover:bg-white/5"
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums ${
                                isHol
                                  ? 'bg-[#FDE9E6] text-[#9E2A2B] dark:bg-[#3B1E1D] dark:text-[#F4978E]'
                                  : 'bg-[#FDF0D5] text-[#9A4212] dark:bg-[#3A2B16] dark:text-[#F6C873]'
                              }`}
                            >
                              {entry.day}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-[#17211F] dark:text-[#EAE6DC]">
                                {primary.titleHi}
                              </span>
                              <span className="block truncate text-[10.5px] text-[#6E7C78] dark:text-[#8E9E99]">
                                {primary.badgeLabel}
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

        <p className="text-[10.5px] leading-snug text-[#6E7C78] dark:text-[#8E9E99]">
          * उज्जैन (IST) मानक पर आधारित अनुमानित दृक पंचांग। रंगीन तारीख पर टैप कर त्योहार या अवकाश का पूरा विवरण देखें।
        </p>
      </div>

      {/* Festival & Holiday Details Sheet */}
      {detailModal && (() => {
        const mp = calculateHindiPanchang(detailModal.date);
        return (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
            onClick={() => setDetailModal(null)}
            role="dialog"
            aria-modal="true"
            aria-label="त्योहार व अवकाश विवरण"
          >
            <div
              className="sheet-enter relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] p-5 shadow-2xl sm:p-6 dark:border-[#2E3C37] dark:bg-[#17201E]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#EFE8DA] pb-3.5 dark:border-[#24322E]">
                <div className="space-y-0.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{mp.vaar}, {mp.gregorianLabel}</span>
                  </p>
                  <p className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
                    विक्रम संवत {mp.vikramSamvat} · {mp.maas} {mp.paksha}, {mp.tithi}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailModal(null)}
                  aria-label="बंद करें"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-[#3B4945] transition-colors hover:bg-black/10 cursor-pointer dark:bg-white/10 dark:text-[#EAE6DC] dark:hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-5">
                {detailModal.events.map((ev, index) => {
                  const isHoliday = ev.kind === 'holiday';
                  const isTyohar = ev.kind === 'tyohar';
                  return (
                    <article
                      key={ev.id}
                      className={index > 0 ? 'border-t border-[#EFE8DA] pt-4 dark:border-[#24322E]' : ''}
                    >
                      <span
                        className={`inline-block text-[11px] font-bold tracking-wide ${
                          isHoliday
                            ? 'text-[#9E2A2B] dark:text-[#F4978E]'
                            : isTyohar
                              ? 'text-[#9A4212] dark:text-[#F6C873]'
                              : 'text-[#1A4A43] dark:text-[#86C5BA]'
                        }`}
                      >
                        {ev.badgeLabel}
                      </span>
                      <h3 className="font-display mt-1 text-2xl font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
                        {ev.titleHi}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#6E7C78] dark:text-[#8E9E99]">
                        {ev.titleEn}
                      </p>

                      <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#32403C] dark:text-[#CFD7D3]">
                        <div>
                          <p className="text-xs font-bold text-[#1A4A43] dark:text-[#E2B459]">
                            परिचय
                          </p>
                          <p className="mt-1">{ev.summaryHi}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#1A4A43] dark:text-[#E2B459]">
                            महत्व
                          </p>
                          <p className="mt-1">{ev.significanceHi}</p>
                        </div>
                        {ev.ritualsHi && (
                          <div className="rounded-2xl bg-[#FAF5E9] p-3.5 dark:bg-[#1E2A25]">
                            <p className="text-xs font-bold text-[#8C5A1E] dark:text-[#E2B459]">
                              पूजा विधि / परंपरा
                            </p>
                            <p className="mt-1 text-[13.5px] leading-relaxed text-[#3B4945] dark:text-[#D3DDD9]">
                              {ev.ritualsHi}
                            </p>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-5 flex justify-end border-t border-[#EFE8DA] pt-3.5 dark:border-[#24322E]">
                <button
                  type="button"
                  onClick={() => setDetailModal(null)}
                  className="min-h-[42px] rounded-xl bg-[#1A4A43] px-5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474]"
                >
                  बंद करें
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </aside>
  );
};
