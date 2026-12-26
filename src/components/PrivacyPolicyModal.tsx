import React from 'react';
import {ShieldCheck, X} from 'lucide-react';

interface PrivacyPolicyModalProps {
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({onClose}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Privacy Policy"
    >
      <div
        className="sheet-enter relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#F6F4EF] p-6 text-[#17211F] shadow-2xl sm:p-8 dark:bg-[#18211F] dark:text-[#EAE6DC]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Privacy Policy"
          className="absolute right-4 top-4 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#55635F] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5 pr-10">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#1A4A43] dark:text-[#E2B459]" />
          <h2 className="font-display text-2xl font-semibold">Privacy Policy</h2>
        </div>
        <p className="mt-1 text-xs text-[#5E6C68] dark:text-[#8E9E99]">
          Last updated: December 2026 · Lanternleaf
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#3E4C48] dark:text-[#C5CECA]">
          <section className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              1. Information Stored on Your Device
            </h3>
            <p>
              Lanternleaf does not require login or account creation. Your bookmarks, reading
              progress, theme preferences, saved passages, and any custom stories you write are
              stored locally on your device using browser storage (localStorage and IndexedDB) and
              are not uploaded to our servers.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              2. Advertising &amp; Cookies (Google AdSense)
            </h3>
            <p>
              When online advertising is enabled on this site, third-party vendors, including
              Google, may use cookies to serve ads based on a user’s prior visits to this website
              or other websites. Google’s use of advertising cookies enables it and its partners to
              serve ads based on your visits.
            </p>
            <p>
              You can opt out of personalized advertising by visiting Google Ads Settings (
              <span className="font-medium text-[#1A4A43] dark:text-[#E2B459]">
                adssettings.google.com
              </span>
              ). Offline reading remains completely ad-free.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              3. Content &amp; Attribution
            </h3>
            <p>
              Our library features original stories, traditional folktales, public-domain Hindi
              verses (such as classic dohas by Kabir, Rahim, Tulsidas, Vrind, Giridhar, and
              Bharatendu Harishchandra), and newly written motivational poems inspired by renowned
              Hindi poets. All poet inspirations are clearly labeled.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              4. Family &amp; Reader Safety
            </h3>
            <p>
              Lanternleaf is designed for general family reading without user-to-user messaging,
              public comments, or hidden data collection. We do not knowingly collect personal
              contact information from children.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              5. Contact
            </h3>
            <p>
              For privacy questions, content feedback, or copyright concerns, contact the developer
              Vishvjeet Kumar Singh (Khagaria, Bihar, India) at{' '}
              <a
                href="mailto:Vishvjit.Rajput.34@gmail.com"
                className="font-medium text-[#1A4A43] underline underline-offset-4 dark:text-[#E2B459]"
              >
                Vishvjit.Rajput.34@gmail.com
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-7 flex justify-end border-t border-[#E2DCD0] pt-4 dark:border-[#24322E]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-[#1A4A43] px-6 py-2.5 text-sm font-semibold text-[#F6F4EF] hover:bg-[#133833] dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
