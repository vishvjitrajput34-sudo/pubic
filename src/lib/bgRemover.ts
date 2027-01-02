export type BgRemoveMode = 'auto' | 'global' | 'white' | 'black' | 'green';

export interface BgRemoveOptions {
  mode: BgRemoveMode;
  tolerance: number; // 5..95
  feather: number; // 0..10
  targetColor?: [number, number, number]; // optional picked RGB
  contiguous?: boolean; // edge flood-fill vs global match
  maxDimension?: number; // keep processing fast on budget Android phones
}

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });

const colorDist = (
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number => {
  // Weighted Euclidean distance tuned for human perception
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  const rMean = (r1 + r2) * 0.5;
  return Math.sqrt(
    ((512 + rMean) * dr * dr) / 256 +
      4 * dg * dg +
      ((767 - rMean) * db * db) / 256
  );
};

/**
 * Automatically detects the dominant background color by sampling border pixels
 * in coarse quantized buckets.
 */
export const detectBorderBackgroundColor = (
  data: Uint8ClampedArray,
  w: number,
  h: number
): [number, number, number] => {
  const buckets = new Map<string, {count: number; r: number; g: number; b: number}>();
  const addPixel = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    if (data[i + 3] < 40) return;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${Math.round(r / 16)}-${Math.round(g / 16)}-${Math.round(b / 16)}`;
    const prev = buckets.get(key);
    if (prev) {
      prev.count += 1;
      prev.r += r;
      prev.g += g;
      prev.b += b;
    } else {
      buckets.set(key, {count: 1, r, g, b});
    }
  };

  const stepX = Math.max(1, Math.floor(w / 48));
  const stepY = Math.max(1, Math.floor(h / 48));
  for (let x = 0; x < w; x += stepX) {
    addPixel(x, 0);
    addPixel(x, 1);
    addPixel(x, h - 1);
    addPixel(x, Math.max(0, h - 2));
  }
  for (let y = 0; y < h; y += stepY) {
    addPixel(0, y);
    addPixel(1, y);
    addPixel(w - 1, y);
    addPixel(Math.max(0, w - 2), y);
  }

  let best: {count: number; r: number; g: number; b: number} | null = null;
  for (const entry of buckets.values()) {
    if (!best || entry.count > best.count) best = entry;
  }
  if (!best) return [255, 255, 255];
  return [
    Math.round(best.r / best.count),
    Math.round(best.g / best.count),
    Math.round(best.b / best.count),
  ];
};

const samplePaletteSeeds = (
  data: Uint8ClampedArray,
  w: number,
  h: number,
  primary: [number, number, number],
  maxDist: number
): Array<[number, number, number]> => {
  const seeds: Array<[number, number, number]> = [primary];
  const stepX = Math.max(1, Math.floor(w / 24));
  const stepY = Math.max(1, Math.floor(h / 24));

  const tryAdd = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    if (data[i + 3] < 40) return;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (colorDist(r, g, b, primary[0], primary[1], primary[2]) > maxDist * 1.15) return;
    const exists = seeds.some(
      (s) => colorDist(r, g, b, s[0], s[1], s[2]) < 18
    );
    if (!exists && seeds.length < 10) seeds.push([r, g, b]);
  };

  for (let x = 0; x < w; x += stepX) {
    tryAdd(x, 0);
    tryAdd(x, h - 1);
  }
  for (let y = 0; y < h; y += stepY) {
    tryAdd(0, y);
    tryAdd(w - 1, y);
  }
  return seeds;
};

/**
 * 100% offline client-side background remover using border-seeded perceptual flood-fill
 * with smooth alpha edge feathering. Fast on Android WebView (no WASM/network needed).
 */
export const removeBackgroundFromDataUrl = async (
  src: string,
  options: BgRemoveOptions
): Promise<{dataUrl: string; width: number; height: number; removedRatio: number}> => {
  const img = await loadImage(src);
  const maxDim = options.maxDimension ?? 768;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {dataUrl: src, width: w, height: h, removedRatio: 0};
  }
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Map tolerance (5..95) -> perceptual color distance (~28..260)
  const threshold = options.tolerance * 2.55 + 16;
  const softBand = Math.max(12, threshold * 0.28);

  let target: [number, number, number];
  if (options.mode === 'white') target = [255, 255, 255];
  else if (options.mode === 'black') target = [12, 12, 12];
  else if (options.mode === 'green') target = [24, 185, 58];
  else target = options.targetColor ?? detectBorderBackgroundColor(data, w, h);

  const useSeeds = options.mode === 'auto' && !options.targetColor;
  const seeds = useSeeds
    ? samplePaletteSeeds(data, w, h, target, threshold)
    : [target];

  const minSeedDist = (r: number, g: number, b: number): number => {
    if (options.mode === 'green') {
      // Enhanced green-screen chroma check
      const greenExcess = g - Math.max(r, b);
      if (greenExcess > Math.max(12, 95 - options.tolerance)) {
        return Math.max(0, 45 - greenExcess * 0.6);
      }
      return 999;
    }
    let best = 9999;
    for (let s = 0; s < seeds.length; s++) {
      const d = colorDist(r, g, b, seeds[s][0], seeds[s][1], seeds[s][2]);
      if (d < best) best = d;
    }
    return best;
  };

  const contiguous =
    options.contiguous !== undefined
      ? options.contiguous
      : options.mode === 'auto';

  const mask = new Uint8Array(w * h); // 0 = keep, 255 = remove, 1..254 = feathered edge
  let removedCount = 0;

  if (contiguous) {
    // Edge-seeded BFS flood fill so inner whites/eyes/clothes remain intact!
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const pushIfCandidate = (x: number, y: number) => {
      const idx = y * w + x;
      if (visited[idx]) return;
      const p = idx * 4;
      const d = minSeedDist(data[p], data[p + 1], data[p + 2]);
      if (d <= threshold + softBand) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      pushIfCandidate(x, 0);
      pushIfCandidate(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      pushIfCandidate(0, y);
      pushIfCandidate(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      const p = idx * 4;
      const d = minSeedDist(data[p], data[p + 1], data[p + 2]);

      if (d <= threshold) {
        mask[idx] = 255;
        removedCount += 1;
      } else {
        const ratio = (d - threshold) / softBand;
        mask[idx] = Math.round((1 - Math.min(1, ratio)) * 235);
      }

      // Only expand flood fill from strongly matched background pixels
      if (d <= threshold * 1.08) {
        const x = idx % w;
        const y = (idx - x) / w;
        if (x > 0) {
          const n = idx - 1;
          if (!visited[n]) {
            const np = n * 4;
            if (minSeedDist(data[np], data[np + 1], data[np + 2]) <= threshold + softBand) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
        }
        if (x < w - 1) {
          const n = idx + 1;
          if (!visited[n]) {
            const np = n * 4;
            if (minSeedDist(data[np], data[np + 1], data[np + 2]) <= threshold + softBand) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
        }
        if (y > 0) {
          const n = idx - w;
          if (!visited[n]) {
            const np = n * 4;
            if (minSeedDist(data[np], data[np + 1], data[np + 2]) <= threshold + softBand) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
        }
        if (y < h - 1) {
          const n = idx + w;
          if (!visited[n]) {
            const np = n * 4;
            if (minSeedDist(data[np], data[np + 1], data[np + 2]) <= threshold + softBand) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
        }
      }
    }
  } else {
    // Global color keying across entire image
    for (let idx = 0; idx < w * h; idx++) {
      const p = idx * 4;
      const d = minSeedDist(data[p], data[p + 1], data[p + 2]);
      if (d <= threshold) {
        mask[idx] = 255;
        removedCount += 1;
      } else if (d <= threshold + softBand) {
        const ratio = (d - threshold) / softBand;
        mask[idx] = Math.round((1 - ratio) * 235);
      }
    }
  }

  // Optional 1-pass soft box feathering along mask edges
  const featherPasses = Math.max(0, Math.min(4, Math.round(options.feather / 2)));
  let alphaMap = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    alphaMap[i] = 1 - mask[i] / 255;
  }

  for (let pass = 0; pass < featherPasses; pass++) {
    const next = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const curr = alphaMap[idx];
        // Only feather boundary pixels so interior stays sharp
        if (curr === 1 || curr === 0) {
          const l = x > 0 ? alphaMap[idx - 1] : curr;
          const r = x < w - 1 ? alphaMap[idx + 1] : curr;
          const u = y > 0 ? alphaMap[idx - w] : curr;
          const d = y < h - 1 ? alphaMap[idx + w] : curr;
          if (l === curr && r === curr && u === curr && d === curr) {
            next[idx] = curr;
            continue;
          }
          next[idx] = curr * 0.4 + (l + r + u + d) * 0.15;
        } else {
          const l = x > 0 ? alphaMap[idx - 1] : curr;
          const r = x < w - 1 ? alphaMap[idx + 1] : curr;
          const u = y > 0 ? alphaMap[idx - w] : curr;
          const d = y < h - 1 ? alphaMap[idx + w] : curr;
          next[idx] = curr * 0.36 + (l + r + u + d) * 0.16;
        }
      }
    }
    alphaMap = next;
  }

  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    const newAlpha = Math.round(data[p + 3] * alphaMap[i]);
    // Gentle despill for green-screen edges
    if (options.mode === 'green' && newAlpha > 0 && newAlpha < 250) {
      const avgRB = (data[p] + data[p + 2]) * 0.5;
      if (data[p + 1] > avgRB) {
        data[p + 1] = Math.round(avgRB * 0.75 + data[p + 1] * 0.25);
      }
    }
    data[p + 3] = newAlpha;
  }

  ctx.putImageData(imgData, 0, 0);
  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: w,
    height: h,
    removedRatio: removedCount / Math.max(1, w * h),
  };
};
