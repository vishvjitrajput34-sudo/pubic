import {isNativePlatform, saveAndShareBlobNative} from './nativeBridge';

export const GANESH_COVER_PATH = '/src/assets/images/shri_ganesh_cover_1798491906748.jpg';
export const DEVELOPER_PHOTO_PATH =
  '/assets/aistudio/WhatsApp_Image_2026-12-27_at_1.14.50_AM_f3d7fcaf.jpeg';

/**
 * Matches index.html's exact Google Fonts URL so preview/print iframes
 * hit the warm browser HTTP cache instead of downloading Devanagari fonts twice.
 */
export const SHARED_GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,400&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

export const resolveAssetSrc = (assetPath: string): string => {
  if (/^(data:|blob:|https?:)/i.test(assetPath)) return assetPath;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${assetPath}`;
  }
  return assetPath;
};

export interface GeneratedPdfResult {
  blob: Blob;
  url: string;
  fileName: string;
  sizeLabel: string;
  pageCount: number;
}

export type PdfExportMode = 'auto' | 'download' | 'print';

export interface PdfExportOptions {
  onProgress?: (done: number, total: number) => void;
  onReady?: (pdf: GeneratedPdfResult) => void;
  mode?: PdfExportMode;
}

const optimizedImageCache = new Map<string, string>();
let activePrintIframe: HTMLIFrameElement | null = null;
let activeCleanupTimer: number | null = null;

/**
 * Detects phones, tablets, WebViews, and installed PWAs/TWAs where
 * iframe.contentWindow.print() is ignored, blank, or unsupported.
 */
export const isMobileOrStandaloneApp = (): boolean => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const mobileUa = /Android|iPhone|iPad|iPod|Mobile|wv|WebView|SamsungBrowser|OPR|UCBrowser/i.test(
    ua
  );
  const touchMac = /Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1;
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    Boolean((navigator as Navigator & {standalone?: boolean}).standalone);
  const narrowScreen = window.innerWidth > 0 && window.innerWidth <= 900;
  return mobileUa || touchMac || standalone || narrowScreen;
};

export const sanitizePdfFileName = (rawName: string, fallback: string): string => {
  const cleaned = (rawName || '')
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 48);
  const base = cleaned || fallback;
  return `${base}.pdf`;
};

export const formatPdfSize = (bytes: number): string => {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

/**
 * Downscales large images once in memory to compact JPEG data URLs so exported
 * PDFs stay crisp, lightweight, and open instantaneously on mobile.
 */
export const downscaleImageForPdf = (
  rawSrc: string,
  maxDim: number,
  quality = 0.78
): Promise<string> => {
  if (typeof document === 'undefined' || !rawSrc) {
    return Promise.resolve(rawSrc);
  }
  const cacheKey = `${maxDim}:${quality}:${rawSrc.slice(0, 96)}:${rawSrc.length}`;
  const cached = optimizedImageCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  const resolved = resolveAssetSrc(rawSrc);

  return new Promise<string>((resolve) => {
    let settled = false;
    const finish = (result: string) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const timeoutId = window.setTimeout(() => finish(resolved), 2500);
    const img = new Image();
    if (!/^data:/i.test(resolved)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      window.clearTimeout(timeoutId);
      try {
        const nw = img.naturalWidth || img.width;
        const nh = img.naturalHeight || img.height;
        if (!nw || !nh) {
          finish(resolved);
          return;
        }
        const scale = Math.min(1, maxDim / Math.max(nw, nh));
        const targetW = Math.max(1, Math.round(nw * scale));
        const targetH = Math.max(1, Math.round(nh * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(resolved);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (optimizedImageCache.size > 24) {
          optimizedImageCache.clear();
        }
        optimizedImageCache.set(cacheKey, dataUrl);
        finish(dataUrl);
      } catch {
        finish(resolved);
      }
    };
    img.onerror = () => {
      window.clearTimeout(timeoutId);
      finish(resolved);
    };
    img.src = resolved;
  });
};

export interface OptimizedPdfAssets {
  ganeshSrc: string;
  devPhotoSrc: string;
  palmPhotoSrc?: string | null;
}

export const getOptimizedPdfAssets = async (
  palmPhotoUrl?: string | null
): Promise<OptimizedPdfAssets> => {
  const [ganeshSrc, devPhotoSrc, palmPhotoSrc] = await Promise.all([
    downscaleImageForPdf(GANESH_COVER_PATH, 420, 0.78),
    downscaleImageForPdf(DEVELOPER_PHOTO_PATH, 260, 0.78),
    palmPhotoUrl ? downscaleImageForPdf(palmPhotoUrl, 340, 0.76) : Promise.resolve(palmPhotoUrl),
  ]);
  return {ganeshSrc, devPhotoSrc, palmPhotoSrc};
};

const waitForImages = (doc: Document): Promise<void> => {
  const imgs = Array.from(doc.querySelectorAll('img'));
  if (imgs.length === 0) return Promise.resolve();
  return Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), {once: true});
        img.addEventListener('error', () => resolve(), {once: true});
      });
    })
  ).then(() => undefined);
};

const waitWithTimeout = (promise: Promise<unknown>, ms: number): Promise<void> =>
  new Promise((resolve) => {
    const t = window.setTimeout(resolve, ms);
    void promise.then(
      () => {
        window.clearTimeout(t);
        resolve();
      },
      () => {
        window.clearTimeout(t);
        resolve();
      }
    );
  });

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });

const cleanupActiveIframe = () => {
  if (activeCleanupTimer !== null) {
    window.clearTimeout(activeCleanupTimer);
    activeCleanupTimer = null;
  }
  if (activePrintIframe && activePrintIframe.parentNode) {
    activePrintIframe.parentNode.removeChild(activePrintIframe);
  }
  activePrintIframe = null;
};

/**
 * Generates a real, downloadable A4 PDF Blob directly inside the browser
 * (lazy-loading jsPDF + html2canvas on demand). Works reliably on Android Chrome,
 * installed PWAs, TWAs, WebViews, iOS Safari, and Desktop without window.print().
 */
export const generatePdfBlobFromHtml = async (
  html: string,
  onProgress?: (done: number, total: number) => void
): Promise<{blob: Blob; pageCount: number}> => {
  if (typeof document === 'undefined') {
    throw new Error('Document unavailable');
  }

  const [{jsPDF}, html2canvasModule] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);
  const html2canvas = html2canvasModule.default;

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.left = '-10000px';
  iframe.style.top = '0';
  iframe.style.width = '794px';
  iframe.style.height = '1123px';
  iframe.style.border = '0';
  iframe.style.pointerEvents = 'none';
  iframe.style.background = '#FFFFFF';
  document.body.appendChild(iframe);

  try {
    const win = iframe.contentWindow;
    const doc = win?.document;
    if (!win || !doc) {
      throw new Error('Could not initialize PDF renderer');
    }

    doc.open();
    doc.write(html);
    doc.close();

    // Force exact A4 pixel geometry, strip shadows/margins, and reset letter-spacing
    // so Chromium Canvas2D HarfBuzz shapes Hindi Devanagari matras cleanly.
    const override = doc.createElement('style');
    override.textContent = `
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        width: 794px !important;
        background: #FFFFFF !important;
      }
      .sheet {
        width: 794px !important;
        min-height: 1122px !important;
        margin: 0 !important;
        box-shadow: none !important;
        page-break-after: auto !important;
        break-after: auto !important;
      }
      * {
        letter-spacing: 0px !important;
      }
    `;
    doc.head?.appendChild(override);

    const fontDoc = doc as Document & {fonts?: {ready?: Promise<unknown>}};
    const waitTasks: Promise<unknown>[] = [waitForImages(doc)];
    if (navigator.onLine && fontDoc.fonts?.ready) {
      waitTasks.push(fontDoc.fonts.ready);
    }
    await waitWithTimeout(Promise.all(waitTasks), 2200);
    await nextFrame();

    const sheets = Array.from(doc.querySelectorAll('.sheet')) as HTMLElement[];
    if (sheets.length === 0) {
      throw new Error('No PDF pages found');
    }

    const A4_W_MM = 210;
    const A4_H_MM = 297;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    // Use moderate scale on mobile to keep RAM safe and PDF size compact.
    const renderScale = isMobileOrStandaloneApp() ? 1.4 : 1.5;

    for (let i = 0; i < sheets.length; i++) {
      onProgress?.(i + 1, sheets.length);
      const sheet = sheets[i];
      const captureH = Math.max(1122, Math.ceil(sheet.scrollHeight));
      iframe.style.height = `${captureH}px`;

      const canvas = await html2canvas(sheet, {
        scale: renderScale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#FFFFFF',
        width: 794,
        height: captureH,
        windowWidth: 794,
        windowHeight: captureH,
        logging: false,
        scrollX: 0,
        scrollY: 0,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.8);
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }

      // Preserve aspect ratio if any sheet slightly exceeds standard A4 height.
      const imgAspect = canvas.height / Math.max(1, canvas.width);
      let drawW = A4_W_MM;
      let drawH = drawW * imgAspect;
      if (drawH > A4_H_MM) {
        drawH = A4_H_MM;
        drawW = drawH / imgAspect;
      }
      const offsetX = (A4_W_MM - drawW) / 2;
      pdf.addImage(imgData, 'JPEG', offsetX, 0, drawW, drawH, undefined, 'FAST');

      // Release backing buffer immediately to avoid Android WebView OOM on 17-page PDFs.
      canvas.width = 0;
      canvas.height = 0;

      // Yield a frame so mobile UI updates progress smoothly.
      await nextFrame();
    }

    const blob = pdf.output('blob');
    return {blob, pageCount: sheets.length};
  } finally {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }
};

/**
 * Triggers a native browser file download using a Blob URL without revoking
 * immediately (Android Download Manager reads blob URLs asynchronously).
 */
export const triggerPdfDownload = (blob: Blob, fileName: string): string => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
  }, 1500);
  return url;
};

/**
 * Shares a generated PDF file via the native Android/iOS share sheet so users
 * can open it in a PDF viewer, save to Drive/Files, or send on WhatsApp.
 */
export const sharePdfFile = async (
  blob: Blob,
  fileName: string,
  title: string
): Promise<'shared' | 'unsupported' | 'cancelled'> => {
  if (isNativePlatform()) {
    return saveAndShareBlobNative(blob, fileName, title);
  }
  if (typeof navigator === 'undefined' || !navigator.share) {
    return 'unsupported';
  }
  try {
    const file = new File([blob], fileName, {type: 'application/pdf'});
    if (navigator.canShare && !navigator.canShare({files: [file]})) {
      return 'unsupported';
    }
    await navigator.share({title, files: [file]});
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
};

export const exportHtmlAsPdfFile = async (
  html: string,
  fileName: string,
  onProgress?: (done: number, total: number) => void
): Promise<GeneratedPdfResult> => {
  const {blob, pageCount} = await generatePdfBlobFromHtml(html, onProgress);
  const url = triggerPdfDownload(blob, fileName);
  return {
    blob,
    url,
    fileName,
    sizeLabel: formatPdfSize(blob.size),
    pageCount,
  };
};

/**
 * Triggers the print dialog from an already-rendered iframe (such as the open
 * PDF preview modal) without building a duplicate DOM or re-decoding images.
 */
export const printIframeWindow = (
  win: Window,
  onAfterPrint?: () => void
): void => {
  const doc = win.document as Document & {fonts?: {ready?: Promise<unknown>}};
  const tasks: Promise<unknown>[] = [waitForImages(doc)];
  if (doc.fonts?.ready) {
    tasks.push(doc.fonts.ready);
  }
  void waitWithTimeout(Promise.all(tasks), 900).then(() => {
    window.requestAnimationFrame(() => {
      try {
        if (onAfterPrint) {
          win.addEventListener('afterprint', onAfterPrint, {once: true});
        }
        win.focus();
        win.print();
      } catch {
        onAfterPrint?.();
      }
    });
  });
};

export const printPreviewIframe = (iframe: HTMLIFrameElement | null): boolean => {
  const win = iframe?.contentWindow;
  if (!win) return false;
  printIframeWindow(win);
  return true;
};

/**
 * Writes HTML directly to a single reusable hidden iframe via document.write
 * (avoiding giant srcdoc attribute escaping) and triggers crisp vector Save-as-PDF
 * on desktop browsers.
 */
export const exportHtmlAsPdf = (html: string): void => {
  if (typeof document === 'undefined') return;
  cleanupActiveIframe();

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.left = '-10000px';
  iframe.style.top = '0';
  iframe.style.width = '794px';
  iframe.style.height = '1123px';
  iframe.style.border = '0';
  iframe.style.pointerEvents = 'none';

  document.body.appendChild(iframe);
  activePrintIframe = iframe;

  const win = iframe.contentWindow;
  const doc = win?.document;
  if (!win || !doc) {
    cleanupActiveIframe();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const startPrint = () => {
    if (activePrintIframe !== iframe) return;
    printIframeWindow(win, () => {
      window.setTimeout(() => {
        if (activePrintIframe === iframe) {
          cleanupActiveIframe();
        }
      }, 500);
    });
  };

  window.setTimeout(startPrint, 60);
  if (activeCleanupTimer !== null) {
    window.clearTimeout(activeCleanupTimer);
  }
  activeCleanupTimer = window.setTimeout(() => {
    if (activePrintIframe === iframe) {
      cleanupActiveIframe();
    }
  }, 60000);
};
