import React, {useCallback, useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Check, Eye, Loader2, Pipette, RotateCcw, Scissors, X} from 'lucide-react';
import {removeBackgroundFromDataUrl, type BgRemoveMode} from '../../lib/bgRemover';

interface BgRemoverModalProps {
  open: boolean;
  sourceUrl: string;
  label?: string;
  onApply: (transparentDataUrl: string) => void;
  onClose: () => void;
}

const MODES: Array<{id: BgRemoveMode; label: string}> = [
  {id: 'auto', label: 'ऑटो स्मार्ट'},
  {id: 'global', label: 'कलर की'},
  {id: 'white', label: 'सफ़ेद BG'},
  {id: 'black', label: 'काला BG'},
  {id: 'green', label: 'ग्रीन स्क्रीन'},
];

export const BgRemoverModal: React.FC<BgRemoverModalProps> = ({
  open,
  sourceUrl,
  label = 'फ़ोटो बैकग्राउंड रिमूवर',
  onApply,
  onClose,
}) => {
  const [mode, setMode] = useState<BgRemoveMode>('auto');
  const [tolerance, setTolerance] = useState(32);
  const [feather, setFeather] = useState(4);
  const [contiguous, setContiguous] = useState(true);
  const [pickedColor, setPickedColor] = useState<[number, number, number] | null>(null);
  const [picking, setPicking] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string>(sourceUrl);
  const [removedPct, setRemovedPct] = useState(0);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load original onto offscreen canvas for eyedropper sampling
  useEffect(() => {
    if (!open || !sourceUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      const scale = Math.min(1, 768 / Math.max(img.width, img.height));
      c.width = Math.max(1, Math.round(img.width * scale));
      c.height = Math.max(1, Math.round(img.height * scale));
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, c.width, c.height);
        sampleCanvasRef.current = c;
      }
    };
    img.src = sourceUrl;
  }, [open, sourceUrl]);

  const runRemoval = useCallback(async () => {
    if (!open || !sourceUrl) return;
    setProcessing(true);
    try {
      const res = await removeBackgroundFromDataUrl(sourceUrl, {
        mode,
        tolerance,
        feather,
        targetColor: pickedColor ?? undefined,
        contiguous: mode === 'auto' ? contiguous : mode === 'global' ? false : contiguous,
        maxDimension: 720,
      });
      setResultUrl(res.dataUrl);
      setRemovedPct(Math.round(res.removedRatio * 100));
    } catch {
      setResultUrl(sourceUrl);
    } finally {
      setProcessing(false);
    }
  }, [open, sourceUrl, mode, tolerance, feather, pickedColor, contiguous]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      void runRemoval();
    }, 120);
    return () => window.clearTimeout(id);
  }, [open, runRemoval]);

  if (!open) return null;

  const handlePreviewClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!picking || !sampleCanvasRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const c = sampleCanvasRef.current;
    const px = Math.min(c.width - 1, Math.floor(rx * c.width));
    const py = Math.min(c.height - 1, Math.floor(ry * c.height));
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const d = ctx.getImageData(px, py, 1, 1).data;
    setPickedColor([d[0], d[1], d[2]]);
    setPicking(false);
    setMode('global');
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div className="sheet-enter flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-ink)] shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--app-border)] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Scissors className="h-4.5 w-4.5 shrink-0 text-[var(--app-accent)]" />
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold">{label}</h3>
              <p className="truncate text-[11px] text-[var(--app-muted)] tabular-nums">
                100% ऑफ़लाइन प्रोसेसिंग · {removedPct}% बैकग्राउंड हटाया गया
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Workspace */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Transparent Checkered Preview Stage */}
          <div
            className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--app-border)]"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              backgroundColor: '#f1f5f9',
            }}
          >
            <img
              src={showOriginal ? sourceUrl : resultUrl}
              alt="Background removal preview"
              onClick={handlePreviewClick}
              className={`max-h-[340px] w-auto max-w-full object-contain select-none ${
                picking ? 'cursor-crosshair ring-2 ring-[var(--app-accent)]' : ''
              }`}
            />
            {processing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[1px]">
                <span className="inline-flex items-center gap-2 rounded-xl bg-black/75 px-3.5 py-2 text-xs font-semibold text-white">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>साफ़ किया जा रहा है…</span>
                </span>
              </div>
            )}
            {picking && (
              <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-xl bg-black/80 px-3 py-1.5 text-xs font-medium text-white">
                जिस रंग को हटाना है उस पर टैप करें
              </div>
            )}
          </div>

          {/* Quick Action Strip */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPicking((v) => !v)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                picking
                  ? 'border-[var(--app-accent)] bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                  : 'border-[var(--app-border)] text-[var(--app-ink)] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Pipette className="h-3.5 w-3.5" />
              <span>रंग चुनें (Magic Wand)</span>
            </button>
            <button
              type="button"
              onPointerDown={() => setShowOriginal(true)}
              onPointerUp={() => setShowOriginal(false)}
              onPointerLeave={() => setShowOriginal(false)}
              onClick={() => setShowOriginal((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--app-border)] px-3 text-xs font-semibold text-[var(--app-ink)] whitespace-nowrap hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{showOriginal ? 'मूल फ़ोटो' : 'पहले / बाद में'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('auto');
                setTolerance(32);
                setFeather(4);
                setContiguous(true);
                setPickedColor(null);
                setPicking(false);
                setShowOriginal(false);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--app-border)] px-3 text-xs font-semibold text-[var(--app-muted)] whitespace-nowrap hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>रीसेट</span>
            </button>
            {pickedColor && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--app-muted)]">
                <span
                  className="inline-block h-4 w-4 rounded border border-black/20"
                  style={{
                    backgroundColor: `rgb(${pickedColor[0]},${pickedColor[1]},${pickedColor[2]})`,
                  }}
                />
                चुना गया रंग
              </span>
            )}
          </div>

          {/* Removal Modes */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--app-muted)]">रिमूवल मोड</p>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    if (m.id !== 'global') setPickedColor(null);
                    setContiguous(m.id === 'auto');
                  }}
                  className={`min-h-[40px] rounded-xl px-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    mode === m.id
                      ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                      : 'border border-[var(--app-border)] text-[var(--app-ink)] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--app-border)] p-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>सफ़ाई संवेदनशीलता (Tolerance)</span>
                <span className="tabular-nums text-[var(--app-muted)]">{tolerance}</span>
              </div>
              <input
                type="range"
                min={5}
                max={90}
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="w-full accent-[var(--app-accent)] cursor-pointer"
              />
            </label>
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>सॉफ़्ट किनारा (Smooth Feather)</span>
                <span className="tabular-nums text-[var(--app-muted)]">{feather}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={feather}
                onChange={(e) => setFeather(Number(e.target.value))}
                className="w-full accent-[var(--app-accent)] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 text-xs font-semibold sm:col-span-2">
              <span>केवल बाहर का जुड़ा हुआ बैकग्राउंड हटाएँ (आँख/कपड़े सुरक्षित रखें)</span>
              <button
                type="button"
                onClick={() => setContiguous((v) => !v)}
                className={`min-h-[34px] shrink-0 rounded-lg px-3 text-[11px] font-bold cursor-pointer ${
                  contiguous
                    ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                    : 'border border-[var(--app-border)] text-[var(--app-muted)]'
                }`}
              >
                {contiguous ? 'चालू' : 'बंद'}
              </button>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[var(--app-border)] px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-[var(--app-border)] px-4 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
          >
            रद्द करें
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(resultUrl);
              onClose();
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--app-accent)] px-5 text-xs font-bold text-[var(--app-accent-fg)] hover:opacity-90 cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>लागू करें</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
