import React, {useState} from 'react';
import {Check, Instagram, MapPin, MessageCircle, Share2, X} from 'lucide-react';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbEw8M2KGGGPhtKvLO2S';
const INSTAGRAM_URL = 'https://www.instagram.com/singh_vishvjit?cnvx=ZGV5Mm9oeHJ3azBo';

const DEVELOPER_PHOTO = '/assets/aistudio/WhatsApp_Image_2026-12-27_at_1.14.50_AM_f3d7fcaf.jpeg';

interface AboutDeveloperCardProps {
  totalStories?: number;
  compact?: boolean;
}

export const AboutDeveloperCard: React.FC<AboutDeveloperCardProps> = ({
  totalStories,
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const handleShareApp = async () => {
    const shareText =
      'Read Lanternleaf — illustrated stories, Hindi shayari, and jokes built by Vishvjeet Kumar Singh.';
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Lanternleaf — Built by Vishvjeet Kumar Singh',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Cancelled or unsupported; fall back to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`.trim());
      setSharedFeedback(true);
      window.setTimeout(() => setSharedFeedback(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      aria-label="About Developer"
      className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#18211F] dark:ring-white/8"
    >
      <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
        {/* Framed Editorial Portrait */}
        <div
          className={`relative flex items-center justify-center bg-[#143631] p-6 sm:p-8 md:col-span-5 ${
            compact ? 'lg:col-span-5' : 'lg:col-span-4'
          }`}
        >
          {/* Subtle decorative hairline bookplate frame */}
          <div className="relative w-full max-w-[260px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2.5 -right-2.5 left-2.5 top-2.5 rounded-2xl border border-[#E2B459]/55"
            />
            <div className="relative overflow-hidden rounded-2xl bg-[#0F2623] shadow-2xl ring-1 ring-white/15">
              {!imgFailed ? (
                <img
                  src={DEVELOPER_PHOTO}
                  alt="Portrait of Vishvjeet Kumar Singh, App Developer from Khagaria, Bihar, India"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="aspect-[4/4] w-full object-cover object-top"
                />
              ) : (
                <div className="flex aspect-[4/4] w-full items-center justify-center bg-[#1A4A43] font-display text-5xl font-semibold text-[#F6F4EF]">
                  VK
                </div>
              )}
            </div>
            <p className="relative mt-5 text-center text-xs font-medium tracking-wide text-[#E2B459]">
              Creator · Lanternleaf
            </p>
          </div>
        </div>

        {/* Developer Story & Craft Details */}
        <div
          className={`flex flex-col justify-between gap-6 p-6 sm:p-8 lg:p-10 md:col-span-7 ${
            compact ? 'lg:col-span-7' : 'lg:col-span-8'
          }`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
              <span>About Developer</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Khagaria, Bihar, India
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-[clamp(1.7rem,3vw,2.35rem)] font-semibold leading-tight tracking-tight text-[#17211F] dark:text-[#F0ECE2]">
                Vishvjeet Kumar Singh
              </h2>
              <p className="text-sm font-medium text-[#1A4A43] dark:text-[#E2B459]">
                Android App Developer
              </p>
            </div>

            <div className="max-w-[62ch] space-y-3 text-[15px] leading-relaxed text-[#3E4C48] dark:text-[#C5CECA]">
              <p>
                I am Vishvjeet Kumar Singh, an App Developer from Khagaria, Bihar, India.
              </p>
              <p>
                I specialize in developing user-friendly and modern Android applications. My goal is to provide simple, useful and high-quality apps that make daily life easier for people.
              </p>
              <p className="font-display text-base font-semibold italic text-[#17211F] dark:text-[#F0ECE2]">
                Thank you for using my app!
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 border-t border-[#E6E0D4] pt-5 sm:grid-cols-3 dark:border-[#24312E]">
              <div>
                <p className="text-xs text-[#5E6C68] dark:text-[#8E9E99]">Focus</p>
                <p className="mt-0.5 text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  Modern Android apps
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5E6C68] dark:text-[#8E9E99]">Craft</p>
                <p className="mt-0.5 text-sm font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  Simple, useful & clean
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5E6C68] dark:text-[#8E9E99]">This library</p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                  {totalStories ? `${totalStories} stories + Shayari` : 'Stories, Shayari & Jokes'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1E8E4B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#17723C] active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Join WhatsApp Channel</span>
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C13584] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A3296E] active:scale-[0.98]"
              >
                <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Contact on Instagram</span>
              </a>

              <button
                type="button"
                onClick={() => void handleShareApp()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1A4A43] px-4 py-2.5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] active:scale-[0.98] dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474] cursor-pointer"
              >
                {sharedFeedback ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" />
                    <span>App link copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 shrink-0" />
                    <span>Share This App</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface AboutDeveloperModalProps {
  totalStories?: number;
  onClose: () => void;
}

export const AboutDeveloperModal: React.FC<AboutDeveloperModalProps> = ({
  totalStories,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="About Developer"
    >
      <div
        className="sheet-enter relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close About Developer"
          className="absolute right-3 top-3 z-10 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
        <AboutDeveloperCard totalStories={totalStories} compact />
      </div>
    </div>
  );
};
