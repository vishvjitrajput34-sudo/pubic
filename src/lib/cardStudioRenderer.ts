import {getStudioFont, STUDIO_ASPECTS} from '../data/cardStudioData';
import type {CardBackgroundOption} from '../data/greetingTemplates';
import type {
  CardAnimationId,
  DrawStroke,
  EnhanceModeId,
  ImageLayer,
  ImageMaskId,
  LightFxId,
  StickerLayer,
  StudioDesignState,
  TextEffectId,
  TextLayer,
} from '../types/cardStudio';

const wrapLinesWithSpacing = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] => {
  const result: string[] = [];
  const paragraphs = text.split('\n');
  for (const raw of paragraphs) {
    const para = raw.trim();
    if (!para) {
      result.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        result.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) result.push(current);
  }
  return result;
};

const drawSpacedText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
  mode: 'fill' | 'stroke'
) => {
  // Use native letterSpacing when available (Chrome/Android WebView/Safari 17+)
  const c = ctx as CanvasRenderingContext2D & {letterSpacing?: string};
  const supportsSpacing = typeof c.letterSpacing === 'string';
  if (supportsSpacing) {
    c.letterSpacing = `${letterSpacing}px`;
  }
  if (mode === 'fill') ctx.fillText(text, x, y);
  else ctx.strokeText(text, x, y);
  if (supportsSpacing) {
    c.letterSpacing = '0px';
  }
};

const applyTextEffectAndDraw = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  effect: TextEffectId,
  effectColor: string,
  letterSpacing: number,
  fontSize: number
) => {
  ctx.save();
  if (effect === 'gold-foil') {
    const g = ctx.createLinearGradient(x - fontSize * 3, y, x + fontSize * 3, y + fontSize);
    g.addColorStop(0, '#B4791B');
    g.addColorStop(0.28, '#FCE8A4');
    g.addColorStop(0.5, '#D49A2A');
    g.addColorStop(0.75, '#FFF3C4');
    g.addColorStop(1, '#9E6514');
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = g;
    drawSpacedText(ctx, text, x, y, letterSpacing, 'fill');
    ctx.restore();
    return;
  }

  if (effect === 'outline') {
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, Math.round(fontSize * 0.14));
    ctx.strokeStyle = effectColor || '#0F172A';
    drawSpacedText(ctx, text, x, y, letterSpacing, 'stroke');
    ctx.fillStyle = color;
    drawSpacedText(ctx, text, x, y, letterSpacing, 'fill');
    ctx.restore();
    return;
  }

  if (effect === 'emboss') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    drawSpacedText(ctx, text, x + 3, y + 4, letterSpacing, 'fill');
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    drawSpacedText(ctx, text, x - 1.5, y - 1.5, letterSpacing, 'fill');
    ctx.fillStyle = color;
    drawSpacedText(ctx, text, x, y, letterSpacing, 'fill');
    ctx.restore();
    return;
  }

  if (effect === 'neon') {
    const glow = effectColor || '#22D3EE';
    ctx.shadowColor = glow;
    ctx.shadowBlur = Math.round(fontSize * 0.55);
    ctx.fillStyle = color;
    drawSpacedText(ctx, text, x, y, letterSpacing, 'fill');
    ctx.shadowBlur = Math.round(fontSize * 0.25);
    drawSpacedText(ctx, text, x, y, letterSpacing, 'fill');
    ctx.restore();
    return;
  }

  if (effect === 'glow') {
    ctx.shadowColor = effectColor || color;
    ctx.shadowBlur = Math.round(fontSize * 0.42);
    ctx.fillStyle = color;
    drawSpacedText(ctx, text, x, y, letterSpacing, 'fill');
    ctx.restore();
    return;
  }

  if (effect === 'shadow') {
    ctx.shadowColor = 'rgba(0,0,0,0.58)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = color;
    drawSpacedText(ctx, text, x, y, letterSpacing, 'fill');
    ctx.restore();
    return;
  }

  ctx.fillStyle = color;
  drawSpacedText(ctx, text, x, y, letterSpacing, 'fill');
  ctx.restore();
};

const drawMaskPath = (
  ctx: CanvasRenderingContext2D,
  mask: ImageMaskId,
  x: number,
  y: number,
  w: number,
  h: number
) => {
  ctx.beginPath();
  if (mask === 'circle') {
    const r = Math.min(w, h) / 2;
    ctx.arc(x + w / 2, y + h / 2, r, 0, Math.PI * 2);
  } else if (mask === 'oval') {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (mask === 'rounded') {
    ctx.roundRect(x, y, w, h, Math.min(w, h) * 0.16);
  } else if (mask === 'arch') {
    const r = w / 2;
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  } else if (mask === 'diamond') {
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w / 2, y + h);
    ctx.lineTo(x, y + h / 2);
    ctx.closePath();
  } else {
    ctx.rect(x, y, w, h);
  }
};

// Deterministic pseudo-random helper so particles don't jitter across frames
const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

const drawAnimatedOverlay = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  animation: CardAnimationId,
  t: number,
  intensity: number
) => {
  if (animation === 'none') return;
  ctx.save();
  const countFactor = Math.max(0.4, Math.min(1.6, intensity));

  if (animation === 'sparkle') {
    const n = Math.round(36 * countFactor);
    for (let i = 0; i < n; i++) {
      const px = hash(i * 3.1) * w;
      const py = hash(i * 7.3) * h;
      const phase = t * 2.2 + hash(i * 5.7) * Math.PI * 2;
      const pulse = Math.max(0, Math.sin(phase));
      const r = (4 + hash(i * 2.3) * 10) * (0.4 + pulse * 0.85);
      ctx.save();
      ctx.translate(px, py);
      ctx.globalAlpha = 0.25 + pulse * 0.72;
      ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : '#FFE8A3';
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2;
        ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        ctx.lineTo(Math.cos(ang + Math.PI / 4) * (r * 0.22), Math.sin(ang + Math.PI / 4) * (r * 0.22));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (animation === 'bokeh') {
    const n = Math.round(18 * countFactor);
    for (let i = 0; i < n; i++) {
      const bx = (hash(i * 2.1) * w + Math.sin(t * 0.5 + i) * 45 + w) % w;
      const by = (hash(i * 4.9) * h - (t * (18 + hash(i) * 20)) % (h + 240) + h + 240) % (h + 240) - 120;
      const r = 38 + hash(i * 6.3) * 90;
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, r);
      const hue = i % 3 === 0 ? '255,232,163' : i % 3 === 1 ? '255,255,255' : '167,243,208';
      g.addColorStop(0, `rgba(${hue},0.26)`);
      g.addColorStop(0.7, `rgba(${hue},0.08)`);
      g.addColorStop(1, `rgba(${hue},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (animation === 'petals') {
    const n = Math.round(28 * countFactor);
    const colors = ['#FDA4AF', '#FBCFE8', '#FDE68A', '#F9A8D4', '#FECDD3'];
    for (let i = 0; i < n; i++) {
      const speed = 75 + hash(i * 3.7) * 85;
      const x = (hash(i * 1.9) * w + Math.sin(t * 1.1 + i * 2) * 55 + w) % w;
      const y = ((hash(i * 5.1) * h + t * speed) % (h + 120)) - 60;
      const size = 10 + hash(i * 8.2) * 14;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * (0.9 + hash(i)) + i);
      ctx.globalAlpha = 0.65 + hash(i * 2.5) * 0.3;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (animation === 'confetti') {
    const n = Math.round(48 * countFactor);
    const colors = ['#FDE047', '#FB7185', '#34D399', '#60A5FA', '#F97316', '#E879F9'];
    for (let i = 0; i < n; i++) {
      const speed = 95 + hash(i * 4.1) * 110;
      const x = (hash(i * 2.7) * w + Math.sin(t * 1.6 + i) * 35 + w) % w;
      const y = ((hash(i * 6.7) * h + t * speed) % (h + 80)) - 40;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 3.1 + i * 1.3);
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.82;
      ctx.fillRect(-8, -4, 16, 8);
      ctx.restore();
    }
  } else if (animation === 'lanterns') {
    const n = Math.round(14 * countFactor);
    for (let i = 0; i < n; i++) {
      const speed = 42 + hash(i * 2.9) * 38;
      const x = (hash(i * 3.3) * w + Math.sin(t * 0.6 + i * 1.7) * 28 + w) % w;
      const y = h + 90 - ((hash(i * 7.1) * (h + 180) + t * speed) % (h + 180));
      const sz = 18 + hash(i * 5.2) * 20;
      const g = ctx.createRadialGradient(x, y, 2, x, y, sz * 2.2);
      g.addColorStop(0, 'rgba(255,214,102,0.52)');
      g.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, sz * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE39C';
      ctx.beginPath();
      ctx.roundRect(x - sz * 0.48, y - sz * 0.6, sz * 0.96, sz * 1.15, sz * 0.3);
      ctx.fill();
    }
  } else if (animation === 'stars') {
    const n = Math.round(52 * countFactor);
    for (let i = 0; i < n; i++) {
      const x = hash(i * 2.3) * w;
      const y = hash(i * 8.1) * h;
      const alpha = 0.25 + 0.75 * Math.abs(Math.sin(t * (1.5 + hash(i) * 2) + i));
      const r = 1.5 + hash(i * 3.9) * 3.2;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = i % 4 === 0 ? '#FFE8A3' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (animation === 'hearts') {
    const n = Math.round(18 * countFactor);
    for (let i = 0; i < n; i++) {
      const speed = 55 + hash(i * 2.2) * 45;
      const x = (hash(i * 4.4) * w + Math.sin(t * 1.2 + i) * 30 + w) % w;
      const y = h + 80 - ((hash(i * 5.8) * (h + 160) + t * speed) % (h + 160));
      const s = 10 + hash(i * 7.7) * 14;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = 0.55 + hash(i) * 0.35;
      ctx.fillStyle = i % 2 === 0 ? '#FB7185' : '#FDA4AF';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.5, -s * 1.1, s * 0.5, 0, s * 1.2);
      ctx.bezierCurveTo(s * 1.1, s * 0.5, s, -s * 0.5, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    }
  } else if (animation === 'rays') {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.12);
    ctx.rotate(t * 0.08);
    const rays = 14;
    for (let i = 0; i < rays; i++) {
      ctx.rotate((Math.PI * 2) / rays);
      const g = ctx.createLinearGradient(0, 0, 0, Math.max(w, h));
      g.addColorStop(0, `rgba(255,232,163,${0.14 * countFactor})`);
      g.addColorStop(1, 'rgba(255,232,163,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-42, Math.max(w, h));
      ctx.lineTo(42, Math.max(w, h));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (animation === 'snow') {
    const n = Math.round(54 * countFactor);
    for (let i = 0; i < n; i++) {
      const speed = 60 + hash(i * 3.1) * 75;
      const x = (hash(i * 1.7) * w + Math.sin(t * 0.8 + i) * 32 + w) % w;
      const y = ((hash(i * 6.1) * h + t * speed) % (h + 40)) - 20;
      const r = 2 + hash(i * 4.5) * 4.5;
      ctx.globalAlpha = 0.45 + hash(i * 2.1) * 0.5;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (animation === 'rain') {
    const n = Math.round(64 * countFactor);
    ctx.strokeStyle = 'rgba(224,242,254,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < n; i++) {
      const speed = 560 + hash(i * 2.9) * 320;
      const x = (hash(i * 3.3) * w - t * 65 + w * 2) % w;
      const y = ((hash(i * 5.7) * h + t * speed) % (h + 80)) - 40;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 10, y + 34);
      ctx.stroke();
    }
  }
  ctx.restore();
};

const drawSvgSticker = (
  ctx: CanvasRenderingContext2D,
  key: string,
  size: number,
  color: string
) => {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const r = size / 2;

  if (key === 'flourish') {
    ctx.lineWidth = Math.max(2.5, size * 0.035);
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, 0);
    ctx.lineTo(-r * 0.2, 0);
    ctx.moveTo(r * 0.2, 0);
    ctx.lineTo(r * 0.9, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.14);
    ctx.lineTo(r * 0.14, 0);
    ctx.lineTo(0, r * 0.14);
    ctx.lineTo(-r * 0.14, 0);
    ctx.closePath();
    ctx.fill();
  } else if (key === 'starburst') {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const outer = i % 2 === 0 ? r * 0.9 : r * 0.52;
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.lineTo(Math.cos(a + Math.PI / 8) * (r * 0.16), Math.sin(a + Math.PI / 8) * (r * 0.16));
    }
    ctx.closePath();
    ctx.fill();
  } else if (key === 'geo-ring' || key === 'rub') {
    ctx.lineWidth = Math.max(2.5, size * 0.04);
    const s = r * 0.62;
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
  } else if (key === 'sparkle-cluster') {
    const drawStar = (sx: number, sy: number, sr: number) => {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(sx + Math.cos(a) * sr, sy + Math.sin(a) * sr);
        ctx.lineTo(sx + Math.cos(a + Math.PI / 4) * (sr * 0.2), sy + Math.sin(a + Math.PI / 4) * (sr * 0.2));
      }
      ctx.closePath();
      ctx.fill();
    };
    drawStar(0, -r * 0.15, r * 0.55);
    drawStar(r * 0.48, -r * 0.45, r * 0.26);
    drawStar(-r * 0.46, r * 0.36, r * 0.3);
  } else if (key === 'crescent') {
    ctx.beginPath();
    ctx.arc(-r * 0.08, 0, r * 0.72, 0.3, Math.PI * 2 - 0.3, false);
    ctx.arc(r * 0.22, -r * 0.04, r * 0.56, Math.PI * 2 - 0.65, 0.65, true);
    ctx.closePath();
    ctx.fill();
    // 5-point star
    const sx = r * 0.38;
    const sy = -r * 0.22;
    const sr = r * 0.22;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? sr : sr * 0.45;
      ctx.lineTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
  } else if (key === 'fanous') {
    ctx.lineWidth = Math.max(2.5, size * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.92);
    ctx.lineTo(0, -r * 0.68);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.68);
    ctx.lineTo(r * 0.34, -r * 0.28);
    ctx.lineTo(r * 0.26, r * 0.52);
    ctx.lineTo(0, r * 0.78);
    ctx.lineTo(-r * 0.26, r * 0.52);
    ctx.lineTo(-r * 0.34, -r * 0.28);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === 'lotus') {
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.36);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.25, r * 0.2, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (key === 'diya') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, r * 0.1);
    ctx.quadraticCurveTo(0, r * 0.85, r * 0.78, r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.75);
    ctx.quadraticCurveTo(r * 0.3, -r * 0.22, 0, r * 0.04);
    ctx.quadraticCurveTo(-r * 0.3, -r * 0.22, 0, -r * 0.75);
    ctx.fill();
  } else if (key === 'om') {
    ctx.font = `700 ${Math.round(size * 0.78)}px "Noto Serif Devanagari", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ॐ', 0, 0);
  } else if (key === 'ribbon') {
    ctx.lineWidth = Math.max(2.5, size * 0.035);
    ctx.beginPath();
    ctx.roundRect(-r * 0.82, -r * 0.32, r * 1.64, r * 0.64, r * 0.12);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-r * 0.72, -r * 0.22, r * 1.44, r * 0.44, r * 0.08);
    ctx.stroke();
  } else if (key === 'heart-outline') {
    ctx.lineWidth = Math.max(3, size * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.22);
    ctx.bezierCurveTo(-r * 0.7, -r * 0.88, -r * 0.96, r * 0.05, 0, r * 0.78);
    ctx.bezierCurveTo(r * 0.96, r * 0.05, r * 0.7, -r * 0.88, 0, -r * 0.22);
    ctx.stroke();
  }
  ctx.restore();
};

const drawFrame = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: StudioDesignState['frame'],
  frameColor: string
) => {
  if (frame === 'none') return;
  const pad = Math.round(Math.min(w, h) * 0.038);
  ctx.save();
  ctx.strokeStyle = frameColor;

  if (frame === 'minimal') {
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  } else if (frame === 'gold') {
    ctx.globalAlpha = 0.88;
    ctx.lineWidth = 7;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  } else if (frame === 'double') {
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.lineWidth = 1.6;
    ctx.strokeRect(pad + 16, pad + 16, w - (pad + 16) * 2, h - (pad + 16) * 2);
  } else if (frame === 'corners') {
    ctx.globalAlpha = 0.88;
    ctx.lineWidth = 7;
    const arm = Math.round(Math.min(w, h) * 0.09);
    const pts: Array<[number, number, number, number]> = [
      [pad, pad, 1, 1],
      [w - pad, pad, -1, 1],
      [pad, h - pad, 1, -1],
      [w - pad, h - pad, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of pts) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * arm);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * arm, cy);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.55;
    ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);
  } else if (frame === 'arch') {
    const innerPad = pad + 10;
    const archR = (w - innerPad * 2) / 2;
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(innerPad, h - innerPad);
    ctx.lineTo(innerPad, Math.min(h * 0.48, innerPad + archR * 0.72));
    ctx.quadraticCurveTo(w / 2, innerPad - 20, w - innerPad, Math.min(h * 0.48, innerPad + archR * 0.72));
    ctx.lineTo(w - innerPad, h - innerPad);
    ctx.closePath();
    ctx.stroke();
  } else if (frame === 'ornate') {
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);
    const dotPts: Array<[number, number]> = [
      [pad + 14, pad + 14],
      [w - pad - 14, pad + 14],
      [pad + 14, h - pad - 14],
      [w - pad - 14, h - pad - 14],
    ];
    ctx.fillStyle = frameColor;
    for (const [dx, dy] of dotPts) {
      ctx.beginPath();
      ctx.arc(dx, dy, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (frame === 'cinema') {
    const bar = Math.round(h * 0.085);
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(0, 0, w, bar);
    ctx.fillRect(0, h - bar, w, bar);
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, bar);
    ctx.lineTo(w, bar);
    ctx.moveTo(0, h - bar);
    ctx.lineTo(w, h - bar);
    ctx.stroke();
  }
  ctx.restore();
};

export interface RenderCardContext {
  bgImg: HTMLImageElement | null;
  bgMeta: CardBackgroundOption;
  avatarImg: HTMLImageElement | null;
  imageLayerImgs: Record<string, HTMLImageElement>;
  timeSec: number;
  isMuslim: boolean;
}

export const renderStudioCardToCanvas = (
  canvas: HTMLCanvasElement,
  state: StudioDesignState,
  assets: RenderCardContext
) => {
  const {w, h} = STUDIO_ASPECTS[state.aspect];
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);

  // 1. Background with Color Grading + Auto Enhance CSS filters
  const gState = state.grade;
  const enhanceBoost = (mode: EnhanceModeId) => {
    if (mode === 'auto') return {b: 108, c: 112, s: 116};
    if (mode === 'hdr') return {b: 100, c: 126, s: 122};
    if (mode === 'colorize') return {b: 104, c: 110, s: 148};
    if (mode === 'repair') return {b: 106, c: 96, s: 95};
    return {b: 100, c: 100, s: 100};
  };
  const eh = enhanceBoost(state.enhanceMode);
  const sepiaAmt = gState.warmth > 0 ? Math.min(0.65, gState.warmth / 90) : 0;
  const hueShift = gState.hue + (gState.warmth < 0 ? gState.warmth * 0.55 : 0);
  const filterStr = [
    `brightness(${Math.round((gState.brightness * eh.b) / 100)}%)`,
    `contrast(${Math.round((gState.contrast * eh.c) / 100)}%)`,
    `saturate(${Math.round((gState.saturation * eh.s) / 100)}%)`,
    sepiaAmt > 0 ? `sepia(${Math.round(sepiaAmt * 100)}%)` : '',
    hueShift !== 0 ? `hue-rotate(${Math.round(hueShift)}deg)` : '',
    gState.blur > 0 ? `blur(${gState.blur}px)` : '',
    state.enhanceMode === 'repair' ? 'blur(0.6px)' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (assets.bgImg) {
    const imgAspect = assets.bgImg.width / Math.max(1, assets.bgImg.height);
    const boxAspect = w / h;

    if (state.bgFitMode === 'blur-fit' || state.bgFitMode === 'color-fit') {
      // InShot/Polish style backdrop fill behind centered uncropped photo
      if (state.bgFitMode === 'blur-fit') {
        ctx.save();
        ctx.filter = 'blur(28px) brightness(0.72) saturate(1.15)';
        let bw = w;
        let bh = h;
        if (imgAspect > boxAspect) {
          bh = h * 1.12;
          bw = bh * imgAspect;
        } else {
          bw = w * 1.12;
          bh = bw / imgAspect;
        }
        ctx.drawImage(assets.bgImg, (w - bw) / 2, (h - bh) / 2, bw, bh);
        ctx.restore();
      } else {
        ctx.fillStyle = state.bgPadColor || '#0f172a';
        ctx.fillRect(0, 0, w, h);
      }

      // Centered crisp contain photo
      ctx.save();
      ctx.filter = filterStr || 'none';
      let fw = w;
      let fh = h;
      if (imgAspect > boxAspect) {
        fw = w * 0.92 * state.bgZoom;
        fh = fw / imgAspect;
      } else {
        fh = h * 0.92 * state.bgZoom;
        fw = fh * imgAspect;
      }
      const dx = (w - fw) / 2 + (state.bgOffsetX / 50) * (w * 0.14);
      const dy = (h - fh) / 2 + (state.bgOffsetY / 50) * (h * 0.14);
      if (state.bgFlipX) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 28;
      ctx.drawImage(assets.bgImg, dx, dy, fw, fh);
      ctx.restore();
    } else {
      ctx.save();
      ctx.filter = filterStr || 'none';
      let drawW = w;
      let drawH = h;
      if (imgAspect > boxAspect) {
        drawH = h * state.bgZoom * (gState.blur > 0 ? 1.06 : 1);
        drawW = drawH * imgAspect;
      } else {
        drawW = w * state.bgZoom * (gState.blur > 0 ? 1.06 : 1);
        drawH = drawW / imgAspect;
      }
      const maxShiftX = (drawW - w) / 2;
      const maxShiftY = (drawH - h) / 2;
      const dx = (w - drawW) / 2 + (state.bgOffsetX / 50) * Math.max(maxShiftX, w * 0.14);
      const dy = (h - drawH) / 2 + (state.bgOffsetY / 50) * Math.max(maxShiftY, h * 0.14);
      if (state.bgFlipX) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(assets.bgImg, dx, dy, drawW, drawH);
      ctx.restore();
    }
  } else {
    ctx.save();
    ctx.filter = filterStr || 'none';
    const gradColors = assets.bgMeta.gradient ?? ['#0B2723', '#164A42', '#266E61'];
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, gradColors[0]);
    g.addColorStop(0.52, gradColors[1]);
    g.addColorStop(1, gradColors[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.34, 40, w * 0.5, h * 0.34, w * 0.65);
    halo.addColorStop(0, 'rgba(255, 240, 195, 0.22)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 2. Color Grade Tint / Fade / Readability Overlay / Vignette / Grain
  if (gState.tintOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = gState.tintOpacity / 100;
    ctx.fillStyle = gState.tintColor;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  if (gState.fade > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(245, 242, 235, ${gState.fade / 210})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  if (state.overlayOpacity > 0) {
    const ov = ctx.createLinearGradient(0, 0, 0, h);
    const rgb = state.overlayColor === '#ffffff' ? '255,248,236' : '8,10,14';
    ov.addColorStop(0, `rgba(${rgb},${state.overlayOpacity * 0.72})`);
    ov.addColorStop(0.5, `rgba(${rgb},${state.overlayOpacity})`);
    ov.addColorStop(1, `rgba(${rgb},${Math.min(0.92, state.overlayOpacity * 1.15)})`);
    ctx.fillStyle = ov;
    ctx.fillRect(0, 0, w, h);
  }

  if (gState.vignette > 0) {
    const vig = ctx.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.28,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(0,0,0,${gState.vignette / 100})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  if (gState.grain > 0) {
    ctx.save();
    const specks = Math.round(gState.grain * 26);
    for (let i = 0; i < specks; i++) {
      const gx = hash(i * 1.3 + 4) * w;
      const gy = hash(i * 2.9 + 9) * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(gx, gy, 2, 2);
    }
    ctx.restore();
  }

  // 2b. Light FX / Leak / Aura Overlays
  if (state.lightFx !== 'none') {
    drawLightFxOverlay(ctx, w, h, state.lightFx, state.lightFxIntensity);
  }

  // 3. Atmospheric Animation Layer (behind foreground text & stickers)
  drawAnimatedOverlay(
    ctx,
    w,
    h,
    state.animation,
    assets.timeSec * state.animationSpeed,
    state.animationIntensity
  );

  // 4. Frame Border
  drawFrame(ctx, w, h, state.frame, state.frameColor);

  // 5. Extra Image Layers (including BG-removed overlays!)
  for (const layer of state.imageLayers) {
    if (!layer.visible) continue;
    const img = assets.imageLayerImgs[layer.id];
    if (!img) continue;
    drawImageLayer(ctx, w, h, layer, img);
  }

  // 6. Main Card Text Block
  if (state.mainText.visible) {
    const mt = state.mainText;
    const pad = Math.round(Math.min(w, h) * 0.045);
    const maxW = w - (pad + 58) * 2;
    const contentX =
      mt.align === 'left' ? pad + 56 : mt.align === 'right' ? w - pad - 56 : w / 2;

    const titleFont = getStudioFont(mt.fontId);
    const bodyFont = getStudioFont(mt.bodyFontId);

    const badgeAtTop =
      state.brand.enabled &&
      (state.brand.cornerPos === 'top-left' || state.brand.cornerPos === 'top-right');
    const baseStart =
      state.aspect === 'story'
        ? 240
        : state.aspect === 'portrait'
          ? 145
          : state.aspect === 'landscape'
            ? 84
            : 112;
    let cursorY =
      baseStart +
      (mt.verticalOffset / 100) * h +
      (badgeAtTop ? Math.max(88, state.brand.avatarSize * 0.9) : 0);

    const titleSize = Math.round(
      (state.aspect === 'story' ? 68 : state.aspect === 'landscape' ? 52 : 60) * mt.fontScale
    );
    const msgSize = Math.round(
      (state.aspect === 'story' ? 43 : state.aspect === 'landscape' ? 32 : 38) * mt.fontScale
    );
    const tagSize = Math.round(
      (state.aspect === 'landscape' ? 24 : 28) * mt.fontScale
    );

    ctx.textAlign = mt.align;
    ctx.textBaseline = 'top';

    ctx.font = `${titleFont.defaultWeight} ${titleSize}px ${titleFont.familyCss}`;
    const titleLines = wrapLinesWithSpacing(
      ctx,
      mt.title.trim() || (assets.isMuslim ? 'मुबारकबाद संदेश' : 'शुभकामना संदेश'),
      maxW
    );
    ctx.font = `500 ${msgSize}px ${bodyFont.familyCss}`;
    const msgLines = wrapLinesWithSpacing(ctx, mt.message.trim(), maxW);

    // Optional frosted/solid plate behind main text block
    if (mt.effect === 'plate') {
      const estTagH = mt.tag.trim() ? tagSize * 1.9 : 0;
      const estTitleH = titleLines.length * titleSize * 1.25;
      const estMsgH = msgLines.reduce((acc, l) => acc + (l ? msgSize * mt.lineHeight : msgSize * 0.6), 0);
      const totalH = estTagH + estTitleH + estMsgH + (mt.showDivider ? 42 : 16) + 64;
      const plateX = pad + 24;
      const plateW = w - (pad + 24) * 2;
      ctx.save();
      ctx.fillStyle = mt.plateColor || 'rgba(10, 14, 20, 0.54)';
      ctx.strokeStyle = 'rgba(233, 196, 106, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(plateX, cursorY - 30, plateW, totalH, 28);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (mt.tag.trim()) {
      ctx.font = `600 ${tagSize}px "Noto Sans Devanagari", sans-serif`;
      applyTextEffectAndDraw(
        ctx,
        mt.tag.trim(),
        contentX,
        cursorY,
        mt.tagColor,
        mt.effect === 'gold-foil' ? 'gold-foil' : 'shadow',
        mt.effectColor,
        mt.letterSpacing + 1,
        tagSize
      );
      cursorY += Math.round(tagSize * 1.85);
    }

    if (mt.showDivider) {
      ctx.save();
      ctx.fillStyle = mt.tagColor;
      ctx.globalAlpha = 0.85;
      const ruleW = Math.min(160, w * 0.16);
      const ruleX =
        mt.align === 'left'
          ? contentX
          : mt.align === 'right'
            ? contentX - ruleW
            : contentX - ruleW / 2;
      ctx.fillRect(ruleX, cursorY, ruleW, 3);
      ctx.restore();
      cursorY += 32;
    }

    ctx.font = `${titleFont.defaultWeight} ${titleSize}px ${titleFont.familyCss}`;
    for (const line of titleLines) {
      applyTextEffectAndDraw(
        ctx,
        line,
        contentX,
        cursorY,
        mt.titleColor,
        mt.effect,
        mt.effectColor,
        mt.letterSpacing,
        titleSize
      );
      cursorY += Math.round(titleSize * 1.26);
    }

    cursorY += Math.round(24 * mt.fontScale);

    ctx.font = `500 ${msgSize}px ${bodyFont.familyCss}`;
    const maxBodyBottom = h - (state.brand.enabled ? 220 : 110);
    for (const line of msgLines) {
      if (cursorY > maxBodyBottom) break;
      if (!line) {
        cursorY += Math.round(msgSize * 0.6);
        continue;
      }
      applyTextEffectAndDraw(
        ctx,
        line,
        contentX,
        cursorY,
        mt.bodyColor,
        mt.effect === 'plate' ? 'none' : mt.effect === 'gold-foil' ? 'shadow' : mt.effect,
        mt.effectColor,
        Math.min(4, mt.letterSpacing * 0.5),
        msgSize
      );
      cursorY += Math.round(msgSize * mt.lineHeight);
    }
  }

  // 7. Extra Draggable Custom Text Layers
  for (const tl of state.textLayers) {
    if (!tl.visible) continue;
    drawCustomTextLayer(ctx, w, h, tl);
  }

  // 8. Sticker Layers
  for (const st of state.stickerLayers) {
    if (!st.visible) continue;
    drawStickerLayer(ctx, w, h, st);
  }

  // 9. Freehand Draw / Neon Brush / Doodle Strokes (on isolated offscreen layer so eraser works cleanly)
  if (state.drawStrokes.length > 0) {
    drawStrokesOverlay(ctx, w, h, state.drawStrokes);
  }

  // 10. Brand / Sender Corner Badge
  if (
    state.brand.enabled &&
    (state.brand.name.trim() ||
      state.brand.subtitle.trim() ||
      state.brand.meta.trim() ||
      assets.avatarImg)
  ) {
    drawBrandBadge(ctx, w, h, state, assets.avatarImg);
  }
};

const drawLightFxOverlay = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  fx: LightFxId,
  intensity: number
) => {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = Math.max(0.15, Math.min(1, intensity));

  if (fx === 'sunflare') {
    const g = ctx.createRadialGradient(w * 0.16, h * 0.12, 12, w * 0.16, h * 0.12, Math.max(w, h) * 0.72);
    g.addColorStop(0, 'rgba(255,250,210,0.85)');
    g.addColorStop(0.22, 'rgba(251,146,60,0.45)');
    g.addColorStop(0.55, 'rgba(234,88,12,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (fx === 'leak-warm') {
    const g = ctx.createLinearGradient(0, 0, w * 0.85, h * 0.6);
    g.addColorStop(0, 'rgba(249,115,22,0.62)');
    g.addColorStop(0.32, 'rgba(253,224,71,0.32)');
    g.addColorStop(0.7, 'rgba(244,63,94,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (fx === 'prism') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(244,63,94,0.36)');
    g.addColorStop(0.35, 'rgba(253,224,71,0.28)');
    g.addColorStop(0.68, 'rgba(34,211,238,0.32)');
    g.addColorStop(1, 'rgba(168,85,247,0.34)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (fx === 'rim-gold') {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.7, 'rgba(245,158,11,0.16)');
    g.addColorStop(1, 'rgba(251,191,36,0.62)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (fx === 'film-burn') {
    const g = ctx.createLinearGradient(0, h * 0.2, w * 0.55, h * 0.2);
    g.addColorStop(0, 'rgba(220,38,38,0.68)');
    g.addColorStop(0.28, 'rgba(249,115,22,0.38)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (fx === 'aura-cyan') {
    const g1 = ctx.createRadialGradient(w * 0.88, h * 0.14, 10, w * 0.88, h * 0.14, w * 0.72);
    g1.addColorStop(0, 'rgba(34,211,238,0.58)');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);
    const g2 = ctx.createRadialGradient(w * 0.1, h * 0.9, 10, w * 0.1, h * 0.9, w * 0.6);
    g2.addColorStop(0, 'rgba(59,130,246,0.45)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  } else if (fx === 'aura-rose') {
    const g1 = ctx.createRadialGradient(w * 0.85, h * 0.85, 10, w * 0.85, h * 0.85, w * 0.7);
    g1.addColorStop(0, 'rgba(251,113,133,0.58)');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);
    const g2 = ctx.createRadialGradient(w * 0.18, h * 0.15, 10, w * 0.18, h * 0.15, w * 0.55);
    g2.addColorStop(0, 'rgba(192,132,252,0.4)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
};

let cachedDrawCanvas: HTMLCanvasElement | null = null;

const drawStrokesOverlay = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  strokes: DrawStroke[]
) => {
  if (typeof document === 'undefined') return;
  if (!cachedDrawCanvas) cachedDrawCanvas = document.createElement('canvas');
  if (cachedDrawCanvas.width !== w) cachedDrawCanvas.width = w;
  if (cachedDrawCanvas.height !== h) cachedDrawCanvas.height = h;
  const dctx = cachedDrawCanvas.getContext('2d');
  if (!dctx) return;

  dctx.clearRect(0, 0, w, h);
  dctx.lineCap = 'round';
  dctx.lineJoin = 'round';

  for (const s of strokes) {
    if (s.points.length === 0) continue;
    dctx.save();
    if (s.eraser) {
      dctx.globalCompositeOperation = 'destination-out';
      dctx.strokeStyle = 'rgba(0,0,0,1)';
      dctx.globalAlpha = 1;
      dctx.shadowBlur = 0;
    } else {
      dctx.globalCompositeOperation = 'source-over';
      dctx.strokeStyle = s.color;
      dctx.globalAlpha = s.opacity;
      if (s.neon) {
        dctx.shadowColor = s.color;
        dctx.shadowBlur = Math.max(12, s.size * 1.4);
      }
    }
    dctx.lineWidth = s.size;
    dctx.beginPath();
    const p0 = s.points[0];
    dctx.moveTo(p0.x * w, p0.y * h);
    if (s.points.length === 1) {
      dctx.lineTo(p0.x * w + 0.5, p0.y * h + 0.5);
    } else {
      for (let i = 1; i < s.points.length; i++) {
        const prev = s.points[i - 1];
        const curr = s.points[i];
        const mx = ((prev.x + curr.x) / 2) * w;
        const my = ((prev.y + curr.y) / 2) * h;
        dctx.quadraticCurveTo(prev.x * w, prev.y * h, mx, my);
      }
      const last = s.points[s.points.length - 1];
      dctx.lineTo(last.x * w, last.y * h);
    }
    dctx.stroke();
    dctx.restore();
  }

  ctx.drawImage(cachedDrawCanvas, 0, 0, w, h);
};

const drawImageLayer = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layer: ImageLayer,
  img: HTMLImageElement
) => {
  const drawW = w * layer.width;
  const aspect = img.width / Math.max(1, img.height);
  const drawH =
    layer.mask === 'circle' || layer.mask === 'diamond' ? drawW : drawW / aspect;
  const cx = layer.x * w;
  const cy = layer.y * h;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.globalAlpha = layer.opacity;
  if (layer.flipX || layer.flipY) {
    ctx.scale(layer.flipX ? -1 : 1, layer.flipY ? -1 : 1);
  }
  if (layer.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
  }

  if (layer.mask !== 'none') {
    ctx.save();
    drawMaskPath(ctx, layer.mask, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.clip();
    // Cover-fit inside mask
    let iw = drawW;
    let ih = drawH;
    if (aspect > drawW / drawH) {
      ih = drawH;
      iw = ih * aspect;
    } else {
      iw = drawW;
      ih = iw / aspect;
    }
    ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
    ctx.restore();

    if (layer.borderWidth > 0) {
      ctx.shadowBlur = 0;
      drawMaskPath(ctx, layer.mask, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.lineWidth = layer.borderWidth;
      ctx.strokeStyle = layer.borderColor;
      ctx.stroke();
    }
  } else {
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    if (layer.borderWidth > 0) {
      ctx.shadowBlur = 0;
      ctx.lineWidth = layer.borderWidth;
      ctx.strokeStyle = layer.borderColor;
      ctx.strokeRect(-drawW / 2, -drawH / 2, drawW, drawH);
    }
  }
  ctx.restore();
};

const drawCustomTextLayer = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layer: TextLayer
) => {
  const font = getStudioFont(layer.fontId);
  const cx = layer.x * w;
  const cy = layer.y * h;
  const maxW = w * layer.maxWidth;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.globalAlpha = layer.opacity;
  const weight = layer.bold ? 700 : font.defaultWeight;
  const style = layer.italic ? 'italic ' : '';
  ctx.font = `${style}${weight} ${layer.fontSize}px ${font.familyCss}`;
  ctx.textAlign = layer.align;
  ctx.textBaseline = 'middle';

  const lines = wrapLinesWithSpacing(ctx, layer.text || 'टेक्स्ट लिखें', maxW);
  const lh = layer.fontSize * layer.lineHeight;
  const totalH = lines.length * lh;

  if (layer.effect === 'plate') {
    let widest = 80;
    for (const ln of lines) {
      widest = Math.max(widest, ctx.measureText(ln).width);
    }
    const px = 28;
    const py = 18;
    const bx =
      layer.align === 'left'
        ? -px
        : layer.align === 'right'
          ? -widest - px
          : -widest / 2 - px;
    ctx.fillStyle = layer.plateColor || 'rgba(15,23,42,0.72)';
    ctx.beginPath();
    ctx.roundRect(bx, -totalH / 2 - py, widest + px * 2, totalH + py * 2, 20);
    ctx.fill();
  }

  let ly = -totalH / 2 + lh / 2;
  for (const ln of lines) {
    applyTextEffectAndDraw(
      ctx,
      ln,
      0,
      ly,
      layer.color,
      layer.effect,
      layer.effectColor,
      layer.letterSpacing,
      layer.fontSize
    );
    ly += lh;
  }
  ctx.restore();
};

const drawStickerLayer = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layer: StickerLayer
) => {
  const cx = layer.x * w;
  const cy = layer.y * h;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.globalAlpha = layer.opacity;
  if (layer.flipX) ctx.scale(-1, 1);
  if (layer.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
  }

  if (layer.kind === 'svg') {
    drawSvgSticker(ctx, layer.value, layer.size, layer.color);
  } else {
    ctx.font = `${Math.round(layer.size * 0.9)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(layer.value, 0, 0);
  }
  ctx.restore();
};

const drawBrandBadge = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: StudioDesignState,
  avatarImg: HTMLImageElement | null
) => {
  const b = state.brand;
  const pad = Math.round(Math.min(w, h) * 0.042);
  const edgePadX = pad + 26;
  const edgePadY = pad + 22;
  const avSize = avatarImg ? b.avatarSize : 0;
  const isRight = b.cornerPos === 'bottom-right' || b.cornerPos === 'top-right';
  const isCenter = b.cornerPos === 'bottom-center';
  const isTop = b.cornerPos === 'top-left' || b.cornerPos === 'top-right';

  const textLines: Array<{text: string; font: string; color: string; lh: number}> = [];
  if (b.subtitle.trim()) {
    textLines.push({
      text: b.subtitle.trim(),
      font: '500 22px "Noto Sans Devanagari", sans-serif',
      color: b.ringColor,
      lh: 30,
    });
  }
  if (b.name.trim()) {
    textLines.push({
      text: b.name.trim(),
      font: '700 32px "Noto Serif Devanagari", serif',
      color: '#FFFFFF',
      lh: 42,
    });
  }
  if (b.meta.trim()) {
    textLines.push({
      text: b.meta.trim(),
      font: '500 20px "Noto Sans Devanagari", sans-serif',
      color: 'rgba(255,253,248,0.85)',
      lh: 26,
    });
  }

  ctx.save();
  let maxTxtW = 0;
  let totalTxtH = 0;
  for (const tl of textLines) {
    ctx.font = tl.font;
    maxTxtW = Math.max(maxTxtW, ctx.measureText(tl.text).width);
    totalTxtH += tl.lh;
  }

  const gap = avatarImg && textLines.length > 0 ? 20 : 0;
  const innerPadX = b.bgEnabled ? 22 : 0;
  const innerPadY = b.bgEnabled ? 14 : 0;
  const badgeW = Math.min(w - edgePadX * 2, avSize + gap + maxTxtW + innerPadX * 2);
  const badgeH = Math.max(avSize, totalTxtH) + innerPadY * 2;
  const boxX = isCenter ? (w - badgeW) / 2 : isRight ? w - edgePadX - badgeW : edgePadX;
  const boxY = isTop ? edgePadY : h - edgePadY - badgeH;

  if (b.bgEnabled) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, badgeW, badgeH, 24);
    ctx.fillStyle = 'rgba(10, 14, 18, 0.66)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = b.ringColor;
    ctx.stroke();
    ctx.restore();
  }

  const contentStartX = boxX + innerPadX;
  const contentCenterY = boxY + badgeH / 2;

  if (avatarImg) {
    const avX = isRight ? boxX + badgeW - innerPadX - avSize : contentStartX;
    const avY = contentCenterY - avSize / 2;
    const shapePath = (x: number, y: number, s: number) => {
      ctx.beginPath();
      if (b.avatarShape === 'circle') ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
      else if (b.avatarShape === 'rounded') ctx.roundRect(x, y, s, s, Math.round(s * 0.22));
      else ctx.rect(x, y, s, s);
    };
    if (!b.avatarBgRemoved) {
      ctx.save();
      shapePath(avX - 4, avY - 4, avSize + 8);
      ctx.fillStyle = b.ringColor;
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    if (!b.avatarBgRemoved) {
      shapePath(avX, avY, avSize);
      ctx.clip();
    }
    const aRatio = avatarImg.width / Math.max(1, avatarImg.height);
    let aw = avSize * b.avatarZoom;
    let ah = avSize * b.avatarZoom;
    if (aRatio > 1) aw = ah * aRatio;
    else ah = aw / aRatio;
    const shiftX = (b.avatarPanX / 50) * Math.max((aw - avSize) / 2, avSize * 0.22);
    const shiftY = (b.avatarPanY / 50) * Math.max((ah - avSize) / 2, avSize * 0.22);
    ctx.drawImage(avatarImg, avX + (avSize - aw) / 2 + shiftX, avY + (avSize - ah) / 2 + shiftY, aw, ah);
    ctx.restore();
  }

  if (textLines.length > 0) {
    const txtX = isRight
      ? boxX + badgeW - innerPadX - (avatarImg ? avSize + gap : 0)
      : isCenter && !avatarImg
        ? w / 2
        : contentStartX + (avatarImg ? avSize + gap : 0);
    ctx.textAlign = isRight ? 'right' : isCenter && !avatarImg ? 'center' : 'left';
    ctx.textBaseline = 'top';
    let ty = contentCenterY - totalTxtH / 2;
    for (const tl of textLines) {
      ctx.font = tl.font;
      ctx.fillStyle = tl.color;
      ctx.fillText(tl.text, txtX, ty);
      ty += tl.lh;
    }
  }
  ctx.restore();
};
