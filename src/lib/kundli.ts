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

export interface PlanetPosition {
  key: 'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn' | 'rahu' | 'ketu';
  nameHi: string;
  abbrHi: string;
  longitude: number; // sidereal 0..360
  rashiIndex: number; // 0..11
  rashiName: string;
  navamsaRashiIndex: number; // 0..11 (D9)
  navamsaRashiName: string;
  degreeInRashi: number; // 0..30
  houseFromLagna: number; // 1..12
  houseFromMoon: number; // 1..12
  nakshatraName: string;
  nakshatraPada: number; // 1..4
  dignity: 'उच्च' | 'नीच' | 'स्वगृही' | 'सामान्य';
  noteHi: string;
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

export interface BhavaPhalEntry {
  house: number;
  nameHi: string;
  karakaHi: string;
  rashiName: string;
  lord: string;
  planetsHere: string[];
  summaryHi: string;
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
  ayanamshaDeg: number;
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
  birthPanchang: {
    vara: string;
    tithi: string;
    paksha: string;
    yoga: string;
    karana: string;
    ayanamshaLabel: string;
    coordinatesLabel: string;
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
  };
  planets: PlanetPosition[];
  navamsaPlanets: PlanetPosition[];
  mahadashas: MahadashaEntry[];
  activeMahadasha: MahadashaEntry;
  activeAntardashas: AntardashaEntry[];
  activeAntardasha: AntardashaEntry;
  bhavaPhal: BhavaPhalEntry[];
  manglik: {
    isManglik: boolean;
    marsHouse: number;
    summary: string;
  };
  kaalSarp: {
    present: boolean;
    summary: string;
  };
  sadeSati: {
    status: 'active' | 'dhaiya' | 'free';
    phaseLabel: string;
    currentSaturnRashi: string;
    summary: string;
  };
  yogas: Array<{title: string; description: string}>;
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

const toJulianDay = (utcMs: number): number => utcMs / 86400000 + 2440587.5;

const lahiriAyanamsha = (jd: number): number => {
  const yearsSince2000 = (jd - 2451545.0) / 365.2425;
  return 23.857 + yearsSince2000 * 0.013969;
};

// Solve Kepler's equation E - e*sin(E) = M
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

// Classic Vedic D9 Navamsa sign calculation from sidereal longitude
const computeNavamsaRashiIndex = (siderealLon: number): number => {
  const rashi = Math.floor(siderealLon / 30) % 12;
  const degInRashi = siderealLon % 30;
  const navPart = Math.min(8, Math.floor(degInRashi / (30 / 9)));
  const mod4 = rashi % 4;
  // Fire (0,4,8) -> Aries(0), Earth (1,5,9) -> Capricorn(9), Air (2,6,10) -> Libra(6), Water (3,7,11) -> Cancer(3)
  const start = mod4 === 0 ? 0 : mod4 === 1 ? 9 : mod4 === 2 ? 6 : 3;
  return (start + navPart) % 12;
};

const EXALT_RASHI: Record<string, number> = {
  sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6, rahu: 1, ketu: 7,
};
const DEBIL_RASHI: Record<string, number> = {
  sun: 6, moon: 7, mars: 3, mercury: 11, jupiter: 9, venus: 5, saturn: 0, rahu: 7, ketu: 1,
};
const OWN_RASHI: Record<string, number[]> = {
  sun: [4],
  moon: [3],
  mars: [0, 7],
  mercury: [2, 5],
  jupiter: [8, 11],
  venus: [1, 6],
  saturn: [9, 10],
  rahu: [10],
  ketu: [7],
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
    if (match) {
      return {city: match, note: `${match.name}, ${match.state}`};
    }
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
  const lagnaLon = computeSiderealAscendant(jd, city.lat, city.lon, ayanamsha);
  const lagnaIndex = Math.floor(lagnaLon / 30) % 12;
  const navamsaLagnaIndex = computeNavamsaRashiIndex(lagnaLon);

  const defs: Array<{key: PlanetPosition['key']; nameHi: string; abbrHi: string}> = [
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

    let dignity: PlanetPosition['dignity'] = 'सामान्य';
    if (EXALT_RASHI[def.key] === rashiIndex) dignity = 'उच्च';
    else if (DEBIL_RASHI[def.key] === rashiIndex) dignity = 'नीच';
    else if (OWN_RASHI[def.key]?.includes(rashiIndex)) dignity = 'स्वगृही';

    const rName = RASHI_META[rashiIndex].nameHi;
    const navName = RASHI_META[navamsaRashiIndex].nameHi;
    const hInfo = HOUSE_META[houseFromLagna];
    const noteHi = `${houseFromLagna}वें भाव (${hInfo.nameHi}) में ${rName} राशि के अंतर्गत ${dignity} स्थिति।`;

    return {
      key: def.key,
      nameHi: def.nameHi,
      abbrHi: def.abbrHi,
      longitude: sidLon,
      rashiIndex,
      rashiName: rName,
      navamsaRashiIndex,
      navamsaRashiName: navName,
      degreeInRashi,
      houseFromLagna,
      houseFromMoon,
      nakshatraName: NAKSHATRA_META[nakIdx].name,
      nakshatraPada: pada,
      dignity,
      noteHi,
    };
  });

  // Projection of planets for D9 chart SVG rendering
  const navamsaPlanets: PlanetPosition[] = planets.map((p) => ({
    ...p,
    rashiIndex: p.navamsaRashiIndex,
    rashiName: p.navamsaRashiName,
    houseFromLagna: ((p.navamsaRashiIndex - navamsaLagnaIndex + 12) % 12) + 1,
  }));

  const moonPlanet = planets.find((p) => p.key === 'moon')!;
  const sunPlanet = planets.find((p) => p.key === 'sun')!;
  const marsPlanet = planets.find((p) => p.key === 'mars')!;
  const mercuryPlanet = planets.find((p) => p.key === 'mercury')!;
  const jupiterPlanet = planets.find((p) => p.key === 'jupiter')!;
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

  // Vimshottari Mahadasha sequence (120 years)
  const fractionPassed = (moonSidereal % nakSpan) / nakSpan;
  const fractionRemaining = Math.max(0, Math.min(1, 1 - fractionPassed));
  const startOrderIdx = Math.max(
    0,
    VIMSHOTTARI_ORDER.findIndex((x) => x.planet === moonNakMeta.lord)
  );

  const MS_PER_YEAR = 365.2425 * 86400000;
  const nowMs = Date.now();
  const mahadashas: MahadashaEntry[] = [];
  let cursorMs = birthUtcMs;

  for (let i = 0; i < 9; i++) {
    const def = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
    const spanYears = i === 0 ? def.years * fractionRemaining : def.years;
    const endMs = cursorMs + spanYears * MS_PER_YEAR;
    const status: MahadashaEntry['status'] =
      endMs < nowMs ? 'past' : cursorMs <= nowMs && nowMs <= endMs ? 'active' : 'future';

    mahadashas.push({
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
    });
    cursorMs = endMs;
  }

  const activeMahadasha =
    mahadashas.find((m) => m.status === 'active') ?? mahadashas[0];

  // Exact Antardasha (Bhukti) periods inside the active Mahadasha
  const activeMahaIdx = Math.max(
    0,
    VIMSHOTTARI_ORDER.findIndex((x) => x.planet === activeMahadasha.planet)
  );
  const fullMahaYears = VIMSHOTTARI_ORDER[activeMahaIdx].years;
  const activeAntardashas: AntardashaEntry[] = [];
  let adCursorMs = activeMahadasha.startMs;
  for (let i = 0; i < 9; i++) {
    const subDef = VIMSHOTTARI_ORDER[(activeMahaIdx + i) % 9];
    // For the very first Mahadasha if truncated at birth, scale proportionally within full duration
    const subYears = (fullMahaYears * subDef.years) / 120;
    const subEndMs =
      i === 8
        ? activeMahadasha.endMs
        : Math.min(activeMahadasha.endMs, adCursorMs + subYears * MS_PER_YEAR);
    const status: AntardashaEntry['status'] =
      subEndMs < nowMs ? 'past' : adCursorMs <= nowMs && nowMs <= subEndMs ? 'active' : 'future';
    activeAntardashas.push({
      planet: subDef.planet,
      months: Number(((subEndMs - adCursorMs) / (MS_PER_YEAR / 12)).toFixed(1)),
      startDateLabel: formatHindiMonthYear(adCursorMs),
      endDateLabel: formatHindiMonthYear(subEndMs),
      status,
    });
    adCursorMs = subEndMs;
    if (adCursorMs >= activeMahadasha.endMs) break;
  }
  const activeAntardasha =
    activeAntardashas.find((a) => a.status === 'active') ?? activeAntardashas[0];

  // Complete 12-House Bhava Phal
  const bhavaPhal: BhavaPhalEntry[] = Array.from({length: 12}, (_, i) => {
    const house = i + 1;
    const rashiIdx = (lagnaIndex + i) % 12;
    const rMeta = RASHI_META[rashiIdx];
    const hMeta = HOUSE_META[house];
    const occupants = planets.filter((p) => p.houseFromLagna === house);
    const planetNames = occupants.map((p) => `${p.nameHi} (${p.dignity})`);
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

  // Mangal Dosh check (Mars in 1, 2, 4, 7, 8, 12 from Lagna)
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const isManglik = manglikHouses.includes(marsPlanet.houseFromLagna);
  const manglik = {
    isManglik,
    marsHouse: marsPlanet.houseFromLagna,
    summary: isManglik
      ? `मंगल आपके लग्न से ${marsPlanet.houseFromLagna}वें भाव में स्थित है, अतः आंशिक/पारंपरिक मांगलिक विचार लागू होता है। यह ऊर्जा व साहस भी देता है; विवाह से पूर्व योग्य विद्वान से कुंडली मिलान और मंगल शांति/हनुमान चालीसा पाठ उत्तम माना गया है।`
      : `मंगल आपके लग्न से ${marsPlanet.houseFromLagna}वें भाव में है, इसलिए आपकी कुंडली मांगलिक दोष से मुक्त (अमांगलिक) है।`,
  };

  // Kaal Sarp Yog check
  const seven = planets.filter((p) => p.key !== 'rahu' && p.key !== 'ketu');
  const rLon = rahuPlanet.longitude;
  const allForward = seven.every((p) => mod360(p.longitude - rLon) <= 180);
  const allBackward = seven.every((p) => mod360(p.longitude - rLon) >= 180);
  const kaalSarpPresent = allForward || allBackward;
  const kaalSarp = {
    present: kaalSarpPresent,
    summary: kaalSarpPresent
      ? 'सभी सात प्रमुख ग्रह राहु और केतु के एक ही अर्धवृत्त में हैं, जिससे पारंपरिक रूप से कालसर्प योग का संकेत बनता है। घबराने की आवश्यकता नहीं — नियमित शिव आराधना, धैर्य और अनुशासन से यही योग जीवन में बड़ी ऊँचाई देता है।'
      : 'सभी प्रमुख ग्रह राहु-केतु अक्ष के दोनों ओर संतुलित हैं, इसलिए आपकी कुंडली में कालसर्प योग नहीं है।',
  };

  // Shani Sade Sati & Dhaiya (live transit estimate)
  const nowJd = toJulianDay(nowMs);
  const nowAyan = lahiriAyanamsha(nowJd);
  const nowTrop = computePlanetaryTropicalLongitudes(nowJd);
  const currentSaturnSidereal = mod360(nowTrop.saturn - nowAyan);
  const currentSaturnRashiIdx = Math.floor(currentSaturnSidereal / 30) % 12;
  const currentSaturnRashi = RASHI_META[currentSaturnRashiIdx].nameHi;
  const satFromMoon = ((currentSaturnRashiIdx - moonRashiIndex + 12) % 12) + 1;

  let sadeSati: KundliReport['sadeSati'];
  if (satFromMoon === 12 || satFromMoon === 1 || satFromMoon === 2) {
    const phaseLabel =
      satFromMoon === 12 ? 'प्रथम चरण (उदय)' : satFromMoon === 1 ? 'द्वितीय चरण (शिखर)' : 'तृतीय चरण (अस्त)';
    sadeSati = {
      status: 'active',
      phaseLabel: `साढ़े साती सक्रिय — ${phaseLabel}`,
      currentSaturnRashi,
      summary: `वर्तमान गोचर में शनिदेव ${currentSaturnRashi} राशि में (आपकी चंद्र राशि से ${satFromMoon}वें भाव) हैं। यह काल धैर्य, मेहनत और अनुशासन सिखाकर जीवन को मजबूत नींव देता है। शनिवार को शनि चालीसा, हनुमान स्मरण व सेवा शुभ रहेगी।`,
    };
  } else if (satFromMoon === 4 || satFromMoon === 8) {
    sadeSati = {
      status: 'dhaiya',
      phaseLabel: `शनि ढैय्या (पनौती) — ${satFromMoon}वाँ गोचर`,
      currentSaturnRashi,
      summary: `वर्तमान में शनिदेव ${currentSaturnRashi} राशि में (चंद्र से ${satFromMoon}वें स्थान) चल रहे हैं। कार्यक्षेत्र व खर्चों में संयम रखें और निरंतर परिश्रम जारी रखें।`,
    };
  } else {
    sadeSati = {
      status: 'free',
      phaseLabel: 'साढ़े साती व ढैय्या से मुक्त',
      currentSaturnRashi,
      summary: `वर्तमान में शनिदेव ${currentSaturnRashi} राशि में (आपकी चंद्र राशि से ${satFromMoon}वें भाव) हैं — अतः आप इस समय शनि साढ़े साती और ढैय्या दोनों के प्रभाव से मुक्त हैं।`,
    };
  }

  // Positive Yogas detection
  const yogas: Array<{title: string; description: string}> = [];
  const jupFromMoon = jupiterPlanet.houseFromMoon;
  if ([1, 4, 7, 10].includes(jupFromMoon)) {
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
  // Panch Mahapurush Yoga check (Mars/Mercury/Jupiter/Venus/Saturn in Kendra in own/exalted sign)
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

  // Past life analysis
  const ketuHouse = ketuPlanet.houseFromLagna;
  const ketuInfo = KETU_PAST_LIFE_BY_HOUSE[ketuHouse] ?? KETU_PAST_LIFE_BY_HOUSE[12];
  const fifthRashi = RASHI_META[(lagnaIndex + 4) % 12];
  const ninthRashi = RASHI_META[(lagnaIndex + 8) % 12];

  const lagnaRashi = RASHI_META[lagnaIndex];
  const navamsaLagnaRashi = RASHI_META[navamsaLagnaIndex];
  const moonRashi = RASHI_META[moonRashiIndex];
  const sunRashi = RASHI_META[sunPlanet.rashiIndex];
  const spiritual = LORD_SPIRITUAL_INFO[lagnaRashi.lord] ?? LORD_SPIRITUAL_INFO['गुरु'];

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
  };

  // Remedies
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
    ayanamshaDeg: ayanamsha,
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
    birthPanchang,
    avakhada,
    planets,
    navamsaPlanets,
    mahadashas,
    activeMahadasha,
    activeAntardashas,
    activeAntardasha,
    bhavaPhal,
    manglik,
    kaalSarp,
    sadeSati,
    yogas,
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
