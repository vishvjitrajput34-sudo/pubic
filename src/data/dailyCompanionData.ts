import type {FaithMode} from '../lib/appPreferences';

export interface DailyHabitTask {
  id: string;
  labelHi: string;
  hintHi: string;
}

export interface CounterPreset {
  id: string;
  labelHi: string;
  arabic?: string;
  sublineHi: string;
  defaultTarget: number;
}

export interface DailyQuizQuestion {
  id: string;
  questionHi: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationHi: string;
}

export interface MoodGuidanceItem {
  id: 'happy' | 'anxious' | 'sad' | 'energy';
  labelHi: string;
  titleHi: string;
  arabicOrSanskrit?: string;
  lineHi: string;
  actionHi: string;
}

export const HINDU_HABIT_TASKS: DailyHabitTask[] = [
  {id: 'suvichar', labelHi: 'आज का सुविचार व पंचांग पढ़ा', hintHi: 'सुबह की सकारात्मक शुरुआत'},
  {id: 'japa', labelHi: 'नाम-जप / माला पूरी की', hintHi: 'कम-से-कम 108 या 21 बार'},
  {id: 'bhakti', labelHi: 'चालीसा, आरती या गीता का 1 श्लोक', hintHi: 'भक्ति व मन की शांति'},
  {id: 'story', labelHi: 'एक कहानी पढ़ी या भलाई की', hintHi: 'ज्ञान और सद्भाव'},
];

export const MUSLIM_HABIT_TASKS: DailyHabitTask[] = [
  {id: 'hikmat', labelHi: 'इस्लामी हिकमत व हिजरी तारीख़ देखी', hintHi: 'सकारात्मक व बा-बरकत शुरुआत'},
  {id: 'namaz', labelHi: 'फ़र्ज़ नमाज़ व दुआएँ याद कीं', hintHi: 'वक़्त पर नमाज़ की कोशिश'},
  {id: 'quran', labelHi: 'क़ुरआन की कम-से-कम 1 आयत पढ़ी', hintHi: 'अर्थ समझकर तिलावत'},
  {id: 'tasbih', labelHi: 'तस्बीह / ज़िक्र पूरा किया', hintHi: '33, 99 या 100 बार'},
];

export const getHabitTasks = (faithMode: FaithMode): DailyHabitTask[] =>
  faithMode === 'muslim' ? MUSLIM_HABIT_TASKS : HINDU_HABIT_TASKS;

export const HINDU_COUNTER_PRESETS: CounterPreset[] = [
  {id: 'ram', labelHi: 'श्री राम जय राम', sublineHi: 'सुख-शांति व आत्मबल के लिए', defaultTarget: 108},
  {id: 'shiva', labelHi: 'ॐ नमः शिवाय', sublineHi: 'मानसिक शांति व ध्यान के लिए', defaultTarget: 108},
  {id: 'radhe', labelHi: 'राधे राधे', sublineHi: 'प्रेम व कृपा के लिए', defaultTarget: 108},
  {id: 'gayatri', labelHi: 'ॐ भूर्भुवः स्वः', sublineHi: 'बुद्धि व विवेक के लिए', defaultTarget: 21},
];

export const MUSLIM_COUNTER_PRESETS: CounterPreset[] = [
  {
    id: 'subhanallah',
    labelHi: 'सुबहानल्लाह',
    arabic: 'سُبْحَانَ اللَّهِ',
    sublineHi: 'अल्लाह हर कमी से पाक है',
    defaultTarget: 33,
  },
  {
    id: 'alhamdulillah',
    labelHi: 'अल्हम्दुलिल्लाह',
    arabic: 'الْحَمْدُ لِلَّهِ',
    sublineHi: 'तमाम तारीफ़ें अल्लाह के लिए हैं',
    defaultTarget: 33,
  },
  {
    id: 'allahuakbar',
    labelHi: 'अल्लाहु अकबर',
    arabic: 'اللَّهُ أَكْبَرُ',
    sublineHi: 'अल्लाह सबसे बड़ा है',
    defaultTarget: 34,
  },
  {
    id: 'astaghfirullah',
    labelHi: 'अस्तग़फ़िरुल्लाह',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    sublineHi: 'मैं अल्लाह से माफ़ी माँगता हूँ',
    defaultTarget: 100,
  },
  {
    id: 'kalima',
    labelHi: 'ला इलाहा इल्लल्लाह',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    sublineHi: 'अल्लाह के सिवा कोई माबूद नहीं',
    defaultTarget: 100,
  },
];

export const getCounterPresets = (faithMode: FaithMode): CounterPreset[] =>
  faithMode === 'muslim' ? MUSLIM_COUNTER_PRESETS : HINDU_COUNTER_PRESETS;

export const HINDU_QUIZ_QUESTIONS: DailyQuizQuestion[] = [
  {
    id: 'hq-1',
    questionHi: 'श्रीमद्भगवद्गीता में कुल कितने अध्याय हैं?',
    options: ['12 अध्याय', '18 अध्याय', '24 अध्याय', '16 अध्याय'],
    correctIndex: 1,
    explanationHi: 'श्रीमद्भगवद्गीता महाभारत के भीष्म पर्व का हिस्सा है और इसमें 18 अध्याय व 700 श्लोक हैं।',
  },
  {
    id: 'hq-2',
    questionHi: 'रामायण की रचना मूल रूप से किस ऋषि ने की थी?',
    options: ['महर्षि वेदव्यास', 'महर्षि वाल्मीकि', 'गोस्वामी तुलसीदास', 'ऋषि वशिष्ठ'],
    correctIndex: 1,
    explanationHi: 'संस्कृत रामायण के रचयिता महर्षि वाल्मीकि हैं और अवधी रामचरितमानस के रचयिता तुलसीदास जी हैं।',
  },
  {
    id: 'hq-3',
    questionHi: 'पंचतंत्र की प्रसिद्ध कहानियों के लेखक कौन थे?',
    options: ['कालिदास', 'आचार्य विष्णु शर्मा', 'चाणक्य', 'बाणभट्ट'],
    correctIndex: 1,
    explanationHi: 'आचार्य विष्णु शर्मा ने राजकुमारों को नीति और व्यवहार सिखाने के लिए पंचतंत्र की रचना की थी।',
  },
  {
    id: 'hq-4',
    questionHi: 'भगवान श्रीराम का जन्म किस पावन नगरी में हुआ था?',
    options: ['मथुरा', 'काशी', 'अयोध्या', 'उज्जैन'],
    correctIndex: 2,
    explanationHi: 'प्रभु श्रीराम का जन्म सरयू नदी के तट पर बसी अयोध्या नगरी में हुआ था।',
  },
  {
    id: 'hq-5',
    questionHi: 'हनुमान चालीसा में कुल कितनी चौपाइयाँ हैं?',
    options: ['32', '40', '44', '50'],
    correctIndex: 1,
    explanationHi: '“चालीसा” शब्द का अर्थ ही चालीस चौपाइयों की स्तुति है।',
  },
  {
    id: 'hq-6',
    questionHi: 'महाभारत में पांडवों के कुल कितने भाई थे?',
    options: ['तीन', 'चार', 'पाँच', 'सात'],
    correctIndex: 2,
    explanationHi: 'पाँच पांडव थे — युधिष्ठिर, भीम, अर्जुन, नकुल और सहदेव।',
  },
  {
    id: 'hq-7',
    questionHi: 'दीपावली का पर्व हिंदू कैलेंडर के किस महीने में मनाया जाता है?',
    options: ['चैत्र', 'भाद्रपद', 'कार्तिक', 'फाल्गुन'],
    correctIndex: 2,
    explanationHi: 'दीपावली कार्तिक मास की अमावस्या तिथि को धूमधाम से मनाई जाती है।',
  },
  {
    id: 'hq-8',
    questionHi: 'वेदों की कुल संख्या कितनी है?',
    options: ['दो', 'तीन', 'चार', 'छह'],
    correctIndex: 2,
    explanationHi: 'चार वेद हैं — ऋग्वेद, यजुर्वेद, सामवेद और अथर्ववेद।',
  },
  {
    id: 'hq-9',
    questionHi: 'श्रीकृष्ण ने अर्जुन को गीता का उपदेश किस स्थान पर दिया था?',
    options: ['द्वारका', 'हस्तिनापुर', 'कुरुक्षेत्र', 'वृंदावन'],
    correctIndex: 2,
    explanationHi: 'कुरुक्षेत्र के धर्मक्षेत्र में श्रीकृष्ण ने अर्जुन को गीता का अमर ज्ञान दिया।',
  },
  {
    id: 'hq-10',
    questionHi: 'गायत्री मंत्र किस वेद से लिया गया है?',
    options: ['ऋग्वेद', 'सामवेद', 'अथर्ववेद', 'यजुर्वेद'],
    correctIndex: 0,
    explanationHi: 'गायत्री मंत्र ऋग्वेद के तृतीय मंडल से लिया गया है।',
  },
  {
    id: 'hq-11',
    questionHi: 'भगवान गणेश के पिता और माता कौन हैं?',
    options: ['विष्णु व लक्ष्मी', 'शिव व पार्वती', 'ब्रह्मा व सरस्वती', 'राम व सीता'],
    correctIndex: 1,
    explanationHi: 'प्रथम पूज्य श्री गणेश भगवान शिव और माता पार्वती के पुत्र हैं।',
  },
  {
    id: 'hq-12',
    questionHi: 'छठ महापर्व में किस देवता की मुख्य रूप से पूजा की जाती है?',
    options: ['चंद्र देव', 'सूर्य देव', 'इंद्र देव', 'वायु देव'],
    correctIndex: 1,
    explanationHi: 'छठ पर्व में उगते और डूबते सूर्य देव व छठी मइया को अर्घ्य दिया जाता है।',
  },
  {
    id: 'hq-13',
    questionHi: 'राजा कृष्णदेव राय के दरबार में सबसे चतुर कवि कौन थे?',
    options: ['बीरबल', 'तेनालीराम', 'तानसेन', 'रसखान'],
    correctIndex: 1,
    explanationHi: 'तेनालीराम विजयनगर के राजा कृष्णदेव राय के दरबार के प्रसिद्ध बुद्धिमान कवि थे।',
  },
  {
    id: 'hq-14',
    questionHi: 'रामचरितमानस में कुल कितने कांड हैं?',
    options: ['5 कांड', '6 कांड', '7 कांड', '8 कांड'],
    correctIndex: 2,
    explanationHi: 'सात कांड हैं: बाल, अयोध्या, अरण्य, किष्किंधा, सुंदर, लंका और उत्तर कांड।',
  },
  {
    id: 'hq-15',
    questionHi: 'जन्माष्टमी किस तिथि को मनाई जाती है?',
    options: ['भाद्रपद कृष्ण अष्टमी', 'श्रावण पूर्णिमा', 'चैत्र नवमी', 'माघ पंचमी'],
    correctIndex: 0,
    explanationHi: 'श्रीकृष्ण जन्माष्टमी भाद्रपद मास के कृष्ण पक्ष की अष्टमी को मनाई जाती है।',
  },
  {
    id: 'hq-16',
    questionHi: 'रुद्राक्ष की मानक माला में कितने मनके होते हैं?',
    options: ['51', '84', '108', '121'],
    correctIndex: 2,
    explanationHi: 'परंपरागत जप माला में 108 मनके और 1 सुमेरु मनका होता है।',
  },
];

export const MUSLIM_QUIZ_QUESTIONS: DailyQuizQuestion[] = [
  {
    id: 'mq-1',
    questionHi: 'क़ुरआन मजीद में कुल कितनी सूरह हैं?',
    options: ['99 सूरह', '114 सूरह', '120 सूरह', '104 सूरह'],
    correctIndex: 1,
    explanationHi: 'क़ुरआन मजीद में कुल 114 सूरह, 30 पारे (जुज़) और 6,236 आयतें हैं।',
  },
  {
    id: 'mq-2',
    questionHi: 'क़ुरआन मजीद की पहली सूरह कौन-सी है?',
    options: ['सूरह अल-बक़रह', 'सूरह यासीन', 'सूरह अल-फ़ातिहा', 'सूरह अल-इख़्लास'],
    correctIndex: 2,
    explanationHi: 'सूरह अल-फ़ातिहा (7 आयतें) क़ुरआन की पहली सूरह है और हर नमाज़ में पढ़ी जाती है।',
  },
  {
    id: 'mq-3',
    questionHi: 'क़ुरआन मजीद की सबसे लंबी सूरह कौन-सी है?',
    options: ['सूरह आले इमरान', 'सूरह अन-निसा', 'सूरह अल-बक़रह', 'सूरह अत-तौबह'],
    correctIndex: 2,
    explanationHi: 'सूरह अल-बक़रह में कुल 286 आयतें हैं और इसी में आयतुल कुर्सी (2:255) भी है।',
  },
  {
    id: 'mq-4',
    questionHi: 'इस्लाम के कुल कितने बुनियादी अरकान (स्तंभ) हैं?',
    options: ['तीन', 'चार', 'पाँच', 'छह'],
    correctIndex: 2,
    explanationHi: 'पाँच अरकान हैं: कलिमा/शहादत, नमाज़, रोज़ा, ज़कात और हज।',
  },
  {
    id: 'mq-5',
    questionHi: 'क़ुरआन मजीद में कुल कितने पारे (जुज़) हैं?',
    options: ['20', '28', '30', '40'],
    correctIndex: 2,
    explanationHi: 'आसानी से पढ़ने के लिए पूरा क़ुरआन मजीद 30 पारों (जुज़) में बाँटा गया है।',
  },
  {
    id: 'mq-6',
    questionHi: 'इस्लामी हिजरी कैलेंडर का पहला महीना कौन-सा है?',
    options: ['रमज़ान', 'मुहर्रम', 'शव्वाल', 'रबी-उल-अव्वल'],
    correctIndex: 1,
    explanationHi: 'हिजरी साल की शुरुआत मुहर्रम के महीने से होती है।',
  },
  {
    id: 'mq-7',
    questionHi: 'आयतुल कुर्सी क़ुरआन की किस सूरह में है?',
    options: ['सूरह अल-फ़ातिहा', 'सूरह यासीन', 'सूरह अल-बक़रह', 'सूरह अल-मुल्क'],
    correctIndex: 2,
    explanationHi: 'आयतुल कुर्सी सूरह अल-बक़रह की आयत नंबर 255 है।',
  },
  {
    id: 'mq-8',
    questionHi: 'रोज़ाना कितनी फ़र्ज़ नमाज़ें पढ़ी जाती हैं?',
    options: ['तीन', 'चार', 'पाँच', 'छह'],
    correctIndex: 2,
    explanationHi: 'फ़ज्र, ज़ुहर, अस्र, मग़रिब और इशा — कुल पाँच फ़र्ज़ नमाज़ें हैं।',
  },
  {
    id: 'mq-9',
    questionHi: 'रमज़ान के रोज़े हिजरी कैलेंडर के किस महीने में रखे जाते हैं?',
    options: ['सातवें (रजब)', 'आठवें (शाबान)', 'नौवें (रमज़ान)', 'दसवें (शव्वाल)'],
    correctIndex: 2,
    explanationHi: 'रमज़ान हिजरी साल का नौवाँ मुबारक महीना है।',
  },
  {
    id: 'mq-10',
    questionHi: 'किस सूरह की शुरुआत बिना बिस्मिल्लाह के होती है?',
    options: ['सूरह अल-फ़ील', 'सूरह अत-तौबह', 'सूरह अल-कौसर', 'सूरह अन-नस्र'],
    correctIndex: 1,
    explanationHi: 'सूरह अत-तौबह (सूरह नंबर 9) की शुरुआत बिस्मिल्लाह के बिना होती है।',
  },
  {
    id: 'mq-11',
    questionHi: 'ईद-उल-फ़ित्र किस महीने की पहली तारीख़ को मनाई जाती है?',
    options: ['रमज़ान', 'शव्वाल', 'ज़ुल-क़ादा', 'मुहर्रम'],
    correctIndex: 1,
    explanationHi: 'रमज़ान पूरा होने के बाद 1 शव्वाल को ईद-उल-फ़ित्र मनाई जाती है।',
  },
  {
    id: 'mq-12',
    questionHi: 'ज़बूर किस नबी पर नाज़िल हुई आसमानी किताब है?',
    options: ['हज़रत मूसा (अलै.)', 'हज़रत दाऊद (अलै.)', 'हज़रत ईसा (अलै.)', 'हज़रत इब्राहीम (अलै.)'],
    correctIndex: 1,
    explanationHi: 'तौरत हज़रत मूसा, ज़बूर हज़रत दाऊद, इंजील हज़रत ईसा और क़ुरआन हज़रत मुहम्मद (सल्ल.) पर नाज़िल हुई।',
  },
  {
    id: 'mq-13',
    questionHi: 'तस्बीह-ए-फ़ातिमा में सुबहानल्लाह कितनी बार पढ़ा जाता है?',
    options: ['11 बार', '33 बार', '50 बार', '99 बार'],
    correctIndex: 1,
    explanationHi: '33 बार सुबहानल्लाह, 33 बार अल्हम्दुलिल्लाह और 34 बार अल्लाहु अकबर पढ़ा जाता है।',
  },
  {
    id: 'mq-14',
    questionHi: 'सप्ताह का सबसे मुबारक दिन इस्लाम में कौन-सा माना जाता है?',
    options: ['सोमवार', 'गुरुवार', 'जुमा (शुक्रवार)', 'रविवार'],
    correctIndex: 2,
    explanationHi: 'जुमा के दिन दरूद शरीफ़, ग़ुस्ल, साफ़ कपड़े और दुआओं की ख़ास फ़ज़ीलत है।',
  },
  {
    id: 'mq-15',
    questionHi: 'क़ुरआन मजीद की सबसे छोटी सूरह कौन-सी है?',
    options: ['सूरह अल-इख़्लास', 'सूरह अल-कौसर', 'सूरह अल-अस्र', 'सूरह अल-फ़लक़'],
    correctIndex: 1,
    explanationHi: 'सूरह अल-कौसर (सूरह 108) में केवल 3 आयतें हैं।',
  },
  {
    id: 'mq-16',
    questionHi: '“सलाम” का अर्थ क्या होता है?',
    options: ['जीत', 'अमन व सलामती', 'धन', 'यात्रा'],
    correctIndex: 1,
    explanationHi: '“अस्सलामु अलैकुम” का मतलब है: आप पर अमन और सलामती हो।',
  },
];

export const getQuizPool = (faithMode: FaithMode): DailyQuizQuestion[] =>
  faithMode === 'muslim' ? MUSLIM_QUIZ_QUESTIONS : HINDU_QUIZ_QUESTIONS;

export const HINDU_MOOD_GUIDANCE: MoodGuidanceItem[] = [
  {
    id: 'happy',
    labelHi: 'ख़ुश हूँ',
    titleHi: 'कृतज्ञता से ख़ुशी और बढ़ती है',
    lineHi: 'आज की इस मुस्कान को किसी अपने के साथ बाँटें और ईश्वर का धन्यवाद करें।',
    actionHi: 'एक प्यारा शुभकामना कार्ड या धन्यवाद संदेश भेजें।',
  },
  {
    id: 'anxious',
    labelHi: 'चिंतित हूँ',
    titleHi: 'कर्म पर ध्यान दें, चिंता छोड़ दें',
    arabicOrSanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
    lineHi: 'गहरी साँस लें — जो अभी आपके हाथ में है केवल वही एक शांत कदम उठाएँ।',
    actionHi: '5 बार ॐ नमः शिवाय या शांत मंत्र जपें।',
  },
  {
    id: 'sad',
    labelHi: 'उदास हूँ',
    titleHi: 'यह समय भी गुज़र जाएगा',
    lineHi: 'रात कितनी भी लंबी हो, सवेरा तय है। अपने मन को थोड़ा आराम और अपनापन दें।',
    actionHi: 'किसी पुराने दोस्त या माता-पिता से दो मिनट बात करें।',
  },
  {
    id: 'energy',
    labelHi: 'नई ऊर्जा चाहिए',
    titleHi: 'छोटा संकल्प बड़ा बदलाव लाता है',
    lineHi: 'आज का एक सबसे ज़रूरी काम अभी चुनें और पूरे उत्साह के साथ पूरा करें।',
    actionHi: 'आज की कहानी पढ़ें और एक नया लक्ष्य लिखें।',
  },
];

export const MUSLIM_MOOD_GUIDANCE: MoodGuidanceItem[] = [
  {
    id: 'happy',
    labelHi: 'ख़ुश हूँ',
    titleHi: 'अल्हम्दुलिल्लाह — शुक्र से नेमत बढ़ती है',
    arabicOrSanskrit: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    lineHi: 'इस ख़ुशी पर दिल से शुक्र अदा करें और किसी अपने के चेहरे पर मुस्कान लाएँ।',
    actionHi: 'आज 10 बार अल्हम्दुलिल्लाह कहें और दुआ में सबको याद रखें।',
  },
  {
    id: 'anxious',
    labelHi: 'चिंतित हूँ',
    titleHi: 'दिल को तसल्ली देने वाली आयत',
    arabicOrSanskrit: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    lineHi: 'बेशक हर मुश्किल के साथ आसानी है। घबराएँ नहीं — अल्लाह सब संभालने वाला है।',
    actionHi: '7 बार “हस्बुनल्लाहु व निअ्मल वकील” पढ़ें और गहरी साँस लें।',
  },
  {
    id: 'sad',
    labelHi: 'उदास हूँ',
    titleHi: 'अल्लाह के ज़िक्र में दिल का सुकून है',
    arabicOrSanskrit: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    lineHi: 'जो बात किसी से नहीं कह सकते, वह शांत होकर अपने रब के सामने रख दें।',
    actionHi: 'वुज़ू करें या आज के 500 इस्लामी सुविचार में से एक सुकून भरा विचार पढ़ें।',
  },
  {
    id: 'energy',
    labelHi: 'नई ऊर्जा चाहिए',
    titleHi: 'बिस्मिल्लाह से नई शुरुआत करें',
    arabicOrSanskrit: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    lineHi: 'छोटी लेकिन लगातार कोशिश अल्लाह को बेहद पसंद है। आज एक अच्छा काम पक्का करें।',
    actionHi: 'क़ुरआन की 1 आयत पढ़ें और आज का 1 लक्ष्य डायरी में लिखें।',
  },
];

export const getMoodGuidance = (faithMode: FaithMode): MoodGuidanceItem[] =>
  faithMode === 'muslim' ? MUSLIM_MOOD_GUIDANCE : HINDU_MOOD_GUIDANCE;
