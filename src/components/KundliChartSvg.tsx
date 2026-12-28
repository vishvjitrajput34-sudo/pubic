import React from 'react';
import type {PlanetPosition} from '../lib/kundli';

interface KundliChartSvgProps {
  title: string;
  subtitle?: string;
  baseRashiIndex: number; // Lagna index for Lagna chart, Moon Rashi index for Moon chart
  planets: PlanetPosition[];
}

// Standard North Indian diamond chart house anchor positions inside 300x300 viewBox
const HOUSE_LAYOUT: Array<{
  house: number;
  rashiPos: [number, number];
  planetsPos: [number, number];
}> = [
  {house: 1, rashiPos: [150, 126], planetsPos: [150, 74]},
  {house: 2, rashiPos: [76, 56], planetsPos: [76, 30]},
  {house: 3, rashiPos: [48, 78], planetsPos: [28, 78]},
  {house: 4, rashiPos: [122, 150], planetsPos: [74, 150]},
  {house: 5, rashiPos: [48, 222], planetsPos: [28, 222]},
  {house: 6, rashiPos: [76, 246], planetsPos: [76, 272]},
  {house: 7, rashiPos: [150, 178], planetsPos: [150, 228]},
  {house: 8, rashiPos: [224, 246], planetsPos: [224, 272]},
  {house: 9, rashiPos: [252, 222], planetsPos: [272, 222]},
  {house: 10, rashiPos: [178, 150], planetsPos: [226, 150]},
  {house: 11, rashiPos: [252, 78], planetsPos: [272, 78]},
  {house: 12, rashiPos: [224, 56], planetsPos: [224, 30]},
];

export const KundliChartSvg: React.FC<KundliChartSvgProps> = ({
  title,
  subtitle,
  baseRashiIndex,
  planets,
}) => {
  const planetsByHouse = new Map<number, string[]>();
  for (let h = 1; h <= 12; h++) planetsByHouse.set(h, []);

  for (const p of planets) {
    const h = ((p.rashiIndex - baseRashiIndex + 12) % 12) + 1;
    planetsByHouse.get(h)?.push(p.abbrHi);
  }

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#DFD5BE] bg-[#FAF5E9] p-4 dark:border-[#344038] dark:bg-[#1A231E]">
      <div className="mb-3 text-center">
        <h3 className="font-display text-base font-semibold text-[#17211F] dark:text-[#F4EEDB]">
          {title}
        </h3>
        {subtitle && (
          <p className="text-[11px] text-[#6E5C3E] dark:text-[#C8B88E]">{subtitle}</p>
        )}
      </div>

      <svg
        viewBox="0 0 300 300"
        className="w-full max-w-[300px]"
        role="img"
        aria-label={title}
      >
        {/* Warm parchment background */}
        <rect
          x="4"
          y="4"
          width="292"
          height="292"
          rx="8"
          fill="#FFFDF6"
          stroke="#9E7B3A"
          strokeWidth="2.5"
        />
        {/* Diagonals */}
        <line x1="4" y1="4" x2="296" y2="296" stroke="#B69350" strokeWidth="1.6" />
        <line x1="296" y1="4" x2="4" y2="296" stroke="#B69350" strokeWidth="1.6" />
        {/* Inner diamond */}
        <polygon
          points="150,4 296,150 150,296 4,150"
          fill="none"
          stroke="#9E7B3A"
          strokeWidth="1.8"
        />

        {/* House Rashi Numbers & Planet Abbreviations */}
        {HOUSE_LAYOUT.map(({house, rashiPos, planetsPos}) => {
          const rashiNumber = ((baseRashiIndex + house - 1) % 12) + 1;
          const list = planetsByHouse.get(house) ?? [];
          const row1 = list.slice(0, 2).join(' ');
          const row2 = list.slice(2, 4).join(' ');
          const row3 = list.slice(4).join(' ');
          const rows = [row1, row2, row3].filter(Boolean);

          return (
            <g key={house}>
              <text
                x={rashiPos[0]}
                y={rashiPos[1]}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11.5"
                fontWeight="700"
                fill="#8C5A1E"
              >
                {rashiNumber}
              </text>

              {rows.map((textRow, idx) => {
                const offset = (idx - (rows.length - 1) / 2) * 14;
                return (
                  <text
                    key={`${house}-r-${idx}`}
                    x={planetsPos[0]}
                    y={planetsPos[1] + offset}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={rows.length > 2 ? '11' : '12.5'}
                    fontWeight="700"
                    fill="#1A4A43"
                  >
                    {textRow}
                  </text>
                );
              })}
            </g>
          );
        })}
      </svg>

      <p className="mt-2.5 text-center text-[10.5px] leading-relaxed text-[#6E5C3E] dark:text-[#B9AD8D]">
        सू=सूर्य · चं=चंद्र · मं=मंगल · बु=बुध · गु=गुरु · शु=शुक्र · श=शनि · रा=राहु · के=केतु
      </p>
    </div>
  );
};
