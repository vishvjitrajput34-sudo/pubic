export interface LineReading {
  name: string;
  hindiTitle: string;
  status: string;
  appearance: string;
  meaning: string;
  guidance: string;
}

export interface SpecialSignReading {
  signName: string;
  location: string;
  nature: 'शुभ' | 'मिश्रित' | 'सावधानी';
  meaning: string;
}

export interface MountReading {
  mountName: string;
  planet: string;
  prominence: 'उभरा हुआ (बलवान)' | 'सामान्य (संतुलित)' | 'दबा हुआ (कमजोर)' | 'स्पष्ट नहीं';
  meaning: string;
}

export interface HastRekhaPhase {
  period: string;
  focus: string;
  prediction: string;
}

export interface HastRekhaReport {
  isPalmImage: boolean;
  imageQuality: 'उत्तम' | 'ठीक' | 'धुंधली या अस्पष्ट';
  imageQualityNote: string;
  detectedHand: 'बायाँ हाथ (Left)' | 'दायाँ हाथ (Right)' | 'अस्पष्ट';
  handSideExplanation: string;
  dominantNote: string;
  estimatedGender: 'पुरुष (Male)' | 'महिला (Female)' | 'अस्पष्ट';
  genderConfidence: 'उच्च' | 'मध्यम' | 'कम';
  genderBasis: string;
  palmElement: string;
  overallSummary: string;
  estimatedLifeVitality: string;
  futureTimeline: HastRekhaPhase[];
  majorLines: {
    lifeLine: LineReading;
    headLine: LineReading;
    heartLine: LineReading;
    fateAndSunLine: LineReading;
  };
  specialLines: {
    marriageAndChildren: LineReading;
    travelAndForeign: LineReading;
    specialSigns: SpecialSignReading[];
  };
  mounts: MountReading[];
  handAndFingersProfile: {
    palmShapeAndColor: string;
    fingersLengthAndShape: string;
    thumbAndWillpower: string;
    personalitySummary: string;
  };
  luckyPoints: {
    luckyColor: string;
    luckyDay: string;
    luckyNumber: string;
    luckyDirection: string;
    friendlyPlanet: string;
  };
  remedies: string[];
  disclaimer: string;
}

export interface SavedHastRekhaEntry {
  id: string;
  createdAt: string;
  userName?: string;
  thumbnailDataUrl?: string;
  report: HastRekhaReport;
}
