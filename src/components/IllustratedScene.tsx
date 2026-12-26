import React, {useState} from 'react';
import {BookOpen} from 'lucide-react';
import type {SvgSceneId} from '../types';

export const SVG_SCENE_PRESETS: Array<{
  id: SvgSceneId;
  label: string;
  spineColor: string;
}> = [
  {id: 'starry-forest', label: 'Starry Forest', spineColor: '#1E4640'},
  {id: 'sunset-ocean', label: 'Sunset Ocean', spineColor: '#8B4D36'},
  {id: 'mountain-lantern', label: 'Mountain Lantern', spineColor: '#2C4256'},
  {id: 'meadow-dawn', label: 'Meadow Dawn', spineColor: '#486041'},
  {id: 'rainy-window', label: 'Rainy Window', spineColor: '#374854'},
  {id: 'desert-dunes', label: 'Quiet Dunes', spineColor: '#92673A'},
];

interface IllustratedSceneProps {
  src?: string;
  scenePreset?: SvgSceneId;
  alt: string;
  focalPoint?: string;
  className?: string;
  imgClassName?: string;
}

const renderSvgScene = (sceneId: SvgSceneId) => {
  switch (sceneId) {
    case 'starry-forest':
      return (
        <svg viewBox="0 0 360 480" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sf-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F282C" />
              <stop offset="65%" stopColor="#1D4B47" />
              <stop offset="100%" stopColor="#2F665B" />
            </linearGradient>
          </defs>
          <rect width="360" height="480" fill="url(#sf-sky)" />
          <circle cx="255" cy="96" r="46" fill="#F2D28B" opacity="0.14" />
          <circle cx="255" cy="96" r="28" fill="#F6E1A8" />
          <circle cx="268" cy="88" r="26" fill="#133436" />
          {[
            [62, 74, 2.2],
            [118, 122, 1.6],
            [168, 56, 2.0],
            [305, 165, 1.8],
            [92, 178, 1.4],
            [212, 146, 2.1],
            [34, 130, 1.5],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#F9E9BD" opacity="0.85" />
          ))}
          <path d="M0 320 Q95 268 190 310 T360 296 V480 H0 Z" fill="#183935" />
          <path d="M0 365 Q120 330 220 362 T360 352 V480 H0 Z" fill="#102926" />
          {/* Layered pines */}
          <polygon points="58,215 20,385 96,385" fill="#15322E" />
          <polygon points="108,255 76,390 140,390" fill="#102623" />
          <polygon points="292,205 244,395 340,395" fill="#122C28" />
          <polygon points="236,270 202,400 270,400" fill="#0D211E" />
          <path d="M174 480 Q168 410 198 372 Q220 345 190 326" fill="none" stroke="#36594E" strokeWidth="18" strokeLinecap="round" opacity="0.45" />
          {/* Warm fireflies */}
          {[
            [156, 336, 3.2],
            [208, 304, 2.5],
            [132, 290, 2.2],
            [248, 344, 3.0],
          ].map(([cx, cy, r], i) => (
            <g key={`f-${i}`}>
              <circle cx={cx} cy={cy} r={r * 3} fill="#F2CB78" opacity="0.2" />
              <circle cx={cx} cy={cy} r={r} fill="#FFF2C2" />
            </g>
          ))}
        </svg>
      );
    case 'sunset-ocean':
      return (
        <svg viewBox="0 0 360 480" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="so-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B5368" />
              <stop offset="48%" stopColor="#B87A56" />
              <stop offset="100%" stopColor="#E6B97A" />
            </linearGradient>
            <linearGradient id="so-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2E6167" />
              <stop offset="100%" stopColor="#123036" />
            </linearGradient>
          </defs>
          <rect width="360" height="295" fill="url(#so-sky)" />
          <circle cx="180" cy="238" r="76" fill="#FBE1A6" opacity="0.28" />
          <circle cx="180" cy="238" r="46" fill="#FBE5B2" />
          <rect y="286" width="360" height="194" fill="url(#so-sea)" />
          {[302, 320, 344, 372, 405].map((y, idx) => (
            <rect
              key={y}
              x={145 - idx * 14}
              y={y}
              width={70 + idx * 28}
              height={4}
              rx={2}
              fill="#F6D594"
              opacity={0.6 - idx * 0.08}
            />
          ))}
          <path d="M98 286 L160 286 L146 302 L110 302 Z" fill="#F5EFE3" />
          <path d="M128 242 L128 286 L154 282 Z" fill="#FFF9EE" />
          <path d="M126 248 L126 286 L106 283 Z" fill="#EADCC6" />
          <path d="M0 400 Q90 382 180 398 T360 392 V480 H0 Z" fill="#0F282D" opacity="0.7" />
        </svg>
      );
    case 'mountain-lantern':
      return (
        <svg viewBox="0 0 360 480" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ml-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B3042" />
              <stop offset="62%" stopColor="#46687A" />
              <stop offset="100%" stopColor="#D7B284" />
            </linearGradient>
          </defs>
          <rect width="360" height="480" fill="url(#ml-sky)" />
          <circle cx="96" cy="112" r="24" fill="#F5E5BD" opacity="0.92" />
          <path d="M0 315 L92 198 L178 292 L256 184 L360 300 V480 H0 Z" fill="#2A4658" />
          <path d="M0 348 L120 250 L226 335 L312 260 L360 326 V480 H0 Z" fill="#1E3645" />
          <path d="M0 400 Q120 356 240 396 T360 382 V480 H0 Z" fill="#152631" />
          {/* Hanging lantern */}
          <line x1="252" y1="0" x2="252" y2="144" stroke="#18242C" strokeWidth="2.5" />
          <circle cx="252" cy="176" r="56" fill="#F4C76D" opacity="0.22" />
          <rect x="234" y="146" width="36" height="58" rx="14" fill="#F5C974" stroke="#6E4C20" strokeWidth="3" />
          <ellipse cx="252" cy="175" rx="9" ry="16" fill="#FFF7DE" />
        </svg>
      );
    case 'meadow-dawn':
      return (
        <svg viewBox="0 0 360 480" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="md-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94B5B3" />
              <stop offset="60%" stopColor="#E9DEC8" />
              <stop offset="100%" stopColor="#F5D9A5" />
            </linearGradient>
          </defs>
          <rect width="360" height="480" fill="url(#md-sky)" />
          <circle cx="180" cy="240" r="54" fill="#FFF1C9" opacity="0.85" />
          <path d="M0 302 Q90 250 198 286 T360 278 V480 H0 Z" fill="#6F8C67" />
          <path d="M0 342 Q120 308 240 342 T360 330 V480 H0 Z" fill="#4C6D4B" />
          <path d="M0 398 Q100 366 218 400 T360 390 V480 H0 Z" fill="#2F4E37" />
          {[
            [62, 378],
            [118, 405],
            [212, 392],
            [274, 412],
            [316, 384],
          ].map(([x, y], i) => (
            <g key={i}>
              <line x1={x} y1={y + 22} x2={x} y2={y} stroke="#233B2A" strokeWidth="2" />
              <circle cx={x} cy={y} r="5.5" fill={i % 2 === 0 ? '#FAF2DE' : '#E7BC67'} />
            </g>
          ))}
        </svg>
      );
    case 'rainy-window':
      return (
        <svg viewBox="0 0 360 480" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="rw-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2A3945" />
              <stop offset="100%" stopColor="#526C76" />
            </linearGradient>
          </defs>
          <rect width="360" height="480" fill="url(#rw-bg)" />
          <rect x="44" y="48" width="272" height="360" rx="8" fill="#1E2D36" stroke="#D9CFBC" strokeWidth="10" />
          <line x1="180" y1="48" x2="180" y2="408" stroke="#D9CFBC" strokeWidth="8" />
          <line x1="44" y1="228" x2="316" y2="228" stroke="#D9CFBC" strokeWidth="8" />
          <circle cx="115" cy="145" r="26" fill="#E8C680" opacity="0.22" />
          <circle cx="248" cy="306" r="22" fill="#E8C680" opacity="0.18" />
          {[
            [78, 86], [104, 158], [136, 118], [218, 92], [258, 174], [286, 130],
            [86, 266], [140, 326], [224, 286], [272, 358],
          ].map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 22} stroke="#BFD2D8" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          ))}
          <rect x="20" y="408" width="320" height="72" fill="#2A3636" />
          <ellipse cx="118" cy="402" rx="22" ry="8" fill="#EFE6D5" />
          <path d="M98 376 H138 V402 H98 Z" fill="#EFE6D5" />
          <path d="M114 364 Q108 352 116 340" fill="none" stroke="#EFE6D5" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'desert-dunes':
    default:
      return (
        <svg viewBox="0 0 360 480" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="dd-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B5661" />
              <stop offset="56%" stopColor="#C79468" />
              <stop offset="100%" stopColor="#ECD0A4" />
            </linearGradient>
          </defs>
          <rect width="360" height="480" fill="url(#dd-sky)" />
          <circle cx="242" cy="148" r="34" fill="#FBF0D5" opacity="0.92" />
          <path d="M0 302 Q90 248 214 294 T360 282 V480 H0 Z" fill="#BA8252" />
          <path d="M0 348 Q128 294 252 346 T360 326 V480 H0 Z" fill="#9A643C" />
          <path d="M0 400 Q112 362 238 408 T360 388 V480 H0 Z" fill="#6F4529" />
          <circle cx="84" cy="96" r="2" fill="#FFF7DF" opacity="0.8" />
          <circle cx="132" cy="70" r="1.8" fill="#FFF7DF" opacity="0.7" />
        </svg>
      );
  }
};

export const IllustratedScene: React.FC<IllustratedSceneProps> = ({
  src,
  scenePreset = 'starry-forest',
  alt,
  focalPoint = '50% 50%',
  className = '',
  imgClassName = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <div className={`relative overflow-hidden bg-[#E7E2D8] dark:bg-[#1B2523] ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          style={{objectPosition: focalPoint}}
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover transition-transform duration-300 ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#1A3531] ${className}`} role="img" aria-label={alt}>
      {renderSvgScene(scenePreset)}
      {hasError && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15">
          <BookOpen className="h-8 w-8 text-[#F6F4EF]/70" />
        </div>
      )}
    </div>
  );
};
