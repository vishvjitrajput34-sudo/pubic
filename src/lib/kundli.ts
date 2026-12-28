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
  startDateLabel: string;
  endDateLabel: string;
  status: 'past' | 'active' | 'future';
  phal: string;
  remedy: string;
}

export interface KundliReport {
  id: string;
  name: string;
  dob: string;
  birthTime: string;
  birthPlace: string;
  resolvedCityNote: string;
  generatedAt: number;
  lagnaIndex: number;
  lagnaRashi: RashiMeta;
  moonRashi: RashiMeta;
  sunRashi: RashiMeta;
  moonNakshatra: NakshatraMeta;
  moonPada: number;
  luckyLetter: string;
  planets: PlanetPosition[];
  mahadashas: MahadashaEntry[];
  activeMahadasha: MahadashaEntry;
  manglik: {
    isManglik: boolean;
    marsHouse: number;
    summary: string;
  };
  kaalSarp: {
    present: boolean;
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
    career: string;
    wealth: string;
    marriage: string;
    health: string;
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

// Geocentric ecliptic longitude from simple orbital elements relative to Earth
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

  // Sun (Meeus low-precision)
  const gSun = mod360(357.529 + 0.98560028 * d);
  const qSun = mod360(280.459 + 0.98564736 * d);
  const sunLon = mod360(qSun + 1.915 * Math.sin(gSun * DEG_TO_RAD) + 0.02 * Math.sin(2 * gSun * DEG_TO_RAD));

  // Moon (main Meeus terms)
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

  // Earth heliocentric coordinates (J2000 elements)
  const earth = planetHelioPos(d, 1.000001, 0.016709, 0.0, 0.0, 102.937, 357.529, 0.98560028);

  const geoLon = (p: {x: number; y: number}) => mod360(Math.atan2(p.y - earth.y, p.x - earth.x) * RAD_TO_DEG);

  // Planets J2000 elements (approximate, accurate ~1° for Vedic Rashi & Dasha charts)
  const mercury = planetHelioPos(d, 0.387098, 0.20563, 7.005, 48.331, 29.124, 174.795, 4.09233445);
  const venus = planetHelioPos(d, 0.723332, 0.006772, 3.3947, 76.68, 54.884, 50.416, 1.60213034);
  const mars = planetHelioPos(d, 1.523679, 0.0934, 1.85, 49.558, 286.502, 19.373, 0.52403295);
  const jupiter = planetHelioPos(d, 5.2044, 0.0489, 1.303, 100.464, 273.867, 20.02, 0.08309121);
  const saturn = planetHelioPos(d, 9.5826, 0.0565, 2.485, 113.665, 339.392, 317.02, 0.03345965);

  // Mean Lunar Ascending Node (Rahu)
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

// Sidereal Ascendant (Lagna) from Julian Day, latitude & longitude
const computeSiderealAscendant = (jd: number, latDeg: number, lonDeg: number, ayanamsha: number): number => {
  const T = (jd - 2451545.0) / 36525.0;
  const gmst = mod360(
    280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000
  );
  const lstRad = mod360(gmst + lonDeg) * DEG_TO_RAD;
  const epsRad = (23.439291 - 0.0130042 * T) * DEG_TO_RAD;
  const latRad = latDeg * DEG_TO_RAD;

  const y = -Math.cos(lstRad);
  const x = Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad);
  const tropicalAsc = mod360(Math.atan2(y, x) * RAD_TO_DEG + 180);
  // Correct quadrant: when formula flips by 180° check standard atan2(cos(LST), -(sin(LST)*cos(e)+tan(lat)*sin(e)))
  const y2 = Math.cos(lstRad);
  const x2 = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascCheck = mod360(Math.atan2(y2, x2) * RAD_TO_DEG);
  void tropicalAsc;
  return mod360(ascCheck - ayanamsha);
};

// Dignity tables (Rashi index 0=Aries ... 11=Pisces)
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

const HOUSE_BRIEF_HINDI: Record<number, string> = {
  1: 'व्यक्तित्व, आत्मबल एवं स्वास्थ्य',
  2: 'धन, वाणी एवं परिवार',
  3: 'साहस, परिश्रम एवं भाई-बहन',
  4: 'सुख, माता, गृह एवं वाहन',
  5: 'बुद्धि, संतान एवं पूर्व पुण्य',
  6: 'सेवा, रोग-प्रतिरोध एवं प्रतिस्पर्धा',
  7: 'विवाह, जीवनसाथी एवं साझेदारी',
  8: 'आयु, शोध एवं आकस्मिक परिवर्तन',
  9: 'भाग्य, धर्म एवं गुरु कृपा',
  10: 'कर्म, करियर एवं सामाजिक मान',
  11: 'लाभ, आय एवं इच्छापूर्ति',
  12: 'व्यय, विदेश एवं मोक्ष चिंतन',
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

export const generateKundliReport = (input: KundliInput): KundliReport => {
  const {city, note} = resolveBirthCity(input.birthPlace);
  const [yStr, mStr, dStr] = (input.dob || '1998-01-01').split('-');
  const [hhStr, mmStr] = (input.birthTime || '06:00').split(':');

  const year = Number(yStr) || 1998;
  const month = (Number(mStr) || 1) - 1;
  const day = Number(dStr) || 1;
  const hour = Number(hhStr) || 6;
  const minute = Number(mmStr) || 0;

  // Local birth time -> UTC ms
  const localAsUtcMs = Date.UTC(year, month, day, hour, minute, 0);
  const birthUtcMs = localAsUtcMs - city.tzOffsetHours * 3600000;
  const jd = toJulianDay(birthUtcMs);
  const ayanamsha = lahiriAyanamsha(jd);

  const trop = computePlanetaryTropicalLongitudes(jd);
  const lagnaLon = computeSiderealAscendant(jd, city.lat, city.lon, ayanamsha);
  const lagnaIndex = Math.floor(lagnaLon / 30) % 12;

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
  const moonRashiIndex = Math.floor(moonSidereal / 30) % 12;

  const planets: PlanetPosition[] = defs.map((def) => {
    const sidLon = mod360(trop[def.key] - ayanamsha);
    const rashiIndex = Math.floor(sidLon / 30) % 12;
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
    const noteHi = `${houseFromLagna}वें भाव (${HOUSE_BRIEF_HINDI[houseFromLagna]}) में ${rName} राशि के अंतर्गत ${dignity} स्थिति।`;

    return {
      key: def.key,
      nameHi: def.nameHi,
      abbrHi: def.abbrHi,
      longitude: sidLon,
      rashiIndex,
      rashiName: rName,
      degreeInRashi,
      houseFromLagna,
      houseFromMoon,
      nakshatraName: NAKSHATRA_META[nakIdx].name,
      nakshatraPada: pada,
      dignity,
      noteHi,
    };
  });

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

  // Vimshottari Mahadasha sequence (accurate remaining fraction of birth Nakshatra lord!)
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

  // Kaal Sarp Yog check (all 7 visible planets strictly on one side of Rahu-Ketu axis)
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
  if (yogas.length === 0) {
    yogas.push({
      title: 'कर्म-प्रबल साधना योग',
      description: 'कुंडली ग्रहों के संतुलित वितरण का संकेत देती है। नियमित पुरुषार्थ और अच्छे संकल्प से हर लक्ष्य सिद्ध होता है।',
    });
  }

  // Past life (Purva Janma) analysis based on Ketu house + 9th/5th houses
  const ketuHouse = ketuPlanet.houseFromLagna;
  const ketuInfo = KETU_PAST_LIFE_BY_HOUSE[ketuHouse] ?? KETU_PAST_LIFE_BY_HOUSE[12];
  const fifthRashi = RASHI_META[(lagnaIndex + 4) % 12];
  const ninthRashi = RASHI_META[(lagnaIndex + 8) % 12];

  const lagnaRashi = RASHI_META[lagnaIndex];
  const moonRashi = RASHI_META[moonRashiIndex];
  const sunRashi = RASHI_META[sunPlanet.rashiIndex];

  // Personalized Remedies (avoid duplicates)
  const remedySet = new Set<string>();
  if (PLANET_REMEDY_HINDI[lagnaRashi.lord]) remedySet.add(PLANET_REMEDY_HINDI[lagnaRashi.lord]);
  if (PLANET_REMEDY_HINDI[moonRashi.lord]) remedySet.add(PLANET_REMEDY_HINDI[moonRashi.lord]);
  if (PLANET_REMEDY_HINDI[activeMahadasha.planet]) {
    remedySet.add(PLANET_REMEDY_HINDI[activeMahadasha.planet]);
  }
  remedySet.add('प्रतिदिन सुबह माता-पिता का अभिवादन और अपनी इष्ट आराधना (Bhakti टैब में उपलब्ध चालीसा/स्तोत्र) करने से शुभ बल बढ़ता है।');

  return {
    id: input.id ?? `kundli-${Date.now()}`,
    name: input.name.trim() || 'जातक',
    dob: input.dob,
    birthTime: input.birthTime || '06:00',
    birthPlace: input.birthPlace.trim() || city.name,
    resolvedCityNote: note,
    generatedAt: Date.now(),
    lagnaIndex,
    lagnaRashi,
    moonRashi,
    sunRashi,
    moonNakshatra: moonNakMeta,
    moonPada,
    luckyLetter,
    planets,
    mahadashas,
    activeMahadasha,
    manglik,
    kaalSarp,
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
      career: `${moonRashi.career} आपकी कुंडली में दशम भाव का प्रभाव और सक्रिय महादशा स्वामी ${activeMahadasha.planet} मिलकर कार्यक्षेत्र की दिशा तय कर रहे हैं।`,
      wealth: `${moonRashi.wealth} वित्तीय निर्णयों में धैर्य व दीर्घकालिक योजना बनाना विशेष लाभदायक रहेगा।`,
      marriage: `${moonRashi.marriage}`,
      health: `${moonRashi.health}`,
      currentGuidance: `वर्तमान में आपकी ${activeMahadasha.planet} की महादशा (${activeMahadasha.startDateLabel} से ${activeMahadasha.endDateLabel}) चल रही है। ${activeMahadasha.phal}`,
    },
    remedies: Array.from(remedySet),
  };
};
