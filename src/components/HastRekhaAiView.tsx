import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {
  AlertCircle,
  Brain,
  Briefcase,
  Camera,
  Check,
  Compass,
  Copy,
  Eye,
  FileDown,
  Flashlight,
  FlashlightOff,
  FolderOpen,
  Hand,
  Heart,
  Loader2,
  Mountain,
  Plane,
  Printer,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Square,
  SwitchCamera,
  Trash2,
  UserCheck,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import {buildHastRekhaPatrikaHtml, exportHastRekhaPdf} from '../lib/hastRekhaPdf';
import {getApiBaseUrl, shareTextNative} from '../lib/nativeBridge';
import {speakText, stopSpeech} from '../lib/speech';
import {
  getOptimizedPdfAssets,
  isMobileOrStandaloneApp,
  type GeneratedPdfResult,
  type OptimizedPdfAssets,
  type PdfExportMode,
  printPreviewIframe,
} from '../lib/pdfExport';
import {PdfReadyBar} from './PdfReadyBar';
import type {
  HastRekhaReport,
  LineReading,
  MountReading,
  SavedHastRekhaEntry,
  SpecialSignReading,
} from '../types/hastRekha';

const HISTORY_STORAGE_KEY = 'lanternleaf:hastRekhaHistory';
const MAX_HISTORY = 6;

const loadHistory = (): SavedHastRekhaEntry[] => {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveHistory = (entries: SavedHastRekhaEntry[]): void => {
  try {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_HISTORY))
    );
  } catch {
    // Ignore quota errors on older phones
  }
};

const compressImageFile = (
  source: File | HTMLVideoElement,
  maxSide = 1280,
  quality = 0.82
): Promise<{dataUrl: string; base64: string; mimeType: string; thumbUrl: string}> => {
  return new Promise((resolve, reject) => {
    const drawToResult = (imgWidth: number, imgHeight: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
      if (!imgWidth || !imgHeight) {
        reject(new Error('फ़ोटो का आकार पढ़ा नहीं जा सका।'));
        return;
      }
      const scale = Math.min(1, maxSide / Math.max(imgWidth, imgHeight));
      const width = Math.max(1, Math.round(imgWidth * scale));
      const height = Math.max(1, Math.round(imgHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('इमेज प्रोसेस करने में समस्या आई।'));
        return;
      }
      draw(ctx, width, height);
      const mimeType = 'image/jpeg';
      const dataUrl = canvas.toDataURL(mimeType, quality);
      const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');

      // Tiny thumbnail for offline localStorage history
      const tScale = Math.min(1, 140 / Math.max(width, height));
      const tCanvas = document.createElement('canvas');
      tCanvas.width = Math.max(1, Math.round(width * tScale));
      tCanvas.height = Math.max(1, Math.round(height * tScale));
      const tCtx = tCanvas.getContext('2d');
      let thumbUrl = '';
      if (tCtx) {
        tCtx.drawImage(canvas, 0, 0, tCanvas.width, tCanvas.height);
        thumbUrl = tCanvas.toDataURL('image/jpeg', 0.65);
      }

      resolve({dataUrl, base64, mimeType, thumbUrl});
    };

    if (source instanceof HTMLVideoElement) {
      try {
        drawToResult(source.videoWidth, source.videoHeight, (ctx, w, h) => {
          ctx.drawImage(source, 0, 0, w, h);
        });
      } catch (err) {
        reject(err);
      }
      return;
    }

    const objectUrl = URL.createObjectURL(source);
    const img = new Image();
    img.onload = () => {
      try {
        drawToResult(img.naturalWidth, img.naturalHeight, (ctx, w, h) => {
          ctx.drawImage(img, 0, 0, w, h);
        });
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('यह फ़ोटो खुल नहीं सकी। कृपया दूसरी फ़ोटो चुनें।'));
    };
    img.src = objectUrl;
  });
};

const formatReportForShare = (report: HastRekhaReport, userName?: string): string => {
  const lines: string[] = [
    `॥ श्री हस्तरेखा AI विश्लेषण ॥${userName ? ` — ${userName}` : ''}`,
    `हाथ: ${report.detectedHand}`,
    `अनुमान (पुरुष/महिला): ${report.estimatedGender} (${report.genderConfidence})`,
    `हथेली का प्रकार: ${report.palmElement}`,
    '',
    '【 संपूर्ण जीवन सार 】',
    report.overallSummary,
    `ऊर्जा एवं जीवन काल संकेत: ${report.estimatedLifeVitality}`,
    '',
    '【 1. जीवन के मुख्य पहलू (प्रमुख रेखाएँ) 】',
    `• ${report.majorLines.lifeLine.hindiTitle} (${report.majorLines.lifeLine.status}): ${report.majorLines.lifeLine.meaning}`,
    `• ${report.majorLines.headLine.hindiTitle} (${report.majorLines.headLine.status}): ${report.majorLines.headLine.meaning}`,
    `• ${report.majorLines.heartLine.hindiTitle} (${report.majorLines.heartLine.status}): ${report.majorLines.heartLine.meaning}`,
    `• ${report.majorLines.fateAndSunLine.hindiTitle} (${report.majorLines.fateAndSunLine.status}): ${report.majorLines.fateAndSunLine.meaning}`,
    '',
    '【 2. अन्य विशेष रेखाएँ व चिह्न 】',
    `• ${report.specialLines.marriageAndChildren.hindiTitle}: ${report.specialLines.marriageAndChildren.meaning}`,
    `• ${report.specialLines.travelAndForeign.hindiTitle}: ${report.specialLines.travelAndForeign.meaning}`,
  ];

  if (report.specialLines.specialSigns.length > 0) {
    lines.push('विशेष चिह्न:');
    for (const s of report.specialLines.specialSigns) {
      lines.push(`  - ${s.signName} (${s.location}, ${s.nature}): ${s.meaning}`);
    }
  }

  lines.push('', '【 3. प्रमुख पर्वत (Mounts) 】');
  for (const m of report.mounts) {
    lines.push(`• ${m.mountName} (${m.planet}) — ${m.prominence}: ${m.meaning}`);
  }

  lines.push(
    '',
    '【 स्वभाव और व्यक्तित्व 】',
    report.handAndFingersProfile.personalitySummary,
    '',
    '【 शुभ तत्व 】',
    `शुभ रंग: ${report.luckyPoints.luckyColor} | दिन: ${report.luckyPoints.luckyDay} | अंक: ${report.luckyPoints.luckyNumber} | दिशा: ${report.luckyPoints.luckyDirection} | अनुकूल ग्रह: ${report.luckyPoints.friendlyPlanet}`,
    '',
    '【 सरल उपाय एवं सुझाव 】',
    ...report.remedies.map((r, i) => `${i + 1}. ${r}`),
    '',
    `नोट: ${report.disclaimer}`
  );
  return lines.join('\n');
};

const signNatureClasses = (nature: SpecialSignReading['nature']) => {
  if (nature === 'शुभ') {
    return 'bg-[#E6F4EC] text-[#1A5D3A] dark:bg-[#173626] dark:text-[#7CE0A6]';
  }
  if (nature === 'सावधानी') {
    return 'bg-[#FBEAE8] text-[#9A2E25] dark:bg-[#3A1E1B] dark:text-[#F4978E]';
  }
  return 'bg-[#FDF4E2] text-[#8B5A12] dark:bg-[#342815] dark:text-[#F1C974]';
};

const mountProminenceClasses = (prominence: MountReading['prominence']) => {
  if (prominence.includes('बलवान')) {
    return 'bg-[#E6F4EC] text-[#1A5D3A] dark:bg-[#173626] dark:text-[#7CE0A6]';
  }
  if (prominence.includes('कमजोर')) {
    return 'bg-[#FBEAE8] text-[#9A2E25] dark:bg-[#3A1E1B] dark:text-[#F4978E]';
  }
  if (prominence.includes('स्पष्ट नहीं')) {
    return 'bg-[#EFEDE7] text-[#5B6663] dark:bg-[#232D2A] dark:text-[#A5B1AD]';
  }
  return 'bg-[#FDF4E2] text-[#8B5A12] dark:bg-[#342815] dark:text-[#F1C974]';
};

interface LineCardProps {
  reading: LineReading;
  icon: React.ReactNode;
  accentColor: string;
}

const LineDetailCard: React.FC<LineCardProps> = ({reading, icon, accentColor}) => (
  <article className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-5 shadow-xs dark:border-[#24322E] dark:bg-[#17201E]">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentColor}`}
        >
          {icon}
        </div>
        <div>
          <h4 className="font-display text-lg font-semibold leading-snug text-[#17211F] dark:text-[#F0ECE2]">
            {reading.hindiTitle}
          </h4>
          <p className="text-xs font-medium text-[#6B7773] dark:text-[#98A7A2]">
            {reading.name}
          </p>
        </div>
      </div>
      <span className="rounded-lg bg-[#F4EFE3] px-2.5 py-1 text-xs font-semibold text-[#5E4A22] dark:bg-[#24312D] dark:text-[#E2B459]">
        {reading.status}
      </span>
    </div>

    <div className="storybook-prose-hi mt-4 space-y-2.5 text-sm leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
      <p>
        <span className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">दिखावट: </span>
        {reading.appearance}
      </p>
      <p>{reading.meaning}</p>
      <div className="rounded-xl border-l-4 border-[#C87D28] bg-[#FAF5E9] px-3.5 py-2.5 text-[13px] text-[#4C3B1A] dark:border-[#E2B459] dark:bg-[#1F2723] dark:text-[#E8DFC9]">
        <span className="font-semibold">सलाह: </span>
        {reading.guidance}
      </div>
    </div>
  </article>
);

export const HastRekhaAiView: React.FC = () => {
  const [userName, setUserName] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [thumbUrl, setThumbUrl] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<HastRekhaReport | null>(null);
  const [reportOwner, setReportOwner] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{done: number; total: number} | null>(null);
  const [readyPdf, setReadyPdf] = useState<GeneratedPdfResult | null>(null);
  const [pdfAssets, setPdfAssets] = useState<OptimizedPdfAssets | null>(null);
  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [history, setHistory] = useState<SavedHastRekhaEntry[]>(loadHistory);

  useEffect(() => {
    const currentUrl = readyPdf?.url;
    return () => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [readyPdf]);

  useEffect(() => {
    setReadyPdf(null);
  }, [report]);

  useEffect(() => {
    if (!showPdfPreview) return;
    let cancelled = false;
    setPdfAssets(null);
    void getOptimizedPdfAssets(previewUrl).then((assets) => {
      if (!cancelled) setPdfAssets(assets);
    });
    return () => {
      cancelled = true;
    };
  }, [previewUrl, showPdfPreview]);

  // Live camera & torch state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchMessage, setTorchMessage] = useState<string | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const captureInputRef = useRef<HTMLInputElement | null>(null);
  const reportTopRef = useRef<HTMLDivElement | null>(null);
  const torchMsgTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const pdfNoticeTimerRef = useRef<number | null>(null);
  const torchCheckTimerRef = useRef<number | null>(null);

  const showTorchFeedback = useCallback((msg: string) => {
    setTorchMessage(msg);
    if (torchMsgTimerRef.current) {
      window.clearTimeout(torchMsgTimerRef.current);
    }
    torchMsgTimerRef.current = window.setTimeout(() => {
      setTorchMessage(null);
      torchMsgTimerRef.current = null;
    }, 2800);
  }, []);

  const stopCameraStream = useCallback(() => {
    if (torchCheckTimerRef.current) {
      window.clearTimeout(torchCheckTimerRef.current);
      torchCheckTimerRef.current = null;
    }
    if (streamRef.current) {
      const tracks = streamRef.current.getTracks();
      tracks.forEach((track) => {
        if (track.kind === 'video') {
          try {
            const caps = track.getCapabilities?.() as
              | (MediaTrackCapabilities & {torch?: boolean})
              | undefined;
            if (caps?.torch) {
              void track
                .applyConstraints({
                  advanced: [{torch: false} as MediaTrackConstraintSet],
                })
                .catch(() => {});
            }
          } catch {
            // Ignore torch reset errors on unsupported devices
          }
        }
        track.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
    setTorchOn(false);
    setTorchSupported(false);
    setTorchMessage(null);
  }, []);

  useEffect(() => {
    return () => {
      if (torchMsgTimerRef.current) window.clearTimeout(torchMsgTimerRef.current);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
      if (pdfNoticeTimerRef.current) window.clearTimeout(pdfNoticeTimerRef.current);
      if (torchCheckTimerRef.current) window.clearTimeout(torchCheckTimerRef.current);
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Lock background page scroll when full-screen camera or PDF preview is open
  useEffect(() => {
    if (!cameraOpen && !showPdfPreview) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showPdfPreview) {
          setShowPdfPreview(false);
        } else if (cameraOpen) {
          stopCameraStream();
          setCameraOpen(false);
          setCameraError(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [cameraOpen, showPdfPreview, stopCameraStream]);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      setCameraError(null);
      setError(null);
      setCameraReady(false);
      setTorchOn(false);
      setTorchSupported(false);
      setTorchMessage(null);
      stopCameraStream();

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraError(
          'इस ब्राउज़र या डिवाइस में लाइव कैमरा उपलब्ध नहीं है। नीचे "फ़ोन कैमरा खोलें" या "गैलरी से चुनें" बटन का उपयोग करें।'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: {ideal: mode},
            width: {ideal: 1280},
            height: {ideal: 1280},
          },
          audio: false,
        });
        streamRef.current = stream;

        const videoTrack = stream.getVideoTracks()[0];
        const detectTorch = () => {
          if (!videoTrack || videoTrack.readyState !== 'live') return;
          try {
            const caps = videoTrack.getCapabilities?.() as
              | (MediaTrackCapabilities & {torch?: boolean; focusMode?: string[]})
              | undefined;
            if (typeof caps?.torch === 'boolean' && caps.torch) {
              setTorchSupported(true);
            }
          } catch {
            // getCapabilities may throw on older browsers
          }
        };

        detectTorch();

        // Enable continuous autofocus where available for sharper palm lines
        if (videoTrack) {
          try {
            const caps = videoTrack.getCapabilities?.() as
              | (MediaTrackCapabilities & {focusMode?: string[]})
              | undefined;
            if (caps?.focusMode?.includes('continuous')) {
              void videoTrack
                .applyConstraints({
                  advanced: [{focusMode: 'continuous'} as MediaTrackConstraintSet],
                })
                .catch(() => {});
            }
          } catch {
            // Ignore focus constraint errors
          }
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setCameraReady(true);
          // Re-check torch after stream starts (Android Chrome sometimes populates it slightly later)
          torchCheckTimerRef.current = window.setTimeout(detectTorch, 320);
        }
      } catch (err: unknown) {
        const name = (err as {name?: string})?.name ?? '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setCameraError(
            'कैमरा अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग में कैमरा allow करें या "गैलरी से फ़ोटो चुनें" बटन उपयोग करें।'
          );
        } else {
          setCameraError(
            'लाइव कैमरा चालू नहीं हो सका। आप नीचे "फ़ोन कैमरा" या "गैलरी से चुनें" से सीधे फ़ोटो ले सकते हैं।'
          );
        }
      }
    },
    [stopCameraStream]
  );

  const handleToggleTorch = useCallback(async () => {
    const track = streamRef.current?.getVideoTracks()?.[0];
    if (!track || track.readyState !== 'live') {
      showTorchFeedback('कैमरा अभी तैयार नहीं है।');
      return;
    }

    if (facingMode === 'user' && !torchSupported) {
      showTorchFeedback('टॉर्च केवल पिछले (Rear) कैमरे में उपलब्ध है।');
      return;
    }

    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{torch: next} as MediaTrackConstraintSet],
      });
      setTorchOn(next);
      setTorchSupported(true);
      showTorchFeedback(next ? 'टॉर्च चालू हो गई' : 'टॉर्च बंद हो गई');
    } catch {
      setTorchOn(false);
      setTorchSupported(false);
      showTorchFeedback('इस डिवाइस या ब्राउज़र में टॉर्च समर्थित नहीं है।');
    }
  }, [facingMode, showTorchFeedback, torchOn, torchSupported]);

  const handleOpenCamera = useCallback(() => {
    setCameraOpen(true);
    void startCamera(facingMode);
  }, [facingMode, startCamera]);

  const handleCloseCamera = useCallback(() => {
    stopCameraStream();
    setCameraOpen(false);
    setCameraError(null);
  }, [stopCameraStream]);

  const handleFlipCamera = useCallback(() => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    void startCamera(next);
  }, [facingMode, startCamera]);

  const handleCapturePhoto = useCallback(async () => {
    if (!videoRef.current || !videoRef.current.videoWidth) {
      setCameraError('कैमरा फ़्रेम अभी तैयार नहीं हुआ है। एक सेकंड बाद पुनः दबाएँ।');
      return;
    }
    try {
      setShutterFlash(true);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = window.setTimeout(() => {
        setShutterFlash(false);
        flashTimerRef.current = null;
      }, 190);

      const compressed = await compressImageFile(videoRef.current);
      setPreviewUrl(compressed.dataUrl);
      setImageBase64(compressed.base64);
      setMimeType(compressed.mimeType);
      setThumbUrl(compressed.thumbUrl);
      setReport(null);
      setError(null);
      setShowPdfPreview(false);
      window.setTimeout(() => {
        handleCloseCamera();
      }, 130);
    } catch (err: unknown) {
      setShutterFlash(false);
      setCameraError(err instanceof Error ? err.message : 'फ़ोटो कैप्चर नहीं हो सकी।');
    }
  }, [handleCloseCamera]);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('कृपया केवल हथेली की इमेज फ़ाइल (JPG, PNG, WEBP) चुनें।');
      return;
    }
    try {
      setError(null);
      const compressed = await compressImageFile(file);
      setPreviewUrl(compressed.dataUrl);
      setImageBase64(compressed.base64);
      setMimeType(compressed.mimeType);
      setThumbUrl(compressed.thumbUrl);
      setReport(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'फ़ोटो लोड करने में समस्या आई।');
    }
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!imageBase64) {
      setError('कृपया पहले हथेली की फ़ोटो अपलोड करें या लाइव कैमरा से खींचें।');
      return;
    }
    setAnalyzing(true);
    setError(null);
    setReport(null);

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/hast-rekha`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          imageBase64,
          mimeType,
          userName: userName.trim() || undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message =
          typeof data?.error === 'string'
            ? data.error
            : 'हस्तरेखा विश्लेषण करने में समस्या आई। कृपया पुनः प्रयास करें।';
        setError(message);
        return;
      }

      const parsedReport = data as HastRekhaReport;
      setReport(parsedReport);
      setReportOwner(userName.trim());

      if (parsedReport.isPalmImage) {
        const entry: SavedHastRekhaEntry = {
          id: `palm-${Date.now()}`,
          createdAt: new Date().toLocaleDateString('hi-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
          userName: userName.trim() || undefined,
          thumbnailDataUrl: thumbUrl || undefined,
          report: parsedReport,
        };
        setHistory((prev) => {
          const next = [entry, ...prev].slice(0, MAX_HISTORY);
          saveHistory(next);
          return next;
        });
      }

      window.setTimeout(() => {
        reportTopRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
      }, 120);
    } catch {
      setError(
        'इंटरनेट कनेक्शन या सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट जाँचकर पुनः प्रयास करें।'
      );
    } finally {
      setAnalyzing(false);
    }
  }, [imageBase64, mimeType, thumbUrl, userName]);

  const handleReset = useCallback(() => {
    setPreviewUrl(null);
    setImageBase64(null);
    setThumbUrl('');
    setReport(null);
    setError(null);
    handleCloseCamera();
  }, [handleCloseCamera]);

  const shareText = useMemo(
    () => (report ? formatReportForShare(report, reportOwner) : ''),
    [report, reportOwner]
  );

  const handleCopy = useCallback(async () => {
    if (!shareText) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, [shareText]);

  const handleToggleSpeak = useCallback(() => {
    if (!shareText) return;
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    stopSpeech();
    setIsSpeaking(true);
    const ok = speakText(shareText, {
      fallbackLang: 'hi-IN',
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
    if (!ok) setIsSpeaking(false);
  }, [isSpeaking, shareText]);

  const handleShare = useCallback(async () => {
    if (!shareText) return;
    const outcome = await shareTextNative(
      `हस्तरेखा AI विश्लेषण${reportOwner ? ` — ${reportOwner}` : ''}`,
      shareText
    );
    if (outcome === 'copied') {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, [reportOwner, shareText]);

  const pdfPreviewHtml = useMemo(() => {
    if (!showPdfPreview || !report?.isPalmImage || !pdfAssets) return '';
    return buildHastRekhaPatrikaHtml({
      report,
      userName: reportOwner || undefined,
      palmPhotoUrl: pdfAssets.palmPhotoSrc ?? previewUrl,
      ganeshSrc: pdfAssets.ganeshSrc,
      devPhotoSrc: pdfAssets.devPhotoSrc,
    });
  }, [pdfAssets, previewUrl, report, reportOwner, showPdfPreview]);

  const handleExportPdf = useCallback(
    async (mode: PdfExportMode = 'auto') => {
      if (!report?.isPalmImage || isExportingPdf) return;
      const showNotice = (msg: string) => {
        setPdfNotice(msg);
        if (pdfNoticeTimerRef.current) {
          window.clearTimeout(pdfNoticeTimerRef.current);
        }
        pdfNoticeTimerRef.current = window.setTimeout(() => {
          setPdfNotice(null);
          pdfNoticeTimerRef.current = null;
        }, 4500);
      };

      const shouldPrintDirectly =
        mode === 'print' || (mode === 'auto' && !isMobileOrStandaloneApp());

      if (shouldPrintDirectly && showPdfPreview && printPreviewIframe(previewIframeRef.current)) {
        showNotice('प्रिंट विंडो में “Save as PDF” चुनकर संपूर्ण 7-पृष्ठ हस्तरेखा पत्रिका सेव करें।');
        return;
      }

      setIsExportingPdf(true);
      setPdfProgress(null);
      try {
        await exportHastRekhaPdf(
          {
            report,
            userName: reportOwner || undefined,
            palmPhotoUrl: previewUrl,
          },
          showNotice,
          {
            mode,
            onProgress: (done, total) => setPdfProgress({done, total}),
            onReady: (result) => setReadyPdf(result),
          }
        );
      } catch {
        showNotice('PDF बनाने में समस्या आई — कृपया दोबारा प्रयास करें या “प्रिंट” चुनें।');
      } finally {
        setIsExportingPdf(false);
        setPdfProgress(null);
      }
    },
    [isExportingPdf, previewUrl, report, reportOwner, showPdfPreview]
  );

  const handleOpenHistory = useCallback((entry: SavedHastRekhaEntry) => {
    setReport(entry.report);
    setReportOwner(entry.userName ?? '');
    if (entry.thumbnailDataUrl) {
      setPreviewUrl(entry.thumbnailDataUrl);
    }
    setError(null);
    setShowPdfPreview(false);
    setPdfNotice(null);
    window.setTimeout(() => {
      reportTopRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 100);
  }, []);

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Input & Camera Card */}
      <section className="overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-sm dark:border-[#24322E] dark:bg-[#17201E]">
        <div className="border-b border-[#EAE2D2] bg-[#FAF5E9] px-6 py-6 sm:px-8 dark:border-[#26322D] dark:bg-[#1C2521]">
          <p className="text-xs font-semibold tracking-wide text-[#B35A14] dark:text-[#E2B459]">
            भारतीय सामुद्रिक शास्त्र · AI हस्तरेखा दर्शन
          </p>
          <h2 className="font-display mt-1 text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
            हस्तरेखा AI — हाथ की फ़ोटो से पूरा भविष्य जानें
          </h2>
          <p className="storybook-prose-hi mt-2 max-w-[66ch] text-sm leading-relaxed text-[#4B5955] sm:text-[15px] dark:text-[#B8C4BF]">
            अपनी हथेली की साफ़ फ़ोटो गैलरी से चुनें या लाइव कैमरे से खींचें। AI पहचानेगा कि आपका{' '}
            <strong>बायाँ या दायाँ हाथ</strong> है, <strong>पुरुष या महिला</strong> का अनुमान लगाएगा और जीवन, मस्तिष्क, हृदय, भाग्य-सूर्य रेखा, विवाह-संतान, विदेश योग, विशेष चिह्न व सभी 6 पर्वतों का विस्तृत हिंदी विश्लेषण देगा।
          </p>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          {/* Hidden file pickers */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={captureInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#3B4945] dark:text-[#C5CFCC]">
                नाम (वैकल्पिक — रिपोर्ट को व्यक्तिगत बनाने के लिए)
              </span>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="उदाहरण: राहुल कुमार / प्रिया शर्मा"
                className="min-h-[44px] w-full rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-sm text-[#17211F] placeholder:text-[#8A9692] focus:border-[#1A4A43] focus:outline-none dark:border-[#2C3A35] dark:bg-[#111817] dark:text-[#F0ECE2] dark:focus:border-[#E2B459]"
              />
            </label>
          </div>

          {/* Photo upload & live camera buttons */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl border border-[#DFD6C3] bg-[#FAF8F2] px-4 text-sm font-semibold text-[#17211F] transition-colors hover:border-[#1A4A43] hover:bg-[#F2EDE1] cursor-pointer dark:border-[#2C3A35] dark:bg-[#111817] dark:text-[#EAE6DC] dark:hover:border-[#E2B459]"
            >
              <FolderOpen className="h-5 w-5 text-[#1A4A43] dark:text-[#E2B459]" />
              <span>फ़ोल्डर / गैलरी से फ़ोटो चुनें</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCamera}
              className="flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl border border-[#1A4A43] bg-[#1A4A43] px-4 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] cursor-pointer dark:border-[#E2B459] dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474]"
            >
              <Camera className="h-5 w-5" />
              <span>लाइव कैमरा से फ़ोटो लें</span>
            </button>
          </div>

          {/* Photo tips */}
          {!previewUrl && (
            <div className="rounded-2xl border border-[#EDE6D6] bg-[#FAF7F0] p-4 text-xs leading-relaxed text-[#52605C] dark:border-[#24322E] dark:bg-[#131B19] dark:text-[#A4B3AE]">
              <p className="font-semibold text-[#17211F] dark:text-[#EAE6DC]">
                सटीक परिणाम के लिए सुझाव:
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                <li>अच्छी दिन की रोशनी में हथेली खोलकर सीधी फ़ोटो लें ताकि बारीक रेखाएँ साफ़ दिखें।</li>
                <li>पूरा हाथ (कलाई से उंगलियों के सिरे तक) फ़्रेम में रखें।</li>
                <li>दायाँ/बायाँ हाथ सही पहचानने के लिए पिछला (rear) कैमरा उपयोग करें।</li>
              </ul>
            </div>
          )}

          {/* Selected image preview + Analyze CTA */}
          {previewUrl && (
            <div className="flex flex-col gap-4 rounded-2xl border border-[#DFD6C3] bg-[#FAF8F2] p-4 sm:flex-row sm:items-center dark:border-[#2C3A35] dark:bg-[#111817]">
              <img
                src={previewUrl}
                alt="चुनी गई हथेली की फ़ोटो"
                className="mx-auto h-48 w-44 shrink-0 rounded-xl border border-[#DFD6C3] object-cover sm:mx-0 dark:border-[#2C3A35]"
              />
              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    हथेली की फ़ोटो तैयार है
                  </p>
                  <p className="mt-0.5 text-xs text-[#5E6B67] dark:text-[#98A7A2]">
                    विश्लेषण में 5–12 सेकंड लग सकते हैं। यह सुविधा सक्रिय इंटरनेट पर काम करती है।
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {imageBase64 && (
                    <button
                      type="button"
                      onClick={() => void handleAnalyze()}
                      disabled={analyzing}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#C85A17] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#AE4D12] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
                    >
                      {analyzing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>हस्तरेखा पढ़ी जा रही है...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>हस्तरेखा से पूरा भविष्य जानें</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={analyzing}
                    className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[#DFD8C8] bg-white px-4 text-xs font-semibold text-[#3B4945] hover:bg-[#F3EFE6] cursor-pointer dark:border-[#2C3A35] dark:bg-[#17201E] dark:text-[#C5CFCC]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>नई फ़ोटो चुनें</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#E7B7B1] bg-[#FDF1EF] px-4 py-3 text-sm text-[#8F2A22] dark:border-[#5D2E29] dark:bg-[#2F1917] dark:text-[#F4A69E]">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}

          {/* Loading Explanation */}
          {analyzing && (
            <div className="rounded-2xl border border-[#E8D5B3] bg-[#FFF8EB] p-5 text-center dark:border-[#493A21] dark:bg-[#211C13]">
              <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#C85A17] dark:text-[#E2B459]" />
              <p className="mt-2.5 text-sm font-semibold text-[#4E3614] dark:text-[#F0DCAD]">
                सामुद्रिक शास्त्र AI आपकी हथेली का अध्ययन कर रहा है...
              </p>
              <p className="mt-1 text-xs text-[#7B5D32] dark:text-[#CBB58A]">
                दायाँ/बायाँ हाथ, पुरुष/महिला अनुमान, 4 प्रमुख रेखाएँ, विवाह व विदेश योग, विशेष चिह्न और 6 पर्वत देखे जा रहे हैं।
              </p>
            </div>
          )}
        </div>

        {/* Local History */}
        {history.length > 0 && (
          <div className="border-t border-[#EFE8DA] px-6 py-4 sm:px-8 dark:border-[#24322E]">
            <p className="mb-2.5 text-xs font-semibold text-[#55635F] dark:text-[#9EB0AA]">
              पिछली हस्तरेखा रिपोर्ट (इस फ़ोन पर सहेजी गई)
            </p>
            <div className="flex flex-wrap gap-2">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="inline-flex items-center overflow-hidden rounded-xl border border-[#DFD8C8] bg-[#FAF8F2] dark:border-[#2C3A35] dark:bg-[#111817]"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenHistory(entry)}
                    className="inline-flex min-h-[40px] items-center gap-2 px-2.5 text-xs font-medium text-[#17211F] hover:bg-black/5 cursor-pointer dark:text-[#EAE6DC] dark:hover:bg-white/5"
                  >
                    {entry.thumbnailDataUrl && (
                      <img
                        src={entry.thumbnailDataUrl}
                        alt=""
                        className="h-6 w-6 rounded object-cover"
                      />
                    )}
                    <span>
                      {entry.userName || 'हथेली'} · {entry.report.detectedHand.split(' ')[0]} ·{' '}
                      {entry.createdAt}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteHistory(entry.id)}
                    aria-label="रिपोर्ट हटाएँ"
                    className="flex min-h-[40px] items-center px-2 text-[#8E655F] hover:bg-red-50 hover:text-red-700 cursor-pointer dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Report Output */}
      {report && (
        <div ref={reportTopRef} className="space-y-6">
          {!report.isPalmImage ? (
            <section className="rounded-3xl border border-[#E7B7B1] bg-[#FDF1EF] p-6 dark:border-[#5D2E29] dark:bg-[#2F1917]">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-[#9A2E25] dark:text-[#F4978E]" />
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-semibold text-[#6E1F19] dark:text-[#F9C6C0]">
                    यह फ़ोटो स्पष्ट मानव हथेली की नहीं लग रही है
                  </h3>
                  <p className="text-sm leading-relaxed text-[#7F2D27] dark:text-[#F0BDB7]">
                    {report.imageQualityNote}
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#9A2E25] px-4 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Camera className="h-4 w-4" />
                    <span>हथेली की साफ़ फ़ोटो लें</span>
                  </button>
                </div>
              </div>
            </section>
          ) : (
            <>
              {/* Action Bar + Identity Detection Card */}
              <section className="overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-sm dark:border-[#24322E] dark:bg-[#17201E]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE2D2] bg-[#FAF5E9] px-6 py-4 dark:border-[#26322D] dark:bg-[#1C2521]">
                  <div>
                    <p className="text-xs font-semibold text-[#B35A14] dark:text-[#E2B459]">
                      ॥ श्री हस्तरेखा फलदेश ॥
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      {reportOwner ? `${reportOwner} का हस्तरेखा विश्लेषण` : 'आपका संपूर्ण हस्तरेखा विश्लेषण'}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleToggleSpeak}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#C85A17] text-white'
                          : 'border border-[#DFD6C3] bg-white text-[#17211F] hover:bg-[#F4EFE3] dark:border-[#2C3A35] dark:bg-[#17201E] dark:text-[#EAE6DC]'
                      }`}
                    >
                      {isSpeaking ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" />
                          <span>रोकें</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>सुनें</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFD6C3] bg-white px-3.5 text-xs font-semibold text-[#17211F] hover:bg-[#F4EFE3] cursor-pointer dark:border-[#2C3A35] dark:bg-[#17201E] dark:text-[#EAE6DC]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                          <span>कॉपी हुआ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>कॉपी</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShare()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-3.5 text-xs font-semibold text-white hover:bg-[#133833] cursor-pointer dark:bg-[#235F56]"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>शेयर करें</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPdfPreview(true)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D9822B] bg-[#FFF8EB] px-3.5 text-xs font-semibold text-[#A64B0F] hover:bg-[#FDEFD4] cursor-pointer dark:border-[#E2B459]/50 dark:bg-[#272015] dark:text-[#F1C974]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>PDF प्रीव्यू</span>
                    </button>
                    <button
                      type="button"
                      disabled={isExportingPdf}
                      onClick={() => void handleExportPdf('auto')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C85A17] px-3.5 text-xs font-semibold text-white hover:bg-[#AE4D12] cursor-pointer disabled:opacity-70 tabular-nums"
                    >
                      {isExportingPdf ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <FileDown className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isExportingPdf
                          ? pdfProgress
                            ? `PDF ${pdfProgress.done}/${pdfProgress.total}`
                            : 'तैयार हो रहा है...'
                          : 'PDF सेव करें'}
                      </span>
                    </button>
                  </div>
                </div>

                {readyPdf && (
                  <PdfReadyBar
                    pdf={readyPdf}
                    title={`${reportOwner ? `${reportOwner} की ` : ''}हस्तरेखा पत्रिका`}
                    onClose={() => setReadyPdf(null)}
                  />
                )}

                {pdfNotice && !readyPdf && (
                  <div className="border-b border-[#EFE2C6] bg-[#FFF8E6] px-6 py-2.5 text-xs font-medium text-[#7C4710] dark:border-[#3D311E] dark:bg-[#211B11] dark:text-[#F1C974]">
                    {pdfNotice}
                  </div>
                )}

                {/* Detected Hand + Gender + Element Grid */}
                <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
                  <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F2] p-4 dark:border-[#2C3A35] dark:bg-[#111817]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                      <Hand className="h-4 w-4" />
                      <span>कौन सा हाथ है?</span>
                    </div>
                    <p className="font-display mt-1.5 text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      {report.detectedHand}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4F5D59] dark:text-[#B4C1BC]">
                      {report.handSideExplanation}
                    </p>
                    <p className="mt-2 rounded-lg bg-[#EFE8DA] px-2.5 py-1.5 text-[11px] leading-snug text-[#4E3B1C] dark:bg-[#1E2723] dark:text-[#DDD1B3]">
                      {report.dominantNote}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F2] p-4 dark:border-[#2C3A35] dark:bg-[#111817]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                      <UserCheck className="h-4 w-4" />
                      <span>पुरुष / महिला अनुमान</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <p className="font-display text-xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.estimatedGender}
                      </p>
                      <span className="rounded-md bg-[#EAE2D2] px-2 py-0.5 text-[11px] font-semibold text-[#5E4A22] dark:bg-[#24312D] dark:text-[#E2B459]">
                        संभावना: {report.genderConfidence}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4F5D59] dark:text-[#B4C1BC]">
                      {report.genderBasis}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F2] p-4 dark:border-[#2C3A35] dark:bg-[#111817]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                      <Compass className="h-4 w-4" />
                      <span>हथेली प्रकार व फ़ोटो स्पष्टता</span>
                    </div>
                    <p className="font-display mt-1.5 text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      {report.palmElement}
                    </p>
                    <p className="mt-1.5 text-xs font-semibold text-[#1A4A43] dark:text-[#86DFB2]">
                      फ़ोटो गुणवत्ता: {report.imageQuality}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#4F5D59] dark:text-[#B4C1BC]">
                      {report.imageQualityNote}
                    </p>
                  </div>
                </div>

                {/* Overall Future Summary + Life Vitality */}
                <div className="border-t border-[#EFE8DA] px-6 py-5 dark:border-[#24322E]">
                  <h4 className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    संपूर्ण भविष्य सार एवं जीवन ऊर्जा
                  </h4>
                  <p className="storybook-prose-hi mt-2 text-sm leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                    {report.overallSummary}
                  </p>
                  <div className="mt-3 rounded-xl border border-[#E5D7BA] bg-[#FAF4E7] p-3.5 text-sm leading-relaxed text-[#4C3817] dark:border-[#3E3524] dark:bg-[#1E1C16] dark:text-[#E5D5B4]">
                    <span className="font-semibold">ऊर्जा एवं जीवन काल संकेत: </span>
                    {report.estimatedLifeVitality}
                  </div>

                  {/* Future Timeline */}
                  {report.futureTimeline.length > 0 && (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {report.futureTimeline.map((phase, idx) => (
                        <div
                          key={`${phase.period}-${idx}`}
                          className="rounded-2xl border border-[#E5DEC9] bg-white p-4 dark:border-[#2C3A35] dark:bg-[#111817]"
                        >
                          <p className="text-xs font-semibold text-[#C85A17] dark:text-[#E2B459]">
                            {phase.period}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                            {phase.focus}
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#4B5955] dark:text-[#B4C1BC]">
                            {phase.prediction}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* Section 1: 4 Major Lines */}
              <section className="space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  1. जीवन के मुख्य पहलू (प्रमुख रेखाएँ)
                </h3>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <LineDetailCard
                    reading={report.majorLines.lifeLine}
                    icon={<Heart className="h-5 w-5 text-[#1A5D3A] dark:text-[#7CE0A6]" />}
                    accentColor="bg-[#E6F4EC] dark:bg-[#173626]"
                  />
                  <LineDetailCard
                    reading={report.majorLines.headLine}
                    icon={<Brain className="h-5 w-5 text-[#1D4ED8] dark:text-[#93C5FD]" />}
                    accentColor="bg-[#E8F0FE] dark:bg-[#1B2B46]"
                  />
                  <LineDetailCard
                    reading={report.majorLines.heartLine}
                    icon={<Heart className="h-5 w-5 text-[#B42318] dark:text-[#FDA29B]" />}
                    accentColor="bg-[#FEECEB] dark:bg-[#3A1E1B]"
                  />
                  <LineDetailCard
                    reading={report.majorLines.fateAndSunLine}
                    icon={<Briefcase className="h-5 w-5 text-[#9A5B0A] dark:text-[#F3C969]" />}
                    accentColor="bg-[#FEF5E2] dark:bg-[#362814]"
                  />
                </div>
              </section>

              {/* Section 2: Special Lines & Signs */}
              <section className="space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  2. अन्य विशेष रेखाएँ और चिह्न
                </h3>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <LineDetailCard
                    reading={report.specialLines.marriageAndChildren}
                    icon={<Users className="h-5 w-5 text-[#9D174D] dark:text-[#F9A8D4]" />}
                    accentColor="bg-[#FCE7F3] dark:bg-[#3B1B2E]"
                  />
                  <LineDetailCard
                    reading={report.specialLines.travelAndForeign}
                    icon={<Plane className="h-5 w-5 text-[#0E7490] dark:text-[#67E8F9]" />}
                    accentColor="bg-[#E0F2FE] dark:bg-[#14303B]"
                  />
                </div>

                {report.specialLines.specialSigns.length > 0 && (
                  <div className="rounded-3xl border border-[#E5DEC9] bg-[#FFFDF8] p-5 sm:p-6 dark:border-[#24322E] dark:bg-[#17201E]">
                    <h4 className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      हथेली के विशेष चिह्न (त्रिभुज, क्रॉस, द्वीप, मछली आदि)
                    </h4>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {report.specialLines.specialSigns.map((sign, idx) => (
                        <div
                          key={`${sign.signName}-${idx}`}
                          className="rounded-2xl border border-[#ECE4D4] bg-[#FAF8F2] p-4 dark:border-[#2C3A35] dark:bg-[#111817]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                              {sign.signName}
                            </p>
                            <span
                              className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${signNatureClasses(sign.nature)}`}
                            >
                              {sign.nature}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] font-medium text-[#7B6947] dark:text-[#D5BC8A]">
                            स्थान: {sign.location}
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#43514D] dark:text-[#B9C5C1]">
                            {sign.meaning}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Section 3: Mounts & Hand Shape */}
              <section className="space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  3. पर्वत (Mounts) और उंगलियों की बनावट
                </h3>

                <div className="rounded-3xl border border-[#E5DEC9] bg-[#FFFDF8] p-5 sm:p-6 dark:border-[#24322E] dark:bg-[#17201E]">
                  <div className="mb-4 flex items-center gap-2">
                    <Mountain className="h-5 w-5 text-[#1A4A43] dark:text-[#E2B459]" />
                    <h4 className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      ग्रहों का प्रभाव — सभी 6 प्रमुख पर्वत
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {report.mounts.map((m, idx) => (
                      <div
                        key={`${m.mountName}-${idx}`}
                        className="rounded-2xl border border-[#ECE4D4] bg-[#FAF8F2] p-4 dark:border-[#2C3A35] dark:bg-[#111817]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                              {m.mountName}
                            </p>
                            <p className="text-[11px] text-[#6B7773] dark:text-[#98A7A2]">
                              ग्रह: {m.planet}
                            </p>
                          </div>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${mountProminenceClasses(m.prominence)}`}
                          >
                            {m.prominence}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#43514D] dark:text-[#B9C5C1]">
                          {m.meaning}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hand shape, fingers, thumb, personality */}
                <div className="rounded-3xl border border-[#E5DEC9] bg-[#FFFDF8] p-5 sm:p-6 dark:border-[#24322E] dark:bg-[#17201E]">
                  <h4 className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    स्वभाव और व्यक्तित्व (हथेली, उंगलियाँ और अंगूठा)
                  </h4>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-2xl bg-[#FAF8F2] p-4 dark:bg-[#111817]">
                      <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                        हथेली का आकार और रंग
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                        {report.handAndFingersProfile.palmShapeAndColor}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FAF8F2] p-4 dark:bg-[#111817]">
                      <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                        उंगलियों की लंबाई व बनावट
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                        {report.handAndFingersProfile.fingersLengthAndShape}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FAF8F2] p-4 dark:bg-[#111817]">
                      <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                        अंगूठा और इच्छाशक्ति
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                        {report.handAndFingersProfile.thumbAndWillpower}
                      </p>
                    </div>
                  </div>
                  <p className="storybook-prose-hi mt-4 text-sm leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                    <span className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      व्यक्तित्व सारांश:{' '}
                    </span>
                    {report.handAndFingersProfile.personalitySummary}
                  </p>
                </div>
              </section>

              {/* Lucky Points & Remedies */}
              <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-3xl border border-[#E5DEC9] bg-[#FFFDF8] p-5 sm:p-6 dark:border-[#24322E] dark:bg-[#17201E]">
                  <h4 className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                    हस्तरेखा अनुसार शुभ तत्व
                  </h4>
                  <dl className="mt-3 divide-y divide-[#EFE8DA] text-sm dark:divide-[#26322D]">
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B67] dark:text-[#98A7A2]">शुभ रंग</dt>
                      <dd className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.luckyPoints.luckyColor}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B67] dark:text-[#98A7A2]">शुभ वार</dt>
                      <dd className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.luckyPoints.luckyDay}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B67] dark:text-[#98A7A2]">शुभ अंक</dt>
                      <dd className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.luckyPoints.luckyNumber}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B67] dark:text-[#98A7A2]">शुभ दिशा</dt>
                      <dd className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.luckyPoints.luckyDirection}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B67] dark:text-[#98A7A2]">अनुकूल ग्रह</dt>
                      <dd className="font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                        {report.luckyPoints.friendlyPlanet}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-3xl border border-[#E5DEC9] bg-[#FFFDF8] p-5 sm:p-6 dark:border-[#24322E] dark:bg-[#17201E]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-[#1A4A43] dark:text-[#E2B459]" />
                    <h4 className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      सरल सामुद्रिक उपाय एवं सुझाव
                    </h4>
                  </div>
                  <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                    {report.remedies.map((item, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FAF2E1] text-xs font-semibold text-[#8C5A1E] dark:bg-[#2B261A] dark:text-[#E2B459]">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>

              {/* Respectful disclaimer */}
              <p className="rounded-2xl border border-[#EAE2D2] bg-[#FAF8F2] px-4 py-3 text-center text-xs leading-relaxed text-[#5E6B67] dark:border-[#24322E] dark:bg-[#141C1A] dark:text-[#98A7A2]">
                {report.disclaimer}
              </p>
            </>
          )}
        </div>
      )}
      {/* Professional Full-Screen Palm Scanner Camera Modal */}
      {cameraOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex flex-col bg-[#050807] text-white select-none"
            role="dialog"
            aria-modal="true"
            aria-label="हस्तरेखा लाइव कैमरा स्कैनर"
          >
            {/* Top Controls Bar */}
            <header className="relative z-20 flex items-center justify-between gap-3 bg-gradient-to-b from-black/85 via-black/55 to-transparent px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3 sm:px-6">
              <button
                type="button"
                onClick={handleCloseCamera}
                aria-label="कैमरा बंद करें"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition active:scale-95 hover:bg-white/25 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="min-w-0 text-center">
                <p className="truncate text-sm font-semibold tracking-wide text-white">
                  हस्तरेखा स्कैनर
                </p>
                <p className="text-[11px] font-medium text-[#E2B459]">
                  {facingMode === 'environment' ? 'पिछला कैमरा (Rear)' : 'सामने का कैमरा (Front)'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleToggleTorch()}
                aria-label={torchOn ? 'टॉर्च बंद करें' : 'टॉर्च चालू करें'}
                title={
                  torchSupported
                    ? torchOn
                      ? 'टॉर्च बंद करें'
                      : 'टॉर्च चालू करें'
                    : 'टॉर्च जांचें / चालू करें'
                }
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full backdrop-blur-md transition active:scale-95 cursor-pointer ${
                  torchOn
                    ? 'bg-[#E2B459] text-[#101615] shadow-[0_0_22px_rgba(226,180,89,0.6)]'
                    : torchSupported
                      ? 'bg-white/18 text-white hover:bg-white/28'
                      : 'bg-white/10 text-white/65 hover:bg-white/20'
                }`}
              >
                {torchOn ? (
                  <Flashlight className="h-5 w-5" />
                ) : (
                  <FlashlightOff className="h-5 w-5" />
                )}
              </button>
            </header>

            {/* Full-screen Live Viewfinder */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
              {cameraError ? (
                <div className="mx-5 w-full max-w-sm space-y-4 rounded-3xl border border-[#E2B459]/35 bg-[#121917] p-6 text-center shadow-2xl">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E2B459]/15 text-[#E2B459]">
                    <Camera className="h-6 w-6" />
                  </div>
                  <p className="text-sm leading-relaxed text-[#EDE6D6]">{cameraError}</p>
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                    <button
                      type="button"
                      onClick={() => captureInputRef.current?.click()}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#E2B459] px-4 text-xs font-bold text-[#101615] cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                      <span>फ़ोन कैमरा खोलें</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleCloseCamera();
                        fileInputRef.current?.click();
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white/15 px-4 text-xs font-semibold text-white cursor-pointer"
                    >
                      <FolderOpen className="h-4 w-4" />
                      <span>गैलरी से चुनें</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className={`h-full w-full object-cover ${
                      facingMode === 'user' ? 'scale-x-[-1]' : ''
                    }`}
                  />

                  {/* Palm Scanner Frame + SVG Hand Silhouette Guide */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6">
                    <div className="relative flex aspect-[3/4] w-full max-w-[330px] items-center justify-center">
                      {/* Soft outer dimming veil framed by 4 crisp amber corners */}
                      <div className="absolute inset-0 rounded-[28px] shadow-[0_0_0_9999px_rgba(0,0,0,0.42)]" />

                      {/* 4 amber corner scan brackets */}
                      <span className="absolute top-0 left-0 h-9 w-9 rounded-tl-[24px] border-t-[3.5px] border-l-[3.5px] border-[#E2B459]" />
                      <span className="absolute top-0 right-0 h-9 w-9 rounded-tr-[24px] border-t-[3.5px] border-r-[3.5px] border-[#E2B459]" />
                      <span className="absolute bottom-0 left-0 h-9 w-9 rounded-bl-[24px] border-b-[3.5px] border-l-[3.5px] border-[#E2B459]" />
                      <span className="absolute right-0 bottom-0 h-9 w-9 rounded-br-[24px] border-r-[3.5px] border-b-[3.5px] border-[#E2B459]" />

                      {/* Translucent SVG palm outline guide */}
                      <svg
                        viewBox="0 0 240 320"
                        className="h-[88%] w-[88%] opacity-75 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M78 292 L72 222 C54 206 34 186 24 166 C18 154 28 142 40 148 C50 153 58 164 68 175 L64 90 C63 76 83 74 86 89 L92 146 L94 46 C94 31 116 30 118 46 L118 140 L126 38 C127 23 149 23 150 39 L146 142 L158 58 C160 44 180 46 179 61 L168 168 L184 94 C188 80 208 85 204 100 L182 214 C178 238 168 262 162 292"
                          stroke="#F6D98B"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="7 5"
                        />
                        {/* Subtle palm crease alignment hints */}
                        <path
                          d="M92 210 C112 204 134 216 144 252"
                          stroke="#E2B459"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          opacity="0.45"
                        />
                        <path
                          d="M92 206 C116 196 142 198 162 208"
                          stroke="#E2B459"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          opacity="0.45"
                        />
                        <path
                          d="M168 182 C148 176 122 178 100 190"
                          stroke="#E2B459"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          opacity="0.45"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Top guidance pill */}
                  <div className="pointer-events-none absolute top-3 left-1/2 z-10 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col items-center gap-2">
                    <div className="rounded-full bg-black/55 px-4 py-1.5 text-center text-xs font-medium text-[#F5ECD4] backdrop-blur-md">
                      {torchOn
                        ? 'टॉर्च चालू है · हथेली स्थिर रखें'
                        : 'हथेली को सीधी रेखा में रखकर फ़ोटो लें'}
                    </div>
                    {torchMessage && (
                      <div className="rounded-full bg-[#1C2421]/90 px-3.5 py-1 text-[11px] font-semibold text-[#F1C974] shadow-lg backdrop-blur-md">
                        {torchMessage}
                      </div>
                    )}
                  </div>

                  {/* Shutter flash animation */}
                  {shutterFlash && (
                    <div className="pointer-events-none absolute inset-0 z-30 bg-white/85 transition-opacity duration-150" />
                  )}

                  {/* Camera initializing overlay */}
                  {!cameraReady && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2.5 bg-black/75 text-sm text-[#F5ECD4]">
                      <Loader2 className="h-7 w-7 animate-spin text-[#E2B459]" />
                      <span>कैमरा शुरू हो रहा है...</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Bottom Thumb-Friendly Control Dock */}
            <footer className="relative z-20 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <div className="mx-auto flex max-w-sm items-center justify-between">
                {/* Gallery shortcut */}
                <button
                  type="button"
                  onClick={() => {
                    handleCloseCamera();
                    fileInputRef.current?.click();
                  }}
                  className="flex min-w-[68px] flex-col items-center gap-1.5 text-white/90 transition active:scale-95 hover:text-white cursor-pointer"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
                    <FolderOpen className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-medium">गैलरी</span>
                </button>

                {/* Big Round Pro Shutter Button */}
                <button
                  type="button"
                  onClick={() => void handleCapturePhoto()}
                  disabled={!cameraReady || Boolean(cameraError)}
                  aria-label="फ़ोटो खींचें"
                  className="group relative flex h-[80px] w-[80px] items-center justify-center rounded-full border-[4px] border-white/95 p-1 shadow-[0_0_24px_rgba(0,0,0,0.65)] transition active:scale-90 disabled:opacity-45 cursor-pointer"
                >
                  <span className="h-full w-full rounded-full bg-[#FFFDF8] transition group-hover:bg-[#F3E2B5]" />
                </button>

                {/* Flip Camera Button */}
                <button
                  type="button"
                  onClick={handleFlipCamera}
                  className="flex min-w-[68px] flex-col items-center gap-1.5 text-white/90 transition active:scale-95 hover:text-white cursor-pointer"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
                    <SwitchCamera className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-medium">बदलें</span>
                </button>
              </div>
            </footer>
          </div>,
          document.body
        )}

      {/* Hast Rekha Patrika 7-Page PDF Preview Modal (Matches Janam Kundli style) */}
      {showPdfPreview &&
        report?.isPalmImage &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6"
            onClick={() => setShowPdfPreview(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Hast Rekha PDF Preview"
          >
            <div
              className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#EAE2D2] bg-[#F5820D] px-5 py-3.5 text-white">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">
                    ॥ श्री गणेशाय नमः ॥ — संपूर्ण हस्तरेखा पत्रिका प्रीव्यू
                  </p>
                  <p className="truncate text-[11px] text-[#FFF4D6]">
                    सभी 7 पृष्ठ · पूरा हस्तरेखा फलदेश शामिल
                    {reportOwner ? ` (${reportOwner})` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={isExportingPdf || !pdfPreviewHtml}
                    onClick={() => void handleExportPdf('download')}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-[#C95B14] cursor-pointer disabled:opacity-65 tabular-nums"
                  >
                    {isExportingPdf ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileDown className="h-4 w-4" />
                    )}
                    <span>
                      {isExportingPdf
                        ? pdfProgress
                          ? `${pdfProgress.done}/${pdfProgress.total}`
                          : 'तैयार...'
                        : 'PDF डाउनलोड'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={isExportingPdf || !pdfPreviewHtml}
                    onClick={() => void handleExportPdf('print')}
                    aria-label="प्रिंट करें"
                    className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white/15 px-3 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer disabled:opacity-50"
                  >
                    <Printer className="h-4 w-4" />
                    <span>प्रिंट</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPdfPreview(false)}
                    aria-label="बंद करें"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              {readyPdf && (
                <PdfReadyBar
                  pdf={readyPdf}
                  title={`${reportOwner ? `${reportOwner} की ` : ''}हस्तरेखा पत्रिका`}
                  onClose={() => setReadyPdf(null)}
                  compact
                />
              )}
              {pdfPreviewHtml ? (
                <iframe
                  ref={previewIframeRef}
                  title="Hast Rekha Patrika PDF Preview"
                  srcDoc={pdfPreviewHtml}
                  className="h-full w-full flex-1 bg-[#FFFBF0]"
                />
              ) : (
                <div className="flex flex-1 items-center justify-center gap-2 text-sm font-medium text-[#7C4710]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>पत्रिका तैयार हो रही है...</span>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
