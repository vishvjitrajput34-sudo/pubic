import React, {useState} from 'react';
import {CheckCircle2, Download, Share2, X} from 'lucide-react';
import {isNativePlatform} from '../lib/nativeBridge';
import {sharePdfFile, type GeneratedPdfResult} from '../lib/pdfExport';

interface PdfReadyBarProps {
  pdf: GeneratedPdfResult;
  title: string;
  onClose: () => void;
  compact?: boolean;
}

export const PdfReadyBar: React.FC<PdfReadyBarProps> = ({
  pdf,
  title,
  onClose,
  compact = false,
}) => {
  const [shareNote, setShareNote] = useState<string | null>(null);
  const nativeApp = isNativePlatform();

  const handleShare = async () => {
    setShareNote(null);
    const result = await sharePdfFile(pdf.blob, pdf.fileName, title);
    if (result === 'unsupported') {
      setShareNote('इस डिवाइस पर डायरेक्ट शेयर उपलब्ध नहीं है — “डाउनलोड” बटन दबाएं।');
      window.setTimeout(() => setShareNote(null), 4000);
    }
  };

  const canShareFiles =
    nativeApp || (typeof navigator !== 'undefined' && typeof navigator.share === 'function');

  return (
    <div
      className={`border-b border-[#B9DAC9] bg-[#ECF8F1] dark:border-[#244234] dark:bg-[#13231C] ${
        compact ? 'px-4 py-2.5' : 'px-5 py-3 sm:px-8'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#1F7A4C] dark:text-[#6EE7A6]" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#14472D] tabular-nums dark:text-[#B9F3D2]">
              PDF तैयार है · {pdf.pageCount} पृष्ठ · {pdf.sizeLabel}
            </p>
            <p className="truncate text-[11px] text-[#35634C] dark:text-[#8CC8A7]">
              {pdf.fileName} — {nativeApp ? 'खोलने या सेव करने के लिए नीचे दबाएं' : 'डाउनलोड शुरू न हो तो नीचे दबाएं'}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {nativeApp ? (
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-3 text-xs font-semibold text-white hover:bg-[#133833] cursor-pointer dark:bg-[#235F56]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>सेव / शेयर PDF</span>
            </button>
          ) : (
            <>
              <a
                href={pdf.url}
                download={pdf.fileName}
                rel="noopener"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-3 text-xs font-semibold text-white hover:bg-[#133833] dark:bg-[#235F56]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>डाउनलोड</span>
              </a>
              {canShareFiles && (
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#1A4A43]/25 bg-white px-3 text-xs font-semibold text-[#1A4A43] hover:bg-[#F4FBF7] cursor-pointer dark:border-[#396A55] dark:bg-[#192D24] dark:text-[#C4F0D7]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>शेयर / खोलें</span>
                </button>
              )}
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#35634C] hover:bg-[#D4EEDF] cursor-pointer dark:text-[#8CC8A7] dark:hover:bg-[#1E362B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      {shareNote && (
        <p className="mt-1.5 text-[11px] font-medium text-[#7C4710] dark:text-[#F1C974]">
          {shareNote}
        </p>
      )}
    </div>
  );
};
