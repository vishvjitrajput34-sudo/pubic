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

const optimizedImageCache = new Map<string, string>();
let activePrintIframe: HTMLIFrameElement | null = null;
let activeCleanupTimer: number | null = null;

/**
 * Downscales large images once in memory to compact JPEG data URLs so exported
 * PDFs stay crisp, lightweight (<500 KB), and open instantaneously on mobile.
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
 * (avoiding giant srcdoc attribute escaping) and triggers crisp vector Save-as-PDF.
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
