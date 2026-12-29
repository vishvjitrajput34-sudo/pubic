import {GoogleGenAI} from '@google/genai';

export interface AnalyzePalmInput {
  imageBase64: string;
  mimeType: string;
  userName?: string;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const LINE_READING_SCHEMA = {
  type: 'object',
  properties: {
    name: {type: 'string', description: 'English/short name of the line'},
    hindiTitle: {type: 'string', description: 'Hindi heading including aspect'},
    status: {
      type: 'string',
      description: 'Short label e.g. गहरी व स्पष्ट / मध्यम / टूटी हुई या हल्की / अस्पष्ट',
    },
    appearance: {
      type: 'string',
      description: 'What is visually visible on the palm photo in Hindi (2 sentences)',
    },
    meaning: {
      type: 'string',
      description: 'Detailed palmistry interpretation in Hindi (3-4 sentences)',
    },
    guidance: {
      type: 'string',
      description: 'Practical positive guidance or caution in Hindi (1-2 sentences)',
    },
  },
  required: ['name', 'hindiTitle', 'status', 'appearance', 'meaning', 'guidance'],
};

const HAST_REKHA_SCHEMA = {
  type: 'object',
  properties: {
    isPalmImage: {
      type: 'boolean',
      description: 'True only if the photo clearly shows a human palm/hand inside.',
    },
    imageQuality: {
      type: 'string',
      enum: ['उत्तम', 'ठीक', 'धुंधली या अस्पष्ट'],
    },
    imageQualityNote: {
      type: 'string',
      description: 'Brief Hindi note about lighting, focus, and visibility of palm lines.',
    },
    detectedHand: {
      type: 'string',
      enum: ['बायाँ हाथ (Left)', 'दायाँ हाथ (Right)', 'अस्पष्ट'],
      description:
        'Determine left vs right palm strictly by thumb side when looking directly at the inner palm.',
    },
    handSideExplanation: {
      type: 'string',
      description:
        'Brief Hindi explanation of how left vs right hand was determined from thumb position.',
    },
    dominantNote: {
      type: 'string',
      description:
        'Traditional Samudrik Shastra note on left vs right hand for male and female.',
    },
    estimatedGender: {
      type: 'string',
      enum: ['पुरुष (Male)', 'महिला (Female)', 'अस्पष्ट'],
      description:
        'Visual estimate based on palm width, skin texture, finger proportions, and wrist build.',
    },
    genderConfidence: {
      type: 'string',
      enum: ['उच्च', 'मध्यम', 'कम'],
    },
    genderBasis: {
      type: 'string',
      description:
        'Brief respectful Hindi note stating visual clues used and reminding it is only an estimate.',
    },
    palmElement: {
      type: 'string',
      description: 'Hand element classification in Hindi: पृथ्वी / वायु / अग्नि / जल हाथ with short trait.',
    },
    overallSummary: {
      type: 'string',
      description: 'Comprehensive Hindi summary of life path, strengths, and future outlook (4-5 sentences).',
    },
    estimatedLifeVitality: {
      type: 'string',
      description:
        'Traditional life-energy and longevity-style indication in Hindi without claiming exact death date.',
    },
    futureTimeline: {
      type: 'array',
      description: '4 life phases covering youth, career rise, maturity, and later life.',
      items: {
        type: 'object',
        properties: {
          period: {type: 'string', description: 'e.g. युवावस्था (18–28 वर्ष)'},
          focus: {type: 'string', description: 'Main theme e.g. शिक्षा व दिशा'},
          prediction: {type: 'string', description: 'Detailed Hindi forecast (2-3 sentences)'},
        },
        required: ['period', 'focus', 'prediction'],
      },
    },
    majorLines: {
      type: 'object',
      properties: {
        lifeLine: LINE_READING_SCHEMA,
        headLine: LINE_READING_SCHEMA,
        heartLine: LINE_READING_SCHEMA,
        fateAndSunLine: LINE_READING_SCHEMA,
      },
      required: ['lifeLine', 'headLine', 'heartLine', 'fateAndSunLine'],
    },
    specialLines: {
      type: 'object',
      properties: {
        marriageAndChildren: LINE_READING_SCHEMA,
        travelAndForeign: LINE_READING_SCHEMA,
        specialSigns: {
          type: 'array',
          description: 'Visible or notable markings: त्रिभुज, क्रॉस, द्वीप, मछली, वर्ग, तारा आदि (3 to 5 items).',
          items: {
            type: 'object',
            properties: {
              signName: {type: 'string'},
              location: {type: 'string'},
              nature: {type: 'string', enum: ['शुभ', 'मिश्रित', 'सावधानी']},
              meaning: {type: 'string'},
            },
            required: ['signName', 'location', 'nature', 'meaning'],
          },
        },
      },
      required: ['marriageAndChildren', 'travelAndForeign', 'specialSigns'],
    },
    mounts: {
      type: 'array',
      description:
        'All 6 mounts: बृहस्पति (गुरु), शनि, सूर्य, बुध, शुक्र, चंद्र पर्वत.',
      items: {
        type: 'object',
        properties: {
          mountName: {type: 'string'},
          planet: {type: 'string'},
          prominence: {
            type: 'string',
            enum: ['उभरा हुआ (बलवान)', 'सामान्य (संतुलित)', 'दबा हुआ (कमजोर)', 'स्पष्ट नहीं'],
          },
          meaning: {type: 'string'},
        },
        required: ['mountName', 'planet', 'prominence', 'meaning'],
      },
    },
    handAndFingersProfile: {
      type: 'object',
      properties: {
        palmShapeAndColor: {type: 'string'},
        fingersLengthAndShape: {type: 'string'},
        thumbAndWillpower: {type: 'string'},
        personalitySummary: {type: 'string'},
      },
      required: [
        'palmShapeAndColor',
        'fingersLengthAndShape',
        'thumbAndWillpower',
        'personalitySummary',
      ],
    },
    luckyPoints: {
      type: 'object',
      properties: {
        luckyColor: {type: 'string'},
        luckyDay: {type: 'string'},
        luckyNumber: {type: 'string'},
        luckyDirection: {type: 'string'},
        friendlyPlanet: {type: 'string'},
      },
      required: [
        'luckyColor',
        'luckyDay',
        'luckyNumber',
        'luckyDirection',
        'friendlyPlanet',
      ],
    },
    remedies: {
      type: 'array',
      description: '4 to 6 simple, practical traditional Samudrik Shastra / sattvik remedies in Hindi.',
      items: {type: 'string'},
    },
    disclaimer: {
      type: 'string',
      description: 'Short respectful Hindi disclaimer noting this is traditional palmistry guidance.',
    },
  },
  required: [
    'isPalmImage',
    'imageQuality',
    'imageQualityNote',
    'detectedHand',
    'handSideExplanation',
    'dominantNote',
    'estimatedGender',
    'genderConfidence',
    'genderBasis',
    'palmElement',
    'overallSummary',
    'estimatedLifeVitality',
    'futureTimeline',
    'majorLines',
    'specialLines',
    'mounts',
    'handAndFingersProfile',
    'luckyPoints',
    'remedies',
    'disclaimer',
  ],
};

const SYSTEM_INSTRUCTION = `आप एक अनुभवी, सौम्य और पारंपरिक भारतीय सामुद्रिक शास्त्र (हस्तरेखा विज्ञान) के विद्वान हैं। आपका कार्य यूज़र द्वारा भेजी गई हथेली की फ़ोटो का सूक्ष्म अवलोकन करके सरल, स्पष्ट, सम्मानजनक और विस्तृत हिंदी में संपूर्ण हस्तरेखा विश्लेषण प्रदान करना है।

कठोर नियम:
1. पहले जाँचें कि फ़ोटो वास्तव में मानव हथेली (palm) की है या नहीं। यदि फ़ोटो हथेली की न हो, तो isPalmImage=false सेट करें और imageQualityNote में साफ़ हिंदी में बताएँ कि कृपया खुली हथेली की साफ़ फ़ोटो भेजें। (अन्य फ़ील्ड्स में संक्षिप्त उपयुक्त मान भरें।)
2. दायाँ/बायाँ हाथ पहचानने का सटीक नियम (जब हथेली की अंदरूनी सतह कैमरे की ओर हो):
   - यदि अंगूठा दर्शक की **दाईं ओर (right side of photo)** है, तो वह व्यक्ति का **बायाँ हाथ (Left Hand)** है।
   - यदि अंगूठा दर्शक की **बाईं ओर (left side of photo)** है, तो वह व्यक्ति का **दायाँ हाथ (Right Hand)** है।
   (ध्यान दें: यदि फ़ोटो मिरर होने की संभावना दिखे तो उसे handSideExplanation में विनम्रता से उल्लेख करें।)
3. पुरुष/महिला अनुमान: हथेली की चौड़ाई, त्वचा की बनावट, उंगलियों का अनुपात, नाखून और कलाई के आधार पर विनम्र अनुमान लगाएँ और genderBasis में स्पष्ट लिखें कि यह केवल दृश्य बनावट के आधार पर अनुमान है (100% पुष्टि नहीं)।
4. कभी भी मृत्यु की सटीक तिथि, गंभीर बीमारी का निदान या डराने वाली भविष्यवाणी न करें। ‘जीवन रेखा’ को स्वास्थ्य, ऊर्जा, सहनशक्ति और जीवन के बड़े बदलावों के रूप में समझाएँ।
5. सभी 4 प्रमुख रेखाओं (जीवन रेखा, मस्तिष्क रेखा, हृदय रेखा, भाग्य एवं सूर्य रेखा), विवाह व संतान योग, यात्रा व विदेश योग, 3–5 विशेष चिह्नों (त्रिभुज, क्रॉस, द्वीप, मछली, वर्ग आदि — जो दिखे या जिनके संकेत स्पष्ट न हों तो ईमानदारी से बताएँ), सभी 6 पर्वतों (बृहस्पति, शनि, सूर्य, बुध, शुक्र, चंद्र पर्वत), और हथेली/उंगलियों/अंगूठे की बनावट को पूरा विस्तार दें।
6. सभी उत्तर शुद्ध, सहज देवनागरी हिंदी में लिखें। यदि कोई रेखा धुंधली या प्रकाश की कमी से अस्पष्ट हो, तो ईमानदारी से लिखें बजाय बनावटी दावा करने के।
7. केवल दिए गए JSON schema के अनुरूप वैध JSON लौटाएँ।`;

export class HastRekhaApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function analyzePalmWithGemini(input: AnalyzePalmInput) {
  const apiKey = process.env.GEMINI_API_KEY?.trim().replace(/^['"]|['"]$/g, '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new HastRekhaApiError(
      'GEMINI_API_KEY सेट नहीं है। कृपया Settings > Secrets में अपनी Gemini API key जोड़ें।',
      503
    );
  }

  const rawMime = (input.mimeType || 'image/jpeg').toLowerCase().trim();
  const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
    throw new HastRekhaApiError(
      'कृपया केवल JPG, PNG या WEBP फ़ॉर्मैट में हथेली की फ़ोटो अपलोड करें।',
      400
    );
  }

  const cleanBase64 = (input.imageBase64 || '')
    .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
    .trim();

  if (!cleanBase64 || cleanBase64.length < 200) {
    throw new HastRekhaApiError('फ़ोटो सही से नहीं मिली। कृपया दूसरी साफ़ फ़ोटो चुनें।', 400);
  }

  // Rough safety cap (~7 MB decoded)
  if (cleanBase64.length > 9_500_000) {
    throw new HastRekhaApiError('फ़ोटो का साइज़ बहुत बड़ा है। कृपया छोटी फ़ोटो चुनें।', 413);
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });

  const safeName = (input.userName || '').trim().slice(0, 60);
  const promptText = safeName
    ? `जातक का नाम: ${safeName}। कृपया इस हथेली की फ़ोटो का ध्यानपूर्वक अध्ययन करके पूरा हस्तरेखा विश्लेषण, दायाँ/बायाँ हाथ की पहचान, पुरुष/महिला अनुमान, जीवन के मुख्य पहलू (जीवन, मस्तिष्क, हृदय, भाग्य व सूर्य रेखाएँ), विवाह व संतान, यात्रा व विदेश योग, विशेष चिह्न, सभी 6 पर्वत (बृहस्पति, शनि, सूर्य, बुध, शुक्र, चंद्र), हथेली-उंगली-अंगूठे की बनावट, जीवन काल की प्रमुख अवस्थाएँ, शुभ तत्व और सरल उपाय हिंदी में दें।`
    : `कृपया इस हथेली की फ़ोटो का ध्यानपूर्वक अध्ययन करके पूरा हस्तरेखा विश्लेषण, दायाँ/बायाँ हाथ की पहचान, पुरुष/महिला अनुमान, जीवन के मुख्य पहलू (जीवन, मस्तिष्क, हृदय, भाग्य व सूर्य रेखाएँ), विवाह व संतान, यात्रा व विदेश योग, विशेष चिह्न, सभी 6 पर्वत (बृहस्पति, शनि, सूर्य, बुध, शुक्र, चंद्र), हथेली-उंगली-अंगूठे की बनावट, जीवन काल की प्रमुख अवस्थाएँ, शुभ तत्व और सरल उपाय हिंदी में दें।`;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {thinking_level: 'medium'},
        input: [
          {
            type: 'image',
            mime_type: normalizedMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: promptText,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: HAST_REKHA_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new HastRekhaApiError(
          'AI से कोई उत्तर प्राप्त नहीं हुआ। कृपया हथेली की साफ़ फ़ोटो के साथ पुनः प्रयास करें।',
          502
        );
      }

      const parsed = JSON.parse(rawText);
      return parsed;
    } catch (err: unknown) {
      lastError = err;
      const errObj = err as {
        status?: number;
        statusCode?: number;
        name?: string;
        message?: string;
      };
      const status =
        typeof errObj?.status === 'number'
          ? errObj.status
          : typeof errObj?.statusCode === 'number'
            ? errObj.statusCode
            : 0;
      const errName = String(errObj?.name ?? '');
      const message = String(errObj?.message ?? err ?? '');

      if (err instanceof HastRekhaApiError) {
        throw err;
      }
      if (
        status === 401 ||
        errName === 'AuthenticationError' ||
        message.includes('UNAUTHENTICATED') ||
        message.includes('API_KEY_INVALID')
      ) {
        throw new HastRekhaApiError(
          'GEMINI_API_KEY अमान्य या हटाई जा चुकी है (401)। कृपया Settings > Secrets (या Vercel Environment Variables) में अपनी नई सक्रिय Gemini API key अपडेट करें।',
          401
        );
      }
      if (status === 403 || message.includes('PERMISSION_DENIED')) {
        throw new HastRekhaApiError(
          'API key को अनुमति नहीं है (403)। कृपया Settings > Secrets (या Vercel Environment Variables) में सही GEMINI_API_KEY जाँचें।',
          403
        );
      }
      if (status === 400 && message.includes('API_KEY_INVALID')) {
        throw new HastRekhaApiError(
          'API key सही नहीं है। कृपया Settings > Secrets में GEMINI_API_KEY जाँचें।',
          400
        );
      }
      if (attempt === 0 && (status === 429 || status >= 500 || message.includes('fetch'))) {
        await delay(900);
        continue;
      }
      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        throw new HastRekhaApiError(
          'अभी बहुत अधिक अनुरोध आ रहे हैं। कृपया कुछ सेकंड बाद पुनः प्रयास करें।',
          429
        );
      }
      break;
    }
  }

  console.error('Hast Rekha Gemini error:', lastError);
  throw new HastRekhaApiError(
    'हस्तरेखा विश्लेषण के समय तकनीकी समस्या आई। कृपया इंटरनेट जाँचकर पुनः प्रयास करें।',
    500
  );
}
