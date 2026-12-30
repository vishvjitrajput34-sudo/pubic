import {RASHI_META} from '../data/kundliData';
import {generateKundliReport, type KundliInput} from './kundli';
import {HINDI_MONTHS_GREGORIAN} from './panchang';

export const KUNDLI_STORAGE_KEY = 'lanternleaf:savedKundlis';
const RASHI_PREF_KEY = 'lanternleaf:selectedRashiIndex';

export interface DressAdvice {
  primaryColorName: string;
  primaryHex: string;
  accentColorName: string;
  accentHex: string;
  avoidColorName: string;
  garmentTip: string;
}

export interface AuspiciousInfo {
  luckyNumber: number;
  luckyTime: string;
  luckyDirection: string;
  auspiciousAct: string;
  auspiciousFood: string;
  avoidTip: string;
  mantra: string;
}

export interface RashifalRatings {
  overall: number;
  career: number;
  wealth: number;
  love: number;
  health: number;
}

export interface DailyRashifal {
  date: Date;
  dayKey: string;
  dateLabelHi: string;
  weekdayHi: string;
  dayLord: string;
  dayDeity: string;
  rashiIndex: number;
  rashiNameHi: string;
  rashiNameEn: string;
  rashiSymbol: string;
  rashiLord: string;
  rashiElement: string;
  moodTitle: string;
  summary: string;
  career: string;
  wealth: string;
  love: string;
  health: string;
  dressAdvice: DressAdvice;
  auspicious: AuspiciousInfo;
  ratings: RashifalRatings;
}

const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

const WEEKDAY_META: Array<{
  lord: string;
  deity: string;
  colorName: string;
  hex: string;
  accentName: string;
  accentHex: string;
  avoidColor: string;
  act: string;
  food: string;
  mantra: string;
}> = [
  {
    lord: 'सूर्य',
    deity: 'सूर्य देव',
    colorName: 'केसरिया / सुनहरा',
    hex: '#D97706',
    accentName: 'हल्का लाल',
    accentHex: '#B9382C',
    avoidColor: 'गहरा काला या नीला',
    act: 'प्रातः तांबे के लोटे से सूर्य को जल अर्घ्य दें और बड़ों का आशीर्वाद लें।',
    food: 'गुड़, गेहूँ या केसरिया खीर',
    mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः',
  },
  {
    lord: 'चंद्र',
    deity: 'भगवान शिव',
    colorName: 'सफ़ेद / मोती क्रीम',
    hex: '#F2EDE2',
    accentName: 'हल्का चाँदी या आसमानी',
    accentHex: '#93C5FD',
    avoidColor: 'चटक गहरा काला',
    act: 'शिवलिंग पर कच्चा दूध व जल चढ़ाएँ और माता का चरण स्पर्श करें।',
    food: 'खीर, दूध या सफ़ेद मिठाई',
    mantra: 'ॐ श्रां श्रीं श्रौं सः चंद्रमसे नमः',
  },
  {
    lord: 'मंगल',
    deity: 'श्री हनुमान जी',
    colorName: 'लाल / सिंदूरी',
    hex: '#C2412D',
    accentName: 'हल्का केसरिया',
    accentHex: '#EA7C24',
    avoidColor: 'अत्यधिक काला या सलेटी',
    act: 'हनुमान चालीसा का पाठ करें और लाल फल या गुड़-चना अर्पित करें।',
    food: 'मसूर दाल, गुड़ या अनार',
    mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः',
  },
  {
    lord: 'बुध',
    deity: 'श्री गणेश जी',
    colorName: 'हरा / पिस्ता हरा',
    hex: '#1F6E54',
    accentName: 'हल्का तोतिया या क्रीम',
    accentHex: '#7BC49D',
    avoidColor: 'गहरा मटमैला या काला',
    act: 'श्री गणेश को दूर्वा अर्पित करें और हरी सब्ज़ी या मूंग का दान करें।',
    food: 'हरी मूंग, फल या तुलसी जल',
    mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः',
  },
  {
    lord: 'गुरु',
    deity: 'भगवान विष्णु',
    colorName: 'पीला / हल्दी सुनहरा',
    hex: '#D4A017',
    accentName: 'केसरिया क्रीम',
    accentHex: '#F3D999',
    avoidColor: 'काला व गहरा नीला',
    act: 'केले के वृक्ष को जल दें, गुरु/शिक्षकों का सम्मान करें और पीला चंदन लगाएँ।',
    food: 'चने की दाल, बेसन लड्डू या केला',
    mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः',
  },
  {
    lord: 'शुक्र',
    deity: 'माँ लक्ष्मी',
    colorName: 'गुलाबी / ऑफ़-व्हाइट',
    hex: '#C85C7E',
    accentName: 'मोती सफ़ेद',
    accentHex: '#F5EFE6',
    avoidColor: 'अत्यधिक मैला या गहरा काला',
    act: 'स्वच्छ स्थान पर घी का दीपक जलाएँ और परिवार में मधुर संवाद रखें।',
    food: 'दही, मिश्री या सफ़ेद फल',
    mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः',
  },
  {
    lord: 'शनि',
    deity: 'शनि देव / श्री हनुमान',
    colorName: 'गहरा नीला / जामुनी',
    hex: '#283B66',
    accentName: 'सलेटी या हल्का नीला',
    accentHex: '#64748B',
    avoidColor: 'चटक लाल (अत्यधिक)',
    act: 'शाम को पीपल के नीचे सरसों तेल का दीपक जलाएँ और ज़रूरतमंद की मदद करें।',
    food: 'काले तिल, खिचड़ी या फल',
    mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः',
  },
];

const RASHI_DRESS_ACCENT: Array<{name: string; hex: string; tip: string}> = [
  {name: 'लाल', hex: '#C2412D', tip: 'सक्रिय व आत्मविश्वास से भरे लुक के लिए साफ़ सूती या हल्का कढ़ाईदार वस्त्र चुनें।'},
  {name: 'क्रीम', hex: '#EDE6D6', tip: 'सरल, शालीन और आरामदायक परिधान आज आपकी सकारात्मक छवि निखारेगा।'},
  {name: 'हरा', hex: '#237A57', tip: 'हल्के व हवादार सूती कपड़े पहनें — बातचीत और मीटिंग में विशेष प्रभाव पड़ेगा।'},
  {name: 'सफ़ेद', hex: '#F3EFE6', tip: 'शांत व सौम्य रंग के कपड़े आज मानसिक एकाग्रता और सौभाग्य बढ़ाएँगे।'},
  {name: 'सुनहरा', hex: '#D49A2A', tip: 'गरिमापूर्ण व सुव्यवस्थित परिधान पहनें, इससे आत्मबल और सम्मान दोनों बढ़ेंगे।'},
  {name: 'पिस्ता हरा', hex: '#5FA882', tip: 'साफ़, इस्तरी किए हुए हल्के वस्त्र कार्यक्षेत्र में अच्छी छवि बनाएँगे।'},
  {name: 'आसमानी', hex: '#5B9BD5', tip: 'संतुलित और सलीकेदार परिधान आज पारिवारिक व सामाजिक मुलाक़ात में शुभ रहेगा।'},
  {name: 'मैरून', hex: '#8C2F39', tip: 'गहरे पर शांत शेड का संयोजन आपके संकल्प और प्रभाव को मज़बूती देगा।'},
  {name: 'पीला', hex: '#E0AA28', tip: 'उत्साह बढ़ाने वाले उज्ज्वल पर सौम्य परिधान आज नए अवसरों में साथ देंगे।'},
  {name: 'नेवी नीला', hex: '#2C4268', tip: 'क्लासिक और सादे वस्त्र आज महत्वपूर्ण कार्य व निर्णयों में भरोसा जगाएँगे।'},
  {name: 'बैंगनी/नीला', hex: '#4F5D95', tip: 'रचनात्मक व आरामदायक कपड़ों में दिन सहज और ऊर्जावान रहेगा।'},
  {name: 'केसरिया', hex: '#D9822B', tip: 'कोमल सूती कपड़े व हल्के रंग का दुपट्टा/रूमाल मन में शांति बनाए रखेगा।'},
];

const DIRECTIONS = ['पूर्व', 'उत्तर-पूर्व', 'उत्तर', 'दक्षिण-पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर-पश्चिम'];

const LUCKY_TIMES = [
  'प्रातः 07:30 – 09:15',
  'प्रातः 09:00 – 10:45',
  'मध्याह्न 11:48 – 12:36 (अभिजीत)',
  'दोपहर 01:30 – 03:00',
  'सायं 04:15 – 05:45',
  'प्रातः 08:15 – 09:50',
  'दोपहर 12:00 – 01:15',
];

const MOOD_TITLES = [
  'उत्साह और नई शुरुआत का दिन',
  'धैर्य और संतुलन से लाभ',
  'आत्मविश्वास व सम्मान में वृद्धि',
  'रिश्तों और संवाद में मधुरता',
  'मेहनत का सुंदर परिणाम',
  'आर्थिक व पारिवारिक सुख',
  'रचनात्मक सोच से प्रगति',
  'शांति, ध्यान और स्पष्ट निर्णय',
];

const SUMMARY_POOL = [
  'आज आपकी सोच स्पष्ट रहेगी और रुके हुए कामों में गति आएगी। दिन के पहले भाग में महत्वपूर्ण निर्णय लेना विशेष फलदायी रहेगा।',
  'परिवार और मित्रों का सहयोग आज आपका मन प्रसन्न रखेगा। जल्दबाज़ी से बचकर योजनाबद्ध तरीके से काम करने से बेहतर परिणाम मिलेंगे।',
  'नए विचारों और सीखने के अवसर सामने आएँगे। अपनी वाणी में विनम्रता बनाए रखें — यही आपकी सबसे बड़ी शक्ति बनेगी।',
  'आर्थिक व व्यावसायिक दृष्टि से दिन अनुकूल है। किसी शुभ समाचार या पुराने परिचित से मुलाक़ात से ऊर्जा मिलेगी।',
  'आज स्वयं पर भरोसा रखें और छोटी उलझनों को बड़ा न बनने दें। धैर्य व सकारात्मक दृष्टिकोण से हर चुनौती सरल हो जाएगी।',
  'घर-परिवार और कार्यक्षेत्र के बीच सुंदर तालमेल बनेगा। शाम का समय मन की शांति और अपनों के साथ बिताने के लिए उत्तम है।',
];

const CAREER_POOL = [
  'कार्यक्षेत्र में आपकी मेहनत की सराहना होगी। सहकर्मियों के साथ सहयोग बढ़ाने से अधूरे कार्य समय पर पूरे होंगे।',
  'व्यापार या नौकरी में नया अवसर मिलने के संकेत हैं। कागज़ी कार्य व समय-सीमा पर विशेष ध्यान दें।',
  'अधिकारियों से सकारात्मक संवाद बनेगा। रचनात्मक सुझाव रखने का आज सही समय है।',
  'काम का बोझ हल्का करने के लिए प्राथमिकता तय करें। एकाग्रता से किया गया कार्य विशेष लाभ देगा।',
  'नए संपर्क भविष्य के लिए उपयोगी सिद्ध हो सकते हैं। किसी भी बड़े समझौते से पहले पूरी जानकारी पढ़ लें।',
];

const WEALTH_POOL = [
  'आय के सामान्य स्रोत मज़बूत रहेंगे और बचत के प्रति जागरूकता बढ़ेगी। अनावश्यक खर्च टालें।',
  'रुका हुआ धन या लंबित भुगतान मिलने की उम्मीद है। सोच-समझकर किया गया छोटा निवेश शुभ रहेगा।',
  'दैनिक आवश्यकताओं पर संतुलित खर्च रहेगा। परिवार की ज़रूरतों के लिए बजट बनाकर चलना बेहतर होगा।',
  'व्यावसायिक सौदों में आज धैर्य लाभ देगा। उधार देने या लेने से बचें तो मन निश्चिंत रहेगा।',
  'आर्थिक स्थिति स्थिर व संतोषजनक रहेगी। घर से जुड़ा कोई शुभ खर्च भी हो सकता है।',
];

const LOVE_POOL = [
  'घर का वातावरण सौहार्दपूर्ण रहेगा। जीवनसाथी या अपनों के साथ खुलकर बातचीत करने से आपसी विश्वास बढ़ेगा।',
  'किसी प्रियजन से शुभ समाचार मिल सकता है। पुरानी गलतफहमी शांत मन से दूर करने का अच्छा दिन है।',
  'परिवार के बड़े-बुज़ुर्गों का स्नेह और आशीर्वाद मनोबल बढ़ाएगा। शाम को साथ समय बिताना सुखद रहेगा।',
  'मित्रों के साथ हँसी-मज़ाक और सहयोग भरा समय बीतेगा। रिश्तों में अपेक्षाओं से अधिक समझदारी रखें।',
  'भावनाओं को सहजता से व्यक्त करें — अपनों की छोटी-छोटी खुशियों में शामिल होने से मन तृप्त होगा।',
];

const HEALTH_POOL = [
  'ऊर्जा अच्छी रहेगी। प्रातः ताज़ी हवा में टहलना और पर्याप्त जल पीना दिन भर स्फूर्ति देगा।',
  'भागदौड़ में हल्की थकान संभव है — समय पर भोजन और 15 मिनट का विश्राम लाभकारी रहेगा।',
  'मानसिक शांति के लिए गहरी साँस (प्राणायाम) और हल्का योग आज अत्यंत उपयोगी होगा।',
  'तली-भुनी चीज़ों से दूरी रखें और मौसमी फल अपने आहार में शामिल करें। नींद पूरी लें।',
  'स्वास्थ्य सामान्य व बेहतर रहेगा। आँखों को स्क्रीन से बीच-बीच में आराम देना अच्छा रहेगा।',
];

const AVOID_POOL = [
  'क्रोध, बहस और जल्दबाज़ी में बड़े निर्णय लेने से बचें।',
  'अफ़वाहों या अधूरी जानकारी पर भरोसा न करें।',
  'रात्रि में देर तक जागने और अनावश्यक खर्च से बचें।',
  'दूसरों से तुलना करने के बजाय अपने प्रयासों पर ध्यान दें।',
  'यात्रा या वाहन चलाते समय अतिरिक्त सावधानी रखें।',
];

const seededPick = <T,>(arr: T[], seed: number): T => {
  const idx = Math.abs(Math.floor(seed)) % arr.length;
  return arr[idx];
};

const computeDaySeed = (date: Date, rashiIndex: number): number => {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const raw = y * 372 + m * 31 + d;
  return Math.abs(raw * 17 + (rashiIndex + 1) * 43 + date.getDay() * 13);
};

export const formatDateKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getDailyRashifal = (date: Date, rashiIndex: number): DailyRashifal => {
  const safeIdx = ((rashiIndex % 12) + 12) % 12;
  const meta = RASHI_META[safeIdx];
  const dayOfWeek = date.getDay();
  const wk = WEEKDAY_META[dayOfWeek];
  const rashiDress = RASHI_DRESS_ACCENT[safeIdx];
  const seed = computeDaySeed(date, safeIdx);

  // Use weekday primary color on even seed combinations, blend rashi color as accent
  const useDayPrimary = seed % 2 === 0;
  const primaryColorName = useDayPrimary ? wk.colorName : `${rashiDress.name} / ${wk.colorName.split(' / ')[0]}`;
  const primaryHex = useDayPrimary ? wk.hex : rashiDress.hex;
  const accentColorName = useDayPrimary ? rashiDress.name : wk.accentName;
  const accentHex = useDayPrimary ? rashiDress.hex : wk.accentHex;

  const overall = 3 + (seed % 3); // 3, 4, or 5
  const career = 3 + ((seed >> 1) % 3);
  const wealth = 2 + ((seed >> 2) % 4); // 2..5
  const love = 3 + ((seed >> 3) % 3);
  const health = 3 + ((seed >> 4) % 3);

  const luckyNumber = ((seed + safeIdx + dayOfWeek) % 9) + 1;

  return {
    date,
    dayKey: formatDateKey(date),
    dateLabelHi: `${date.getDate()} ${HINDI_MONTHS_GREGORIAN[date.getMonth()]} ${date.getFullYear()}`,
    weekdayHi: WEEKDAYS_HI[dayOfWeek],
    dayLord: wk.lord,
    dayDeity: wk.deity,
    rashiIndex: safeIdx,
    rashiNameHi: meta.nameHi,
    rashiNameEn: meta.nameEn,
    rashiSymbol: meta.symbol,
    rashiLord: meta.lord,
    rashiElement: meta.element,
    moodTitle: seededPick(MOOD_TITLES, seed + safeIdx),
    summary: seededPick(SUMMARY_POOL, seed + 3),
    career: seededPick(CAREER_POOL, seed + 7),
    wealth: seededPick(WEALTH_POOL, seed + 11),
    love: seededPick(LOVE_POOL, seed + 15),
    health: seededPick(HEALTH_POOL, seed + 19),
    dressAdvice: {
      primaryColorName,
      primaryHex,
      accentColorName,
      accentHex,
      avoidColorName: wk.avoidColor,
      garmentTip: rashiDress.tip,
    },
    auspicious: {
      luckyNumber,
      luckyTime: seededPick(LUCKY_TIMES, seed + dayOfWeek),
      luckyDirection: seededPick(DIRECTIONS, seed + safeIdx * 2),
      auspiciousAct: wk.act,
      auspiciousFood: wk.food,
      avoidTip: seededPick(AVOID_POOL, seed + 5),
      mantra: wk.mantra,
    },
    ratings: {
      overall,
      career,
      wealth,
      love,
      health,
    },
  };
};

export const getSavedKundliProfiles = (): KundliInput[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KUNDLI_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const getMoonRashiIndexForProfile = (profile: KundliInput): number => {
  try {
    const rep = generateKundliReport(profile);
    return rep.moonRashi.index;
  } catch {
    // Graceful fallback if DOB string is malformed
    return 0;
  }
};

export const getMoonRashiIndexForDob = (dob: string, birthTime = '06:00', birthPlace = 'खगड़िया (Khagaria)'): number => {
  return getMoonRashiIndexForProfile({
    id: 'dob-preview',
    name: 'जातक',
    dob,
    birthTime,
    birthPlace,
  });
};

export const loadPreferredRashiIndex = (): number | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RASHI_PREF_KEY);
    if (raw === null) return null;
    const n = Number(raw);
    return Number.isInteger(n) && n >= 0 && n < 12 ? n : null;
  } catch {
    return null;
  }
};

export const savePreferredRashiIndex = (idx: number): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RASHI_PREF_KEY, String(((idx % 12) + 12) % 12));
  } catch {
    // Ignore storage failures
  }
};

export const resolveInitialRashi = (): {
  rashiIndex: number;
  profile: KundliInput | null;
} => {
  const profiles = getSavedKundliProfiles();
  if (profiles.length > 0 && profiles[0]?.dob) {
    return {
      rashiIndex: getMoonRashiIndexForProfile(profiles[0]),
      profile: profiles[0],
    };
  }
  const savedIdx = loadPreferredRashiIndex();
  if (savedIdx !== null) {
    return {rashiIndex: savedIdx, profile: null};
  }
  return {rashiIndex: 0, profile: null};
};

export const formatRashifalShareText = (d: DailyRashifal, ownerName?: string): string => {
  const header = ownerName
    ? `${ownerName} का आज का राशिफल (${d.rashiNameHi} राशि) — ${d.dateLabelHi}, ${d.weekdayHi}`
    : `आज का राशिफल · ${d.rashiNameHi} राशि (${d.dateLabelHi}, ${d.weekdayHi})`;
  return [
    `${d.rashiSymbol} ${header}`,
    `स्वामी ग्रह: ${d.rashiLord} · आज के वार देव: ${d.dayDeity}`,
    `\n✨ ${d.moodTitle}\n${d.summary}`,
    `\n👕 आज कौन सा कपड़ा पहनें: ${d.dressAdvice.primaryColorName} (साथ में ${d.dressAdvice.accentColorName})\n${d.dressAdvice.garmentTip}`,
    `\n🌟 आज क्या शुभ रहेगा:\n• शुभ अंक: ${d.auspicious.luckyNumber}\n• शुभ समय: ${d.auspicious.luckyTime}\n• शुभ दिशा: ${d.auspicious.luckyDirection}\n• शुभ कार्य: ${d.auspicious.auspiciousAct}\n• सावधानी: ${d.auspicious.avoidTip}`,
    `\nमंत्र: ${d.auspicious.mantra}`,
    `\n— Lanternleaf दैनिक राशिफल`,
  ].join('\n');
};
