export interface HindiPanchangInfo {
  vikramSamvat: number;
  maas: string;
  paksha: 'शुक्ल पक्ष' | 'कृष्ण पक्ष';
  tithi: string;
  tithiNumber: number; // 1..30
  vaar: string;
  vaarShort: string;
  nakshatra: string;
  yoga: string;
  rahukaal: string;
  sunrise: string;
  sunset: string;
  gregorianLabel: string;
  moonEmoji: string;
  specialNote?: string;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

const mod360 = (deg: number): number => {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
};

const toJulianDay = (utcDate: Date): number => utcDate.getTime() / 86400000 + 2440587.5;

const sunLongitude = (jd: number): number => {
  const d = jd - 2451545.0;
  const g = mod360(357.529 + 0.98560028 * d);
  const q = mod360(280.459 + 0.98564736 * d);
  const gRad = g * DEG_TO_RAD;
  return mod360(q + 1.915 * Math.sin(gRad) + 0.02 * Math.sin(2 * gRad));
};

const moonLongitude = (jd: number): number => {
  const d = jd - 2451545.0;
  const l = mod360(218.316 + 13.176396 * d);
  const m = mod360(134.963 + 13.064993 * d);
  const f = mod360(93.272 + 13.22935 * d);
  const ms = mod360(357.529 + 0.98560028 * d);
  const elongation = mod360(297.85 + 12.190749 * d);

  const lon =
    l +
    6.289 * Math.sin(m * DEG_TO_RAD) +
    1.274 * Math.sin((2 * elongation - m) * DEG_TO_RAD) +
    0.658 * Math.sin(2 * elongation * DEG_TO_RAD) +
    0.214 * Math.sin(2 * m * DEG_TO_RAD) -
    0.186 * Math.sin(ms * DEG_TO_RAD) -
    0.114 * Math.sin(2 * f * DEG_TO_RAD);

  return mod360(lon);
};

// Lahiri Ayanamsha approximation (accurate enough for Nakshatra/Yoga/Maas)
const lahiriAyanamsha = (jd: number): number => {
  const yearsSince2000 = (jd - 2451545.0) / 365.2425;
  return 23.857 + yearsSince2000 * 0.013969;
};

const pad2 = (n: number): string => String(Math.floor(n)).padStart(2, '0');

const formatIstTime = (hoursIst: number): string => {
  const norm = ((hoursIst % 24) + 24) % 24;
  let h = Math.floor(norm);
  let m = Math.round((norm - h) * 60);
  if (m === 60) {
    m = 0;
    h = (h + 1) % 24;
  }
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${pad2(h12)}:${pad2(m)} ${period}`;
};

// Compute Sunrise/Sunset in IST for Ujjain (23.1765°N, 75.7885°E — traditional Hindi Panchang meridian)
const computeSunriseSunsetIst = (year: number, monthIndex: number, day: number): {sunrise: string; sunset: string} => {
  const lat = 23.1765 * DEG_TO_RAD;
  const lon = 75.7885;
  const startOfYear = Date.UTC(year, 0, 0);
  const currentUtc = Date.UTC(year, monthIndex, day);
  const dayOfYear = Math.floor((currentUtc - startOfYear) / 86400000);

  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const zenith = 90.833 * DEG_TO_RAD;
  const cosHa =
    Math.cos(zenith) / (Math.cos(lat) * Math.cos(decl)) - Math.tan(lat) * Math.tan(decl);
  const haDeg = Math.acos(Math.max(-1, Math.min(1, cosHa))) * RAD_TO_DEG;

  // IST is UTC + 330 minutes
  const sunriseMinIst = 720 - 4 * (lon + haDeg) - eqTime + 330;
  const sunsetMinIst = 720 - 4 * (lon - haDeg) - eqTime + 330;

  return {
    sunrise: formatIstTime(sunriseMinIst / 60),
    sunset: formatIstTime(sunsetMinIst / 60),
  };
};

// Walk back to approximate previous New Moon (Amavasya) to determine Amanta/Purnimanta Masa accurately
const findPreviousNewMoonJd = (jd: number): number => {
  const diff = mod360(moonLongitude(jd) - sunLongitude(jd));
  const approxDaysAgo = diff / 12.190749;
  let guess = jd - approxDaysAgo;
  for (let i = 0; i < 4; i++) {
    const angle = mod360(moonLongitude(guess) - sunLongitude(guess));
    const signed = angle > 180 ? angle - 360 : angle;
    guess -= signed / 12.190749;
  }
  return guess;
};

export const HINDI_VAAR = [
  'रविवार',
  'सोमवार',
  'मंगलवार',
  'बुधवार',
  'गुरुवार',
  'शुक्रवार',
  'शनिवार',
] as const;

export const HINDI_VAAR_SHORT = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'] as const;

export const HINDI_MONTHS_GREGORIAN = [
  'जनवरी',
  'फ़रवरी',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुलाई',
  'अगस्त',
  'सितंबर',
  'अक्टूबर',
  'नवंबर',
  'दिसंबर',
] as const;

const HINDI_MAAS = [
  'वैशाख', // Sun in Mesha (0) at preceding new moon -> Vaishakha (Amanta)
  'ज्येष्ठ',
  'आषाढ़',
  'श्रावण',
  'भाद्रपद',
  'आश्विन',
  'कार्तिक',
  'मार्गशीर्ष',
  'पौष',
  'माघ',
  'फाल्गुन',
  'चैत्र', // Sun in Meena (11) at preceding new moon -> Chaitra
] as const;

const TITHI_NAMES = [
  'प्रतिपदा',
  'द्वितीया',
  'तृतीया',
  'चतुर्थी',
  'पंचमी',
  'षष्ठी',
  'सप्तमी',
  'अष्टमी',
  'नवमी',
  'दशमी',
  'एकादशी',
  'द्वादशी',
  'त्रयोदशी',
  'चतुर्दशी',
  'पूर्णिमा',
  'प्रतिपदा',
  'द्वितीया',
  'तृतीया',
  'चतुर्थी',
  'पंचमी',
  'षष्ठी',
  'सप्तमी',
  'अष्टमी',
  'नवमी',
  'दशमी',
  'एकादशी',
  'द्वादशी',
  'त्रयोदशी',
  'चतुर्दशी',
  'अमावस्या',
] as const;

const NAKSHATRAS = [
  'अश्विनी',
  'भरणी',
  'कृत्तिका',
  'रोहिणी',
  'मृगशिरा',
  'आर्द्रा',
  'पुनर्वसु',
  'पुष्य',
  'आश्लेषा',
  'मघा',
  'पूर्वाफाल्गुनी',
  'उत्तराफाल्गुनी',
  'हस्त',
  'चित्रा',
  'स्वाति',
  'विशाखा',
  'अनुराधा',
  'ज्येष्ठा',
  'मूल',
  'पूर्वाषाढ़ा',
  'उत्तराषाढ़ा',
  'श्रवण',
  'धनिष्ठा',
  'शतभिषा',
  'पूर्वाभाद्रपद',
  'उत्तराभाद्रपद',
  'रेवती',
] as const;

const YOGAS = [
  'विष्कम्भ',
  'प्रीति',
  'आयुष्मान',
  'सौभाग्य',
  'शोभन',
  'अतिगण्ड',
  'सुकर्मा',
  'धृति',
  'शूल',
  'गण्ड',
  'वृद्धि',
  'ध्रुव',
  'व्याघात',
  'हर्षण',
  'वज्र',
  'सिद्धि',
  'व्यतीपात',
  'वरीयान',
  'परिघ',
  'शिव',
  'सिद्ध',
  'साध्य',
  'शुभ',
  'शुक्ल',
  'ब्रह्म',
  'इन्द्र',
  'वैधृति',
] as const;

// Traditional standard daytime Rahukaal slots (IST)
const RAHUKAAL_BY_DAY = [
  '04:30 – 06:00 PM', // रवि
  '07:30 – 09:00 AM', // सोम
  '03:00 – 04:30 PM', // मंगल
  '12:00 – 01:30 PM', // बुध
  '01:30 – 03:00 PM', // गुरु
  '10:30 – 12:00 PM', // शुक्र
  '09:00 – 10:30 AM', // शनि
] as const;

export const calculateHindiPanchang = (date: Date): HindiPanchangInfo => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const weekday = date.getDay();

  // Evaluate Udaya Tithi near sunrise in India (~06:30 IST = 01:00 UTC)
  const utcAtSunrise = new Date(Date.UTC(year, month, day, 1, 0, 0));
  const jd = toJulianDay(utcAtSunrise);

  const sunLon = sunLongitude(jd);
  const moonLon = moonLongitude(jd);
  const ayanamsha = lahiriAyanamsha(jd);

  const siderealSun = mod360(sunLon - ayanamsha);
  const siderealMoon = mod360(moonLon - ayanamsha);

  const elongation = mod360(moonLon - sunLon);
  const tithiIdx = Math.floor(elongation / 12); // 0..29
  const paksha: 'शुक्ल पक्ष' | 'कृष्ण पक्ष' = tithiIdx < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const tithi = TITHI_NAMES[tithiIdx] ?? 'प्रतिपदा';

  const nakshatraIdx = Math.floor(siderealMoon / (360 / 27));
  const nakshatra = NAKSHATRAS[nakshatraIdx % 27] ?? 'अश्विनी';

  const yogaIdx = Math.floor(mod360(siderealSun + siderealMoon) / (360 / 27));
  const yoga = YOGAS[yogaIdx % 27] ?? 'शुभ';

  // Determine Amanta Hindu Maas from sidereal solar sign at preceding new moon
  const prevNewMoonJd = findPreviousNewMoonJd(jd);
  const nmSiderealSun = mod360(sunLongitude(prevNewMoonJd) - lahiriAyanamsha(prevNewMoonJd));
  const nmRashi = Math.floor(nmSiderealSun / 30); // 0=Mesha, 11=Meena
  const amantaMaasIdx = nmRashi; // 0->वैशाख, ..., 11->चैत्र

  // In North India (Purnimanta), Krishna Paksha carries the next month's name
  const purnimantaMaasIdx = paksha === 'कृष्ण पक्ष' ? (amantaMaasIdx + 1) % 12 : amantaMaasIdx;
  const maas = HINDI_MAAS[purnimantaMaasIdx] ?? 'पौष';

  // Vikram Samvat increments at Chaitra Shukla Pratipada (March/April)
  let vikramSamvat = year + 57;
  if (month <= 2 && purnimantaMaasIdx !== 11) {
    vikramSamvat = year + 56;
  } else if (month === 2 && purnimantaMaasIdx === 11 && paksha === 'कृष्ण पक्ष') {
    vikramSamvat = year + 56;
  }

  // Highlight traditional fasting / sacred Tithis
  let specialNote: string | undefined;
  if (tithiIdx === 10 || tithiIdx === 25) {
    specialNote = 'एकादशी व्रत';
  } else if (tithiIdx === 14) {
    specialNote = 'पूर्णिमा';
  } else if (tithiIdx === 29) {
    specialNote = 'अमावस्या';
  } else if (tithiIdx === 12 || tithiIdx === 27) {
    specialNote = 'प्रदोष व्रत';
  } else if (tithiIdx === 18) {
    specialNote = 'संकष्टी चतुर्थी';
  } else if (tithiIdx === 3) {
    specialNote = 'विनायक चतुर्थी';
  } else if (tithiIdx === 13 || tithiIdx === 28) {
    specialNote = 'मासिक शिवरात्रि';
  }

  const moonEmoji =
    tithiIdx === 14
      ? '🌕'
      : tithiIdx === 29
        ? '🌑'
        : tithiIdx < 7
          ? '🌒'
          : tithiIdx < 14
            ? '🌔'
            : tithiIdx < 22
              ? '🌖'
              : '🌘';

  const {sunrise, sunset} = computeSunriseSunsetIst(year, month, day);

  return {
    vikramSamvat,
    maas,
    paksha,
    tithi,
    tithiNumber: tithiIdx + 1,
    vaar: HINDI_VAAR[weekday] ?? 'रविवार',
    vaarShort: HINDI_VAAR_SHORT[weekday] ?? 'रवि',
    nakshatra,
    yoga,
    rahukaal: RAHUKAAL_BY_DAY[weekday] ?? '12:00 – 01:30 PM',
    sunrise,
    sunset,
    gregorianLabel: `${day} ${HINDI_MONTHS_GREGORIAN[month]} ${year}`,
    moonEmoji,
    specialNote,
  };
};

export const toDevanagariDigits = (val: number | string): string => {
  const digits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(val).replace(/\d/g, (d) => digits[Number(d)] ?? d);
};
