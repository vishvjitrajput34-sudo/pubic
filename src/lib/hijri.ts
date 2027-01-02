export interface HijriDateInfo {
  day: number;
  month: number; // 1-12
  year: number;
  monthNameAr: string;
  monthNameHi: string;
  monthNameEn: string;
  weekdayHi: string;
  weekdayAr: string;
  formattedHi: string;
  formattedEn: string;
  gregorianLabelHi: string;
  moonEmoji: string;
  isSacredMonth: boolean;
}

export interface IslamicEventItem {
  id: string;
  hijriMonth: number;
  hijriDay: number;
  titleHi: string;
  titleEn: string;
  kind: 'eid' | 'holy' | 'fast';
  badgeLabel: string;
  summaryHi: string;
  significanceHi: string;
  recommendedActsHi: string;
}

export interface CityCoords {
  id: string;
  nameHi: string;
  nameEn: string;
  lat: number;
  lng: number;
  tzOffset: number; // hours, IST = 5.5
}

export interface SalahTimings {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  tahajjudHint: string;
  nextPrayer: {nameHi: string; nameEn: string; time: string; inMinutes: number} | null;
}

export const HIJRI_MONTHS: ReadonlyArray<{
  num: number;
  hi: string;
  en: string;
  ar: string;
  sacred?: boolean;
}> = [
  {num: 1, hi: 'मुहर्रम', en: 'Muharram', ar: 'مُحَرَّم', sacred: true},
  {num: 2, hi: 'सफ़र', en: 'Safar', ar: 'صَفَر'},
  {num: 3, hi: 'रबीउल अव्वल', en: 'Rabi al-Awwal', ar: 'رَبِيع الأَوَّل'},
  {num: 4, hi: 'रबीउल आख़िर', en: 'Rabi al-Thani', ar: 'رَبِيع الآخِر'},
  {num: 5, hi: 'जुमादुल अव्वल', en: 'Jumada al-Awwal', ar: 'جُمَادَى الأُولَى'},
  {num: 6, hi: 'जुमादुल आख़िर', en: 'Jumada al-Thani', ar: 'جُمَادَى الآخِرَة'},
  {num: 7, hi: 'रजब', en: 'Rajab', ar: 'رَجَب', sacred: true},
  {num: 8, hi: 'शाबान', en: 'Shaban', ar: 'شَعْبَان'},
  {num: 9, hi: 'रमज़ान मुबारक', en: 'Ramadan', ar: 'رَمَضَان'},
  {num: 10, hi: 'शव्वाल', en: 'Shawwal', ar: 'شَوَّال'},
  {num: 11, hi: 'ज़िलक़ादा', en: 'Dhu al-Qadah', ar: 'ذُو القَعْدَة', sacred: true},
  {num: 12, hi: 'ज़िलहिज्जा', en: 'Dhu al-Hijjah', ar: 'ذُو الحِجَّة', sacred: true},
];

export const ISLAMIC_WEEKDAYS_HI = [
  'इतवार (यौमुल अहद)',
  'पीर (यौमुल इस्नैन)',
  'मंगल (यौमुस सुलासा)',
  'बुध (यौमुल अरबिआ)',
  'जुमेरात (यौमुल ख़मीस)',
  'जुमा (यौमुल जुमुआ)',
  'हफ़्ता (यौमुस सब्त)',
] as const;

export const ISLAMIC_WEEKDAYS_AR = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const;

export const URDU_VAAR_SHORT = ['इत', 'पीर', 'मं', 'बुध', 'जुमे', 'जुमा', 'हफ़्ता'] as const;

export const GREGORIAN_MONTHS_HI = [
  'जनवरी',
  'फ़रवरी',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुलाई',
  'अगस्त',
  'सितंबर',
  'अक्तूबर',
  'नवंबर',
  'दिसंबर',
] as const;

export const ISLAMIC_EVENTS: IslamicEventItem[] = [
  {
    id: 'islamic-new-year',
    hijriMonth: 1,
    hijriDay: 1,
    titleHi: 'इस्लामी नया साल (यौमुल हिजरत)',
    titleEn: 'Islamic New Year',
    kind: 'holy',
    badgeLabel: 'इस्लामी नववर्ष',
    summaryHi: 'मुहर्रम की पहली तारीख़ से हिजरी कैलेंडर का नया वर्ष आरंभ होता है।',
    significanceHi: 'यह नबी करीम (स.अ.व.) और सहाबा की मक्का से मदीना हिजरत की याद दिलाता है।',
    recommendedActsHi: 'शुक्र, नेक इरादे, दुआ और ज़रूरतमंदों की मदद से नए वर्ष की शुरुआत करें।',
  },
  {
    id: 'ashura',
    hijriMonth: 1,
    hijriDay: 10,
    titleHi: 'यौमे आशूरा (10 मुहर्रम)',
    titleEn: 'Day of Ashura',
    kind: 'fast',
    badgeLabel: 'रोज़ा व यादगार दिन',
    summaryHi: 'मुहर्रम की दसवीं तारीख़ इस्लामी इतिहास में अत्यंत महत्वपूर्ण दिन है।',
    significanceHi: 'इस दिन हज़रत मूसा (अ.स.) को निजात मिली और कर्बला में हज़रत इमाम हुसैन (र.अ.) की अज़ीम क़ुर्बानी हुई।',
    recommendedActsHi: '9 और 10 (या 10 और 11) मुहर्रम का रोज़ा रखें, दरूद व क़ुरआन की तिलावत और सदक़ा करें।',
  },
  {
    id: 'milad-un-nabi',
    hijriMonth: 3,
    hijriDay: 12,
    titleHi: 'ईद मीलाद-उन-नबी (रबीउल अव्वल)',
    titleEn: 'Eid Milad-un-Nabi',
    kind: 'holy',
    badgeLabel: 'मुबारक दिन',
    summaryHi: 'पैग़म्बर हज़रत मुहम्मद मुस्तफ़ा (स.अ.व.) की सीरत और रहमत की याद का दिन।',
    significanceHi: 'यह दिन पूरी इंसानियत के लिए दया, सच्चाई, भाईचारे और न्याय के पैग़ाम को याद करने का अवसर है।',
    recommendedActsHi: 'दरूद शरीफ़ पढ़ें, सीरत-उन-नबी का अध्ययन करें और ग़रीबों को खाना खिलाएँ।',
  },
  {
    id: 'shab-e-miraj',
    hijriMonth: 7,
    hijriDay: 27,
    titleHi: 'शब-ए-मेराज',
    titleEn: 'Shab-e-Miraj',
    kind: 'holy',
    badgeLabel: 'मुबारक रात',
    summaryHi: 'रजब की 27वीं रात इस्रा और मेराज की वाक़िए की याद दिलाती है।',
    significanceHi: 'इसी मुबारक सफ़र में पाँच वक़्त की फ़र्ज़ नमाज़ का तोहफ़ा उम्मत को अता फ़रमाया गया।',
    recommendedActsHi: 'पाँच वक़्त की नमाज़ की पाबंदी का अहद करें, दुआ, तौबा और नफ़्ल इबादत करें।',
  },
  {
    id: 'shab-e-barat',
    hijriMonth: 8,
    hijriDay: 15,
    titleHi: 'शब-ए-बरात (15 शाबान)',
    titleEn: 'Shab-e-Barat',
    kind: 'holy',
    badgeLabel: 'मग़फ़िरत की रात',
    summaryHi: 'शाबान के पंद्रहवें दिन की रात दुआ और तौबा की रात मानी जाती है।',
    significanceHi: 'रमज़ान की तैयारी का पैग़ाम देती है और दिल को बुराई व रंजिश से साफ़ करने की सीख देती है।',
    recommendedActsHi: 'ख़ास तौर पर अपने लिए, परिवार और पूरी इंसानियत के लिए मग़फ़िरत की दुआ करें और दिल से माफ़ करें।',
  },
  {
    id: 'ramadan-start',
    hijriMonth: 9,
    hijriDay: 1,
    titleHi: 'रमज़ान मुबारक आरंभ',
    titleEn: 'Start of Ramadan',
    kind: 'fast',
    badgeLabel: 'रमज़ान · रोज़ा',
    summaryHi: 'फ़ज़्र से मग़रिब तक रोज़ा, तिलावत-ए-क़ुरआन, सदक़ा और तरावीह का बरकती महीना।',
    significanceHi: 'इसी मुबारक महीने में क़ुरआन मजीद नाज़िल हुआ और इंसानियत को हिदायत मिली।',
    recommendedActsHi: 'सहरी, नमाज़, रोज़े के साथ जुबान और अख़लाक़ की हिफ़ाज़त करें और ज़कात व सदक़ा अदा करें।',
  },
  {
    id: 'shab-e-qadr',
    hijriMonth: 9,
    hijriDay: 27,
    titleHi: 'लैलतुल क़द्र (शब-ए-क़द्र)',
    titleEn: 'Laylatul Qadr',
    kind: 'holy',
    badgeLabel: 'हज़ार महीनों से बेहतर',
    summaryHi: 'रमज़ान के आख़िरी अशरे की ताक़ रातों (21, 23, 25, 27, 29) में शब-ए-क़द्र तलाश करें।',
    significanceHi: 'क़ुरआन के अनुसार यह रात हज़ार महीनों की इबादत से भी बेहतर है।',
    recommendedActsHi: 'ख़ास दुआ पढ़ें: “अल्लाहुम्मा इन्नका अफ़ुव्वुन तुहिब्बुल अफ़्वा फ़ा’फ़ु अन्नी।”',
  },
  {
    id: 'eid-ul-fitr',
    hijriMonth: 10,
    hijriDay: 1,
    titleHi: 'ईद-उल-फ़ित्र (मीठी ईद)',
    titleEn: 'Eid-ul-Fitr',
    kind: 'eid',
    badgeLabel: 'ईद मुबारक',
    summaryHi: 'रमज़ान के रोज़ों के शुक्राने के तौर पर 1 शव्वाल को ईद-उल-फ़ित्र मनाई जाती है।',
    significanceHi: 'ख़ुशी, मोहब्बत, सदक़तुल फ़ित्र और भाईचारे का सबसे बड़ा तौहार।',
    recommendedActsHi: 'ईद की नमाज़ से पहले सदक़तुल फ़ित्र अदा करें, साफ़ कपड़े पहनें और सबसे गले मिलें।',
  },
  {
    id: 'arafah',
    hijriMonth: 12,
    hijriDay: 9,
    titleHi: 'यौमे अरफ़ा (9 ज़िलहिज्जा)',
    titleEn: 'Day of Arafah',
    kind: 'fast',
    badgeLabel: 'दुआ व रोज़ा',
    summaryHi: 'हज का सबसे अहम दिन; जो हज पर न हों उनके लिए इस दिन का रोज़ा बहुत फ़ज़ीलत वाला है।',
    significanceHi: 'अल्लाह की रहमत और दुआओं की क़बूलियत का ख़ास दिन।',
    recommendedActsHi: 'रोज़ा रखें, तकबीर-ए-तशरीक़ कहें और दिल से तौबा व दुआ करें।',
  },
  {
    id: 'eid-ul-adha',
    hijriMonth: 12,
    hijriDay: 10,
    titleHi: 'ईद-उल-अज़हा (बक़रीद)',
    titleEn: 'Eid-ul-Adha',
    kind: 'eid',
    badgeLabel: 'ईद मुबारक',
    summaryHi: 'हज़रत इब्राहीम (अ.स.) की बेमिसाल फ़रमाँबरदारी और क़ुर्बानी की याद में मनाई जाने वाली ईद।',
    significanceHi: 'त्याग, अल्लाह पर तवक्कुल और ज़रूरतमंदों के साथ नेकियाँ बाँटने का पैग़ाम।',
    recommendedActsHi: 'ईद की नमाज़ अदा करें, तकबीर पढ़ें और अपने हिस्से में ग़रीबों व पड़ोसियों का ख़ास ख़याल रखें।',
  },
];

export const INDIA_CITIES: CityCoords[] = [
  {id: 'delhi', nameHi: 'दिल्ली', nameEn: 'New Delhi', lat: 28.6139, lng: 77.209, tzOffset: 5.5},
  {id: 'patna', nameHi: 'पटना (बिहार)', nameEn: 'Patna', lat: 25.5941, lng: 85.1376, tzOffset: 5.5},
  {id: 'khagaria', nameHi: 'खगड़िया (बिहार)', nameEn: 'Khagaria', lat: 25.5023, lng: 86.4716, tzOffset: 5.5},
  {id: 'lucknow', nameHi: 'लखनऊ', nameEn: 'Lucknow', lat: 26.8467, lng: 80.9462, tzOffset: 5.5},
  {id: 'mumbai', nameHi: 'मुंबई', nameEn: 'Mumbai', lat: 19.076, lng: 72.8777, tzOffset: 5.5},
  {id: 'hyderabad', nameHi: 'हैदराबाद', nameEn: 'Hyderabad', lat: 17.385, lng: 78.4867, tzOffset: 5.5},
  {id: 'kolkata', nameHi: 'कोलकाता', nameEn: 'Kolkata', lat: 22.5726, lng: 88.3639, tzOffset: 5.5},
  {id: 'bengaluru', nameHi: 'बेंगलुरु', nameEn: 'Bengaluru', lat: 12.9716, lng: 77.5946, tzOffset: 5.5},
  {id: 'jaipur', nameHi: 'जयपुर', nameEn: 'Jaipur', lat: 26.9124, lng: 75.7873, tzOffset: 5.5},
  {id: 'ahmedabad', nameHi: 'अहमदाबाद', nameEn: 'Ahmedabad', lat: 23.0225, lng: 72.5714, tzOffset: 5.5},
  {id: 'bhopal', nameHi: 'भोपाल', nameEn: 'Bhopal', lat: 23.2599, lng: 77.4126, tzOffset: 5.5},
  {id: 'srinagar', nameHi: 'श्रीनगर', nameEn: 'Srinagar', lat: 34.0837, lng: 74.7973, tzOffset: 5.5},
];

// Reliable Kuwayti / Tabular Hijri conversion fallback if browser lacks umalqura locale
function gregorianToHijriTabular(date: Date): {day: number; month: number; year: number} {
  let d = date.getDate();
  let m = date.getMonth() + 1;
  let y = date.getFullYear();

  if (m < 3) {
    y -= 1;
    m += 12;
  }
  let a = Math.floor(y / 100);
  let b = 2 - a + Math.floor(a / 4);
  if (y < 1583) b = 0;
  if (y === 1582 && (m > 10 || (m === 10 && d > 4))) b = -10;

  const jd =
    Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524;

  const iYear = 10631 / 30;
  const epochAstro = 1948084;
  const shift1 = 8.01 / 60;

  let z = jd - epochAstro;
  const cyc = Math.floor(z / 10631);
  z = z - 10631 * cyc;
  const j = Math.floor((z - shift1) / iYear);
  const iy = 30 * cyc + j;
  z = z - Math.floor(j * iYear + shift1);
  let im = Math.floor((z + 28.5001) / 29.5);
  if (im === 13) im = 12;
  const id = Math.floor(z - Math.floor(29.5001 * im - 29));

  return {
    day: Math.max(1, Math.min(30, id)),
    month: Math.max(1, Math.min(12, im)),
    year: iy,
  };
}

function getMoonEmojiByHijriDay(day: number): string {
  if (day <= 2 || day >= 29) return '🌙';
  if (day <= 6) return '🌒';
  if (day <= 10) return '🌓';
  if (day <= 13) return '🌔';
  if (day <= 16) return '🌕';
  if (day <= 20) return '🌖';
  if (day <= 24) return '🌗';
  return '🌘';
}

export function calculateHijriDate(date: Date, dayOffset = 0): HijriDateInfo {
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate() + dayOffset);
  let day = 1;
  let month = 1;
  let year = 1448;
  let resolved = false;

  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      });
      const parts = fmt.formatToParts(target);
      const pd = Number(parts.find((p) => p.type === 'day')?.value);
      const pm = Number(parts.find((p) => p.type === 'month')?.value);
      const py = Number(parts.find((p) => p.type === 'year')?.value);
      if (Number.isFinite(pd) && Number.isFinite(pm) && Number.isFinite(py) && py > 1300) {
        day = pd;
        month = pm;
        year = py;
        resolved = true;
      }
    }
  } catch {
    // Fallback below
  }

  if (!resolved) {
    const fb = gregorianToHijriTabular(target);
    day = fb.day;
    month = fb.month;
    year = fb.year;
  }

  const mInfo = HIJRI_MONTHS[(month - 1 + 12) % 12] ?? HIJRI_MONTHS[0];
  const wdIdx = date.getDay();
  const weekdayHi = ISLAMIC_WEEKDAYS_HI[wdIdx] ?? '';
  const weekdayAr = ISLAMIC_WEEKDAYS_AR[wdIdx] ?? '';
  const gregorianLabelHi = `${date.getDate()} ${GREGORIAN_MONTHS_HI[date.getMonth()]} ${date.getFullYear()}`;

  return {
    day,
    month,
    year,
    monthNameAr: mInfo.ar,
    monthNameHi: mInfo.hi,
    monthNameEn: mInfo.en,
    weekdayHi,
    weekdayAr,
    formattedHi: `${day} ${mInfo.hi} ${year} हि.`,
    formattedEn: `${day} ${mInfo.en} ${year} AH`,
    gregorianLabelHi,
    moonEmoji: getMoonEmojiByHijriDay(day),
    isSacredMonth: Boolean(mInfo.sacred),
  };
}

export function getIslamicEventsForDate(date: Date, dayOffset = 0): IslamicEventItem[] {
  const hijri = calculateHijriDate(date, dayOffset);
  const events = ISLAMIC_EVENTS.filter(
    (e) => e.hijriMonth === hijri.month && e.hijriDay === hijri.day
  );
  // Also mark blessed Friday (Jumu'ah) when no higher festival overrides
  if (events.length === 0 && date.getDay() === 5) {
    return [
      {
        id: 'jumuah-blessed',
        hijriMonth: hijri.month,
        hijriDay: hijri.day,
        titleHi: 'जुमा मुबारक',
        titleEn: 'Blessed Friday (Jumuah)',
        kind: 'holy',
        badgeLabel: 'अफ़ज़ल दिन',
        summaryHi: 'हफ़्ते का सबसे बरकती दिन — नमाज़-ए-जुमा और दरूद शरीफ़ का दिन।',
        significanceHi: 'सूरह अल-कहफ़ की तिलावत, ग़ुस्ल, इत्र और कसरत से दरूद शरीफ़ भेजना सुन्नत है।',
        recommendedActsHi: 'वक़्त से मस्जिद पहुँचें, सूरह कहफ़ पढ़ें और असर व मग़रिब के बीच दुआ करें।',
      },
    ];
  }
  return events;
}

export function getIslamicEventsForMonth(
  year: number,
  monthZeroBased: number,
  dayOffset = 0
): Array<{day: number; date: Date; hijri: HijriDateInfo; events: IslamicEventItem[]}> {
  const daysInMonth = new Date(year, monthZeroBased + 1, 0).getDate();
  const list: Array<{day: number; date: Date; hijri: HijriDateInfo; events: IslamicEventItem[]}> =
    [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, monthZeroBased, d);
    const hijri = calculateHijriDate(dt, dayOffset);
    const matched = ISLAMIC_EVENTS.filter(
      (e) => e.hijriMonth === hijri.month && e.hijriDay === hijri.day
    );
    if (matched.length > 0) {
      list.push({day: d, date: dt, hijri, events: matched});
    }
  }
  return list;
}

// --- Offline Astronomical Salah (Prayer Time) Calculator (Karachi / Hanafi option) ---
const degToRad = (deg: number) => (deg * Math.PI) / 180;
const radToDeg = (rad: number) => (rad * 180) / Math.PI;
const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (h: number) => ((h % 24) + 24) % 24;

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5
  );
}

function sunPosition(jd: number): {declination: number; equationOfTime: number} {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(degToRad(g)) + 0.02 * Math.sin(degToRad(2 * g)));
  const e = 23.439 - 0.00000036 * D;
  const RA =
    radToDeg(Math.atan2(Math.cos(degToRad(e)) * Math.sin(degToRad(L)), Math.cos(degToRad(L)))) /
    15;
  const eqt = q / 15 - fixHour(RA);
  const decl = radToDeg(Math.asin(Math.sin(degToRad(e)) * Math.sin(degToRad(L))));
  return {declination: decl, equationOfTime: eqt};
}

function formatHourTo12h(hourFloat: number): string {
  const totalMinutes = Math.round(fixHour(hourFloat) * 60) % 1440;
  const h24 = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function calculateSalahTimings(
  date: Date,
  city: CityCoords = INDIA_CITIES[0],
  hanafiAsr = true
): SalahTimings {
  const jd = julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) - city.lng / (15 * 24);
  const {declination, equationOfTime} = sunPosition(jd + 0.5);
  const noon = fixHour(12 + city.tzOffset - city.lng / 15 - equationOfTime);

  const hourAngleForAngle = (angleDeg: number) => {
    const cosH =
      (-Math.sin(degToRad(angleDeg)) -
        Math.sin(degToRad(city.lat)) * Math.sin(degToRad(declination))) /
      (Math.cos(degToRad(city.lat)) * Math.cos(degToRad(declination)));
    if (cosH > 1 || cosH < -1) return 6;
    return radToDeg(Math.acos(cosH)) / 15;
  };

  // University of Islamic Sciences, Karachi angles (widely used in India): Fajr 18°, Isha 18°
  const fajr = noon - hourAngleForAngle(18);
  const sunrise = noon - hourAngleForAngle(0.833);
  const dhuhr = noon + 2 / 60; // slight precaution
  const shadowFactor = hanafiAsr ? 2 : 1;
  const asrAngle = -radToDeg(
    Math.atan(1 / (shadowFactor + Math.tan(degToRad(Math.abs(city.lat - declination)))))
  );
  const asr = noon + hourAngleForAngle(asrAngle);
  const maghrib = noon + hourAngleForAngle(0.833);
  const isha = noon + hourAngleForAngle(18);

  // Tahajjud last third of night hint
  const nightLength = fixHour(fajr + 24 - maghrib);
  const tahajjudStart = fixHour(fajr - nightLength / 3);

  // Compute next prayer relative to current time if today
  const now = new Date();
  const isToday =
    now.getFullYear() === date.getFullYear() &&
    now.getMonth() === date.getMonth() &&
    now.getDate() === date.getDate();

  let nextPrayer: SalahTimings['nextPrayer'] = null;
  if (isToday) {
    const nowHours = now.getHours() + now.getMinutes() / 60;
    const schedule = [
      {nameHi: 'फ़ज्र', nameEn: 'Fajr', h: fajr},
      {nameHi: 'ज़ुहर', nameEn: 'Dhuhr', h: dhuhr},
      {nameHi: 'असर', nameEn: 'Asr', h: asr},
      {nameHi: 'मग़रिब', nameEn: 'Maghrib', h: maghrib},
      {nameHi: 'इशा', nameEn: 'Isha', h: isha},
    ];
    const upcoming = schedule.find((s) => s.h > nowHours);
    if (upcoming) {
      nextPrayer = {
        nameHi: upcoming.nameHi,
        nameEn: upcoming.nameEn,
        time: formatHourTo12h(upcoming.h),
        inMinutes: Math.max(1, Math.round((upcoming.h - nowHours) * 60)),
      };
    } else {
      nextPrayer = {
        nameHi: 'फ़ज्र (कल)',
        nameEn: 'Fajr',
        time: formatHourTo12h(fajr),
        inMinutes: Math.max(1, Math.round((fajr + 24 - nowHours) * 60)),
      };
    }
  }

  return {
    fajr: formatHourTo12h(fajr),
    sunrise: formatHourTo12h(sunrise),
    dhuhr: formatHourTo12h(dhuhr),
    asr: formatHourTo12h(asr),
    maghrib: formatHourTo12h(maghrib),
    isha: formatHourTo12h(isha),
    tahajjudHint: formatHourTo12h(tahajjudStart),
    nextPrayer,
  };
}

const CITY_STORAGE_KEY = 'lanternleaf:islamicCityId';
const OFFSET_STORAGE_KEY = 'lanternleaf:hijriDayOffset';

export function loadSavedCityId(): string {
  try {
    return window.localStorage.getItem(CITY_STORAGE_KEY) || 'delhi';
  } catch {
    return 'delhi';
  }
}

export function saveCityId(cityId: string): void {
  try {
    window.localStorage.setItem(CITY_STORAGE_KEY, cityId);
  } catch {
    // Ignore storage error
  }
}

export function loadHijriDayOffset(): number {
  try {
    const raw = window.localStorage.getItem(OFFSET_STORAGE_KEY);
    const num = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(num) && num >= -2 && num <= 2 ? num : 0;
  } catch {
    return 0;
  }
}

export function saveHijriDayOffset(offset: number): void {
  try {
    window.localStorage.setItem(OFFSET_STORAGE_KEY, String(Math.max(-2, Math.min(2, offset))));
  } catch {
    // Ignore storage error
  }
}
