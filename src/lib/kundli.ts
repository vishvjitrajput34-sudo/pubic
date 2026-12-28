import {
  BIRTH_CITIES,
  KETU_PAST_LIFE_BY_HOUSE,
  NAKSHATRA_META,
  PLANET_REMEDY_HINDI,
  RASHI_META,
  VIMSHOTTARI_ORDER,
  type BirthCity,
  type NakshatraMeta,
  type RashiMeta,
} from '../data/kundliData';

export interface KundliInput {
  id?: string;
  name: string;
  dob: string; // YYYY-MM-DD
  birthTime: string; // HH:MM (24h)
  birthPlace: string;
}

export type PlanetKey = 'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn' | 'rahu' | 'ketu';

export interface PlanetPosition {
  key: PlanetKey;
  nameHi: string;
  abbrHi: string;
  longitude: number; // sidereal 0..360
  rashiIndex: number; // 0..11
  rashiName: string;
  signLord: string;
  navamsaRashiIndex: number; // 0..11 (D9)
  navamsaRashiName: string;
  degreeInRashi: number; // 0..30
  dmsLabel: string; // DD°MM'SS"
  houseFromLagna: number; // 1..12
  houseFromMoon: number; // 1..12
  nakshatraName: string;
  nakshatraLord: string;
  nakshatraPada: number; // 1..4
  dignity: 'उच्च' | 'नीच' | 'स्वगृही' | 'सामान्य';
  isRetrograde: boolean;
  isCombust: boolean;
  awastha: 'बाल' | 'कुमार' | 'युवा' | 'वृद्ध' | 'मृत';
  housesOwned: number[];
  natureRole: 'योगकारक' | 'शुभ' | 'सम' | 'पाप';
  noteHi: string;
}

export interface DivisionalChart {
  id: 'D2' | 'D3' | 'D4' | 'D7' | 'D9' | 'D10' | 'D12';
  titleHi: string;
  significanceHi: string;
  lagnaIndex: number;
  lagnaRashiName: string;
  planets: Array<{key: PlanetKey; nameHi: string; abbrHi: string; rashiIndex: number}>;
}

export interface FriendshipMatrices {
  planets: string[];
  permanent: string[][];
  temporal: string[][];
  fiveFold: string[][];
}

export interface MahadashaEntry {
  planet: string;
  years: number;
  startYear: number;
  endYear: number;
  startMs: number;
  endMs: number;
  startDateLabel: string;
  endDateLabel: string;
  status: 'past' | 'active' | 'future';
  phal: string;
  remedy: string;
}

export interface AntardashaEntry {
  planet: string;
  months: number;
  startDateLabel: string;
  endDateLabel: string;
  status: 'past' | 'active' | 'future';
}

export interface MahadashaAntardashaBlock {
  mahadasha: MahadashaEntry;
  antardashas: AntardashaEntry[];
}

export interface BhavaPhalEntry {
  house: number;
  nameHi: string;
  karakaHi: string;
  rashiName: string;
  lord: string;
  planetsHere: string[];
  summaryHi: string;
}

export interface GemstoneSuggestion {
  roleHi: 'जीवन रत्न' | 'शुभ रत्न' | 'भाग्य रत्न';
  roleDescHi: string;
  houseBasisHi: string;
  planetNameHi: string;
  nameHi: string;
  substitutes: string;
  weight: string;
  metal: string;
  finger: string;
  day: string;
  deity: string;
  mantra: string;
  description: string;
  ritual: string;
  caution: string;
  accentHex: string;
}

export interface RudrakshaReport {
  comboTitle: string;
  rulingPlanet: string;
  mantra: string;
  summary: string;
  benefits: string;
}

export interface NumerologyReport {
  radicalNumber: number;
  destinyNumber: number;
  nameNumber: number;
  radicalRuler: string;
  friendlyNums: string;
  neutralNums: string;
  evilNums: string;
  luckyDays: string;
  luckyColor: string;
  luckyMetal: string;
  luckyGod: string;
  luckyStone: string;
  subStone: string;
  mantra: string;
  aboutText: string;
  fastNote: string;
  vastuNote: string;
}

export interface PlanetProfile {
  key: PlanetKey;
  nameHi: string;
  englishName: string;
  symbol: string;
  rashiName: string;
  dmsLabel: string;
  nakshatraLabel: string;
  housesOwnedLabel: string;
  housePlaced: number;
  housePlacedName: string;
  awastha: string;
  isCombust: boolean;
  isRetrograde: boolean;
  natureRole: 'योगकारक' | 'शुभ' | 'सम' | 'पाप';
  karakaSummary: string;
  houseInsight: string;
  signInsight: string;
  mantra: string;
  accentHex: string;
}

export interface KundliReport {
  id: string;
  name: string;
  dob: string;
  birthTime: string;
  birthPlace: string;
  resolvedCityNote: string;
  lat: number;
  lon: number;
  tzOffsetHours: number;
  ayanamshaDeg: number;
  ascendantDms: string;
  generatedAt: number;
  lagnaIndex: number;
  navamsaLagnaIndex: number;
  lagnaRashi: RashiMeta;
  navamsaLagnaRashi: RashiMeta;
  moonRashi: RashiMeta;
  sunRashi: RashiMeta;
  moonNakshatra: NakshatraMeta;
  moonPada: number;
  luckyLetter: string;
  sunriseSunset: {
    sunrise: string;
    sunset: string;
  };
  birthPanchang: {
    vara: string;
    tithi: string;
    paksha: string;
    yoga: string;
    karana: string;
    ayanamshaLabel: string;
    coordinatesLabel: string;
  };
  ghatChakra: {
    month: string;
    tithi: string;
    day: string;
    nakshatra: string;
    yoga: string;
    karana: string;
    prahar: string;
  };
  avakhada: {
    varna: string;
    vashya: string;
    paya: string;
    nakshatraLord: string;
    ishtaDevta: string;
    luckyDirection: string;
    rudraksha: string;
    beejMantra: string;
    bhagyodayaYears: string;
    tatva: string;
  };
  planets: PlanetPosition[];
  navamsaPlanets: PlanetPosition[];
  divisionalCharts: DivisionalChart[];
  friendship: FriendshipMatrices;
  mahadashas: MahadashaEntry[];
  allMahadashaAntardashas: MahadashaAntardashaBlock[];
  activeMahadasha: MahadashaEntry;
  activeAntardashas: AntardashaEntry[];
  activeAntardasha: AntardashaEntry;
  bhavaPhal: BhavaPhalEntry[];
  manglik: {
    isManglik: boolean;
    percentage: number;
    marsHouse: number;
    factors: string[];
    summary: string;
    remedies: string[];
  };
  kaalSarp: {
    present: boolean;
    typeNameHi: string;
    directionHi: string;
    summary: string;
    remedies: string[];
  };
  sadeSati: {
    status: 'active' | 'dhaiya' | 'free';
    phaseLabel: string;
    currentSaturnRashi: string;
    summary: string;
    remedies: string[];
  };
  yogas: Array<{title: string; description: string}>;
  gemstones: GemstoneSuggestion[];
  rudrakshaReport: RudrakshaReport;
  numerology: NumerologyReport;
  planetProfiles: PlanetProfile[];
  pastLife: {
    ketuHouse: number;
    ketuRashi: string;
    title: string;
    insight: string;
    lesson: string;
    ninthHouseNote: string;
    fifthHouseNote: string;
  };
  predictions: {
    nature: string;
    education: string;
    career: string;
    wealth: string;
    marriage: string;
    health: string;
    fortuneYears: string;
    currentGuidance: string;
  };
  remedies: string[];
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

const mod360 = (x: number): number => {
  const r = x % 360;
  return r < 0 ? r + 360 : r;
};

const pad2 = (n: number): string => String(Math.floor(n)).padStart(2, '0');

export const formatDMS = (deg: number): string => {
  const norm = ((deg % 30) + 30) % 30;
  const d = Math.floor(norm);
  const mFloat = (norm - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.min(59, Math.round((mFloat - m) * 60));
  return `${pad2(d)}°${pad2(m)}'${pad2(s)}"`;
};

const toJulianDay = (utcMs: number): number => utcMs / 86400000 + 2440587.5;

const lahiriAyanamsha = (jd: number): number => {
  const yearsSince2000 = (jd - 2451545.0) / 365.2425;
  return 23.857 + yearsSince2000 * 0.013969;
};

const solveKepler = (Mrad: number, e: number): number => {
  let E = Mrad;
  for (let i = 0; i < 6; i++) {
    E = E - (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
  }
  return E;
};

const planetHelioPos = (
  d: number,
  a: number,
  e: number,
  iDeg: number,
  omegaDeg: number,
  wDeg: number,
  M0Deg: number,
  nDegPerDay: number
): {x: number; y: number; z: number} => {
  const M = mod360(M0Deg + nDegPerDay * d) * DEG_TO_RAD;
  const E = solveKepler(M, e);
  const xv = a * (Math.cos(E) - e);
  const yv = a * (Math.sqrt(1 - e * e) * Math.sin(E));
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const O = omegaDeg * DEG_TO_RAD;
  const w = wDeg * DEG_TO_RAD;
  const i = iDeg * DEG_TO_RAD;

  const vw = v + w;
  const x = r * (Math.cos(O) * Math.cos(vw) - Math.sin(O) * Math.sin(vw) * Math.cos(i));
  const y = r * (Math.sin(O) * Math.cos(vw) + Math.cos(O) * Math.sin(vw) * Math.cos(i));
  const z = r * (Math.sin(vw) * Math.sin(i));
  return {x, y, z};
};

const computePlanetaryTropicalLongitudes = (jd: number) => {
  const d = jd - 2451545.0;

  const gSun = mod360(357.529 + 0.98560028 * d);
  const qSun = mod360(280.459 + 0.98564736 * d);
  const sunLon = mod360(qSun + 1.915 * Math.sin(gSun * DEG_TO_RAD) + 0.02 * Math.sin(2 * gSun * DEG_TO_RAD));

  const lM = mod360(218.316 + 13.176396 * d);
  const mM = mod360(134.963 + 13.064993 * d);
  const fM = mod360(93.272 + 13.22935 * d);
  const dM = mod360(297.85 + 12.190749 * d);
  const moonLon = mod360(
    lM +
      6.289 * Math.sin(mM * DEG_TO_RAD) +
      1.274 * Math.sin((2 * dM - mM) * DEG_TO_RAD) +
      0.658 * Math.sin(2 * dM * DEG_TO_RAD) +
      0.214 * Math.sin(2 * mM * DEG_TO_RAD) -
      0.186 * Math.sin(gSun * DEG_TO_RAD) -
      0.114 * Math.sin(2 * fM * DEG_TO_RAD)
  );

  const earth = planetHelioPos(d, 1.000001, 0.016709, 0.0, 0.0, 102.937, 357.529, 0.98560028);
  const geoLon = (p: {x: number; y: number}) => mod360(Math.atan2(p.y - earth.y, p.x - earth.x) * RAD_TO_DEG);

  const mercury = planetHelioPos(d, 0.387098, 0.20563, 7.005, 48.331, 29.124, 174.795, 4.09233445);
  const venus = planetHelioPos(d, 0.723332, 0.006772, 3.3947, 76.68, 54.884, 50.416, 1.60213034);
  const mars = planetHelioPos(d, 1.523679, 0.0934, 1.85, 49.558, 286.502, 19.373, 0.52403295);
  const jupiter = planetHelioPos(d, 5.2044, 0.0489, 1.303, 100.464, 273.867, 20.02, 0.08309121);
  const saturn = planetHelioPos(d, 9.5826, 0.0565, 2.485, 113.665, 339.392, 317.02, 0.03345965);

  const rahuLon = mod360(125.04452 - 0.0529537648 * d);
  const ketuLon = mod360(rahuLon + 180);

  return {
    sun: sunLon,
    moon: moonLon,
    mars: geoLon(mars),
    mercury: geoLon(mercury),
    jupiter: geoLon(jupiter),
    venus: geoLon(venus),
    saturn: geoLon(saturn),
    rahu: rahuLon,
    ketu: ketuLon,
  };
};

const computeSiderealAscendant = (jd: number, latDeg: number, lonDeg: number, ayanamsha: number): number => {
  const T = (jd - 2451545.0) / 36525.0;
  const gmst = mod360(
    280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000
  );
  const lstRad = mod360(gmst + lonDeg) * DEG_TO_RAD;
  const epsRad = (23.439291 - 0.0130042 * T) * DEG_TO_RAD;
  const latRad = latDeg * DEG_TO_RAD;

  const y2 = Math.cos(lstRad);
  const x2 = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascCheck = mod360(Math.atan2(y2, x2) * RAD_TO_DEG);
  return mod360(ascCheck - ayanamsha);
};

// Sunrise / Sunset calculation (standard solar declination approximation)
const computeSunriseSunset = (
  year: number,
  monthZeroBased: number,
  day: number,
  latDeg: number,
  lonDeg: number,
  tzOffsetHours: number
): {sunrise: string; sunset: string} => {
  const start = Date.UTC(year, 0, 1);
  const cur = Date.UTC(year, monthZeroBased, day);
  const dayOfYear = Math.floor((cur - start) / 86400000) + 1;

  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqtime =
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

  const latRad = latDeg * DEG_TO_RAD;
  const zenith = 90.833 * DEG_TO_RAD;
  const cosHa = Math.max(-1, Math.min(1, Math.cos(zenith) / (Math.cos(latRad) * Math.cos(decl)) - Math.tan(latRad) * Math.tan(decl)));
  const haDeg = Math.acos(cosHa) * RAD_TO_DEG;

  const solarNoonMin = 720 - 4 * lonDeg - eqtime + tzOffsetHours * 60;
  const formatTime = (mins: number) => {
    const wrapped = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    return `${pad2(h)}:${pad2(m)}`;
  };

  return {
    sunrise: formatTime(solarNoonMin - haDeg * 4),
    sunset: formatTime(solarNoonMin + haDeg * 4),
  };
};

// Classic Vedic divisional sign calculators
const computeHoraRashi = (sidLon: number): number => {
  const rashi = Math.floor(sidLon / 30) % 12;
  const deg = sidLon % 30;
  const isOdd = rashi % 2 === 0;
  // Odd signs: 0-15 Sun (Leo=4), 15-30 Moon (Cancer=3). Even reversed.
  if (isOdd) return deg < 15 ? 4 : 3;
  return deg < 15 ? 3 : 4;
};

const computeDrekkanaRashi = (sidLon: number): number => {
  const rashi = Math.floor(sidLon / 30) % 12;
  const part = Math.min(2, Math.floor((sidLon % 30) / 10));
  return (rashi + part * 4) % 12;
};

const computeChaturthamsaRashi = (sidLon: number): number => {
  const rashi = Math.floor(sidLon / 30) % 12;
  const part = Math.min(3, Math.floor((sidLon % 30) / 7.5));
  return (rashi + part * 3) % 12;
};

const computeSaptamsaRashi = (sidLon: number): number => {
  const rashi = Math.floor(sidLon / 30) % 12;
  const part = Math.min(6, Math.floor((sidLon % 30) / (30 / 7)));
  const isOdd = rashi % 2 === 0;
  return (isOdd ? rashi + part : rashi + 6 + part) % 12;
};

const computeNavamsaRashiIndex = (sidLon: number): number => {
  const rashi = Math.floor(sidLon / 30) % 12;
  const part = Math.min(8, Math.floor((sidLon % 30) / (30 / 9)));
  const mod4 = rashi % 4;
  const start = mod4 === 0 ? 0 : mod4 === 1 ? 9 : mod4 === 2 ? 6 : 3;
  return (start + part) % 12;
};

const computeDashamsaRashi = (sidLon: number): number => {
  const rashi = Math.floor(sidLon / 30) % 12;
  const part = Math.min(9, Math.floor((sidLon % 30) / 3));
  const isOdd = rashi % 2 === 0;
  return (isOdd ? rashi + part : rashi + 8 + part) % 12;
};

const computeDwadashamsaRashi = (sidLon: number): number => {
  const rashi = Math.floor(sidLon / 30) % 12;
  const part = Math.min(11, Math.floor((sidLon % 30) / 2.5));
  return (rashi + part) % 12;
};

const computeAwastha = (rashiIndex: number, degInRashi: number): PlanetPosition['awastha'] => {
  const isOdd = rashiIndex % 2 === 0;
  const bucket = Math.min(4, Math.floor(degInRashi / 6));
  const oddSeq: PlanetPosition['awastha'][] = ['बाल', 'कुमार', 'युवा', 'वृद्ध', 'मृत'];
  return isOdd ? oddSeq[bucket] : oddSeq[4 - bucket];
};

const EXALT_RASHI: Record<string, number> = {
  sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6, rahu: 1, ketu: 7,
};
const DEBIL_RASHI: Record<string, number> = {
  sun: 6, moon: 7, mars: 3, mercury: 11, jupiter: 9, venus: 5, saturn: 0, rahu: 7, ketu: 1,
};
const OWN_RASHI: Record<string, number[]> = {
  sun: [4], moon: [3], mars: [0, 7], mercury: [2, 5], jupiter: [8, 11],
  venus: [1, 6], saturn: [9, 10], rahu: [10], ketu: [7],
};
const COMBUST_ORB: Record<string, number> = {
  moon: 12, mars: 17, mercury: 14, jupiter: 11, venus: 10, saturn: 15,
};

const HOUSE_META: Record<number, {nameHi: string; karakaHi: string; descHi: string}> = {
  1: {nameHi: 'प्रथम भाव (तनु/लग्न)', karakaHi: 'सूर्य', descHi: 'शरीर, आत्मबल, व्यक्तित्व, स्वास्थ्य एवं जीवन की दिशा'},
  2: {nameHi: 'द्वितीय भाव (धन/कुटुंब)', karakaHi: 'गुरु', descHi: 'संचित धन, वाणी, परिवार, भोजन एवं प्रारंभिक संस्कार'},
  3: {nameHi: 'तृतीय भाव (सहज/पराक्रम)', karakaHi: 'मंगल', descHi: 'साहस, परिश्रम, भाई-बहन, लेखन-कौशल एवं छोटी यात्राएँ'},
  4: {nameHi: 'चतुर्थ भाव (सुख/मातृ)', karakaHi: 'चंद्र', descHi: 'माता, गृह सुख, वाहन, भूमि-संपत्ति एवं मानसिक शांति'},
  5: {nameHi: 'पंचम भाव (सुत/विद्या)', karakaHi: 'गुरु', descHi: 'बुद्धि, शिक्षा, संतान, प्रेम, रचनात्मकता एवं पूर्व पुण्य'},
  6: {nameHi: 'षष्ठ भाव (रिपु/रोग)', karakaHi: 'मंगल/शनि', descHi: 'सेवा, प्रतिस्पर्धा, रोग-प्रतिरोध, ऋण एवं अनुशासन'},
  7: {nameHi: 'सप्तम भाव (जाया/कलत्र)', karakaHi: 'शुक्र', descHi: 'विवाह, जीवनसाथी, साझेदारी एवं सामाजिक व्यवहार'},
  8: {nameHi: 'अष्टम भाव (आयु/रंध्र)', karakaHi: 'शनि', descHi: 'आयु, शोध, गूढ़ विद्या, पैतृक धन एवं जीवन परिवर्तन'},
  9: {nameHi: 'नवम भाव (भाग्य/धर्म)', karakaHi: 'गुरु', descHi: 'भाग्य, धर्म, पिता, गुरु कृपा एवं उच्च शिक्षा/तीर्थयात्रा'},
  10: {nameHi: 'दशम भाव (कर्म/राज्य)', karakaHi: 'सूर्य/शनि', descHi: 'करियर, पद-प्रतिष्ठा, कर्मफल एवं सामाजिक योगदान'},
  11: {nameHi: 'एकादश भाव (लाभ/आय)', karakaHi: 'गुरु', descHi: 'आय, व्यापारिक लाभ, मित्र मंडली एवं मनोकामना पूर्ति'},
  12: {nameHi: 'द्वादश भाव (व्यय/मोक्ष)', karakaHi: 'शनि/केतु', descHi: 'खर्च, विदेश संपर्क, त्याग, ध्यान एवं आध्यात्मिक उन्नति'},
};

const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const TITHI_NAMES_HI = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
  'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
  'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या',
];
const YOGA_NAMES_HI = [
  'विष्कुम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल',
  'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान',
  'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'ऐन्द्र', 'वैधृति',
];
const KARANA_ROTATING_HI = ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि (भद्रा)'];

const RASHI_VARNA: string[] = ['क्षत्रिय', 'वैश्य', 'शूद्र', 'ब्राह्मण', 'क्षत्रिय', 'वैश्य', 'शूद्र', 'ब्राह्मण', 'क्षत्रिय', 'वैश्य', 'शूद्र', 'ब्राह्मण'];
const RASHI_VASHYA: string[] = ['चतुष्पाद', 'चतुष्पाद', 'द्विपद', 'जलचर', 'वनचर', 'द्विपद', 'द्विपद', 'कीट', 'द्विपद/चतुष्पाद', 'चतुष्पाद/जलचर', 'द्विपद', 'जलचर'];
const RASHI_DIRECTION: string[] = ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर'];
const RASHI_BHAGYODAYA: string[] = ['28, 32 वर्ष', '25, 28, 36 वर्ष', '32, 34 वर्ष', '24, 28 वर्ष', '28, 32 वर्ष', '25, 32 वर्ष', '24, 28, 32 वर्ष', '28, 34 वर्ष', '22, 32 वर्ष', '25, 36 वर्ष', '25, 36 वर्ष', '22, 28 वर्ष'];

// Traditional Ghat Chakra by Moon Rashi (0=Aries .. 11=Pisces)
const GHAT_CHAKRA_BY_RASHI = [
  {month: 'कार्तिक', tithi: '1, 6, 11', day: 'रविवार', nakshatra: 'मघा', yoga: 'विष्कुम्भ', karana: 'बव', prahar: '1'},
  {month: 'मार्गशीर्ष', tithi: '5, 10, 15', day: 'शनिवार', nakshatra: 'हस्त', yoga: 'व्याघात', karana: 'गर', prahar: '4'},
  {month: 'आषाढ़', tithi: '2, 7, 12', day: 'सोमवार', nakshatra: 'स्वाती', yoga: 'परिघ', karana: 'कौलव', prahar: '3'},
  {month: 'पौष', tithi: '2, 7, 12', day: 'बुधवार', nakshatra: 'अनुराधा', yoga: 'धृति', karana: 'तैतिल', prahar: '1'},
  {month: 'आषाढ़', tithi: '3, 8, 13', day: 'शनिवार', nakshatra: 'मूल', yoga: 'वज्र', karana: 'गर', prahar: '1'},
  {month: 'श्रावण', tithi: '5, 10, 15', day: 'शनिवार', nakshatra: 'श्रवण', yoga: 'वैधृति', karana: 'विष्टि', prahar: '1'},
  {month: 'भाद्रपद', tithi: '4, 9, 14', day: 'गुरुवार', nakshatra: 'शतभिषा', yoga: 'शूल', karana: 'वणिज', prahar: '4'},
  {month: 'कार्तिक', tithi: '1, 6, 11', day: 'शुक्रवार', nakshatra: 'रेवती', yoga: 'अतिगण्ड', karana: 'किंस्तुघ्न', prahar: '1'},
  {month: 'श्रावण', tithi: '3, 8, 13', day: 'शुक्रवार', nakshatra: 'शतभिषा', yoga: 'व्याघात', karana: 'वणिज', prahar: '2'},
  {month: 'वैशाख', tithi: '4, 9, 14', day: 'मंगलवार', nakshatra: 'रोहिणी', yoga: 'परिघ', karana: 'विष्टि', prahar: '4'},
  {month: 'आश्विन', tithi: '1, 6, 11', day: 'शुक्रवार', nakshatra: 'रेवती', yoga: 'व्यतीपात', karana: 'गर', prahar: '1'},
  {month: 'फाल्गुन', tithi: '5, 10, 15', day: 'शुक्रवार', nakshatra: 'आश्लेषा', yoga: 'व्यतीपात', karana: 'बालव', prahar: '4'},
];

const KAAL_SARP_TYPES = [
  {name: 'अनंत कालसर्प योग', dir: 'उदित'},
  {name: 'कुलिक कालसर्प योग', dir: 'उदित'},
  {name: 'वासुकि कालसर्प योग', dir: 'उदित'},
  {name: 'शंखपाल कालसर्प योग', dir: 'उदित'},
  {name: 'पद्म कालसर्प योग', dir: 'उदित'},
  {name: 'महापद्म कालसर्प योग', dir: 'उदित'},
  {name: 'तक्षक कालसर्प योग', dir: 'अनुदित'},
  {name: 'कर्कोटक कालसर्प योग', dir: 'अनुदित'},
  {name: 'शंखचूड़ कालसर्प योग', dir: 'अनुदित'},
  {name: 'घातक कालसर्प योग', dir: 'अनुदित'},
  {name: 'विषधर कालसर्प योग', dir: 'अनुदित'},
  {name: 'शेषनाग कालसर्प योग', dir: 'अनुदित'},
];

const LORD_SPIRITUAL_INFO: Record<string, {deity: string; rudraksha: string; mantra: string}> = {
  सूर्य: {deity: 'भगवान सूर्यदेव / श्रीराम', rudraksha: 'एक या बारह मुखी रुद्राक्ष', mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः'},
  चंद्र: {deity: 'भगवान शिव / माता पार्वती', rudraksha: 'दो मुखी रुद्राक्ष', mantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः'},
  मंगल: {deity: 'श्री हनुमान जी / कार्तिकेय', rudraksha: 'तीन मुखी रुद्राक्ष', mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः'},
  बुध: {deity: 'श्री गणेश जी / भगवान विष्णु', rudraksha: 'चार मुखी रुद्राक्ष', mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः'},
  गुरु: {deity: 'भगवान विष्णु / श्री दत्तात्रेय', rudraksha: 'पाँच मुखी रुद्राक्ष', mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः'},
  शुक्र: {deity: 'माता लक्ष्मी / माँ दुर्गा', rudraksha: 'छह मुखी रुद्राक्ष', mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः'},
  शनि: {deity: 'भगवान शिव / श्री हनुमान जी', rudraksha: 'सात मुखी रुद्राक्ष', mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः'},
  राहु: {deity: 'माँ दुर्गा / भैरव जी', rudraksha: 'आठ मुखी रुद्राक्ष', mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः'},
  केतु: {deity: 'श्री गणेश जी', rudraksha: 'नौ मुखी रुद्राक्ष', mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः'},
};

const GEM_BY_LORD: Record<string, Omit<GemstoneSuggestion, 'roleHi' | 'roleDescHi' | 'houseBasisHi' | 'accentHex'>> = {
  सूर्य: {
    planetNameHi: 'सूर्य', nameHi: 'माणिक्य (Ruby)', substitutes: 'लालड़ी / गार्नेट (Red Garnet)',
    weight: '4 – 6 रत्ती', metal: 'सोना या ताँबा', finger: 'अनामिका (Ring Finger)',
    day: 'रविवार प्रातः सूर्योदय काल', deity: 'सूर्यदेव', mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः (108 बार)',
    description: 'आत्मबल, नेतृत्व, मान-सम्मान, स्वास्थ्य और करियर में उच्च प्रतिष्ठा प्रदान करने वाला प्रमुख रत्न।',
    ritual: 'धारण से पूर्व गंगाजल व कच्चे दूध से शुद्ध कर सूर्य को अर्घ्य दें।',
    caution: 'नीलम, गोमेद व हीरा के साथ बिना परामर्श धारण न करें।',
  },
  चंद्र: {
    planetNameHi: 'चंद्र', nameHi: 'मोती (Pearl)', substitutes: 'चंद्रमणि (Moonstone)',
    weight: '5 – 7 रत्ती', metal: 'चाँदी', finger: 'कनिष्ठिका (Little Finger)',
    day: 'सोमवार प्रातः शुक्ल पक्ष', deity: 'चंद्रदेव / भगवान शिव', mantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः (108 बार)',
    description: 'मानसिक शांति, एकाग्रता, भावनात्मक संतुलन और माता/परिवार के सुख को बढ़ाने वाला शीतल रत्न।',
    ritual: 'धारण से पहले कच्चे दूध व गंगाजल में कुछ समय रखकर शिव स्मरण करें।',
    caution: 'हीरा, नीलम, पन्ना और लहसुनिया के साथ संयम रखें।',
  },
  मंगल: {
    planetNameHi: 'मंगल', nameHi: 'मूंगा (Red Coral)', substitutes: 'लाल हकीक / संगमूंगी',
    weight: '6 – 9 रत्ती', metal: 'ताँबा या सोना', finger: 'अनामिका (Ring Finger)',
    day: 'मंगलवार प्रातः', deity: 'श्री हनुमान जी / मंगलदेव', mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः (108 बार)',
    description: 'साहस, ऊर्जा, आत्मविश्वास, भूमि-संपत्ति और बाधाओं पर विजय दिलाने वाला रत्न।',
    ritual: 'गंगाजल से स्नान कराकर धूप-दीप के बाद हनुमान चालीसा पढ़कर धारण करें।',
    caution: 'पन्ना, हीरा, नीलम व गोमेद के साथ बिना विशेषज्ञ परामर्श न पहनें।',
  },
  बुध: {
    planetNameHi: 'बुध', nameHi: 'पन्ना (Emerald)', substitutes: 'ओनिक्स / पेरिडॉट (Peridot)',
    weight: '4 – 6 रत्ती', metal: 'सोना या चाँदी', finger: 'कनिष्ठिका (Little Finger)',
    day: 'बुधवार प्रातः', deity: 'श्री गणेश जी / बुधदेव', mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः (108 बार)',
    description: 'तीव्र बुद्धि, वाणी कौशल, व्यापारिक सफलता, शिक्षा और स्मरण शक्ति में अद्भुत सहायक।',
    ritual: 'गंगाजल व तुलसी दल से शुद्ध कर गणेश वंदना के पश्चात धारण करें।',
    caution: 'मोती या मूंगा के साथ बिना कुंडली मिलान धारण न करें।',
  },
  गुरु: {
    planetNameHi: 'गुरु', nameHi: 'पुखराज (Yellow Sapphire)', substitutes: 'सुनहला (Citrine / Topaz)',
    weight: '4 – 6 रत्ती', metal: 'सोना या पंचधातु', finger: 'तर्जनी (Index Finger)',
    day: 'गुरुवार प्रातः शुक्ल पक्ष', deity: 'भगवान विष्णु / बृहस्पति', mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः (108 बार)',
    description: 'ज्ञान, विवेक, धर्म, उच्च शिक्षा, धन-समृद्धि, विवाह सुख और गुरु कृपा प्रदान करने वाला अत्यंत शुभ रत्न।',
    ritual: 'कच्चे दूध, शहद व गंगाजल से स्नान कराकर पीले पुष्प अर्पित करें।',
    caution: 'हीरा, नीलम, गोमेद और लहसुनिया के साथ एक साथ न पहनें।',
  },
  शुक्र: {
    planetNameHi: 'शुक्र', nameHi: 'हीरा / ओपल (Diamond / Opal)', substitutes: 'सफ़ेद पुखराज / जरकन',
    weight: '0.5 – 1 कैरेट (ओपल 5–7 रत्ती)', metal: 'चाँदी या प्लेटिनम', finger: 'मध्यमा या अनामिका',
    day: 'शुक्रवार प्रातः', deity: 'माता लक्ष्मी', mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः (108 बार)',
    description: 'कला, सौंदर्य, वैवाहिक प्रेम, वाहन, सुख-सुविधाओं और आर्थिक आकर्षण में वृद्धि करने वाला रत्न।',
    ritual: 'गंगाजल व कच्चे दूध से शुद्ध कर माँ लक्ष्मी का स्मरण करें।',
    caution: 'माणिक्य, मोती और पुखराज के साथ योग्य परामर्श से ही पहनें।',
  },
  शनि: {
    planetNameHi: 'शनि', nameHi: 'नीलम (Blue Sapphire)', substitutes: 'जमुनिया (Amethyst) / नीली',
    weight: '4 – 6 रत्ती', metal: 'चाँदी या पंचधातु', finger: 'मध्यमा (Middle Finger)',
    day: 'शनिवार सायंकाल / प्रातः', deity: 'शनिदेव / श्री हनुमान जी', mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः (108 बार)',
    description: 'स्थिरता, कर्म-सिद्धि, अनुशासन, न्याय और दीर्घकालिक धन-लाभ देने वाला अत्यंत प्रभावशाली रत्न।',
    ritual: 'कम से कम 3–7 दिन परीक्षण के बाद ही स्थायी रूप से धारण करें।',
    caution: 'बिना अनुभवी ज्योतिषी की सलाह के नीलम कभी धारण न करें।',
  },
};

const RUDRAKSHA_COMBO_BY_MOON_LORD: Record<string, RudrakshaReport> = {
  सूर्य: {comboTitle: 'एक + बारह मुखी रुद्राक्ष', rulingPlanet: 'सूर्यदेव', mantra: 'ॐ ह्रीं नमः | ॐ क्रौं क्षौं रौं नमः ॥', summary: 'आपके जन्म स्वामी सूर्य के अनुकूल एक व बारह मुखी रुद्राक्ष संयोजन आत्मविश्वास, नेतृत्व और मानसिक तेज को सुदृढ़ करता है।', benefits: 'एकाग्रता, पद-प्रतिष्ठा, निर्णय क्षमता और स्वास्थ्य ऊर्जा में शुभ वृद्धि होती है।'},
  चंद्र: {comboTitle: 'दो + तेरह मुखी रुद्राक्ष', rulingPlanet: 'चंद्रदेव', mantra: 'ॐ नमः | ॐ ह्रीं नमः ॥', summary: 'चंद्रमा की शुभता हेतु दो मुखी व तेरह मुखी रुद्राक्ष मन की चंचलता शांत कर कार्यों में स्थिरता लाता है।', benefits: 'रिश्तों में मधुरता, मानसिक शांति, रचनात्मक सोच और संकल्प पूर्ण करने की शक्ति देता है।'},
  मंगल: {comboTitle: 'तीन + पाँच मुखी रुद्राक्ष', rulingPlanet: 'मंगलदेव', mantra: 'ॐ क्लीं नमः | ॐ ह्रीं नमः ॥', summary: 'तीन मुखी रुद्राक्ष आत्मबल व साहस बढ़ाता है और पाँच मुखी रुद्राक्ष विवेक एवं शांति का संतुलन देता है।', benefits: 'तनाव से मुक्ति, उत्साह, कार्यक्षमता और सकारात्मक ऊर्जा को सक्रिय रखता है।'},
  बुध: {comboTitle: 'चार + छह मुखी रुद्राक्ष', rulingPlanet: 'बुधदेव', mantra: 'ॐ ह्रीं नमः | ॐ ह्रीं हुं नमः ॥', summary: 'शिक्षा, वाणी और व्यापार में प्रगति हेतु चार मुखी व छह मुखी रुद्राक्ष विशेष अनुकूल माना जाता है।', benefits: 'स्मरण शक्ति, संवाद कौशल, तर्क बुद्धि और आत्मनियंत्रण में सुधार करता है।'},
  गुरु: {comboTitle: 'पाँच + सात मुखी रुद्राक्ष', rulingPlanet: 'बृहस्पति देव', mantra: 'ॐ ह्रीं नमः | ॐ हुं नमः ॥', summary: 'ज्ञान, समृद्धि और शुभ मार्गदर्शन के लिए पाँच मुखी के साथ सात मुखी रुद्राक्ष उत्तम योग बनाता है।', benefits: 'शांति, दीर्घकालीन उन्नति, आर्थिक अनुशासन और आध्यात्मिक संतुलन बढ़ाता है।'},
  शुक्र: {comboTitle: 'छह + आठ मुखी रुद्राक्ष', rulingPlanet: 'शुक्रदेव', mantra: 'ॐ ह्रीं हुं नमः | ॐ हुं नमः ॥', summary: 'आकर्षण, रचनात्मकता और सुख-शांति के लिए छह मुखी व आठ मुखी रुद्राक्ष धारण शुभ माना गया है।', benefits: 'पारिवारिक सौहार्द, बाधा निवारण, आत्मविश्वास और कलात्मक उन्नति प्रदान करता है।'},
  शनि: {comboTitle: 'सात + आठ मुखी रुद्राक्ष', rulingPlanet: 'शनिदेव', mantra: 'ॐ हुं नमः | ॐ नमः शिवाय ॥', summary: 'कर्म-बल, धैर्य और साढ़े साती/ढैय्या में शांति हेतु सात मुखी रुद्राक्ष सर्वोत्तम माना गया है।', benefits: 'जीवन में स्थिरता, भय-मुक्ति, आर्थिक संतुलन और कठिन समय में मनोबल देता है।'},
};

// Classic Chaldean Numerology letter map
const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8,
};

const reduceToSingle = (num: number): number => {
  let n = Math.abs(Math.floor(num));
  while (n > 9) {
    n = String(n).split('').reduce((acc, ch) => acc + Number(ch), 0);
  }
  return n === 0 ? 1 : n;
};

const NUMEROLOGY_META: Record<number, {
  ruler: string; friendly: string; neutral: string; evil: string;
  days: string; color: string; metal: string; god: string; stone: string; subStone: string;
  mantra: string; about: string; fast: string; vastu: string;
}> = {
  1: {ruler: 'सूर्य', friendly: '1, 2, 3, 9', neutral: '5', evil: '4, 6, 8', days: 'रविवार, सोमवार', color: 'नारंगी / सुनहरा', metal: 'सोना / ताँबा', god: 'सूर्यदेव / श्रीराम', stone: 'माणिक्य', subStone: 'लालड़ी', mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः', about: 'आप स्वाभिमानी, नेतृत्वशील और स्वतंत्र विचार वाले व्यक्ति हैं। नई पहल करने व ऊँचे लक्ष्य तय करने की स्वाभाविक क्षमता है।', fast: 'रविवार को बिना नमक का सात्विक भोजन व सूर्य अर्घ्य विशेष शुभ है।', vastu: 'पूर्व दिशा में कार्यस्थल या अध्ययन कक्ष रखें व भरपूर प्रातःकालीन प्रकाश आए।'},
  2: {ruler: 'चंद्र', friendly: '1, 3', neutral: '2, 5, 7', evil: '4, 6, 8, 9', days: 'सोमवार, शुक्रवार', color: 'सफ़ेद / हल्का क्रीम', metal: 'चाँदी', god: 'भगवान शिव', stone: 'मोती', subStone: 'चंद्रमणि', mantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः', about: 'आप संवेदनशील, कल्पनाशील, सहयोगी और शांतिप्रिय स्वभाव के हैं। कला, साहित्य और जन-संपर्क में आपकी पकड़ स्वाभाविक होती है।', fast: 'सोमवार व्रत व शिवलिंग पर जलाभिषेक से मन स्थिर व प्रसन्न रहता है।', vastu: 'उत्तर-पश्चिम या उत्तर दिशा को स्वच्छ व शांत रखना शुभ लाभ देता है।'},
  3: {ruler: 'गुरु', friendly: '1, 2, 9', neutral: '3, 5, 7', evil: '4, 6, 8', days: 'गुरुवार, मंगलवार', color: 'पीला / केसरिया', metal: 'सोना / पीतल', god: 'भगवान विष्णु', stone: 'पुखराज', subStone: 'सुनहला', mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः', about: 'आप ज्ञानी, अनुशासित, आशावादी और उत्तम मार्गदर्शक हैं। शिक्षा, सलाह, प्रबंधन और रचनात्मक कार्यों में विशेष सम्मान मिलता है।', fast: 'गुरुवार को पीले वस्त्र पहनें व केले के वृक्ष का पूजन करें।', vastu: 'उत्तर-पूर्व (ईशान कोण) में पूजा स्थान व अध्ययन मेज़ रखें।'},
  4: {ruler: 'राहु', friendly: '1, 6, 8', neutral: '2, 7, 9', evil: '3, 5', days: 'रविवार, शनिवार', color: 'नीला / स्लेटी', metal: 'पंचधातु / सीसा', god: 'श्री गणेश जी', stone: 'गोमेद', subStone: 'काला हकीक', mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः', about: 'आपकी सोच परंपरा से हटकर, व्यावहारिक और सुधारवादी होती है। जीवन में अचानक बड़े अवसर और परिवर्तन आपकी पहचान बनाते हैं।', fast: 'शनिवार सायंकाल तिल का दीपक जलाएँ व गणेश जी की नियमित उपासना करें।', vastu: 'दक्षिण-पश्चिम (नैऋत्य) कोना व्यवस्थित और भारी रखना स्थिरता लाता है।'},
  5: {ruler: 'बुध', friendly: '1, 4, 6', neutral: '3, 5, 8', evil: '2, 7, 9', days: 'बुधवार, शुक्रवार', color: 'हरा / फ़िरोज़ी', metal: 'काँसा / सोना', god: 'श्री गणेश जी / विष्णु', stone: 'पन्ना', subStone: 'पेरिडॉट', mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः', about: 'आप तीव्र बुद्धि, संवाद-कौशल और तेज़ निर्णय लेने की क्षमता रखते हैं। व्यापार, तकनीक, मीडिया और यात्रा से जुड़े क्षेत्रों में चमक मिलती है।', fast: 'बुधवार को हरी मूंग दान व गणेश अथर्वशीर्ष/चालीसा पाठ शुभ है।', vastu: 'उत्तर दिशा में हरे पौधे व स्वच्छ कार्य-स्थान रखें।'},
  6: {ruler: 'शुक्र', friendly: '4, 5, 8', neutral: '1, 7', evil: '2, 3, 9', days: 'शुक्रवार, बुधवार', color: 'सफ़ेद / गुलाबी', metal: 'चाँदी / प्लेटिनम', god: 'माता लक्ष्मी', stone: 'हीरा / ओपल', subStone: 'सफ़ेद पुखराज', mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः', about: 'आप सौंदर्यप्रिय, मिलनसार, ज़िम्मेदार और आकर्षक व्यक्तित्व के हैं। परिवार, कला, डिज़ाइन और सुख-सुविधाओं के निर्माण में कुशल हैं।', fast: 'शुक्रवार को माँ लक्ष्मी का पूजन व खीर/श्वेत वस्तुओं का दान शुभ है।', vastu: 'दक्षिण-पूर्व (आग्नेय कोण) में स्वच्छता और प्रकाश व्यवस्था श्रेष्ठ रखें।'},
  7: {ruler: 'केतु', friendly: '2, 5, 6', neutral: '1, 4, 9', evil: '3, 7, 8', days: 'सोमवार, गुरुवार', color: 'हल्का पीला / सफ़ेद', metal: 'चाँदी / पंचधातु', god: 'श्री गणेश जी / शिव', stone: 'लहसुनिया', subStone: 'फ़िरोज़ा', mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः', about: 'आप गहरे विचारक, अंतर्ज्ञानी, शोध-प्रिय और आध्यात्मिक रुझान वाले व्यक्ति हैं। शांत चिंतन से जटिल समस्याओं का समाधान खोज लेते हैं।', fast: 'गुरुवार या चतुर्थी को गणेश वंदना और ध्यान-साधना विशेष फलदायी है।', vastu: 'पूर्व या उत्तर-पूर्व दिशा में ध्यान/पठन का शांत स्थान बनाएँ।'},
  8: {ruler: 'शनि', friendly: '4, 5, 6', neutral: '7', evil: '1, 2, 9', days: 'शनिवार, शुक्रवार', color: 'गहरा नीला / काला', metal: 'लोहा / चाँदी', god: 'शनिदेव / हनुमान जी', stone: 'नीलम', subStone: 'जमुनिया', mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः', about: 'आप धैर्यवान, कर्मठ, न्यायप्रिय और दीर्घकालिक सफलता के निर्माता हैं। संघर्ष के बाद जीवन में मजबूत और स्थायी उपलब्धि मिलती है।', fast: 'शनिवार को हनुमान चालीसा पाठ, पीपल पूजन व ज़रूरतमंद की सेवा करें।', vastu: 'पश्चिम दिशा में शांत व अनुशासित कार्यस्थल विशेष प्रगति देता है।'},
  9: {ruler: 'मंगल', friendly: '1, 2, 3', neutral: '4, 7', evil: '5, 6, 8', days: 'मंगलवार, गुरुवार', color: 'लाल / केसरिया', metal: 'ताँबा / सोना', god: 'श्री हनुमान जी', stone: 'मूंगा', subStone: 'लाल हकीक', mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः', about: 'आप ऊर्जावान, साहसी, स्पष्टवादी और परोपकारी स्वभाव के हैं। संकल्प कर लें तो कठिनतम कार्य को भी पूर्ण कर दिखाते हैं।', fast: 'मंगलवार को हनुमान चालीसा/सुंदरकांड पाठ व गुड़-चने का प्रसाद शुभ है।', vastu: 'दक्षिण दिशा को व्यवस्थित रखें व लाल/केसरिया शुभ चिह्न लगाएँ।'},
};

// Classical permanent friendship (Naisargika Maitri) for Sun..Saturn (indices 0..6)
const CLASSICAL_KEYS: PlanetKey[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
const CLASSICAL_NAMES = ['सूर्य', 'चंद्र', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
const PERMANENT_REL: Record<PlanetKey, {friends: PlanetKey[]; enemies: PlanetKey[]}> = {
  sun: {friends: ['moon', 'mars', 'jupiter'], enemies: ['venus', 'saturn']},
  moon: {friends: ['sun', 'mercury'], enemies: []},
  mars: {friends: ['sun', 'moon', 'jupiter'], enemies: ['mercury']},
  mercury: {friends: ['sun', 'venus'], enemies: ['moon']},
  jupiter: {friends: ['sun', 'moon', 'mars'], enemies: ['mercury', 'venus']},
  venus: {friends: ['mercury', 'saturn'], enemies: ['sun', 'moon']},
  saturn: {friends: ['mercury', 'venus'], enemies: ['sun', 'moon', 'mars']},
  rahu: {friends: ['mercury', 'venus', 'saturn'], enemies: ['sun', 'moon', 'mars']},
  ketu: {friends: ['mars', 'venus', 'saturn'], enemies: ['sun', 'moon']},
};

const PLANET_PROFILE_META: Record<PlanetKey, {en: string; sym: string; color: string; karaka: string; mantra: string}> = {
  sun: {en: 'Sun', sym: '☉', color: '#E04F26', karaka: 'सूर्य आत्मा, पिता, स्वास्थ्य, तेज, आत्मविश्वास, नेतृत्व, सरकारी पद और मान-सम्मान के प्रमुख कारक हैं।', mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः'},
  moon: {en: 'Moon', sym: '☽', color: '#5A78C7', karaka: 'चंद्रमा मन, भावनाएँ, माता, मानसिक शांति, कल्पना शक्ति और जीवन में तरलता व सुख के कारक हैं।', mantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः'},
  mars: {en: 'Mars', sym: '♂', color: '#C9382B', karaka: 'मंगल साहस, पराक्रम, ऊर्जा, भाई-बहन, भूमि-भवन, तकनीक और संघर्ष क्षमता के प्रमुख कारक हैं।', mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः'},
  mercury: {en: 'Mercury', sym: '☿', color: '#2F8A4E', karaka: 'बुध बुद्धि, वाणी, व्यापार, गणित, लेखन, संचार कौशल और तर्क शक्ति के स्वामी ग्रह हैं।', mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः'},
  jupiter: {en: 'Jupiter', sym: '♃', color: '#D49A1A', karaka: 'गुरु ज्ञान, धर्म, संतान, उच्च शिक्षा, भाग्य, धन-समृद्धि, विवाह सुख और गुरु कृपा के कारक हैं।', mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः'},
  venus: {en: 'Venus', sym: '♀', color: '#C95A8B', karaka: 'शुक्र प्रेम, विवाह, सौंदर्य, कला, वाहन, विलासिता, आर्थिक आकर्षण और पारिवारिक सुख के कारक हैं।', mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः'},
  saturn: {en: 'Saturn', sym: '♄', color: '#2E4057', karaka: 'शनि कर्म, न्याय, धैर्य, अनुशासन, परिश्रम, सेवा, दीर्घायु और स्थायी सफलता के सर्वोच्च शिक्षक हैं।', mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः'},
  rahu: {en: 'Rahu', sym: '☊', color: '#3E424B', karaka: 'राहु महत्वाकांक्षा, विदेशी संपर्क, आधुनिक तकनीक, शोध, अचानक उन्नति और अनूठी सोच का प्रतिनिधित्व करते हैं।', mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः'},
  ketu: {en: 'Ketu', sym: '☋', color: '#9E7342', karaka: 'केतु मोक्ष, वैराग्य, पूर्व जन्म के संस्कार, अंतर्ज्ञान, आध्यात्मिक उन्नति और सूक्ष्म विद्या के कारक हैं।', mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः'},
};

const resolveBirthCity = (place: string): {city: BirthCity; note: string} => {
  const q = place.trim().toLowerCase();
  if (q) {
    const match = BIRTH_CITIES.find(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        q.includes(c.name.split('(')[0].trim().toLowerCase()) ||
        q.includes((c.name.match(/\(([^)]+)\)/)?.[1] ?? '').toLowerCase())
    );
    if (match) return {city: match, note: `${match.name}, ${match.state}`};
  }
  const fallback = BIRTH_CITIES.find((c) => c.name.includes('Ujjain')) ?? BIRTH_CITIES[0];
  return {
    city: fallback,
    note: place.trim()
      ? `${place.trim()} (मानक उज्जैन/IST निर्देशांक प्रयुक्त)`
      : 'उज्जैन (भारत मानक IST निर्देशांक)',
  };
};

const formatHindiMonthYear = (ms: number): string => {
  const d = new Date(ms);
  const months = ['जन', 'फर', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुला', 'अग', 'सितं', 'अक्टू', 'नवं', 'दिसं'];
  return `${months[d.getMonth()]} ${d.getFullYear()}`;
};

const formatHindiDateShort = (ms: number): string => {
  const d = new Date(ms);
  return `${pad2(d.getDate())}-${pad2(d.getMonth() + 1)}-${d.getFullYear()}`;
};

const getKaranaName = (diffDeg: number): string => {
  const idx = Math.floor(diffDeg / 6) % 60;
  if (idx === 0) return 'किंस्तुघ्न';
  if (idx === 57) return 'शकुनि';
  if (idx === 58) return 'चतुष्पाद';
  if (idx === 59) return 'नाग';
  return KARANA_ROTATING_HI[(idx - 1) % 7];
};

const getPayaByHouse = (houseFromLagna: number): string => {
  if ([1, 6, 11].includes(houseFromLagna)) return 'स्वर्ण पाया';
  if ([2, 5, 9].includes(houseFromLagna)) return 'रजत पाया (अत्यंत शुभ)';
  if ([3, 7, 10].includes(houseFromLagna)) return 'ताम्र पाया';
  return 'लौह पाया';
};

export const generateKundliReport = (input: KundliInput): KundliReport => {
  const {city, note} = resolveBirthCity(input.birthPlace);
  const [yStr, mStr, dStr] = (input.dob || '1998-01-01').split('-');
  const [hhStr, mmStr] = (input.birthTime || '06:00').split(':');

  const year = Number(yStr) || 1998;
  const month = (Number(mStr) || 1) - 1;
  const day = Number(dStr) || 1;
  const hour = Number(hhStr) || 6;
  const minute = Number(mmStr) || 0;

  const localAsUtcMs = Date.UTC(year, month, day, hour, minute, 0);
  const birthUtcMs = localAsUtcMs - city.tzOffsetHours * 3600000;
  const jd = toJulianDay(birthUtcMs);
  const ayanamsha = lahiriAyanamsha(jd);

  const trop = computePlanetaryTropicalLongitudes(jd);
  const tropPrev = computePlanetaryTropicalLongitudes(jd - 0.5);
  const tropNext = computePlanetaryTropicalLongitudes(jd + 0.5);

  const lagnaLon = computeSiderealAscendant(jd, city.lat, city.lon, ayanamsha);
  const lagnaIndex = Math.floor(lagnaLon / 30) % 12;
  const navamsaLagnaIndex = computeNavamsaRashiIndex(lagnaLon);

  const sunriseSunset = computeSunriseSunset(year, month, day, city.lat, city.lon, city.tzOffsetHours);

  const defs: Array<{key: PlanetKey; nameHi: string; abbrHi: string}> = [
    {key: 'sun', nameHi: 'सूर्य', abbrHi: 'सू'},
    {key: 'moon', nameHi: 'चंद्र', abbrHi: 'चं'},
    {key: 'mars', nameHi: 'मंगल', abbrHi: 'मं'},
    {key: 'mercury', nameHi: 'बुध', abbrHi: 'बु'},
    {key: 'jupiter', nameHi: 'गुरु', abbrHi: 'गु'},
    {key: 'venus', nameHi: 'शुक्र', abbrHi: 'शु'},
    {key: 'saturn', nameHi: 'शनि', abbrHi: 'श'},
    {key: 'rahu', nameHi: 'राहु', abbrHi: 'रा'},
    {key: 'ketu', nameHi: 'केतु', abbrHi: 'के'},
  ];

  const moonSidereal = mod360(trop.moon - ayanamsha);
  const sunSidereal = mod360(trop.sun - ayanamsha);
  const moonRashiIndex = Math.floor(moonSidereal / 30) % 12;

  // Houses owned by each planet name (Hindi) from Lagna
  const housesByLordName = new Map<string, number[]>();
  for (let h = 1; h <= 12; h++) {
    const lord = RASHI_META[(lagnaIndex + h - 1) % 12].lord;
    housesByLordName.set(lord, [...(housesByLordName.get(lord) ?? []), h]);
  }

  const planets: PlanetPosition[] = defs.map((def) => {
    const sidLon = mod360(trop[def.key] - ayanamsha);
    const rashiIndex = Math.floor(sidLon / 30) % 12;
    const navamsaRashiIndex = computeNavamsaRashiIndex(sidLon);
    const degreeInRashi = sidLon % 30;
    const houseFromLagna = ((rashiIndex - lagnaIndex + 12) % 12) + 1;
    const houseFromMoon = ((rashiIndex - moonRashiIndex + 12) % 12) + 1;

    const nakSpan = 360 / 27;
    const nakIdx = Math.floor(sidLon / nakSpan) % 27;
    const pada = Math.min(4, Math.floor((sidLon % nakSpan) / (nakSpan / 4)) + 1);

    // Motion check for retrograde
    let isRetrograde = false;
    if (def.key === 'rahu' || def.key === 'ketu') {
      isRetrograde = true;
    } else if (def.key !== 'sun' && def.key !== 'moon') {
      let delta = tropNext[def.key] - tropPrev[def.key];
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      isRetrograde = delta < 0;
    }

    // Combustion check vs Sun
    let isCombust = false;
    if (COMBUST_ORB[def.key]) {
      let dist = Math.abs(sidLon - sunSidereal);
      if (dist > 180) dist = 360 - dist;
      isCombust = dist <= COMBUST_ORB[def.key];
    }

    let dignity: PlanetPosition['dignity'] = 'सामान्य';
    if (EXALT_RASHI[def.key] === rashiIndex) dignity = 'उच्च';
    else if (DEBIL_RASHI[def.key] === rashiIndex) dignity = 'नीच';
    else if (OWN_RASHI[def.key]?.includes(rashiIndex)) dignity = 'स्वगृही';

    const housesOwned = housesByLordName.get(def.nameHi) ?? [];
    const ownsKendra = housesOwned.some((h) => [1, 4, 7, 10].includes(h));
    const ownsTrikona = housesOwned.some((h) => [1, 5, 9].includes(h));
    const ownsDusthana = housesOwned.every((h) => [6, 8, 12].includes(h)) && housesOwned.length > 0;

    let natureRole: PlanetPosition['natureRole'] = 'सम';
    if (def.key === 'rahu' || def.key === 'ketu') natureRole = 'पाप';
    else if (ownsKendra && ownsTrikona && housesOwned.length > 1) natureRole = 'योगकारक';
    else if (ownsTrikona || dignity === 'उच्च' || dignity === 'स्वगृही') natureRole = 'शुभ';
    else if (ownsDusthana || dignity === 'नीच') natureRole = 'पाप';

    const rMeta = RASHI_META[rashiIndex];
    const navName = RASHI_META[navamsaRashiIndex].nameHi;
    const hInfo = HOUSE_META[houseFromLagna];
    const noteHi = `${houseFromLagna}वें भाव (${hInfo.nameHi}) में ${rMeta.nameHi} राशि के अंतर्गत ${dignity} स्थिति।`;

    return {
      key: def.key,
      nameHi: def.nameHi,
      abbrHi: def.abbrHi,
      longitude: sidLon,
      rashiIndex,
      rashiName: rMeta.nameHi,
      signLord: rMeta.lord,
      navamsaRashiIndex,
      navamsaRashiName: navName,
      degreeInRashi,
      dmsLabel: formatDMS(degreeInRashi),
      houseFromLagna,
      houseFromMoon,
      nakshatraName: NAKSHATRA_META[nakIdx].name,
      nakshatraLord: NAKSHATRA_META[nakIdx].lord,
      nakshatraPada: pada,
      dignity,
      isRetrograde,
      isCombust,
      awastha: computeAwastha(rashiIndex, degreeInRashi),
      housesOwned,
      natureRole,
      noteHi,
    };
  });

  const navamsaPlanets: PlanetPosition[] = planets.map((p) => ({
    ...p,
    rashiIndex: p.navamsaRashiIndex,
    rashiName: p.navamsaRashiName,
    houseFromLagna: ((p.navamsaRashiIndex - navamsaLagnaIndex + 12) % 12) + 1,
  }));

  // Build Divisional Charts (Vargas)
  const makeVarga = (
    id: DivisionalChart['id'],
    titleHi: string,
    significanceHi: string,
    fn: (lon: number) => number
  ): DivisionalChart => {
    const lIdx = fn(lagnaLon);
    return {
      id,
      titleHi,
      significanceHi,
      lagnaIndex: lIdx,
      lagnaRashiName: RASHI_META[lIdx].nameHi,
      planets: planets.map((p) => ({
        key: p.key,
        nameHi: p.nameHi,
        abbrHi: p.abbrHi,
        rashiIndex: fn(p.longitude),
      })),
    };
  };

  const divisionalCharts: DivisionalChart[] = [
    makeVarga('D2', 'होरा चक्र (D2)', 'धन, संचित संपत्ति एवं समृद्धि', computeHoraRashi),
    makeVarga('D3', 'द्रेष्काण चक्र (D3)', 'पराक्रम, भाई-बहन एवं साहस', computeDrekkanaRashi),
    makeVarga('D4', 'चतुर्थांश चक्र (D4)', 'भूमि, वाहन, घर एवं भाग्य', computeChaturthamsaRashi),
    makeVarga('D7', 'सप्तांश चक्र (D7)', 'संतान, वंश एवं रचनात्मकता', computeSaptamsaRashi),
    makeVarga('D9', 'नवांश चक्र (D9)', 'विवाह, धर्म एवं ग्रह का सूक्ष्म बल', computeNavamsaRashiIndex),
    makeVarga('D10', 'दशमांश चक्र (D10)', 'करियर, पद-प्रतिष्ठा एवं कर्मक्षेत्र', computeDashamsaRashi),
    makeVarga('D12', 'द्वादशांश चक्र (D12)', 'माता-पिता, कुल एवं पैतृक सुख', computeDwadashamsaRashi),
  ];

  // Composite Planetary Friendship Matrices (Permanent / Temporal / Five-Fold)
  const permanent: string[][] = [];
  const temporal: string[][] = [];
  const fiveFold: string[][] = [];

  for (let i = 0; i < CLASSICAL_KEYS.length; i++) {
    const k1 = CLASSICAL_KEYS[i];
    const p1 = planets.find((p) => p.key === k1)!;
    const pRow: string[] = [];
    const tRow: string[] = [];
    const fRow: string[] = [];
    for (let j = 0; j < CLASSICAL_KEYS.length; j++) {
      if (i === j) {
        pRow.push('—'); tRow.push('—'); fRow.push('—');
        continue;
      }
      const k2 = CLASSICAL_KEYS[j];
      const p2 = planets.find((p) => p.key === k2)!;

      const permScore = PERMANENT_REL[k1].friends.includes(k2)
        ? 1
        : PERMANENT_REL[k1].enemies.includes(k2)
          ? -1
          : 0;
      pRow.push(permScore === 1 ? 'मित्र' : permScore === -1 ? 'शत्रु' : 'सम');

      const houseDiff = ((p2.rashiIndex - p1.rashiIndex + 12) % 12) + 1;
      const tempScore = [2, 3, 4, 10, 11, 12].includes(houseDiff) ? 1 : -1;
      tRow.push(tempScore === 1 ? 'मित्र' : 'शत्रु');

      const total = permScore + tempScore;
      fRow.push(
        total >= 2 ? 'अधिमित्र' : total === 1 ? 'मित्र' : total === 0 ? 'सम' : total === -1 ? 'शत्रु' : 'अधिशत्रु'
      );
    }
    permanent.push(pRow);
    temporal.push(tRow);
    fiveFold.push(fRow);
  }

  const friendship: FriendshipMatrices = {
    planets: CLASSICAL_NAMES,
    permanent,
    temporal,
    fiveFold,
  };

  const moonPlanet = planets.find((p) => p.key === 'moon')!;
  const sunPlanet = planets.find((p) => p.key === 'sun')!;
  const marsPlanet = planets.find((p) => p.key === 'mars')!;
  const mercuryPlanet = planets.find((p) => p.key === 'mercury')!;
  const jupiterPlanet = planets.find((p) => p.key === 'jupiter')!;
  const saturnPlanet = planets.find((p) => p.key === 'saturn')!;
  const rahuPlanet = planets.find((p) => p.key === 'rahu')!;
  const ketuPlanet = planets.find((p) => p.key === 'ketu')!;

  const nakSpan = 360 / 27;
  const moonNakIdx = Math.floor(moonSidereal / nakSpan) % 27;
  const moonNakMeta = NAKSHATRA_META[moonNakIdx];
  const moonPada = moonPlanet.nakshatraPada;
  const luckyLetter = moonNakMeta.padas[moonPada - 1] ?? moonNakMeta.padas[0];

  // Birth Panchang
  const localBirthDate = new Date(Date.UTC(year, month, day));
  const vara = WEEKDAYS_HI[localBirthDate.getUTCDay()];
  const diffMoonSun = mod360(moonSidereal - sunSidereal);
  const tithiIdx = Math.floor(diffMoonSun / 12) % 30;
  const paksha = tithiIdx < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const tithi = TITHI_NAMES_HI[tithiIdx];
  const yogaIdx = Math.floor(mod360(moonSidereal + sunSidereal) / nakSpan) % 27;
  const yoga = YOGA_NAMES_HI[yogaIdx];
  const karana = getKaranaName(diffMoonSun);

  const birthPanchang = {
    vara,
    tithi,
    paksha,
    yoga,
    karana,
    ayanamshaLabel: `${ayanamsha.toFixed(2)}° (लाहिड़ी)`,
    coordinatesLabel: `${city.lat.toFixed(2)}°N, ${city.lon.toFixed(2)}°E`,
  };

  // Vimshottari Mahadasha + full 9x9 Antardasha matrix
  const fractionPassed = (moonSidereal % nakSpan) / nakSpan;
  const fractionRemaining = Math.max(0, Math.min(1, 1 - fractionPassed));
  const startOrderIdx = Math.max(
    0,
    VIMSHOTTARI_ORDER.findIndex((x) => x.planet === moonNakMeta.lord)
  );

  const MS_PER_YEAR = 365.2425 * 86400000;
  const nowMs = Date.now();
  const mahadashas: MahadashaEntry[] = [];
  const allMahadashaAntardashas: MahadashaAntardashaBlock[] = [];
  let cursorMs = birthUtcMs;

  for (let i = 0; i < 9; i++) {
    const def = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
    const spanYears = i === 0 ? def.years * fractionRemaining : def.years;
    const endMs = cursorMs + spanYears * MS_PER_YEAR;
    const status: MahadashaEntry['status'] =
      endMs < nowMs ? 'past' : cursorMs <= nowMs && nowMs <= endMs ? 'active' : 'future';

    const mEntry: MahadashaEntry = {
      planet: def.planet,
      years: Number(spanYears.toFixed(1)),
      startYear: new Date(cursorMs).getFullYear(),
      endYear: new Date(endMs).getFullYear(),
      startMs: cursorMs,
      endMs,
      startDateLabel: formatHindiMonthYear(cursorMs),
      endDateLabel: formatHindiMonthYear(endMs),
      status,
      phal: def.phal,
      remedy: def.remedy,
    };
    mahadashas.push(mEntry);

    // Build all 9 Antardashas inside this Mahadasha
    const mIdx = (startOrderIdx + i) % 9;
    const antardashas: AntardashaEntry[] = [];
    // Compute theoretical full start so birth-truncated first Mahadasha shows remaining sub-periods properly
    const fullSpanMs = def.years * MS_PER_YEAR;
    let adCursor = i === 0 ? endMs - fullSpanMs : cursorMs;
    for (let j = 0; j < 9; j++) {
      const subDef = VIMSHOTTARI_ORDER[(mIdx + j) % 9];
      const subDurMs = ((def.years * subDef.years) / 120) * MS_PER_YEAR;
      const subEnd = j === 8 ? endMs : adCursor + subDurMs;
      if (subEnd > cursorMs) {
        const effStart = Math.max(cursorMs, adCursor);
        const adStatus: AntardashaEntry['status'] =
          subEnd < nowMs ? 'past' : effStart <= nowMs && nowMs <= subEnd ? 'active' : 'future';
        antardashas.push({
          planet: subDef.planet,
          months: Number(((subEnd - effStart) / (MS_PER_YEAR / 12)).toFixed(1)),
          startDateLabel: formatHindiDateShort(effStart),
          endDateLabel: formatHindiDateShort(subEnd),
          status: adStatus,
        });
      }
      adCursor = subEnd;
    }
    allMahadashaAntardashas.push({mahadasha: mEntry, antardashas});
    cursorMs = endMs;
  }

  const activeBlock =
    allMahadashaAntardashas.find((b) => b.mahadasha.status === 'active') ?? allMahadashaAntardashas[0];
  const activeMahadasha = activeBlock.mahadasha;
  const activeAntardashas = activeBlock.antardashas;
  const activeAntardasha =
    activeAntardashas.find((a) => a.status === 'active') ?? activeAntardashas[0];

  // Complete 12-House Bhava Phal
  const bhavaPhal: BhavaPhalEntry[] = Array.from({length: 12}, (_, i) => {
    const house = i + 1;
    const rashiIdx = (lagnaIndex + i) % 12;
    const rMeta = RASHI_META[rashiIdx];
    const hMeta = HOUSE_META[house];
    const occupants = planets.filter((p) => p.houseFromLagna === house);
    const planetNames = occupants.map((p) => `${p.nameHi} (${p.dignity}${p.isRetrograde ? ', व' : ''})`);
    const summaryHi =
      occupants.length > 0
        ? `${hMeta.descHi}। यहाँ ${occupants.map((p) => p.nameHi).join(', ')} स्थित होने से इस भाव के फल सक्रिय व विशेष प्रभावशाली रहेंगे।`
        : `${hMeta.descHi}। इस भाव के स्वामी ${rMeta.lord} हैं — इनकी स्थिति व दृष्टि से इस क्षेत्र में प्रगति मिलेगी।`;
    return {
      house,
      nameHi: hMeta.nameHi,
      karakaHi: hMeta.karakaHi,
      rashiName: rMeta.nameHi,
      lord: rMeta.lord,
      planetsHere: planetNames,
      summaryHi,
    };
  });

  // Enhanced Mangal Dosh Analysis with weighted percentage
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const isManglik = manglikHouses.includes(marsPlanet.houseFromLagna);
  const factors: string[] = [];
  let manglikScore = 0;
  for (const [label, pl, wt] of [
    ['मंगल', marsPlanet, 28],
    ['शनि', saturnPlanet, 12],
    ['सूर्य', sunPlanet, 10],
    ['राहु', rahuPlanet, 8],
    ['केतु', ketuPlanet, 8],
  ] as const) {
    if (manglikHouses.includes(pl.houseFromLagna)) {
      manglikScore += wt;
      factors.push(`${label} लग्न से ${pl.houseFromLagna}वें भाव में स्थित है।`);
    }
    if (pl.key === 'mars' && manglikHouses.includes(pl.houseFromMoon)) {
      manglikScore += 12;
      factors.push(`मंगल चंद्र लग्न से ${pl.houseFromMoon}वें भाव में स्थित है।`);
    }
  }
  const manglikPercentage = Math.min(85, manglikScore);
  const manglik = {
    isManglik,
    percentage: Number(manglikPercentage.toFixed(2)),
    marsHouse: marsPlanet.houseFromLagna,
    factors: factors.length ? factors : ['लग्न व चंद्र से कोई प्रमुख मांगलिक स्थिति सक्रिय नहीं है।'],
    summary: isManglik
      ? `मंगल आपके लग्न से ${marsPlanet.houseFromLagna}वें भाव में स्थित है (आंशिक/पारंपरिक मांगलिक प्रभाव ~${manglikPercentage}%)। यह ऊर्जा व साहस भी देता है; विवाह से पूर्व योग्य विद्वान से कुंडली मिलान और मंगल शांति/हनुमान चालीसा पाठ उत्तम माना गया है।`
      : `मंगल आपके लग्न से ${marsPlanet.houseFromLagna}वें भाव में है (प्रभाव ~${manglikPercentage}%) — आपकी कुंडली प्रमुख मांगलिक दोष से मुक्त (अमांगलिक) है।`,
    remedies: [
      'प्रत्येक मंगलवार को श्री हनुमान चालीसा का पाठ एवं सिंदूर/लाल पुष्प अर्पण करें।',
      'मंगल मंत्र “ॐ क्रां क्रीं क्रौं सः भौमाय नमः” का 108 बार जाप करें।',
      'मंगलवार को लाल मसूर की दाल या गुड़ का यथाशक्ति दान करें।',
    ],
  };

  // Kaal Sarp Yog check (exact 12-type name by Rahu's house)
  const seven = planets.filter((p) => p.key !== 'rahu' && p.key !== 'ketu');
  const rLon = rahuPlanet.longitude;
  const allForward = seven.every((p) => mod360(p.longitude - rLon) <= 180);
  const allBackward = seven.every((p) => mod360(p.longitude - rLon) >= 180);
  const kaalSarpPresent = allForward || allBackward;
  const ksInfo = KAAL_SARP_TYPES[(rahuPlanet.houseFromLagna - 1) % 12];
  const kaalSarp = {
    present: kaalSarpPresent,
    typeNameHi: kaalSarpPresent ? ksInfo.name : 'नहीं है',
    directionHi: kaalSarpPresent ? ksInfo.dir : '—',
    summary: kaalSarpPresent
      ? `सभी सात प्रमुख ग्रह राहु और केतु के एक ही अर्धवृत्त में हैं, जिससे ${ksInfo.name} (${ksInfo.dir}) का संकेत बनता है। घबराने की आवश्यकता नहीं — नियमित शिव आराधना, धैर्य और अनुशासन से यही योग जीवन में बड़ी ऊँचाई देता है।`
      : 'सभी प्रमुख ग्रह राहु-केतु अक्ष के दोनों ओर संतुलित हैं, इसलिए आपकी कुंडली में कालसर्प योग नहीं है।',
    remedies: [
      'महाशिवरात्रि या श्रावण सोमवार को भगवान शिव का रुद्राभिषेक करें।',
      'प्रतिदिन प्रातः “ॐ नमः शिवाय” एवं महामृत्युंजय मंत्र का 11 या 108 बार जाप करें।',
      'नाग पंचमी पर शिव मंदिर में पूजन व सात्विक दान करें।',
    ],
  };

  // Shani Sade Sati & Dhaiya (live transit estimate)
  const nowJd = toJulianDay(nowMs);
  const nowAyan = lahiriAyanamsha(nowJd);
  const nowTrop = computePlanetaryTropicalLongitudes(nowJd);
  const currentSaturnSidereal = mod360(nowTrop.saturn - nowAyan);
  const currentSaturnRashiIdx = Math.floor(currentSaturnSidereal / 30) % 12;
  const currentSaturnRashi = RASHI_META[currentSaturnRashiIdx].nameHi;
  const satFromMoon = ((currentSaturnRashiIdx - moonRashiIndex + 12) % 12) + 1;

  const sadeRemedies = [
    'माता-पिता, गुरुजनों तथा समाज के श्रमशील व ज़रूरतमंद लोगों का सम्मान व सेवा करें।',
    'प्रत्येक शनिवार को श्री हनुमान चालीसा पाठ एवं पीपल के वृक्ष के नीचे सरसों के तेल का दीपक जलाएँ।',
    'शनिवार को काला तिल, उड़द, तेल या काले वस्त्र का यथाशक्ति दान करें।',
  ];

  let sadeSati: KundliReport['sadeSati'];
  if (satFromMoon === 12 || satFromMoon === 1 || satFromMoon === 2) {
    const phaseLabel =
      satFromMoon === 12 ? 'प्रथम चरण (उदय)' : satFromMoon === 1 ? 'द्वितीय चरण (शिखर)' : 'तृतीय चरण (अस्त)';
    sadeSati = {
      status: 'active',
      phaseLabel: `साढ़े साती सक्रिय — ${phaseLabel}`,
      currentSaturnRashi,
      summary: `वर्तमान गोचर में शनिदेव ${currentSaturnRashi} राशि में (आपकी चंद्र राशि से ${satFromMoon}वें भाव) हैं। यह काल धैर्य, मेहनत और अनुशासन सिखाकर जीवन को मजबूत नींव देता है।`,
      remedies: sadeRemedies,
    };
  } else if (satFromMoon === 4 || satFromMoon === 8) {
    sadeSati = {
      status: 'dhaiya',
      phaseLabel: `शनि ढैय्या (पनौती) — ${satFromMoon}वाँ गोचर`,
      currentSaturnRashi,
      summary: `वर्तमान में शनिदेव ${currentSaturnRashi} राशि में (चंद्र से ${satFromMoon}वें स्थान) चल रहे हैं। कार्यक्षेत्र व खर्चों में संयम रखें और निरंतर परिश्रम जारी रखें।`,
      remedies: sadeRemedies,
    };
  } else {
    sadeSati = {
      status: 'free',
      phaseLabel: 'साढ़े साती व ढैय्या से मुक्त',
      currentSaturnRashi,
      summary: `वर्तमान में शनिदेव ${currentSaturnRashi} राशि में (आपकी चंद्र राशि से ${satFromMoon}वें भाव) हैं — अतः आप इस समय शनि साढ़े साती और ढैय्या दोनों के प्रभाव से मुक्त हैं।`,
      remedies: sadeRemedies,
    };
  }

  // Positive Yogas
  const yogas: Array<{title: string; description: string}> = [];
  if ([1, 4, 7, 10].includes(jupiterPlanet.houseFromMoon)) {
    yogas.push({
      title: 'गजकेसरी योग',
      description: 'गुरु और चंद्रमा एक-दूसरे से केंद्र भाव में हैं। यह योग बुद्धि, मान-सम्मान, धैर्य और शुभ आर्थिक प्रगति का संकेत देता है।',
    });
  }
  if (sunPlanet.rashiIndex === mercuryPlanet.rashiIndex) {
    yogas.push({
      title: 'बुधादित्य योग',
      description: `सूर्य और बुध दोनों ${sunPlanet.rashiName} राशि में साथ हैं। यह तीव्र बुद्धि, वाणी कौशल और शिक्षा/करियर में विशेष चमक देता है।`,
    });
  }
  const strongPlanets = planets.filter((p) => p.dignity === 'उच्च' || p.dignity === 'स्वगृही');
  if (strongPlanets.length > 0) {
    yogas.push({
      title: 'बलवान ग्रह योग',
      description: `${strongPlanets.map((p) => `${p.nameHi} (${p.dignity})`).join(', ')} अपनी मजबूत राशि में हैं, जो जीवन की महत्वपूर्ण चुनौतियों में विशेष सहायता प्रदान करते हैं।`,
    });
  }
  if ([1, 4, 7, 10, 5, 9].includes(jupiterPlanet.houseFromLagna)) {
    yogas.push({
      title: 'शुभ गुरु दृष्टि योग',
      description: `गुरुदेव लग्न से ${jupiterPlanet.houseFromLagna}वें श्रेष्ठ भाव में विराजित हैं, जो ज्ञान, भाग्य और पारिवारिक कल्याण में वृद्धि करते हैं।`,
    });
  }
  const kendras = [1, 4, 7, 10];
  const mahapurushMap: Record<string, string> = {
    mars: 'रुचक महापुरुष योग',
    mercury: 'भद्र महापुरुष योग',
    jupiter: 'हंस महापुरुष योग',
    venus: 'मालव्य महापुरुष योग',
    saturn: 'शश महापुरुष योग',
  };
  for (const p of planets) {
    if (mahapurushMap[p.key] && kendras.includes(p.houseFromLagna) && (p.dignity === 'उच्च' || p.dignity === 'स्वगृही')) {
      yogas.push({
        title: mahapurushMap[p.key],
        description: `${p.nameHi} केंद्र (${p.houseFromLagna}वें भाव) में ${p.dignity} अवस्था में स्थित होकर विशेष प्रतिष्ठा, नेतृत्व और सफलता प्रदान कर रहे हैं।`,
      });
    }
  }
  if (yogas.length === 0) {
    yogas.push({
      title: 'कर्म-प्रबल साधना योग',
      description: 'कुंडली ग्रहों के संतुलित वितरण का संकेत देती है। नियमित पुरुषार्थ और अच्छे संकल्प से हर लक्ष्य सिद्ध होता है।',
    });
  }

  // 3-Tier Gemstone Suggestions (Life / Benefic / Lucky)
  const lagnaRashi = RASHI_META[lagnaIndex];
  const fifthRashi = RASHI_META[(lagnaIndex + 4) % 12];
  const ninthRashi = RASHI_META[(lagnaIndex + 8) % 12];

  const makeGem = (
    roleHi: GemstoneSuggestion['roleHi'],
    roleDescHi: string,
    houseBasisHi: string,
    lord: string,
    accentHex: string
  ): GemstoneSuggestion => {
    const info = GEM_BY_LORD[lord] ?? GEM_BY_LORD['गुरु'];
    return {roleHi, roleDescHi, houseBasisHi, accentHex, ...info};
  };

  const gemstones: GemstoneSuggestion[] = [
    makeGem(
      'जीवन रत्न',
      'लग्न (शरीर, स्वास्थ्य, आयु व व्यक्तित्व) को बल देने हेतु आजीवन शुभ रत्न।',
      `प्रथम भाव (लग्नेश): ${lagnaRashi.nameHi} के स्वामी ${lagnaRashi.lord}`,
      lagnaRashi.lord,
      '#2E8B57'
    ),
    makeGem(
      'शुभ रत्न',
      'पंचम भाव (बुद्धि, विद्या, संतान व पूर्व पुण्य) को सक्रिय करने हेतु रत्न।',
      `पंचम भाव (पंचमेश): ${fifthRashi.nameHi} के स्वामी ${fifthRashi.lord}`,
      fifthRashi.lord,
      '#1E88E5'
    ),
    makeGem(
      'भाग्य रत्न',
      'नवम भाव (भाग्य, धर्म, उच्च सफलता व गुरु कृपा) की वृद्धि हेतु रत्न।',
      `नवम भाव (भाग्येश): ${ninthRashi.nameHi} के स्वामी ${ninthRashi.lord}`,
      ninthRashi.lord,
      '#F5820D'
    ),
  ];

  // Numerology Report
  const radicalNumber = reduceToSingle(day);
  const destinyNumber = reduceToSingle(
    `${year}${pad2(month + 1)}${pad2(day)}`
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0)
  );
  const cleanNameAlpha = (input.name || 'A').toUpperCase().replace(/[^A-Z]/g, '');
  const rawNameSum = cleanNameAlpha
    .split('')
    .reduce((acc, ch) => acc + (CHALDEAN_MAP[ch] ?? 0), 0);
  const nameNumber = rawNameSum > 0 ? reduceToSingle(rawNameSum) : radicalNumber;
  const numMeta = NUMEROLOGY_META[radicalNumber] ?? NUMEROLOGY_META[1];
  const numerology: NumerologyReport = {
    radicalNumber,
    destinyNumber,
    nameNumber,
    radicalRuler: numMeta.ruler,
    friendlyNums: numMeta.friendly,
    neutralNums: numMeta.neutral,
    evilNums: numMeta.evil,
    luckyDays: numMeta.days,
    luckyColor: numMeta.color,
    luckyMetal: numMeta.metal,
    luckyGod: numMeta.god,
    luckyStone: numMeta.stone,
    subStone: numMeta.subStone,
    mantra: numMeta.mantra,
    aboutText: numMeta.about,
    fastNote: numMeta.fast,
    vastuNote: numMeta.vastu,
  };

  // Individual Planet Profiles (all 9 planets)
  const planetProfiles: PlanetProfile[] = planets.map((p) => {
    const pm = PLANET_PROFILE_META[p.key];
    const hMeta = HOUSE_META[p.houseFromLagna];
    const rMeta = RASHI_META[p.rashiIndex];
    const housesOwnedLabel = p.housesOwned.length
      ? p.housesOwned.map((h) => `${h}वाँ भाव`).join(', ')
      : p.key === 'rahu'
        ? 'छाया ग्रह (उत्तर ध्रुव)'
        : 'छाया ग्रह (दक्षिण ध्रुव)';
    const houseInsight = `${p.nameHi} आपकी जन्म कुंडली में ${hMeta.nameHi} में स्थित होकर ${hMeta.descHi} के क्षेत्र को विशेष रूप से प्रभावित करते हैं। ${
      p.dignity === 'उच्च' || p.dignity === 'स्वगृही'
        ? `यह यहाँ ${p.dignity} अवस्था में होने के कारण अत्यंत शुभ व समर्थ फल देते हैं।`
        : p.dignity === 'नीच'
          ? 'यहाँ धैर्य, संयम और नियमित उपाय से ग्रह की सकारात्मक ऊर्जा संतुलित रहती है।'
          : 'नियमित कर्म व शुभ संकल्प से इस भाव के उत्तम परिणाम प्राप्त होते हैं।'
    }`;
    const signInsight = `${rMeta.nameHi} राशि (${rMeta.element} तत्व, स्वामी ${rMeta.lord}) में ${p.nameHi} के स्थित होने से स्वभाव व निर्णयों में ${rMeta.nature.split('।')[0]} की झलक स्पष्ट मिलती है।`;

    return {
      key: p.key,
      nameHi: p.nameHi,
      englishName: pm.en,
      symbol: pm.sym,
      rashiName: p.rashiName,
      dmsLabel: p.dmsLabel,
      nakshatraLabel: `${p.nakshatraName} - चरण ${p.nakshatraPada}`,
      housesOwnedLabel,
      housePlaced: p.houseFromLagna,
      housePlacedName: hMeta.nameHi,
      awastha: p.awastha,
      isCombust: p.isCombust,
      isRetrograde: p.isRetrograde,
      natureRole: p.natureRole,
      karakaSummary: pm.karaka,
      houseInsight,
      signInsight,
      mantra: pm.mantra,
      accentHex: pm.color,
    };
  });

  // Past life analysis
  const ketuHouse = ketuPlanet.houseFromLagna;
  const ketuInfo = KETU_PAST_LIFE_BY_HOUSE[ketuHouse] ?? KETU_PAST_LIFE_BY_HOUSE[12];

  const navamsaLagnaRashi = RASHI_META[navamsaLagnaIndex];
  const moonRashi = RASHI_META[moonRashiIndex];
  const sunRashi = RASHI_META[sunPlanet.rashiIndex];
  const spiritual = LORD_SPIRITUAL_INFO[lagnaRashi.lord] ?? LORD_SPIRITUAL_INFO['गुरु'];
  const rudrakshaReport = RUDRAKSHA_COMBO_BY_MOON_LORD[moonRashi.lord] ?? RUDRAKSHA_COMBO_BY_MOON_LORD['गुरु'];

  const avakhada = {
    varna: RASHI_VARNA[moonRashiIndex],
    vashya: RASHI_VASHYA[moonRashiIndex],
    paya: getPayaByHouse(moonPlanet.houseFromLagna),
    nakshatraLord: moonNakMeta.lord,
    ishtaDevta: spiritual.deity,
    luckyDirection: RASHI_DIRECTION[moonRashiIndex],
    rudraksha: spiritual.rudraksha,
    beejMantra: spiritual.mantra,
    bhagyodayaYears: RASHI_BHAGYODAYA[lagnaIndex],
    tatva: moonRashi.element,
  };

  const remedySet = new Set<string>();
  if (PLANET_REMEDY_HINDI[lagnaRashi.lord]) remedySet.add(PLANET_REMEDY_HINDI[lagnaRashi.lord]);
  if (PLANET_REMEDY_HINDI[moonRashi.lord]) remedySet.add(PLANET_REMEDY_HINDI[moonRashi.lord]);
  if (PLANET_REMEDY_HINDI[activeMahadasha.planet]) {
    remedySet.add(PLANET_REMEDY_HINDI[activeMahadasha.planet]);
  }
  remedySet.add(`मुख्य बीज मंत्र: “${spiritual.mantra}” का प्रातः शांत मन से 11 या 108 बार जाप करें।`);
  remedySet.add('प्रतिदिन सुबह माता-पिता का अभिवादन और अपनी इष्ट आराधना (Bhakti टैब में उपलब्ध चालीसा/स्तोत्र) करने से शुभ बल बढ़ता है।');

  return {
    id: input.id ?? `kundli-${Date.now()}`,
    name: input.name.trim() || 'जातक',
    dob: input.dob,
    birthTime: input.birthTime || '06:00',
    birthPlace: input.birthPlace.trim() || city.name,
    resolvedCityNote: note,
    lat: city.lat,
    lon: city.lon,
    tzOffsetHours: city.tzOffsetHours,
    ayanamshaDeg: ayanamsha,
    ascendantDms: formatDMS(lagnaLon % 30),
    generatedAt: Date.now(),
    lagnaIndex,
    navamsaLagnaIndex,
    lagnaRashi,
    navamsaLagnaRashi,
    moonRashi,
    sunRashi,
    moonNakshatra: moonNakMeta,
    moonPada,
    luckyLetter,
    sunriseSunset,
    birthPanchang,
    ghatChakra: GHAT_CHAKRA_BY_RASHI[moonRashiIndex],
    avakhada,
    planets,
    navamsaPlanets,
    divisionalCharts,
    friendship,
    mahadashas,
    allMahadashaAntardashas,
    activeMahadasha,
    activeAntardashas,
    activeAntardasha,
    bhavaPhal,
    manglik,
    kaalSarp,
    sadeSati,
    yogas,
    gemstones,
    rudrakshaReport,
    numerology,
    planetProfiles,
    pastLife: {
      ketuHouse,
      ketuRashi: ketuPlanet.rashiName,
      title: ketuInfo.title,
      insight: ketuInfo.insight,
      lesson: ketuInfo.lesson,
      fifthHouseNote: `पंचम भाव (${fifthRashi.nameHi} राशि, स्वामी ${fifthRashi.lord}): पूर्व संचित पुण्य, विवेक व रचनात्मक प्रतिभा को दर्शाता है।`,
      ninthHouseNote: `नवम भाव (${ninthRashi.nameHi} राशि, स्वामी ${ninthRashi.lord}): धर्म, भाग्य व गुरु-संस्कार से प्राप्त आध्यात्मिक सहयोग का संकेत देता है।`,
    },
    predictions: {
      nature: `लग्न राशि ${lagnaRashi.nameHi} एवं चंद्र राशि ${moonRashi.nameHi} के योग से: ${moonRashi.nature} (${lagnaRashi.element} तत्व का प्रभाव आपके व्यक्तित्व में स्पष्ट दिखता है।)`,
      education: `पंचम भाव में ${fifthRashi.nameHi} राशि (स्वामी ${fifthRashi.lord}) और बुध की स्थिति के अनुसार तकनीकी, साहित्य, प्रबंधन, शिक्षण या रचनात्मक शिक्षा में उत्तम सफलता के योग हैं। नियमित एकाग्र अध्ययन से विशेष उपलब्धि मिलेगी।`,
      career: `${moonRashi.career} आपकी कुंडली में दशम भाव का प्रभाव और सक्रिय महादशा स्वामी ${activeMahadasha.planet} मिलकर कार्यक्षेत्र की दिशा तय कर रहे हैं।`,
      wealth: `${moonRashi.wealth} वित्तीय निर्णयों में धैर्य व दीर्घकालिक योजना बनाना विशेष लाभदायक रहेगा।`,
      marriage: `${moonRashi.marriage} नवांश (D9) लग्न ${navamsaLagnaRashi.nameHi} (स्वामी ${navamsaLagnaRashi.lord}) होने से वैवाहिक संबंधों में समझदारी, सम्मान व पारिवारिक स्थायित्व प्रमुख भूमिका निभाता है।`,
      health: `${moonRashi.health}`,
      fortuneYears: `लग्न राशि ${lagnaRashi.nameHi} के अनुसार प्रमुख भाग्योदय वर्ष प्रायः ${avakhada.bhagyodayaYears} की आयु के आसपास शुभ प्रगति एवं नई पहचान लाते हैं।`,
      currentGuidance: `वर्तमान में आपकी ${activeMahadasha.planet} महादशा (${activeMahadasha.startDateLabel}–${activeMahadasha.endDateLabel}) के अंतर्गत ${activeAntardasha.planet} अंतर्दशा (${activeAntardasha.startDateLabel}–${activeAntardasha.endDateLabel}) चल रही है। ${activeMahadasha.phal}`,
    },
    remedies: Array.from(remedySet),
  };
};
