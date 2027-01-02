import React from 'react';

interface StickerPreviewSvgProps {
  value: string;
  color: string;
}

export const StickerPreviewSvg: React.FC<StickerPreviewSvgProps> = ({value, color}) => {
  return (
    <svg viewBox="-50 -50 100 100" className="h-8 w-8" aria-hidden="true">
      {value === 'flourish' && (
        <g stroke={color} fill={color} strokeWidth="5">
          <line x1="-42" y1="0" x2="-12" y2="0" />
          <line x1="12" y1="0" x2="42" y2="0" />
          <polygon points="0,-9 9,0 0,9 -9,0" stroke="none" />
        </g>
      )}
      {value === 'starburst' && (
        <polygon
          fill={color}
          points="0,-42 6,-10 32,-32 10,-6 42,0 10,6 32,32 6,10 0,42 -6,10 -32,32 -10,6 -42,0 -10,-6 -32,-32 -6,-10"
        />
      )}
      {(value === 'geo-ring' || value === 'rub') && (
        <g fill="none" stroke={color} strokeWidth="4">
          <rect x="-26" y="-26" width="52" height="52" />
          <rect x="-26" y="-26" width="52" height="52" transform="rotate(45)" />
          <circle cx="0" cy="0" r="12" />
        </g>
      )}
      {value === 'sparkle-cluster' && (
        <g fill={color}>
          <path d="M0 -30 L6 -6 L30 0 L6 6 L0 30 L-6 6 L-30 0 L-6 -6 Z" />
          <path d="M24 -28 L27 -19 L36 -16 L27 -13 L24 -4 L21 -13 L12 -16 L21 -19 Z" />
        </g>
      )}
      {value === 'crescent' && (
        <g fill={color}>
          <path d="M-4 -34 A34 34 0 1 0 30 22 A26 26 0 1 1 -4 -34 Z" />
          <polygon points="22,-22 25,-12 35,-12 27,-6 30,4 22,-2 14,4 17,-6 9,-12 19,-12" />
        </g>
      )}
      {value === 'fanous' && (
        <g fill="none" stroke={color} strokeWidth="4">
          <line x1="0" y1="-44" x2="0" y2="-30" />
          <polygon points="0,-30 18,-10 14,24 0,38 -14,24 -18,-10" />
          <circle cx="0" cy="6" r="7" fill={color} />
        </g>
      )}
      {value === 'lotus' && (
        <g fill={color}>
          <ellipse cx="0" cy="-12" rx="10" ry="26" />
          <ellipse cx="0" cy="-12" rx="9" ry="24" transform="rotate(-24)" />
          <ellipse cx="0" cy="-12" rx="9" ry="24" transform="rotate(24)" />
          <ellipse cx="0" cy="-10" rx="8" ry="22" transform="rotate(-48)" />
          <ellipse cx="0" cy="-10" rx="8" ry="22" transform="rotate(48)" />
        </g>
      )}
      {value === 'diya' && (
        <g fill={color}>
          <path d="M-36 8 Q0 42 36 8 Z" />
          <path d="M0 -34 Q16 -10 0 2 Q-16 -10 0 -34 Z" />
        </g>
      )}
      {value === 'om' && (
        <text
          x="0"
          y="6"
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontSize="58"
          fontWeight="700"
        >
          ॐ
        </text>
      )}
      {value === 'ribbon' && (
        <g fill="none" stroke={color} strokeWidth="4">
          <rect x="-38" y="-16" width="76" height="32" rx="6" />
          <rect x="-32" y="-10" width="64" height="20" rx="4" strokeWidth="2.5" />
        </g>
      )}
      {value === 'heart-outline' && (
        <path
          d="M0 -10 C-28 -38 -42 2 0 34 C42 2 28 -38 0 -10 Z"
          fill="none"
          stroke={color}
          strokeWidth="5"
        />
      )}
    </svg>
  );
};
