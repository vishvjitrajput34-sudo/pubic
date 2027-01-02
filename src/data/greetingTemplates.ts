import {ISLAMIC_CARD_BACKGROUNDS} from './islamicGreetingTemplates';

export type GreetingCategoryId =
  | 'ramnavami'
  | 'newyear'
  | 'diwali'
  | 'holi'
  | 'navratri'
  | 'mahashivratri'
  | 'janmashtami'
  | 'chhath'
  | 'morning'
  | 'shayari';

export interface GreetingCategoryMeta {
  id: GreetingCategoryId;
  labelHi: string;
  titleDefault: string;
  footerTag: string;
  defaultBgId: string;
  defaultTextColor: string;
}

export interface GreetingTemplate {
  id: string;
  index: number; // 1..5000
  category: GreetingCategoryId;
  titleHi: string;
  messageHi: string;
  footerTag: string;
  bgId: string;
  textColor: string;
}

export interface CardBackgroundOption {
  id: string;
  labelHi: string;
  type: 'image' | 'gradient';
  imageUrl?: string;
  gradient?: [string, string, string]; // top, mid, bottom hex
  defaultTextColor: string;
}

export const CARD_BACKGROUNDS: CardBackgroundOption[] = [
  // === Islamic Sacred & Festive Art Backdrops ===
  ...ISLAMIC_CARD_BACKGROUNDS,
  // === Offline Artistic & Festive Image Backdrops ===
  {
    id: 'img-temple-diya',
    labelHi: 'मंदिर व दीप',
    type: 'image',
    imageUrl: '/src/assets/images/bhakti_diya_temple_1798325654529.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-chariot-sun',
    labelHi: 'सूर्योदय व रथ',
    type: 'image',
    imageUrl: '/src/assets/images/poem_sunrise_chariot_1798323067592.jpg',
    defaultTextColor: '#FFF5D6',
  },
  {
    id: 'img-durga-altar',
    labelHi: 'माँ दुर्गा आराधना',
    type: 'image',
    imageUrl: '/src/assets/images/durga_saptashati_hero_1798326265247.jpg',
    defaultTextColor: '#FFE9A8',
  },
  {
    id: 'img-shiv-temple',
    labelHi: 'महादेव धाम',
    type: 'image',
    imageUrl: '/src/assets/images/baba_shiv_temple_1798485854539.jpg',
    defaultTextColor: '#F6F4EF',
  },
  {
    id: 'img-chhath-ghat',
    labelHi: 'छठ घाट व सूर्य',
    type: 'image',
    imageUrl: '/src/assets/images/baba_chhath_ghat_1798485853930.jpg',
    defaultTextColor: '#FFF2C6',
  },
  {
    id: 'img-surya-nava',
    labelHi: 'सूर्य व नवग्रह',
    type: 'image',
    imageUrl: '/src/assets/images/bhakti_surya_navagraha_1798325656673.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-gita-sunrise',
    labelHi: 'प्रभात व गीता',
    type: 'image',
    imageUrl: '/src/assets/images/gita_sunrise_hero_1798324890245.jpg',
    defaultTextColor: '#FFF6D8',
  },
  {
    id: 'img-gita-lotus',
    labelHi: 'कमल व ग्रंथ',
    type: 'image',
    imageUrl: '/src/assets/images/gita_manuscript_lotus_1798324891886.jpg',
    defaultTextColor: '#FFF6D8',
  },
  {
    id: 'img-ganga-lanterns',
    labelHi: 'गंगा दीपदान',
    type: 'image',
    imageUrl: '/src/assets/images/love_ganga_lanterns_1798320711277.jpg',
    defaultTextColor: '#FFEBA8',
  },
  {
    id: 'img-banyan-dawn',
    labelHi: 'सुप्रभात बरगद',
    type: 'image',
    imageUrl: '/src/assets/images/poem_banyan_dawn_1798323064607.jpg',
    defaultTextColor: '#FFF7DF',
  },
  {
    id: 'img-lotus-storm',
    labelHi: 'कमल व प्रेरणा',
    type: 'image',
    imageUrl: '/src/assets/images/poem_lotus_storm_1798323068506.jpg',
    defaultTextColor: '#F8F5EE',
  },
  {
    id: 'img-love-bench',
    labelHi: 'शायरी व शाम',
    type: 'image',
    imageUrl: '/src/assets/images/love_autumn_bench_1798320711099.jpg',
    defaultTextColor: '#FFF4DE',
  },
  {
    id: 'img-love-tea',
    labelHi: 'चाय व यादें',
    type: 'image',
    imageUrl: '/src/assets/images/love_letters_tea_1798320712025.jpg',
    defaultTextColor: '#FFF2D6',
  },
  {
    id: 'img-village-night',
    labelHi: 'उत्सव रात्रि',
    type: 'image',
    imageUrl: '/src/assets/images/baba_village_folk_1798485856577.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-history-fort',
    labelHi: 'शाही प्रांगण',
    type: 'image',
    imageUrl: '/src/assets/images/baba_history_fort_1798485855159.jpg',
    defaultTextColor: '#FFF3D1',
  },

  // === Royal Festive Gradient Backdrops ===
  {
    id: 'grad-saffron',
    labelHi: 'भगवा स्वर्ण',
    type: 'gradient',
    gradient: ['#7C1D0E', '#B84714', '#E68A1E'],
    defaultTextColor: '#FFF6D8',
  },
  {
    id: 'grad-maroon',
    labelHi: 'रॉयल मैरून',
    type: 'gradient',
    gradient: ['#2E0913', '#5E1224', '#8B2336'],
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'grad-emerald',
    labelHi: 'मोरपंख हरा',
    type: 'gradient',
    gradient: ['#0B2723', '#164A42', '#266E61'],
    defaultTextColor: '#F5E4B2',
  },
  {
    id: 'grad-midnight',
    labelHi: 'रात्रि नक्षत्र',
    type: 'gradient',
    gradient: ['#0C1424', '#182642', '#283A5E'],
    defaultTextColor: '#FFEBA8',
  },
  {
    id: 'grad-holi',
    labelHi: 'होली रंगोत्सव',
    type: 'gradient',
    gradient: ['#5C114F', '#A12568', '#E06D1F'],
    defaultTextColor: '#FFF8E6',
  },
  {
    id: 'grad-cream',
    labelHi: 'पावन केसरिया क्रीम',
    type: 'gradient',
    gradient: ['#FFF6E4', '#F5E1BE', '#E7C58F'],
    defaultTextColor: '#4A1E0A',
  },

  // === New Bespoke Generated Backdrops (Shayari, Jokes, Festivals) ===
  {
    id: 'img-moon-rose',
    labelHi: 'चाँद व गुलाब',
    type: 'image',
    imageUrl: '/src/assets/images/card_bg_moon_rose_1798571766912.jpg',
    defaultTextColor: '#FFF4DE',
  },
  {
    id: 'img-golden-bokeh',
    labelHi: 'स्वर्ण बोकेह',
    type: 'image',
    imageUrl: '/src/assets/images/card_bg_golden_bokeh_1798571767339.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-comedy-pop',
    labelHi: 'मस्ती रंग लहर',
    type: 'image',
    imageUrl: '/src/assets/images/card_bg_comedy_pop_1798571768045.jpg',
    defaultTextColor: '#FFFFFF',
  },
  {
    id: 'img-misty-peaks',
    labelHi: 'हिमालय प्रभात',
    type: 'image',
    imageUrl: '/src/assets/images/card_bg_misty_peaks_1798571768720.jpg',
    defaultTextColor: '#FFF6D8',
  },
  {
    id: 'img-vintage-paper',
    labelHi: 'क्लासिक पन्ना',
    type: 'image',
    imageUrl: '/src/assets/images/card_bg_vintage_paper_1798571769690.jpg',
    defaultTextColor: '#4A1E0A',
  },
  {
    id: 'img-peacock-royal',
    labelHi: 'शाही मोरपंख',
    type: 'image',
    imageUrl: '/src/assets/images/card_bg_peacock_royal_1798571768891.jpg',
    defaultTextColor: '#FFE8A3',
  },

  // === Additional Bundled Offline Artworks ===
  {
    id: 'img-ganesh-art',
    labelHi: 'श्री गणेश कृपा',
    type: 'image',
    imageUrl: '/src/assets/images/shri_ganesh_cover_1798491906748.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-rain-station',
    labelHi: 'बारिश व यादें',
    type: 'image',
    imageUrl: '/src/assets/images/love_rain_station_1798320710685.jpg',
    defaultTextColor: '#FFF5E0',
  },
  {
    id: 'img-lantern-desk',
    labelHi: 'कवि की मेज़',
    type: 'image',
    imageUrl: '/src/assets/images/poem_lantern_desk_1798323066516.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-banyan-library',
    labelHi: 'ज्ञान पुस्तकालय',
    type: 'image',
    imageUrl: '/src/assets/images/story_banyan_library_1798312512370.jpg',
    defaultTextColor: '#FFF6D8',
  },
  {
    id: 'img-paper-moon',
    labelHi: 'काग़ज़ का चाँद',
    type: 'image',
    imageUrl: '/src/assets/images/story_paper_moon_1798312512335.jpg',
    defaultTextColor: '#F6F4EF',
  },
  {
    id: 'img-lantern-fox',
    labelHi: 'रात का जंगल',
    type: 'image',
    imageUrl: '/src/assets/images/story_lantern_fox_1798312508759.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-tea-house',
    labelHi: 'गपशप चायघर',
    type: 'image',
    imageUrl: '/src/assets/images/story_tea_house_1798312510114.jpg',
    defaultTextColor: '#FFF5D6',
  },
  {
    id: 'img-sparrow-post',
    labelHi: 'चिट्ठी व संदेश',
    type: 'image',
    imageUrl: '/src/assets/images/story_sparrow_post_1798312512059.jpg',
    defaultTextColor: '#FFFFFF',
  },
  {
    id: 'img-clockwork-whale',
    labelHi: 'नील सागर कल्पना',
    type: 'image',
    imageUrl: '/src/assets/images/story_clockwork_whale_1798312511020.jpg',
    defaultTextColor: '#FFF6D8',
  },
  {
    id: 'img-akbar-court',
    labelHi: 'शाही दरबार',
    type: 'image',
    imageUrl: '/src/assets/images/akbar_birbal_court_1798322280014.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-akbar-lamp',
    labelHi: 'बुद्धि व दीपक',
    type: 'image',
    imageUrl: '/src/assets/images/akbar_birbal_lamp_1798322278929.jpg',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'img-tenali-court',
    labelHi: 'हास्य दरबार',
    type: 'image',
    imageUrl: '/src/assets/images/tenali_rama_court_1798322281932.jpg',
    defaultTextColor: '#FFF5D6',
  },
  {
    id: 'img-tenali-garden',
    labelHi: 'उपवन व हास्य',
    type: 'image',
    imageUrl: '/src/assets/images/tenali_rama_garden_1798322281960.jpg',
    defaultTextColor: '#FFFFFF',
  },
  {
    id: 'img-ayurveda-nature',
    labelHi: 'प्रकृति व आरोग्य',
    type: 'image',
    imageUrl: '/src/assets/images/baba_health_ayurveda_1798485855796.jpg',
    defaultTextColor: '#FFF6D8',
  },

  // === New Mood, Shayari, Comedy & Minimalist Gradient Backdrops ===
  {
    id: 'grad-obsidian-gold',
    labelHi: 'ब्लैक गोल्ड',
    type: 'gradient',
    gradient: ['#0B0B0D', '#1B1A16', '#332814'],
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'grad-rose-velvet',
    labelHi: 'गुलाब मख़मल',
    type: 'gradient',
    gradient: ['#3B0A1E', '#7A1638', '#C44569'],
    defaultTextColor: '#FFF4F6',
  },
  {
    id: 'grad-indigo-night',
    labelHi: 'ख़ामोश रात',
    type: 'gradient',
    gradient: ['#090D1C', '#16213E', '#2A3F6E'],
    defaultTextColor: '#FFF4DE',
  },
  {
    id: 'grad-mango-pop',
    labelHi: 'मैंगो मस्ती',
    type: 'gradient',
    gradient: ['#D9480F', '#F76707', '#FAB005'],
    defaultTextColor: '#FFFFFF',
  },
  {
    id: 'grad-teal-laugh',
    labelHi: 'नील तरंग',
    type: 'gradient',
    gradient: ['#073B4C', '#118AB2', '#06D6A0'],
    defaultTextColor: '#FFFFFF',
  },
  {
    id: 'grad-plum-dusk',
    labelHi: 'शाम-ए-ग़ज़ल',
    type: 'gradient',
    gradient: ['#24112E', '#522258', '#8C3061'],
    defaultTextColor: '#FFEBA8',
  },
  {
    id: 'grad-wine-poetry',
    labelHi: 'इश्क़ वाइन',
    type: 'gradient',
    gradient: ['#1F0812', '#4D1229', '#7C1D42'],
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'grad-ocean-deep',
    labelHi: 'गहरा समुद्र',
    type: 'gradient',
    gradient: ['#051923', '#003554', '#006494'],
    defaultTextColor: '#F0F9FF',
  },
  {
    id: 'grad-forest-sage',
    labelHi: 'वन सान्ध्य',
    type: 'gradient',
    gradient: ['#10251C', '#1E4635', '#3A6B54'],
    defaultTextColor: '#F6F4EF',
  },
  {
    id: 'grad-amber-sunset',
    labelHi: 'संध्या केसर',
    type: 'gradient',
    gradient: ['#4A151B', '#9E2A2B', '#E09F3E'],
    defaultTextColor: '#FFF6D8',
  },
  {
    id: 'grad-purple-dream',
    labelHi: 'बैंगनी ख़्वाब',
    type: 'gradient',
    gradient: ['#1E1B4B', '#4338CA', '#7C3AED'],
    defaultTextColor: '#FFFFFF',
  },
  {
    id: 'grad-coral-joy',
    labelHi: 'मुस्कान कोरल',
    type: 'gradient',
    gradient: ['#7F1D1D', '#DC2626', '#FB923C'],
    defaultTextColor: '#FFFFFF',
  },
  {
    id: 'grad-charcoal-matte',
    labelHi: 'मैट चारकोल',
    type: 'gradient',
    gradient: ['#111827', '#1F2937', '#374151'],
    defaultTextColor: '#F9FAFB',
  },
  {
    id: 'grad-terracotta',
    labelHi: 'राजस्थानी गेरुआ',
    type: 'gradient',
    gradient: ['#431407', '#9A3412', '#C2410C'],
    defaultTextColor: '#FFF5E1',
  },
  {
    id: 'grad-olive-classic',
    labelHi: 'ऑलिव क्लासिक',
    type: 'gradient',
    gradient: ['#1F291A', '#3B4D2B', '#606C38'],
    defaultTextColor: '#FEFAE0',
  },
  {
    id: 'grad-coffee-warm',
    labelHi: 'कॉफ़ी यादें',
    type: 'gradient',
    gradient: ['#1C120C', '#432818', '#6F4E37'],
    defaultTextColor: '#FFF3D6',
  },
  {
    id: 'grad-ivory-minimal',
    labelHi: 'आइवरी मिनिमल',
    type: 'gradient',
    gradient: ['#FAF7F0', '#F0E9DC', '#E2D7C3'],
    defaultTextColor: '#133833',
  },
  {
    id: 'grad-rose-pastel',
    labelHi: 'गुलाबी सवेरा',
    type: 'gradient',
    gradient: ['#FFF1F2', '#FFE4E6', '#FECDD3'],
    defaultTextColor: '#4A1E0A',
  },
  {
    id: 'grad-mint-fresh',
    labelHi: 'मिंट ताज़गी',
    type: 'gradient',
    gradient: ['#ECFDF5', '#D1FAE5', '#A7F3D0'],
    defaultTextColor: '#133833',
  },
  {
    id: 'grad-sky-calm',
    labelHi: 'नील आकाश',
    type: 'gradient',
    gradient: ['#0C4A6E', '#0284C7', '#38BDF8'],
    defaultTextColor: '#FFFFFF',
  },
  {
    id: 'grad-ruby-royal',
    labelHi: 'रूबी शाही',
    type: 'gradient',
    gradient: ['#450A0A', '#7F1D1D', '#B91C1C'],
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'grad-golden-sand',
    labelHi: 'सुनहरी रेत',
    type: 'gradient',
    gradient: ['#78350F', '#B45309', '#F59E0B'],
    defaultTextColor: '#FFFBEB',
  },
];

export const GREETING_CATEGORIES: GreetingCategoryMeta[] = [
  {
    id: 'ramnavami',
    labelHi: 'रामनवमी',
    titleDefault: 'श्री राम नवमी की हार्दिक शुभकामनाएँ',
    footerTag: 'जय श्री राम · मंगलमय कामना',
    defaultBgId: 'img-chariot-sun',
    defaultTextColor: '#FFF5D6',
  },
  {
    id: 'newyear',
    labelHi: 'नया साल',
    titleDefault: 'नववर्ष की हार्दिक शुभकामनाएँ',
    footerTag: 'शुभ नववर्ष · नई आशाएँ',
    defaultBgId: 'img-ganga-lanterns',
    defaultTextColor: '#FFEBA8',
  },
  {
    id: 'diwali',
    labelHi: 'दीपावली',
    titleDefault: 'शुभ दीपावली की हार्दिक शुभकामनाएँ',
    footerTag: 'शुभ लाभ · ज्योति पर्व',
    defaultBgId: 'img-temple-diya',
    defaultTextColor: '#FFE8A3',
  },
  {
    id: 'holi',
    labelHi: 'होली',
    titleDefault: 'होली के पावन पर्व की शुभकामनाएँ',
    footerTag: 'रंगोत्सव · प्रेम व सद्भाव',
    defaultBgId: 'grad-holi',
    defaultTextColor: '#FFF8E6',
  },
  {
    id: 'navratri',
    labelHi: 'नवरात्रि / दशहरा',
    titleDefault: 'नवरात्रि एवं विजयादशमी की शुभकामनाएँ',
    footerTag: 'जय माता दी · शक्ति आराधना',
    defaultBgId: 'img-durga-altar',
    defaultTextColor: '#FFE9A8',
  },
  {
    id: 'mahashivratri',
    labelHi: 'महाशिवरात्रि',
    titleDefault: 'महाशिवरात्रि की पावन शुभकामनाएँ',
    footerTag: 'हर हर महादेव · ॐ नमः शिवाय',
    defaultBgId: 'img-shiv-temple',
    defaultTextColor: '#F6F4EF',
  },
  {
    id: 'janmashtami',
    labelHi: 'जन्माष्टमी / गणेश',
    titleDefault: 'मंगल उत्सव की हार्दिक शुभकामनाएँ',
    footerTag: 'जय श्री कृष्ण · गणपति बप्पा मोरया',
    defaultBgId: 'img-gita-lotus',
    defaultTextColor: '#FFF6D8',
  },
  {
    id: 'chhath',
    labelHi: 'छठ / संक्रांति',
    titleDefault: 'छठ पूजा व सूर्य पर्व की शुभकामनाएँ',
    footerTag: 'जय छठी मईया · सूर्य आराधना',
    defaultBgId: 'img-chhath-ghat',
    defaultTextColor: '#FFF2C6',
  },
  {
    id: 'morning',
    labelHi: 'सुप्रभात व प्रेरणा',
    titleDefault: 'सुप्रभात · मंगलमय दिवस',
    footerTag: 'सकारात्मक सोच · शुभ दिन',
    defaultBgId: 'img-banyan-dawn',
    defaultTextColor: '#FFF7DF',
  },
  {
    id: 'shayari',
    labelHi: 'जन्मदिन व शायरी',
    titleDefault: 'दिल से शुभकामना संदेश',
    footerTag: 'स्नेह व दुआएँ · सदैव खुश रहें',
    defaultBgId: 'img-love-bench',
    defaultTextColor: '#FFF4DE',
  },
];

interface CategoryPhraseBank {
  titles: string[];
  openings: string[];
  middles: string[];
  closings: string[];
  bgCycle: string[];
}

// 10 openings × 10 middles × 5 closings = 500 unique templates per category × 10 categories = 5,000 templates!
const PHRASE_BANKS: Record<GreetingCategoryId, CategoryPhraseBank> = {
  ramnavami: {
    titles: [
      'श्री राम नवमी की हार्दिक शुभकामनाएँ',
      'मर्यादा पुरुषोत्तम श्रीराम जन्मोत्सव',
      'पावन रामनवमी पर मंगलमय संदेश',
      'जय श्री राम · शुभ रामनवमी',
    ],
    openings: [
      'मर्यादा पुरुषोत्तम श्रीराम के पावन जन्मोत्सव पर,',
      'जिनके नाम से ही मिट जाते हैं सारे संकट और संताप,',
      'अयोध्या के दीपों सी उज्ज्वल हो आपकी हर सुबह,',
      'राम नाम की अमृतमयी ज्योति आपके हृदय में जले,',
      'सत्य, धर्म और करुणा के अवतार प्रभु श्रीराम,',
      'नवमी के इस पावन और मंगलकारी अवसर पर,',
      'जब-जब मन में उठे भक्ति की पावन तरंग,',
      'धनुर्धारी श्रीराम की असीम कृपा दृष्टि से,',
      'श्रीराम चरित का उजाला जीवन भर राह दिखाए,',
      'सिया-राम के चरणों में नतमस्तक होकर यह कामना है,',
    ],
    middles: [
      'आपके जीवन में सुख, शांति, समृद्धि और उत्तम स्वास्थ्य का वास हो।',
      'हर कठिन पथ पर आपको धैर्य, साहस और सही दिशा प्राप्त हो।',
      'आपके घर-आंगन में प्रेम, सद्भाव और अटूट विश्वास सदा बना रहे।',
      'आपका हर संकल्प पूर्ण हो और यश-कीर्ति चारों दिशाओं में फैले।',
      'सभी कष्ट और बाधाएँ दूर हों तथा हर दिन खुशियों से भर जाए।',
      'परिवार में सदैव स्नेह, एकता और मंगल उत्सव का वातावरण रहे।',
      'आपके मन में करुणा, वाणी में मधुरता और कर्मों में सत्य का बल रहे।',
      'जीवन के हर मोड़ पर धर्म और विजय का शंखनाद गूँजता रहे।',
      'आपकी मेहनत रंग लाए और सफलता आपके कदम चूमती रहे।',
      'नई ऊर्जा और सकारात्मकता के साथ हर नया कार्य सिद्ध हो।',
    ],
    closings: [
      'जय श्री राम! आपको व परिवार को रामनवमी की शुभकामनाएँ।',
      'सियावर रामचंद्र की जय · मंगलमय रामनवमी।',
      'प्रभु श्रीराम सदा आपका कल्याण करें।',
      'भक्ति, शक्ति और शांति से परिपूर्ण रामनवमी की बधाई।',
      'हृदय से जय श्री राम एवं अनंत मंगलकामनाएँ।',
    ],
    bgCycle: ['img-chariot-sun', 'img-temple-diya', 'grad-saffron', 'img-surya-nava'],
  },
  newyear: {
    titles: [
      'नववर्ष की हार्दिक शुभकामनाएँ',
      'नया साल मंगलमय हो',
      'नववर्ष पर नई उम्मीदों का संदेश',
      'शुभ नववर्ष · नया सवेरा',
    ],
    openings: [
      'बीते वर्ष की मीठी यादों को संजोते हुए,',
      'नए साल की इस पहली सुनहरी किरण के साथ,',
      'हर नया सवेरा लेकर आए नई उमंग और नए अवसर,',
      'दिल की गहराइयों से यह प्यारी दुआ है कि,',
      'आने वाला हर महीना, हर सप्ताह और हर दिन,',
      'नववर्ष के इस उज्ज्वल और पावन आगमन पर,',
      'पुराने ग़म पीछे छूट जाएँ और मुस्कुराहट संग चले,',
      'आशाओं के नए दीप जले हर दहलीज़ पर,',
      'इस नए साल के पहले पन्ने पर खुशियाँ लिख दी जाएँ,',
      'सपनों को नए पंख मिलें और हौसलों को नई उड़ान,',
    ],
    middles: [
      'आपका जीवन अपार खुशियों, सुख-समृद्धि और बेहतर सेहत से भर जाए।',
      'आप जो भी लक्ष्य साधें, उसमें शानदार सफलता और सम्मान प्राप्त हो।',
      'हर रिश्ता और गहरा हो तथा परिवार में आनंद की बहार रहे।',
      'आपके कदम सदा प्रगति के पथ पर निर्भीक बढ़ते रहें।',
      'शांति, संतोष और सकारात्मक ऊर्जा हर पल आपके साथ रहे।',
      'आपकी झोली खुशियों, तरक्की और यादगार लम्हों से भर उठे।',
      'कामयाबी की नई ऊँचाइयाँ आपका इंतज़ार कर रही हैं।',
      'हर सुबह नई मुस्कान और हर शाम सुकून लेकर आए।',
      'आपकी हर नेक कोशिश को ईश्वर का शुभ आशीर्वाद मिले।',
      'धन, धान्य, मान और मधुर संबंधों में निरंतर वृद्धि हो।',
    ],
    closings: [
      'आपको एवं आपके पूरे परिवार को नववर्ष की कोटिशः शुभकामनाएँ।',
      'नया साल आपके लिए बेहद शुभ और मंगलमय हो।',
      'सदैव मुस्कुराते रहें — हैप्पी न्यू ईयर।',
      'नई शुरुआत, नई ऊर्जा और नई कामयाबी की बधाई।',
      'ईश्वर आपको इस वर्ष अनगिनत खुशियाँ प्रदान करें।',
    ],
    bgCycle: ['img-ganga-lanterns', 'grad-midnight', 'img-gita-sunrise', 'grad-emerald'],
  },
  diwali: {
    titles: [
      'शुभ दीपावली की हार्दिक शुभकामनाएँ',
      'दीपोत्सव महापर्व मंगलमय हो',
      'धनतेरस व दीपावली की बधाई',
      'ज्योति पर्व · माँ लक्ष्मी कृपा',
    ],
    openings: [
      'दीयों की जगमगाहट और रंगोली के प्यारे रंगों संग,',
      'अंधकार पर प्रकाश और निराशा पर आशा की जीत का पर्व,',
      'माँ लक्ष्मी और विघ्नहर्ता श्री गणेश के पावन आगमन पर,',
      'दीप से दीप जले तो रोशन हो हर घर-आंगन,',
      'इस पावन दीपोत्सव की शुभ संध्या पर,',
      'लक्ष्मी पूजन की मंगल बेला और खुशियों की फुहार में,',
      'हर कोना उजियारे से महक उठे आज की रात,',
      'पर्व है रोशनी का, स्नेह का और अपनों के साथ का,',
      'सोने सी चमक और मिठास भरी मुस्कान संग,',
      'जगमगाते दीपों की तरह रोशन हो आपकी किस्मत,',
    ],
    middles: [
      'आपके घर में सुख, शांति, वैभव और अपार समृद्धि का आगमन हो।',
      'माँ महालक्ष्मी की कृपा से आपका जीवन धन-धान्य से परिपूर्ण रहे।',
      'सभी अंधकार और चिंताएँ दूर हों तथा खुशियों की नई किरण फूटे।',
      'आपका व्यापार, कार्य और परिवार निरंतर उन्नति के शिखर पर रहे।',
      'हर पल आनंद, आरोग्यता और मधुर संबंधों से सजा रहे।',
      'घर की दहलीज़ पर शुभ-लाभ और रिद्धि-सिद्धि सदा विराजमान रहें।',
      'सफलता का प्रकाश आपके जीवन की हर राह को आलोकित करे।',
      'आपकी सभी मनोकामनाएँ पूर्ण हों और हर्षोल्लास बना रहे।',
      'दीपावली की मिठास रिश्तों में और अपनापन भर दे।',
      'हर दिन त्योहार सा सुंदर और मंगलमय व्यतीत हो।',
    ],
    closings: [
      'आपको सपरिवार शुभ दीपावली की हार्दिक शुभकामनाएँ।',
      'शुभ लाभ! माँ लक्ष्मी व गणेश जी की कृपा सदा बनी रहे।',
      'रोशन हो संसार आपका — दीपोत्सव की अनंत बधाई।',
      'खुशियाँ, समृद्धि और उजाला आपके द्वार पर सदा रहे।',
      'हृदय से मंगलमय दीपावली एवं नूतन वर्ष की शुभकामनाएँ।',
    ],
    bgCycle: ['img-temple-diya', 'img-ganga-lanterns', 'grad-maroon', 'grad-saffron'],
  },
  holi: {
    titles: [
      'होली की हार्दिक शुभकामनाएँ',
      'रंगोत्सव महापर्व मंगलमय हो',
      'गुलाल और खुशियों की होली',
      'प्रेम व भाईचारे का रंगोत्सव',
    ],
    openings: [
      'अबीर-गुलाल और इंद्रधनुषी रंगों की बौछार के साथ,',
      'हर गिले-शिकवे भुलाकर गले मिलने के इस पावन पर्व पर,',
      'फागुन की मस्ती और बसंत की खुशबू से सजे दिन में,',
      'प्रेम, विश्वास और अपनापन के रंग कभी फीके न पड़ें,',
      'होली के इस पावन और उल्लासपूर्ण उत्सव पर,',
      'पिचकारी की धार और गुझिया की मिठास संग,',
      'खुशियों के रंग उड़ें हर आंगन और हर चेहरे पर,',
      'कृष्ण कन्हैया और राधा रानी के पावन रंगोत्सव पर,',
      'रंग ऐसा चढ़े स्नेह का जो जीवन भर न उतरे,',
      'हंसी-ठिठोली और मंगल गीतों से गूंजे आज की सुबह,',
    ],
    middles: [
      'आपका जीवन सुख, प्रेम, सफलता और आनंद के रंगों से रंग जाए।',
      'हर दिन खुशियों से महकता रहे और मुस्कान कभी कम न हो।',
      'दोस्ती और रिश्तों में और मिठास व मजबूती आती रहे।',
      'आपके परिवार में सदैव हर्ष, उल्लास और स्वास्थ्य बना रहे।',
      'सकारात्मक ऊर्जा और उमंग के रंग हर सपना साकार करें।',
      'दुख के सभी रंग धुल जाएँ और केवल सुख की बहार रहे।',
      'नई आशाओं और सफलता की चमक आपके संग रहे।',
      'प्रेम और सद्भाव की यह भावना वर्षभर जीवित रहे।',
      'प्रत्येक कदम पर सौभाग्य और मंगल आपका स्वागत करे।',
      'जीवन के कैनवास पर हर रंग मधुर और यादगार बने।',
    ],
    closings: [
      'आपको सपरिवार होली के पावन पर्व की हार्दिक बधाई।',
      'रंग बरसे खुशियों के — हैप्पी होली।',
      'राधे-राधे · प्रेम और आनंदमयी होली की शुभकामनाएँ।',
      'सुरक्षित, मधुर और उल्लासपूर्ण होली की बधाई।',
      'रंगोत्सव की अनंत शुभकामनाएँ एवं ढेर सारा स्नेह।',
    ],
    bgCycle: ['grad-holi', 'img-village-night', 'grad-saffron', 'img-love-tea'],
  },
  navratri: {
    titles: [
      'नवरात्रि की हार्दिक शुभकामनाएँ',
      'जय माता दी · शुभ नवरात्रि',
      'विजयादशमी / दशहरा की शुभकामनाएँ',
      'माँ दुर्गा शक्ति आराधना संदेश',
    ],
    openings: [
      'माँ जगदम्बा के नौ पावन स्वरूपों की असीम कृपा से,',
      'या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता — इस महामंत्र संग,',
      'शारदीय व चैत्र नवरात्रि के इस मंगलमय अवसर पर,',
      'ढोल-नगाड़ों और माँ की जयकार से गूंजते इस पर्व में,',
      'माँ दुर्गा की ज्योति आपके अंतर्मन को प्रकाशित करे,',
      'बुराई पर अच्छाई और असत्य पर सत्य की विजय के पर्व पर,',
      'लाल चुनरी, अखंड दीप और भक्ति की खुशबू के साथ,',
      'शक्ति स्वरूपा माँ अम्बे के पावन चरणों में प्रार्थना है,',
      'हर बाधा का हो अंत और मंगल का हो शुभारंभ,',
      'भक्ति भाव और श्रद्धा से परिपूर्ण इस शुभ दिवस पर,',
    ],
    middles: [
      'आपके जीवन में शक्ति, साहस, सुख और समृद्धि का संचार हो।',
      'माँ दुर्गा आपके परिवार के सभी संकट हर लें और रक्षा करें।',
      'हर नए कार्य में आपको विजय, मान और सम्मान की प्राप्ति हो।',
      'आपके घर-आंगन में सदा शांति, प्रेम और आनंद का वास रहे।',
      'बुद्धि में विवेक, हृदय में करुणा और वाणी में मधुरता बनी रहे।',
      'स्वास्थ्य, वैभव और सौभाग्य का वरदान निरंतर मिलता रहे।',
      'आपकी सभी सच्ची मनोकामनाएँ माँ की कृपा से पूर्ण हों।',
      'जीवन की हर चुनौती पर आप विजयी होकर आगे बढ़ें।',
      'आत्मबल और सकारात्मक ऊर्जा सदैव आपके साथ रहे।',
      'धर्म, सत्य और परिश्रम का फल आपको पूर्ण रूप से मिले।',
    ],
    closings: [
      'जय माता दी! आपको सपरिवार शुभ नवरात्रि की बधाई।',
      'माँ दुर्गा की असीम कृपा सदैव आप पर बनी रहे।',
      'विजयादशमी एवं नवरात्रि की अनंत मंगलकामनाएँ।',
      'शक्ति, भक्ति और विजय से परिपूर्ण पर्व की शुभकामनाएँ।',
      'प्रेम से बोलिए — जय माता दी।',
    ],
    bgCycle: ['img-durga-altar', 'grad-maroon', 'grad-saffron', 'img-temple-diya'],
  },
  mahashivratri: {
    titles: [
      'महाशिवरात्रि की हार्दिक शुभकामनाएँ',
      'हर हर महादेव · ॐ नमः शिवाय',
      'देवाधिदेव महादेव कृपा संदेश',
      'पावन शिवरात्रि मंगल कामना',
    ],
    openings: [
      'ॐ नमः शिवाय के पावन नाद और भोलेनाथ की भक्ति में,',
      'महादेव और माता पार्वती के दिव्य मिलन की महा रात्रि पर,',
      'जिनकी जटाओं में गंगा और मस्तक पर चंद्रमा विराजे हैं,',
      'त्रिनेत्रधारी देवाधिदेव महादेव की असीम अनुकंपा से,',
      'बेलपत्र, जल और सच्ची श्रद्धा से प्रसन्न होने वाले भोलेनाथ,',
      'शिव ही सत्य हैं, शिव ही सुंदर हैं, शिव ही अनंत हैं —',
      'अकाल मृत्यु को हरने वाले महाकाल के पावन स्मरण संग,',
      'डमरू की गूँज और महामृत्युंजय मंत्र की शक्ति के साथ,',
      'महाशिवरात्रि के इस शांत और कल्याणकारी अवसर पर,',
      'करुणामयी आदिदेव शिव के चरणों में यह मंगल प्रार्थना है,',
    ],
    middles: [
      'आपके जीवन के सभी कष्ट, भय और बाधाएँ सदैव के लिए दूर हों।',
      'आपका मन शांत, स्थिर, निर्मल और आत्मबल से भरपूर रहे।',
      'आपके घर में उत्तम स्वास्थ्य, सुख, शांति और समृद्धि बनी रहे।',
      'भोलेनाथ का आशीर्वाद आपके हर कार्य को सहज और सफल बनाए।',
      'आपको ज्ञान, वैराग्य, संयम और जीवन की सही दिशा प्राप्त हो।',
      'परिवार में प्रेम, सद्भाव और मंगलमय ऊर्जा का प्रवाह रहे।',
      'हर अंधकार से निकलकर आप प्रकाश और विजय की ओर बढ़ें।',
      'आपकी सभी सात्विक कामनाएँ महादेव की कृपा से पूर्ण हों।',
      'भक्ति की शक्ति से जीवन में नई आशा और संतुलन आए।',
      'सदैव सुरक्षित, प्रसन्न और मंगलमय जीवन का वरदान मिले।',
    ],
    closings: [
      'हर हर महादेव! महाशिवरात्रि की अनंत शुभकामनाएँ।',
      'ॐ नमः शिवाय · भोलेनाथ सदा आपकी रक्षा करें।',
      'जय महाकाल · पावन शिवरात्रि मंगलमय हो।',
      'शिव-शक्ति की कृपा सदैव आपके परिवार पर बनी रहे।',
      'भक्ति और शांति से परिपूर्ण महाशिवरात्रि की बधाई।',
    ],
    bgCycle: ['img-shiv-temple', 'grad-midnight', 'grad-emerald', 'img-gita-lotus'],
  },
  janmashtami: {
    titles: [
      'श्रीकृष्ण जन्माष्टमी की शुभकामनाएँ',
      'गणेश चतुर्थी की मंगल शुभकामनाएँ',
      'प्रभु कृपा व मंगल उत्सव संदेश',
      'राधे-कृष्ण · गणपति बप्पा मोरया',
    ],
    openings: [
      'बाँसुरी की मधुर तान और राधे-कृष्ण के पावन प्रेम के संग,',
      'विघ्नहर्ता श्री गणेश जी के मंगलमय प्राकट्य के अवसर पर,',
      'गीता का अमर ज्ञान देने वाले योगेश्वर श्रीकृष्ण,',
      'प्रथम पूज्य गजानन भगवान के शुभ आशीर्वाद से,',
      'नंद के आनंद भयो जय कन्हैया लाल की — इस उल्लास संग,',
      'दूर्वा, मोदक और भक्ति भाव से परिपूर्ण इस पावन पर्व पर,',
      'जिनकी लीलाएँ जीवन को प्रेम, धैर्य और निष्काम कर्म सिखाती हैं,',
      'इस अत्यंत शुभ और आनंददायक उत्सव की पावन बेला पर,',
      'रिद्धि-सिद्धि और सुख-समृद्धि के दाता प्रभु के चरणों में,',
      'भक्ति के मधुर भजन और हृदय की सच्ची प्रार्थना के साथ,',
    ],
    middles: [
      'आपका जीवन प्रेम, आनंद, बुद्धि और सुख-शांति से भर जाए।',
      'सभी विघ्न दूर हों और हर कार्य में निर्बाध सफलता प्राप्त हो।',
      'आपके घर में सदा हंसी-खुशी, मंगल और समृद्धि का वास रहे।',
      'कर्म करने की शक्ति और परिणाम में संतोष का भाव बना रहे।',
      'मित्रता, परिवार और रिश्तों में निश्छल प्रेम सदैव खिलता रहे।',
      'आपका स्वास्थ्य उत्तम रहे और हर दिन नई प्रेरणा लेकर आए।',
      'प्रभु की लीला से आपकी सभी चिंताएँ मुस्कुराहट में बदल जाएँ।',
      'विवेक, सत्य और धर्म के पथ पर आपके कदम दृढ़ रहें।',
      'जीवन के हर अध्याय में सौभाग्य और यश की वृद्धि हो।',
      'आपकी सभी मंगलमय अभिलाषाएँ सहजता से पूर्ण हों।',
    ],
    closings: [
      'जय श्री कृष्ण · गणपति बप्पा मोरया! हार्दिक शुभकामनाएँ।',
      'राधे-राधे! आपको सपरिवार पावन उत्सव की बधाई।',
      'प्रभु की असीम कृपा सदा आपके परिवार पर बरसती रहे।',
      'मंगलमय, आनंदमय और शुभ पर्व की अनंत शुभकामनाएँ।',
      'हृदय से जय कन्हैया लाल की · सदैव प्रसन्न रहें।',
    ],
    bgCycle: ['img-gita-lotus', 'img-gita-sunrise', 'grad-emerald', 'img-temple-diya'],
  },
  chhath: {
    titles: [
      'छठ पूजा की हार्दिक शुभकामनाएँ',
      'मकर संक्रांति व उत्तरायण की बधाई',
      'जय छठी मईया · सूर्य आराधना',
      'लोक आस्था के महापर्व की शुभकामनाएँ',
    ],
    openings: [
      'डूबते और उगते सूर्य को अर्घ्य देने की पावन परंपरा संग,',
      'लोक आस्था, शुचिता और समर्पण के महापर्व छठ पूजा पर,',
      'मकर संक्रांति के तिल-गुड़ और उत्तरायण की पुण्य किरणों संग,',
      'घाटों पर गूंजते छठ गीतों और दीपों की मधुर छटा में,',
      'प्रत्यक्ष देव भगवान भास्कर और छठी मईया की कृपा से,',
      'बांस के सूप, ठेकुआ और पावन जल अर्घ्य के इस उत्सव में,',
      'सूर्य देव के तेज और सकारात्मक ऊर्जा के पावन आगमन पर,',
      'प्रकृति के प्रति कृतज्ञता के इस अनुपम भारतीय महापर्व पर,',
      'सुबह के सुनहरे उजाले और शांत नदियों के पावन तट से,',
      'आस्था और परिवार की मंगलकामना से जुड़े इस पवित्र दिन पर,',
    ],
    middles: [
      'आपके जीवन में सूर्य देव के समान तेज, ऊर्जा और सफलता आए।',
      'छठी मईया आपके पूरे परिवार को सुख, शांति और दीर्घायु दें।',
      'घर-आंगन में धन-धान्य, आरोग्यता और खुशियों की बरसात हो।',
      'आपके सारे दुख और संकट दूर हों तथा हर मार्ग प्रशस्त हो।',
      'तिल-गुड़ सी मिठास आपके रिश्तों और वाणी में सदा बनी रहे।',
      'संतान व परिवार के प्रति आपका हर संकल्प पूर्ण हो।',
      'जीवन में नई रोशनी, समृद्धि और सकारात्मक बदलाव आए।',
      'सभी अधूरे कार्य पूरे हों और यश-कीर्ति में निरंतर वृद्धि हो।',
      'प्रकृति और ईश्वर का शुभ आशीर्वाद सदा आपके साथ रहे।',
      'आपका हर दिन मंगलमय, स्वस्थ और आनंद से परिपूर्ण हो।',
    ],
    closings: [
      'जय छठी मईया! लोक आस्था के महापर्व की हार्दिक बधाई।',
      'सूर्य देव सदैव आपका और आपके परिवार का कल्याण करें।',
      'शुभ छठ पूजा एवं मंगलमय मकर संक्रांति की शुभकामनाएँ।',
      'आस्था, स्वच्छता और आनंद से पूर्ण पर्व की बधाई।',
      'जय भास्कर देव · अनंत मंगलकामनाएँ।',
    ],
    bgCycle: ['img-chhath-ghat', 'img-surya-nava', 'img-chariot-sun', 'grad-saffron'],
  },
  morning: {
    titles: [
      'सुप्रभात · आपका दिन मंगलमय हो',
      'शुभ प्रभात व प्रेरणादायक संदेश',
      'नई सुबह, नई सोच, नया सवेरा',
      'प्रभात वंदन · सकारात्मक विचार',
    ],
    openings: [
      'आज की यह प्यारी, शांत और सुनहरी सुबह,',
      'हर नया दिन ईश्वर का दिया हुआ एक सुंदर उपहार है —',
      'चिड़ियों की चहचहाहट और ताज़ी हवा की मुस्कान के साथ,',
      'सूरज की पहली किरण अपने संग नई उम्मीद लेकर आई है,',
      'सकारात्मक सोच के साथ दिन की शुरुआत कीजिए —',
      'कल जो बीत गया उसे सीख मानकर, आज को सँवारिए —',
      'शांति और विश्वास के दीप मन में जलाकर आगे बढ़िए,',
      'सफलता उन्हीं को मिलती है जो हर सुबह नए जोश से उठते हैं,',
      'मधुर मुस्कान और शुद्ध भाव से किया गया आरंभ,',
      'धूप सी उजली और फूल सी महकती रहे आज की सुबह,',
    ],
    middles: [
      'आपके जीवन में नई ऊर्जा, आत्मविश्वास और सफलता के द्वार खोले।',
      'आपको हर छोटे-बड़े प्रयास में सहज आनंद और संतोष प्रदान करे।',
      'पूरे दिन आपके चेहरे पर मुस्कान और मन में गहरी शांति रहे।',
      'आपकी मेहनत रंग लाए और शुभ समाचार आपका इंतज़ार करें।',
      'सभी बाधाएँ आसान लगें और हौसले आसमान छूते रहें।',
      'परिवार और मित्रों का स्नेह हर पल आपके साथ बना रहे।',
      'आपका स्वास्थ्य उत्तम रहे और विचार सदा उज्ज्वल व प्रेरित रहें।',
      'हर निर्णय सही दिशा में जाए और जीवन में संतुलन बना रहे।',
      'आज का दिन आपके लिए सुखद, उत्पादक और यादगार सिद्ध हो।',
      'ईश्वर की कृपा से आपको धैर्य, विवेक और अपार सौभाग्य मिले।',
    ],
    closings: [
      'सुप्रभात! आपका पूरा दिन शुभ और मंगलमय हो।',
      'सदैव मुस्कुराते रहें — शुभ प्रभात।',
      'नई आशाओं और सकारात्मकता के साथ सुप्रभात।',
      'आपका हर दिन आज से भी बेहतर हो।',
      'प्रभात वंदन · ईश्वर सदा आपका मंगल करें।',
    ],
    bgCycle: ['img-banyan-dawn', 'img-gita-sunrise', 'img-lotus-storm', 'grad-cream'],
  },
  shayari: {
    titles: [
      'जन्मदिन व स्नेह भरी शायरी',
      'दिल की बात · शुभकामना संदेश',
      'दोस्ती, प्रेम और आशीर्वाद',
      'खास अपनों के लिए प्यारा संदेश',
    ],
    openings: [
      'ख़ुशियों से लबालब रहे हर लम्हा आपका,',
      'फूलों सी महके ज़िंदगी और चाँद सा चमके नाम,',
      'दुआ यही है दिल से हमारे इस ख़ास दिन पर,',
      'साल दर साल यूँ ही बढ़ती रहे आपके चेहरे की रौनक,',
      'सितारों सी रोशन रहे तक़दीर की हर लकीर,',
      'वक़्त चाहे जैसा भी हो, मुस्कुराहट का साथ न छूटे,',
      'अपनो का प्यार और सच्ची दुआएँ सदा पास रहें,',
      'सफ़र ज़िंदगी का आसान भी हो और यादगार भी,',
      'हर सुबह नई उम्मीद और हर रात सुकून भरी हो,',
      'दिल के हर कोने में बसी रहे ख़ुशियों की सौगात,',
    ],
    middles: [
      'क़दम-क़दम पर आपको मिले बेइंतेहा ख़ुशियाँ, सेहत और सम्मान।',
      'हर ख़्वाब हक़ीक़त बने और हर मंज़िल आपके क़दम चूमे।',
      'जीवन के हर मोड़ पर सच्चे दोस्त और अपनों का साया रहे।',
      'ग़मों की परछाई कभी न आए और हँसी का कारवाँ चलता रहे।',
      'आपकी शख़्सियत की ख़ुशबू यूँ ही चारों ओर फैलती रहे।',
      'जहाँ जाएँ वहीं प्यार, इज़्ज़त और सफलता आपका स्वागत करे।',
      'दिल में सुकून, आँखों में चमक और लबों पर दुआ बनी रहे।',
      'हर नया साल आपकी कामयाबी की नई कहानी लिखता जाए।',
      'उम्मीदों का दीपक कभी न बुझे और हौसले बुलंद रहें।',
      'रिश्तों की मिठास और अपनत्व की गर्माहट सदा बनी रहे।',
    ],
    closings: [
      'दिल से ढेर सारी शुभकामनाएँ एवं स्नेह।',
      'सदैव ख़ुश रहें, स्वस्थ रहें और चमकते रहें।',
      'जन्मदिन व मंगल अवसर की अनगिनत बधाइयाँ।',
      'ईश्वर आपको उम्रदराज़ और बेहद कामयाब बनाए।',
      'मोहब्बत और दुआओं से भरा यह पैग़ाम सिर्फ़ आपके लिए।',
    ],
    bgCycle: ['img-love-bench', 'img-love-tea', 'img-history-fort', 'grad-maroon'],
  },
};

const buildTemplates = (): GreetingTemplate[] => {
  const result: GreetingTemplate[] = [];
  let globalIndex = 1;

  for (const cat of GREETING_CATEGORIES) {
    const bank = PHRASE_BANKS[cat.id];
    for (let o = 0; o < bank.openings.length; o++) {
      for (let m = 0; m < bank.middles.length; m++) {
        for (let c = 0; c < bank.closings.length; c++) {
          const seq = o * 50 + m * 5 + c;
          const titleHi = bank.titles[seq % bank.titles.length];
          const bgId = bank.bgCycle[seq % bank.bgCycle.length];
          const bgMeta = CARD_BACKGROUNDS.find((b) => b.id === bgId);
          result.push({
            id: `gt-${String(globalIndex).padStart(4, '0')}`,
            index: globalIndex,
            category: cat.id,
            titleHi,
            messageHi: `${bank.openings[o]}\n${bank.middles[m]}\n${bank.closings[c]}`,
            footerTag: cat.footerTag,
            bgId,
            textColor: bgMeta?.defaultTextColor ?? cat.defaultTextColor,
          });
          globalIndex++;
        }
      }
    }
  }
  return result;
};

export const GREETING_TEMPLATES: GreetingTemplate[] = buildTemplates();
export const TOTAL_GREETING_TEMPLATES = GREETING_TEMPLATES.length;

export const CARD_TEXT_COLORS: Array<{labelHi: string; color: string}> = [
  {labelHi: 'स्वर्ण पीला', color: '#FFE8A3'},
  {labelHi: 'शुद्ध सफ़ेद', color: '#FFFFFF'},
  {labelHi: 'क्रीम सुनहरा', color: '#FFF6D8'},
  {labelHi: 'केसरिया', color: '#FFB85C'},
  {labelHi: 'गहरा मैरून', color: '#4A1E0A'},
  {labelHi: 'वन हरा', color: '#133833'},
];

export const PHOTO_FILTERS: Array<{id: string; labelHi: string; cssFilter: string}> = [
  {id: 'none', labelHi: 'मूल', cssFilter: 'none'},
  {id: 'warm', labelHi: 'सुनहरा', cssFilter: 'sepia(0.28) saturate(1.22) brightness(1.04)'},
  {id: 'bright', labelHi: 'उज्ज्वल', cssFilter: 'brightness(1.12) contrast(1.06) saturate(1.12)'},
  {id: 'vintage', labelHi: 'विंटेज', cssFilter: 'sepia(0.45) contrast(0.95) brightness(0.96)'},
  {id: 'dramatic', labelHi: 'ड्रामा', cssFilter: 'contrast(1.28) saturate(1.18) brightness(0.92)'},
  {id: 'bw', labelHi: 'ब्लैक & व्हाइट', cssFilter: 'grayscale(1) contrast(1.12)'},
];
