export interface QuranSurahMeta {
  number: number;
  titleAr: string;
  titleHi: string;
  titleEn: string;
  meaningEn: string;
  revelationType: 'मक्की' | 'मदनी';
  totalAyahs: number;
  juzList: number[];
}

export interface QuranJuzMeta {
  juz: number;
  nameHi: string;
  startSurah: number;
  startAyah: number;
}

export interface QuranFullSurah {
  n: number;
  a: [string, string, string][]; // [arabic, hindiMeaning, transliteration]
}

export interface QuranFullDataset {
  s: QuranFullSurah[];
}

export const QURAN_TOTAL_SURAHS = 114;
export const QURAN_TOTAL_AYAHS = 6236;

export const QURAN_SAJDA_KEYS = new Set<string>([
  '7:206',
  '13:15',
  '16:50',
  '17:109',
  '19:58',
  '22:18',
  '22:77',
  '25:60',
  '27:26',
  '32:15',
  '38:24',
  '41:38',
  '53:62',
  '84:21',
  '96:19',
]);

export const QURAN_ALL_SURAHS: QuranSurahMeta[] = [
  {number:1,titleAr:'سُورَةُ ٱلْفَاتِحَةِ',titleHi:'अल-फ़ातिहा',titleEn:'Al-Faatiha',meaningEn:'The Opening',revelationType:'मक्की',totalAyahs:7,juzList:[1]},
  {number:2,titleAr:'سُورَةُ البَقَرَةِ',titleHi:'अल-बक़रह',titleEn:'Al-Baqara',meaningEn:'The Cow',revelationType:'मदनी',totalAyahs:286,juzList:[1,2,3]},
  {number:3,titleAr:'سُورَةُ آلِ عِمۡرَانَ',titleHi:'आले इमरान',titleEn:'Aal-i-Imraan',meaningEn:'The Family of Imraan',revelationType:'मदनी',totalAyahs:200,juzList:[3,4]},
  {number:4,titleAr:'سُورَةُ النِّسَاءِ',titleHi:'अन-निसा',titleEn:'An-Nisaa',meaningEn:'The Women',revelationType:'मदनी',totalAyahs:176,juzList:[4,5,6]},
  {number:5,titleAr:'سُورَةُ المَائـِدَةِ',titleHi:'अल-माइदह',titleEn:'Al-Maaida',meaningEn:'The Table',revelationType:'मदनी',totalAyahs:120,juzList:[6,7]},
  {number:6,titleAr:'سُورَةُ الأَنۡعَامِ',titleHi:'अल-अनआम',titleEn:'Al-An\'aam',meaningEn:'The Cattle',revelationType:'मक्की',totalAyahs:165,juzList:[7,8]},
  {number:7,titleAr:'سُورَةُ الأَعۡرَافِ',titleHi:'अल-आराफ़',titleEn:'Al-A\'raaf',meaningEn:'The Heights',revelationType:'मक्की',totalAyahs:206,juzList:[8,9]},
  {number:8,titleAr:'سُورَةُ الأَنفَالِ',titleHi:'अल-अनफ़ाल',titleEn:'Al-Anfaal',meaningEn:'The Spoils of War',revelationType:'मदनी',totalAyahs:75,juzList:[9,10]},
  {number:9,titleAr:'سُورَةُ التَّوۡبَةِ',titleHi:'अत-तौबह',titleEn:'At-Tawba',meaningEn:'The Repentance',revelationType:'मदनी',totalAyahs:129,juzList:[10,11]},
  {number:10,titleAr:'سُورَةُ يُونُسَ',titleHi:'यूनुस',titleEn:'Yunus',meaningEn:'Jonas',revelationType:'मक्की',totalAyahs:109,juzList:[11]},
  {number:11,titleAr:'سُورَةُ هُودٍ',titleHi:'हूद',titleEn:'Hud',meaningEn:'Hud',revelationType:'मक्की',totalAyahs:123,juzList:[11,12]},
  {number:12,titleAr:'سُورَةُ يُوسُفَ',titleHi:'यूसुफ़',titleEn:'Yusuf',meaningEn:'Joseph',revelationType:'मक्की',totalAyahs:111,juzList:[12,13]},
  {number:13,titleAr:'سُورَةُ الرَّعۡدِ',titleHi:'अर-रअद',titleEn:'Ar-Ra\'d',meaningEn:'The Thunder',revelationType:'मदनी',totalAyahs:43,juzList:[13]},
  {number:14,titleAr:'سُورَةُ إِبۡرَاهِيمَ',titleHi:'इब्राहीम',titleEn:'Ibrahim',meaningEn:'Abraham',revelationType:'मक्की',totalAyahs:52,juzList:[13]},
  {number:15,titleAr:'سُورَةُ الحِجۡرِ',titleHi:'अल-हिज्र',titleEn:'Al-Hijr',meaningEn:'The Rock',revelationType:'मक्की',totalAyahs:99,juzList:[14]},
  {number:16,titleAr:'سُورَةُ النَّحۡلِ',titleHi:'अन-नहल',titleEn:'An-Nahl',meaningEn:'The Bee',revelationType:'मक्की',totalAyahs:128,juzList:[14]},
  {number:17,titleAr:'سُورَةُ الإِسۡرَاءِ',titleHi:'बनी इसराईल (अल-इसरा)',titleEn:'Al-Israa',meaningEn:'The Night Journey',revelationType:'मक्की',totalAyahs:111,juzList:[15]},
  {number:18,titleAr:'سُورَةُ الكَهۡفِ',titleHi:'अल-कहफ़',titleEn:'Al-Kahf',meaningEn:'The Cave',revelationType:'मक्की',totalAyahs:110,juzList:[15,16]},
  {number:19,titleAr:'سُورَةُ مَرۡيَمَ',titleHi:'मरयम',titleEn:'Maryam',meaningEn:'Mary',revelationType:'मक्की',totalAyahs:98,juzList:[16]},
  {number:20,titleAr:'سُورَةُ طه',titleHi:'ता-हा',titleEn:'Taa-Haa',meaningEn:'Taa-Haa',revelationType:'मक्की',totalAyahs:135,juzList:[16]},
  {number:21,titleAr:'سُورَةُ الأَنبِيَاءِ',titleHi:'अल-अंबिया',titleEn:'Al-Anbiyaa',meaningEn:'The Prophets',revelationType:'मक्की',totalAyahs:112,juzList:[17]},
  {number:22,titleAr:'سُورَةُ الحَجِّ',titleHi:'अल-हज्ज',titleEn:'Al-Hajj',meaningEn:'The Pilgrimage',revelationType:'मदनी',totalAyahs:78,juzList:[17]},
  {number:23,titleAr:'سُورَةُ المُؤۡمِنُونَ',titleHi:'अल-मोमिनून',titleEn:'Al-Muminoon',meaningEn:'The Believers',revelationType:'मक्की',totalAyahs:118,juzList:[18]},
  {number:24,titleAr:'سُورَةُ النُّورِ',titleHi:'अन-नूर',titleEn:'An-Noor',meaningEn:'The Light',revelationType:'मदनी',totalAyahs:64,juzList:[18]},
  {number:25,titleAr:'سُورَةُ الفُرۡقَانِ',titleHi:'अल-फ़ुरक़ान',titleEn:'Al-Furqaan',meaningEn:'The Criterion',revelationType:'मक्की',totalAyahs:77,juzList:[18,19]},
  {number:26,titleAr:'سُورَةُ الشُّعَرَاءِ',titleHi:'अश-शुअरा',titleEn:'Ash-Shu\'araa',meaningEn:'The Poets',revelationType:'मक्की',totalAyahs:227,juzList:[19]},
  {number:27,titleAr:'سُورَةُ النَّمۡلِ',titleHi:'अन-नमल',titleEn:'An-Naml',meaningEn:'The Ant',revelationType:'मक्की',totalAyahs:93,juzList:[19,20]},
  {number:28,titleAr:'سُورَةُ القَصَصِ',titleHi:'अल-क़सस',titleEn:'Al-Qasas',meaningEn:'The Stories',revelationType:'मक्की',totalAyahs:88,juzList:[20]},
  {number:29,titleAr:'سُورَةُ العَنكَبُوتِ',titleHi:'अल-अंकबूत',titleEn:'Al-Ankaboot',meaningEn:'The Spider',revelationType:'मक्की',totalAyahs:69,juzList:[20,21]},
  {number:30,titleAr:'سُورَةُ الرُّومِ',titleHi:'अर-रूम',titleEn:'Ar-Room',meaningEn:'The Romans',revelationType:'मक्की',totalAyahs:60,juzList:[21]},
  {number:31,titleAr:'سُورَةُ لُقۡمَانَ',titleHi:'लुक़मान',titleEn:'Luqman',meaningEn:'Luqman',revelationType:'मक्की',totalAyahs:34,juzList:[21]},
  {number:32,titleAr:'سُورَةُ السَّجۡدَةِ',titleHi:'अस-सजदह',titleEn:'As-Sajda',meaningEn:'The Prostration',revelationType:'मक्की',totalAyahs:30,juzList:[21]},
  {number:33,titleAr:'سُورَةُ الأَحۡزَابِ',titleHi:'अल-अहज़ाब',titleEn:'Al-Ahzaab',meaningEn:'The Clans',revelationType:'मदनी',totalAyahs:73,juzList:[21,22]},
  {number:34,titleAr:'سُورَةُ سَبَإٍ',titleHi:'सबा',titleEn:'Saba',meaningEn:'Sheba',revelationType:'मक्की',totalAyahs:54,juzList:[22]},
  {number:35,titleAr:'سُورَةُ فَاطِرٍ',titleHi:'फ़ातिर',titleEn:'Faatir',meaningEn:'The Originator',revelationType:'मक्की',totalAyahs:45,juzList:[22]},
  {number:36,titleAr:'سُورَةُ يسٓ',titleHi:'यासीन',titleEn:'Yaseen',meaningEn:'Yaseen',revelationType:'मक्की',totalAyahs:83,juzList:[22,23]},
  {number:37,titleAr:'سُورَةُ الصَّافَّاتِ',titleHi:'अस-साफ़्फ़ात',titleEn:'As-Saaffaat',meaningEn:'Those drawn up in Ranks',revelationType:'मक्की',totalAyahs:182,juzList:[23]},
  {number:38,titleAr:'سُورَةُ صٓ',titleHi:'साद',titleEn:'Saad',meaningEn:'The letter Saad',revelationType:'मक्की',totalAyahs:88,juzList:[23]},
  {number:39,titleAr:'سُورَةُ الزُّمَرِ',titleHi:'अज़-ज़ुमर',titleEn:'Az-Zumar',meaningEn:'The Groups',revelationType:'मक्की',totalAyahs:75,juzList:[23,24]},
  {number:40,titleAr:'سُورَةُ غَافِرٍ',titleHi:'ग़ाफ़िर (अल-मोमिन)',titleEn:'Ghafir',meaningEn:'The Forgiver',revelationType:'मक्की',totalAyahs:85,juzList:[24]},
  {number:41,titleAr:'سُورَةُ فُصِّلَتۡ',titleHi:'फ़ुस्सिलत (हा-मीम सजदह)',titleEn:'Fussilat',meaningEn:'Explained in detail',revelationType:'मक्की',totalAyahs:54,juzList:[24,25]},
  {number:42,titleAr:'سُورَةُ الشُّورَىٰ',titleHi:'अश-शूरा',titleEn:'Ash-Shura',meaningEn:'Consultation',revelationType:'मक्की',totalAyahs:53,juzList:[25]},
  {number:43,titleAr:'سُورَةُ الزُّخۡرُفِ',titleHi:'अज़-ज़ुख़रुफ़',titleEn:'Az-Zukhruf',meaningEn:'Ornaments of gold',revelationType:'मक्की',totalAyahs:89,juzList:[25]},
  {number:44,titleAr:'سُورَةُ الدُّخَانِ',titleHi:'अद-दुख़ान',titleEn:'Ad-Dukhaan',meaningEn:'The Smoke',revelationType:'मक्की',totalAyahs:59,juzList:[25]},
  {number:45,titleAr:'سُورَةُ الجَاثِيَةِ',titleHi:'अल-जासियह',titleEn:'Al-Jaathiya',meaningEn:'Crouching',revelationType:'मक्की',totalAyahs:37,juzList:[25]},
  {number:46,titleAr:'سُورَةُ الأَحۡقَافِ',titleHi:'अल-अहक़ाफ़',titleEn:'Al-Ahqaf',meaningEn:'The Dunes',revelationType:'मक्की',totalAyahs:35,juzList:[26]},
  {number:47,titleAr:'سُورَةُ مُحَمَّدٍ',titleHi:'मुहम्मद',titleEn:'Muhammad',meaningEn:'Muhammad',revelationType:'मदनी',totalAyahs:38,juzList:[26]},
  {number:48,titleAr:'سُورَةُ الفَتۡحِ',titleHi:'अल-फ़तह',titleEn:'Al-Fath',meaningEn:'The Victory',revelationType:'मदनी',totalAyahs:29,juzList:[26]},
  {number:49,titleAr:'سُورَةُ الحُجُرَاتِ',titleHi:'अल-हुजुरात',titleEn:'Al-Hujuraat',meaningEn:'The Inner Apartments',revelationType:'मदनी',totalAyahs:18,juzList:[26]},
  {number:50,titleAr:'سُورَةُ قٓ',titleHi:'क़ाफ़',titleEn:'Qaaf',meaningEn:'The letter Qaaf',revelationType:'मक्की',totalAyahs:45,juzList:[26]},
  {number:51,titleAr:'سُورَةُ الذَّارِيَاتِ',titleHi:'अज़-ज़ारियात',titleEn:'Adh-Dhaariyat',meaningEn:'The Winnowing Winds',revelationType:'मक्की',totalAyahs:60,juzList:[26,27]},
  {number:52,titleAr:'سُورَةُ الطُّورِ',titleHi:'अत-तूर',titleEn:'At-Tur',meaningEn:'The Mount',revelationType:'मक्की',totalAyahs:49,juzList:[27]},
  {number:53,titleAr:'سُورَةُ النَّجۡمِ',titleHi:'अन-नज्म',titleEn:'An-Najm',meaningEn:'The Star',revelationType:'मक्की',totalAyahs:62,juzList:[27]},
  {number:54,titleAr:'سُورَةُ القَمَرِ',titleHi:'अल-क़मर',titleEn:'Al-Qamar',meaningEn:'The Moon',revelationType:'मक्की',totalAyahs:55,juzList:[27]},
  {number:55,titleAr:'سُورَةُ الرَّحۡمَٰن',titleHi:'अर-रहमान',titleEn:'Ar-Rahmaan',meaningEn:'The Beneficent',revelationType:'मदनी',totalAyahs:78,juzList:[27]},
  {number:56,titleAr:'سُورَةُ الوَاقِعَةِ',titleHi:'अल-वाक़िअह',titleEn:'Al-Waaqia',meaningEn:'The Inevitable',revelationType:'मक्की',totalAyahs:96,juzList:[27]},
  {number:57,titleAr:'سُورَةُ الحَدِيدِ',titleHi:'अल-हदीद',titleEn:'Al-Hadid',meaningEn:'The Iron',revelationType:'मदनी',totalAyahs:29,juzList:[27]},
  {number:58,titleAr:'سُورَةُ المُجَادلَةِ',titleHi:'अल-मुजादिलह',titleEn:'Al-Mujaadila',meaningEn:'The Pleading Woman',revelationType:'मदनी',totalAyahs:22,juzList:[28]},
  {number:59,titleAr:'سُورَةُ الحَشۡرِ',titleHi:'अल-हश्र',titleEn:'Al-Hashr',meaningEn:'The Exile',revelationType:'मदनी',totalAyahs:24,juzList:[28]},
  {number:60,titleAr:'سُورَةُ المُمۡتَحنَةِ',titleHi:'अल-मुम्तहिनह',titleEn:'Al-Mumtahana',meaningEn:'She that is to be examined',revelationType:'मदनी',totalAyahs:13,juzList:[28]},
  {number:61,titleAr:'سُورَةُ الصَّفِّ',titleHi:'अस-सफ़्फ़',titleEn:'As-Saff',meaningEn:'The Ranks',revelationType:'मदनी',totalAyahs:14,juzList:[28]},
  {number:62,titleAr:'سُورَةُ الجُمُعَةِ',titleHi:'अल-जुमुअह',titleEn:'Al-Jumu\'a',meaningEn:'Friday',revelationType:'मदनी',totalAyahs:11,juzList:[28]},
  {number:63,titleAr:'سُورَةُ المُنَافِقُونَ',titleHi:'अल-मुनाफ़िक़ून',titleEn:'Al-Munaafiqoon',meaningEn:'The Hypocrites',revelationType:'मदनी',totalAyahs:11,juzList:[28]},
  {number:64,titleAr:'سُورَةُ التَّغَابُنِ',titleHi:'अत-तग़ाबुन',titleEn:'At-Taghaabun',meaningEn:'Mutual Disillusion',revelationType:'मदनी',totalAyahs:18,juzList:[28]},
  {number:65,titleAr:'سُورَةُ الطَّلَاقِ',titleHi:'अत-तलाक़',titleEn:'At-Talaaq',meaningEn:'Divorce',revelationType:'मदनी',totalAyahs:12,juzList:[28]},
  {number:66,titleAr:'سُورَةُ التَّحۡرِيمِ',titleHi:'अत-तहरीम',titleEn:'At-Tahrim',meaningEn:'The Prohibition',revelationType:'मदनी',totalAyahs:12,juzList:[28]},
  {number:67,titleAr:'سُورَةُ المُلۡكِ',titleHi:'अल-मुल्क',titleEn:'Al-Mulk',meaningEn:'The Sovereignty',revelationType:'मक्की',totalAyahs:30,juzList:[29]},
  {number:68,titleAr:'سُورَةُ القَلَمِ',titleHi:'अल-क़लम',titleEn:'Al-Qalam',meaningEn:'The Pen',revelationType:'मक्की',totalAyahs:52,juzList:[29]},
  {number:69,titleAr:'سُورَةُ الحَاقَّةِ',titleHi:'अल-हाक़्क़ह',titleEn:'Al-Haaqqa',meaningEn:'The Reality',revelationType:'मक्की',totalAyahs:52,juzList:[29]},
  {number:70,titleAr:'سُورَةُ المَعَارِجِ',titleHi:'अल-मआरिज',titleEn:'Al-Ma\'aarij',meaningEn:'The Ascending Stairways',revelationType:'मक्की',totalAyahs:44,juzList:[29]},
  {number:71,titleAr:'سُورَةُ نُوحٍ',titleHi:'नूह',titleEn:'Nooh',meaningEn:'Noah',revelationType:'मक्की',totalAyahs:28,juzList:[29]},
  {number:72,titleAr:'سُورَةُ الجِنِّ',titleHi:'अल-जिन्न',titleEn:'Al-Jinn',meaningEn:'The Jinn',revelationType:'मक्की',totalAyahs:28,juzList:[29]},
  {number:73,titleAr:'سُورَةُ المُزَّمِّلِ',titleHi:'अल-मुज़्ज़म्मिल',titleEn:'Al-Muzzammil',meaningEn:'The Enshrouded One',revelationType:'मक्की',totalAyahs:20,juzList:[29]},
  {number:74,titleAr:'سُورَةُ المُدَّثِّرِ',titleHi:'अल-मुद्दस्सिर',titleEn:'Al-Muddaththir',meaningEn:'The Cloaked One',revelationType:'मक्की',totalAyahs:56,juzList:[29]},
  {number:75,titleAr:'سُورَةُ القِيَامَةِ',titleHi:'अल-क़ियामह',titleEn:'Al-Qiyaama',meaningEn:'The Resurrection',revelationType:'मक्की',totalAyahs:40,juzList:[29]},
  {number:76,titleAr:'سُورَةُ الإِنسَانِ',titleHi:'अद-दहर (अल-इंसान)',titleEn:'Al-Insaan',meaningEn:'Man',revelationType:'मदनी',totalAyahs:31,juzList:[29]},
  {number:77,titleAr:'سُورَةُ المُرۡسَلَاتِ',titleHi:'अल-मुरसलात',titleEn:'Al-Mursalaat',meaningEn:'The Emissaries',revelationType:'मक्की',totalAyahs:50,juzList:[29]},
  {number:78,titleAr:'سُورَةُ النَّبَإِ',titleHi:'अन-नबा',titleEn:'An-Naba',meaningEn:'The Announcement',revelationType:'मक्की',totalAyahs:40,juzList:[30]},
  {number:79,titleAr:'سُورَةُ النَّازِعَاتِ',titleHi:'अन-नाज़िआत',titleEn:'An-Naazi\'aat',meaningEn:'Those who drag forth',revelationType:'मक्की',totalAyahs:46,juzList:[30]},
  {number:80,titleAr:'سُورَةُ عَبَسَ',titleHi:'अबस',titleEn:'Abasa',meaningEn:'He frowned',revelationType:'मक्की',totalAyahs:42,juzList:[30]},
  {number:81,titleAr:'سُورَةُ التَّكۡوِيرِ',titleHi:'अत-तकवीर',titleEn:'At-Takwir',meaningEn:'The Overthrowing',revelationType:'मक्की',totalAyahs:29,juzList:[30]},
  {number:82,titleAr:'سُورَةُ الانفِطَارِ',titleHi:'अल-इनफ़ितार',titleEn:'Al-Infitaar',meaningEn:'The Cleaving',revelationType:'मक्की',totalAyahs:19,juzList:[30]},
  {number:83,titleAr:'سُورَةُ المُطَفِّفِينَ',titleHi:'अल-मुतफ़्फ़िफ़ीन',titleEn:'Al-Mutaffifin',meaningEn:'Defrauding',revelationType:'मक्की',totalAyahs:36,juzList:[30]},
  {number:84,titleAr:'سُورَةُ الانشِقَاقِ',titleHi:'अल-इनशिक़ाक़',titleEn:'Al-Inshiqaaq',meaningEn:'The Splitting Open',revelationType:'मक्की',totalAyahs:25,juzList:[30]},
  {number:85,titleAr:'سُورَةُ البُرُوجِ',titleHi:'अल-बुरूज',titleEn:'Al-Burooj',meaningEn:'The Constellations',revelationType:'मक्की',totalAyahs:22,juzList:[30]},
  {number:86,titleAr:'سُورَةُ الطَّارِقِ',titleHi:'अत-तारिक़',titleEn:'At-Taariq',meaningEn:'The Morning Star',revelationType:'मक्की',totalAyahs:17,juzList:[30]},
  {number:87,titleAr:'سُورَةُ الأَعۡلَىٰ',titleHi:'अल-आला',titleEn:'Al-A\'laa',meaningEn:'The Most High',revelationType:'मक्की',totalAyahs:19,juzList:[30]},
  {number:88,titleAr:'سُورَةُ الغَاشِيَةِ',titleHi:'अल-ग़ाशियह',titleEn:'Al-Ghaashiya',meaningEn:'The Overwhelming',revelationType:'मक्की',totalAyahs:26,juzList:[30]},
  {number:89,titleAr:'سُورَةُ الفَجۡرِ',titleHi:'अल-फ़ज्र',titleEn:'Al-Fajr',meaningEn:'The Dawn',revelationType:'मक्की',totalAyahs:30,juzList:[30]},
  {number:90,titleAr:'سُورَةُ البَلَدِ',titleHi:'अल-बलद',titleEn:'Al-Balad',meaningEn:'The City',revelationType:'मक्की',totalAyahs:20,juzList:[30]},
  {number:91,titleAr:'سُورَةُ الشَّمۡسِ',titleHi:'अश-शम्स',titleEn:'Ash-Shams',meaningEn:'The Sun',revelationType:'मक्की',totalAyahs:15,juzList:[30]},
  {number:92,titleAr:'سُورَةُ اللَّيۡلِ',titleHi:'अल-लैल',titleEn:'Al-Lail',meaningEn:'The Night',revelationType:'मक्की',totalAyahs:21,juzList:[30]},
  {number:93,titleAr:'سُورَةُ الضُّحَىٰ',titleHi:'अज़-ज़ुहा',titleEn:'Ad-Dhuhaa',meaningEn:'The Morning Hours',revelationType:'मक्की',totalAyahs:11,juzList:[30]},
  {number:94,titleAr:'سُورَةُ الشَّرۡحِ',titleHi:'अल-इंशिराह (अश-शरह)',titleEn:'Ash-Sharh',meaningEn:'The Consolation',revelationType:'मक्की',totalAyahs:8,juzList:[30]},
  {number:95,titleAr:'سُورَةُ التِّينِ',titleHi:'अत-तीन',titleEn:'At-Tin',meaningEn:'The Fig',revelationType:'मक्की',totalAyahs:8,juzList:[30]},
  {number:96,titleAr:'سُورَةُ العَلَقِ',titleHi:'अल-अलक़',titleEn:'Al-Alaq',meaningEn:'The Clot',revelationType:'मक्की',totalAyahs:19,juzList:[30]},
  {number:97,titleAr:'سُورَةُ القَدۡرِ',titleHi:'अल-क़द्र',titleEn:'Al-Qadr',meaningEn:'The Power, Fate',revelationType:'मक्की',totalAyahs:5,juzList:[30]},
  {number:98,titleAr:'سُورَةُ البَيِّنَةِ',titleHi:'अल-बय्यिनह',titleEn:'Al-Bayyina',meaningEn:'The Evidence',revelationType:'मदनी',totalAyahs:8,juzList:[30]},
  {number:99,titleAr:'سُورَةُ الزَّلۡزَلَةِ',titleHi:'अज़-ज़िलज़ाल',titleEn:'Az-Zalzala',meaningEn:'The Earthquake',revelationType:'मदनी',totalAyahs:8,juzList:[30]},
  {number:100,titleAr:'سُورَةُ العَادِيَاتِ',titleHi:'अल-आदियात',titleEn:'Al-Aadiyaat',meaningEn:'The Chargers',revelationType:'मक्की',totalAyahs:11,juzList:[30]},
  {number:101,titleAr:'سُورَةُ القَارِعَةِ',titleHi:'अल-क़ारिअह',titleEn:'Al-Qaari\'a',meaningEn:'The Calamity',revelationType:'मक्की',totalAyahs:11,juzList:[30]},
  {number:102,titleAr:'سُورَةُ التَّكَاثُرِ',titleHi:'अत-तकासुर',titleEn:'At-Takaathur',meaningEn:'Competition',revelationType:'मक्की',totalAyahs:8,juzList:[30]},
  {number:103,titleAr:'سُورَةُ العَصۡرِ',titleHi:'अल-अस्र',titleEn:'Al-Asr',meaningEn:'The Declining Day, Epoch',revelationType:'मक्की',totalAyahs:3,juzList:[30]},
  {number:104,titleAr:'سُورَةُ الهُمَزَةِ',titleHi:'अल-हुमज़ह',titleEn:'Al-Humaza',meaningEn:'The Traducer',revelationType:'मक्की',totalAyahs:9,juzList:[30]},
  {number:105,titleAr:'سُورَةُ الفِيلِ',titleHi:'अल-फ़ील',titleEn:'Al-Fil',meaningEn:'The Elephant',revelationType:'मक्की',totalAyahs:5,juzList:[30]},
  {number:106,titleAr:'سُورَةُ قُرَيۡشٍ',titleHi:'क़ुरैश',titleEn:'Quraish',meaningEn:'Quraysh',revelationType:'मक्की',totalAyahs:4,juzList:[30]},
  {number:107,titleAr:'سُورَةُ المَاعُونِ',titleHi:'अल-माऊन',titleEn:'Al-Maa\'un',meaningEn:'Almsgiving',revelationType:'मक्की',totalAyahs:7,juzList:[30]},
  {number:108,titleAr:'سُورَةُ الكَوۡثَرِ',titleHi:'अल-कौसर',titleEn:'Al-Kawthar',meaningEn:'Abundance',revelationType:'मक्की',totalAyahs:3,juzList:[30]},
  {number:109,titleAr:'سُورَةُ الكَافِرُونَ',titleHi:'अल-काफ़िरून',titleEn:'Al-Kaafiroon',meaningEn:'The Disbelievers',revelationType:'मक्की',totalAyahs:6,juzList:[30]},
  {number:110,titleAr:'سُورَةُ النَّصۡرِ',titleHi:'अन-नस्र',titleEn:'An-Nasr',meaningEn:'Divine Support',revelationType:'मदनी',totalAyahs:3,juzList:[30]},
  {number:111,titleAr:'سُورَةُ المَسَدِ',titleHi:'अल-लहब (अल-मसद)',titleEn:'Al-Masad',meaningEn:'The Palm Fibre',revelationType:'मक्की',totalAyahs:5,juzList:[30]},
  {number:112,titleAr:'سُورَةُ الإِخۡلَاصِ',titleHi:'अल-इख़्लास',titleEn:'Al-Ikhlaas',meaningEn:'Sincerity',revelationType:'मक्की',totalAyahs:4,juzList:[30]},
  {number:113,titleAr:'سُورَةُ الفَلَقِ',titleHi:'अल-फ़लक़',titleEn:'Al-Falaq',meaningEn:'The Dawn',revelationType:'मक्की',totalAyahs:5,juzList:[30]},
  {number:114,titleAr:'سُورَةُ النَّاسِ',titleHi:'अन-नास',titleEn:'An-Naas',meaningEn:'Mankind',revelationType:'मक्की',totalAyahs:6,juzList:[30]},
];

export const QURAN_ALL_JUZ: QuranJuzMeta[] = [
  {juz:1,nameHi:'अलिफ़ लाम मीम',startSurah:1,startAyah:1},
  {juz:2,nameHi:'सयक़ूलु',startSurah:2,startAyah:142},
  {juz:3,nameHi:'तिल्कर-रुसुलु',startSurah:2,startAyah:253},
  {juz:4,nameHi:'लन तनालू',startSurah:3,startAyah:93},
  {juz:5,nameHi:'वल-मुहसनातु',startSurah:4,startAyah:24},
  {juz:6,nameHi:'ला युहिब्बुल्लाहु',startSurah:4,startAyah:148},
  {juz:7,nameHi:'व इज़ा समिऊ',startSurah:5,startAyah:82},
  {juz:8,nameHi:'व लौ अन्नना',startSurah:6,startAyah:111},
  {juz:9,nameHi:'क़ालल-मलउ',startSurah:7,startAyah:88},
  {juz:10,nameHi:'वअ-लमू',startSurah:8,startAyah:41},
  {juz:11,nameHi:'यअ-तज़िरून',startSurah:9,startAyah:93},
  {juz:12,nameHi:'व मा मिन दाब्बह',startSurah:11,startAyah:6},
  {juz:13,nameHi:'व मा उबर्रिउ',startSurah:12,startAyah:53},
  {juz:14,nameHi:'रुबमा',startSurah:15,startAyah:1},
  {juz:15,nameHi:'सुब्हानल्लज़ी',startSurah:17,startAyah:1},
  {juz:16,nameHi:'क़ाल अलम',startSurah:18,startAyah:75},
  {juz:17,nameHi:'इक़्तरब लिन-नासि',startSurah:21,startAyah:1},
  {juz:18,nameHi:'क़द अफ़लह',startSurah:23,startAyah:1},
  {juz:19,nameHi:'व क़ालल्लज़ीना',startSurah:25,startAyah:21},
  {juz:20,nameHi:'अम्मन ख़लक़',startSurah:27,startAyah:56},
  {juz:21,nameHi:'उतलु मा ऊहिय',startSurah:29,startAyah:46},
  {juz:22,nameHi:'व मन यक़्नुत',startSurah:33,startAyah:31},
  {juz:23,nameHi:'व मा लिय',startSurah:36,startAyah:28},
  {juz:24,nameHi:'फ़मन अज़लमु',startSurah:39,startAyah:32},
  {juz:25,nameHi:'इलैहि युरद्दु',startSurah:41,startAyah:47},
  {juz:26,nameHi:'हा-मीम',startSurah:46,startAyah:1},
  {juz:27,nameHi:'क़ाल फ़मा ख़त्बुकुम',startSurah:51,startAyah:31},
  {juz:28,nameHi:'क़द समिअल्लाहु',startSurah:58,startAyah:1},
  {juz:29,nameHi:'तबारकल्लज़ी',startSurah:67,startAyah:1},
  {juz:30,nameHi:'अम्म (पारा अम्म)',startSurah:78,startAyah:1},
];

let cachedQuranMap: Map<number, QuranFullSurah> | null = null;
let inflightPromise: Promise<Map<number, QuranFullSurah>> | null = null;

export async function loadCompleteQuran(): Promise<Map<number, QuranFullSurah>> {
  if (cachedQuranMap) return cachedQuranMap;
  if (inflightPromise) return inflightPromise;
  inflightPromise = fetch('/data/quran-complete.json')
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as QuranFullDataset;
      const map = new Map<number, QuranFullSurah>();
      for (const s of data.s) {
        map.set(s.n, s);
      }
      cachedQuranMap = map;
      return map;
    })
    .finally(() => {
      inflightPromise = null;
    });
  return inflightPromise;
}
