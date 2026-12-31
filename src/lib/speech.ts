import {loadAppPreferences} from './appPreferences';
import {isNativePlatform} from './nativeBridge';

export interface SpeechVoiceInfo {
  voiceURI: string;
  name: string;
  lang: string;
}

export interface SpeakOptions {
  fallbackLang?: string;
  rateOverride?: number;
  pitchOverride?: number;
  onEnd?: () => void;
  onError?: () => void;
}

const MAX_NATIVE_CHUNK_LEN = 2600;
const MAX_WEB_CHUNK_LEN = 1200;

let activeSessionId = 0;
let cachedNativeVoices: SpeechVoiceInfo[] | null = null;

/**
 * Cleans markdown/line breaks lightly while preserving sentence pauses so TTS reads smoothly.
 */
const normalizeSpeechText = (raw: string): string =>
  raw
    .replace(/\r\n/g, '\n')
    .replace(/[•◆]/g, ' ')
    .replace(/\n{2,}/g, '। ')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Splits long Hindi/Sanskrit/English texts into safe chunks so Android's
 * 4,000-character TextToSpeech limit and Chrome's long-utterance timeout never cut off audio.
 */
export const splitTextForSpeech = (text: string, maxLen: number): string[] => {
  const cleaned = normalizeSpeechText(text);
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const chunks: string[] = [];
  let remaining = cleaned;

  while (remaining.length > maxLen) {
    const slice = remaining.slice(0, maxLen);
    // Prefer breaking cleanly at danda (।/॥), sentence end, comma, or whitespace
    const candidates = [
      slice.lastIndexOf('॥'),
      slice.lastIndexOf('।'),
      slice.lastIndexOf('. '),
      slice.lastIndexOf('! '),
      slice.lastIndexOf('? '),
      slice.lastIndexOf(', '),
      slice.lastIndexOf(' '),
    ];
    let breakAt = candidates.find((idx) => idx >= Math.floor(maxLen * 0.45)) ?? -1;
    if (breakAt === -1) {
      breakAt = slice.lastIndexOf(' ');
    }
    if (breakAt <= 0) {
      breakAt = maxLen;
    } else {
      breakAt += 1;
    }
    const part = remaining.slice(0, breakAt).trim();
    if (part) chunks.push(part);
    remaining = remaining.slice(breakAt).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
};

export const isSpeechSupported = (): boolean => {
  if (typeof window === 'undefined') return false;
  if (isNativePlatform()) return true;
  return 'speechSynthesis' in window;
};

export const canPauseSpeech = (): boolean => {
  if (typeof window === 'undefined') return false;
  if (isNativePlatform()) return false;
  return 'speechSynthesis' in window;
};

export const listAvailableVoices = async (): Promise<SpeechVoiceInfo[]> => {
  if (typeof window === 'undefined') return [];

  if (isNativePlatform()) {
    if (cachedNativeVoices && cachedNativeVoices.length > 0) {
      return cachedNativeVoices;
    }
    try {
      const {TextToSpeech} = await import('@capacitor-community/text-to-speech');
      const {voices} = await TextToSpeech.getSupportedVoices();
      const normalized = (voices ?? []).map((v) => ({
        voiceURI: v.voiceURI || v.name,
        name: v.name || v.lang,
        lang: v.lang || 'hi-IN',
      }));
      cachedNativeVoices = normalized;
      return normalized;
    } catch {
      return [];
    }
  }

  if ('speechSynthesis' in window) {
    return window.speechSynthesis.getVoices().map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
    }));
  }

  return [];
};

export const stopSpeech = (): void => {
  activeSessionId += 1;

  if (typeof window === 'undefined') return;

  if (isNativePlatform()) {
    void import('@capacitor-community/text-to-speech')
      .then(({TextToSpeech}) => TextToSpeech.stop())
      .catch(() => {
        // Ignore stop errors when engine is idle
      });
    return;
  }

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel failures
    }
  }
};

export const pauseSpeech = (): boolean => {
  if (typeof window === 'undefined' || isNativePlatform()) return false;
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.pause();
      return true;
    } catch {
      return false;
    }
  }
  return false;
};

export const resumeSpeech = (): boolean => {
  if (typeof window === 'undefined' || isNativePlatform()) return false;
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.resume();
      return true;
    } catch {
      return false;
    }
  }
  return false;
};

const pickBestVoiceIndex = (
  voices: SpeechVoiceInfo[],
  preferredURI: string,
  targetLang: string
): {voiceIndex?: number; lang: string} => {
  if (voices.length === 0) {
    return {lang: targetLang === 'sa-IN' ? 'hi-IN' : targetLang};
  }

  if (preferredURI) {
    const idx = voices.findIndex((v) => v.voiceURI === preferredURI);
    if (idx >= 0) return {voiceIndex: idx, lang: voices[idx].lang || targetLang};
  }

  const lower = targetLang.toLowerCase();
  const prefix = lower.split('-')[0];

  let idx = voices.findIndex((v) => v.lang.toLowerCase() === lower);
  if (idx < 0) idx = voices.findIndex((v) => v.lang.toLowerCase().startsWith(prefix));
  if (idx < 0 && prefix === 'sa') {
    idx = voices.findIndex((v) => v.lang.toLowerCase().startsWith('hi'));
  }

  if (idx >= 0) {
    return {voiceIndex: idx, lang: voices[idx].lang || targetLang};
  }

  return {lang: prefix === 'sa' ? 'hi-IN' : targetLang};
};

const speakViaNative = async (
  sessionId: number,
  text: string,
  targetLang: string,
  preferredURI: string,
  rate: number,
  pitch: number,
  onEnd?: () => void,
  onError?: () => void
): Promise<void> => {
  try {
    const {TextToSpeech} = await import('@capacitor-community/text-to-speech');
    try {
      await TextToSpeech.stop();
    } catch {
      // Engine may not be speaking yet
    }
    if (sessionId !== activeSessionId) return;

    const voices = await listAvailableVoices();
    const {voiceIndex, lang} = pickBestVoiceIndex(voices, preferredURI, targetLang);
    const chunks = splitTextForSpeech(text, MAX_NATIVE_CHUNK_LEN);
    if (chunks.length === 0) {
      onEnd?.();
      return;
    }

    const langAttempts = Array.from(
      new Set([lang, targetLang === 'sa-IN' ? 'hi-IN' : targetLang, 'hi-IN', 'en-IN', 'en-US'])
    );

    let chosenLang: string | undefined = lang;
    let useVoiceIndex = voiceIndex;

    for (let i = 0; i < chunks.length; i += 1) {
      if (sessionId !== activeSessionId) return;
      const chunk = chunks[i];
      let spoken = false;

      if (i === 0) {
        // On first chunk, gracefully retry with fallback languages if device lacks chosen locale
        for (const candidateLang of langAttempts) {
          if (sessionId !== activeSessionId) return;
          try {
            await TextToSpeech.speak({
              text: chunk,
              lang: candidateLang,
              rate,
              pitch,
              volume: 1.0,
              category: 'ambient',
              voice: candidateLang === lang ? useVoiceIndex : undefined,
            });
            chosenLang = candidateLang;
            if (candidateLang !== lang) useVoiceIndex = undefined;
            spoken = true;
            break;
          } catch {
            // Try next fallback language
          }
        }
        if (!spoken && sessionId === activeSessionId) {
          // Final fallback: let Android use system default TTS voice
          await TextToSpeech.speak({
            text: chunk,
            rate,
            pitch,
            volume: 1.0,
            category: 'ambient',
          });
          chosenLang = undefined;
          useVoiceIndex = undefined;
          spoken = true;
        }
      } else {
        await TextToSpeech.speak({
          text: chunk,
          ...(chosenLang ? {lang: chosenLang} : {}),
          rate,
          pitch,
          volume: 1.0,
          category: 'ambient',
          ...(useVoiceIndex !== undefined ? {voice: useVoiceIndex} : {}),
        });
        spoken = true;
      }

      if (!spoken) break;
    }

    if (sessionId === activeSessionId) {
      onEnd?.();
    }
  } catch {
    if (sessionId === activeSessionId) {
      onError?.();
    }
  }
};

const speakViaWeb = (
  sessionId: number,
  text: string,
  targetLang: string,
  preferredURI: string,
  rate: number,
  pitch: number,
  onEnd?: () => void,
  onError?: () => void
): void => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }

  const chunks = splitTextForSpeech(text, MAX_WEB_CHUNK_LEN);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  const voices = window.speechSynthesis.getVoices();
  const normalizedTarget = targetLang === 'sa-IN' ? 'hi-IN' : targetLang;
  let chosen: SpeechSynthesisVoice | undefined;

  if (voices.length > 0) {
    if (preferredURI) {
      chosen = voices.find((v) => v.voiceURI === preferredURI);
    }
    if (!chosen) {
      const prefix = normalizedTarget.toLowerCase().split('-')[0];
      chosen =
        voices.find((v) => v.lang.toLowerCase() === normalizedTarget.toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
        voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    }
  }

  const speakChunkAt = (index: number) => {
    if (sessionId !== activeSessionId) return;
    if (index >= chunks.length) {
      onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.lang = chosen?.lang ?? normalizedTarget;
    if (chosen) utterance.voice = chosen;

    utterance.onend = () => {
      if (sessionId !== activeSessionId) return;
      speakChunkAt(index + 1);
    };
    utterance.onerror = (evt) => {
      if (sessionId !== activeSessionId) return;
      // Ignore synthetic "interrupted"/"canceled" events triggered when switching tracks
      if (evt.error === 'interrupted' || evt.error === 'canceled') return;
      onError?.();
    };

    window.speechSynthesis.speak(utterance);
  };

  speakChunkAt(0);
};

export const speakText = (rawText: string, options: SpeakOptions = {}): boolean => {
  if (!isSpeechSupported()) {
    options.onError?.();
    return false;
  }

  const cleaned = normalizeSpeechText(rawText);
  if (!cleaned) {
    options.onEnd?.();
    return false;
  }

  activeSessionId += 1;
  const sessionId = activeSessionId;

  const {speech} = loadAppPreferences();
  const fallbackLang = options.fallbackLang ?? 'hi-IN';
  const targetLang = speech.lang === 'auto' ? fallbackLang : speech.lang;
  const rate = Math.min(1.6, Math.max(0.6, options.rateOverride ?? speech.rate));
  const pitch = Math.min(1.6, Math.max(0.5, options.pitchOverride ?? speech.pitch));

  if (isNativePlatform()) {
    void speakViaNative(
      sessionId,
      cleaned,
      targetLang,
      speech.voiceURI,
      rate,
      pitch,
      options.onEnd,
      options.onError
    );
    return true;
  }

  speakViaWeb(
    sessionId,
    cleaned,
    targetLang,
    speech.voiceURI,
    rate,
    pitch,
    options.onEnd,
    options.onError
  );
  return true;
};

export const openNativeTtsInstall = async (): Promise<void> => {
  if (!isNativePlatform()) return;
  try {
    const {TextToSpeech} = await import('@capacitor-community/text-to-speech');
    await TextToSpeech.openInstall();
  } catch {
    // Ignore when unavailable
  }
};
