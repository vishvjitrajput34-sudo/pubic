export interface GitaChapterInfo {
  chapter: number;
  titleHi: string;
  subtitle: string;
}

export interface GitaShloka {
  id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  bhavarth: string;
  sutra: string;
}

export const GITA_CHAPTERS: GitaChapterInfo[] = [
  {chapter: 1, titleHi: 'अर्जुन विषाद योग', subtitle: 'मोह और दुविधा का आरंभ'},
  {chapter: 2, titleHi: 'सांख्य योग', subtitle: 'आत्मा की अमरता व निष्काम कर्म'},
  {chapter: 3, titleHi: 'कर्म योग', subtitle: 'स्वधर्म और निस्वार्थ कर्म'},
  {chapter: 4, titleHi: 'ज्ञान कर्म संन्यास योग', subtitle: 'दिव्य ज्ञान व अवतार'},
  {chapter: 5, titleHi: 'कर्म संन्यास योग', subtitle: 'समत्व व अंतःशांति'},
  {chapter: 6, titleHi: 'आत्मसंयम योग', subtitle: 'ध्यान और मन का संयम'},
  {chapter: 7, titleHi: 'ज्ञान विज्ञान योग', subtitle: 'ईश्वरीय तत्व का बोध'},
  {chapter: 8, titleHi: 'अक्षर ब्रह्म योग', subtitle: 'निरंतर स्मरण व साधना'},
  {chapter: 9, titleHi: 'राजविद्या राजगुह्य योग', subtitle: 'सर्वोच्च भक्ति और समर्पण'},
  {chapter: 10, titleHi: 'विभूति योग', subtitle: 'परमात्मा की दिव्य विभूतियाँ'},
  {chapter: 11, titleHi: 'विश्वरूप दर्शन योग', subtitle: 'अनंत विराट रूप'},
  {chapter: 12, titleHi: 'भक्ति योग', subtitle: 'सच्चे भक्त के गुण'},
  {chapter: 13, titleHi: 'क्षेत्र-क्षेत्रज्ञ विभाग योग', subtitle: 'शरीर और आत्मा का विवेक'},
  {chapter: 14, titleHi: 'गुणत्रय विभाग योग', subtitle: 'सत्त्व, रज और तम गुण'},
  {chapter: 15, titleHi: 'पुरुषोत्तम योग', subtitle: 'सर्वोच्च चेतना का ज्ञान'},
  {chapter: 16, titleHi: 'दैवासुर सम्पद्विभाग योग', subtitle: 'दैवी गुण और आत्मशुद्धि'},
  {chapter: 17, titleHi: 'श्रद्धात्रय विभाग योग', subtitle: 'श्रद्धा, आहार व दान'},
  {chapter: 18, titleHi: 'मोक्ष संन्यास योग', subtitle: 'गीता का सार व शरणागति'},
];
