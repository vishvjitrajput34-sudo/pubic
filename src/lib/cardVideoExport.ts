/**
 * Records an animated HTMLCanvasElement into a downloadable WebM/MP4 video Blob
 * using native MediaRecorder + canvas.captureStream (supported on modern Android WebView & Chrome).
 */
export const supportsCanvasVideoExport = (): boolean => {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return false;
  const testCanvas = document.createElement('canvas');
  return typeof testCanvas.captureStream === 'function';
};

export const pickSupportedVideoMime = (): {mime: string; ext: 'mp4' | 'webm'} => {
  if (typeof MediaRecorder === 'undefined') return {mime: 'video/webm', ext: 'webm'};
  const candidates: Array<{mime: string; ext: 'mp4' | 'webm'}> = [
    {mime: 'video/mp4;codecs=avc1', ext: 'mp4'},
    {mime: 'video/mp4', ext: 'mp4'},
    {mime: 'video/webm;codecs=vp9', ext: 'webm'},
    {mime: 'video/webm;codecs=vp8', ext: 'webm'},
    {mime: 'video/webm', ext: 'webm'},
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mime)) return c;
  }
  return {mime: 'video/webm', ext: 'webm'};
};

export const recordAnimatedCardVideo = (
  canvas: HTMLCanvasElement,
  renderFrameAt: (timeSec: number) => void,
  durationSec = 4,
  fps = 30,
  onProgress?: (pct: number) => void
): Promise<{blob: Blob; ext: 'mp4' | 'webm'; mime: string}> =>
  new Promise((resolve, reject) => {
    if (!supportsCanvasVideoExport()) {
      reject(new Error('Video export is not supported on this device'));
      return;
    }

    const {mime, ext} = pickSupportedVideoMime();
    const stream = canvas.captureStream(fps);
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, {mimeType: mime, videoBitsPerSecond: 4_000_000});
    } catch {
      recorder = new MediaRecorder(stream);
    }

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onerror = () => reject(new Error('Video recording failed'));
    recorder.onstop = () => {
      const blob = new Blob(chunks, {type: mime});
      stream.getTracks().forEach((tr) => tr.stop());
      resolve({blob, ext, mime});
    };

    const startMs = performance.now();
    const totalMs = durationSec * 1000;
    recorder.start(100);

    const tick = (nowMs: number) => {
      const elapsed = nowMs - startMs;
      const tSec = elapsed / 1000;
      renderFrameAt(tSec);
      onProgress?.(Math.min(100, Math.round((elapsed / totalMs) * 100)));
      if (elapsed < totalMs) {
        window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          try {
            recorder.stop();
          } catch {
            reject(new Error('Could not finalize video'));
          }
        }, 120);
      }
    };

    window.requestAnimationFrame(tick);
  });
