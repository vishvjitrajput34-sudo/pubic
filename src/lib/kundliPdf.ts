import type {KundliReport, PlanetPosition} from './kundli';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbEw8M2KGGGPhtKvLO2S';
const INSTAGRAM_URL = 'https://www.instagram.com/singh_vishvjit?cnvx=ZGV5Mm9oeHJ3azBo';

const APP_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="54" height="54" fill="none">
  <rect width="512" height="512" rx="112" fill="#1A4A43"/>
  <circle cx="256" cy="214" r="112" fill="#F2EFE7" opacity="0.1"/>
  <path d="M256 128C226 128 202 152 202 182V298C202 315 216 328 232 328H280C296 328 310 315 310 298V182C310 152 286 128 256 128Z" fill="#235F56" stroke="#E2B459" stroke-width="10"/>
  <path d="M256 164C239 188 228 214 228 242C228 265 240 282 256 286C272 282 284 265 284 242C284 214 273 188 256 164Z" fill="#F2CB78"/>
  <path d="M256 202C247 218 242 232 242 246C242 259 248 268 256 271C264 268 270 259 270 246C270 232 265 218 256 202Z" fill="#FFF7DE"/>
  <rect x="190" y="324" width="132" height="22" rx="11" fill="#E2B459"/>
  <path d="M164 388C206 372 244 378 256 392C268 378 306 372 348 388" stroke="#F6F4EF" stroke-width="14" stroke-linecap="round"/>
  <path d="M174 362C212 348 242 354 256 368C270 354 300 348 338 362" stroke="#E2B459" stroke-width="10" stroke-linecap="round" opacity="0.85"/>
  <path d="M256 102V128" stroke="#E2B459" stroke-width="10" stroke-linecap="round"/>
  <circle cx="256" cy="96" r="10" fill="#E2B459"/>
</svg>`;

const SWASTIK_SVG = `<svg viewBox="0 0 64 64" width="32" height="32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="2" y="2" width="60" height="60" rx="10" fill="#FFF5DF" stroke="#9B2318" stroke-width="2.5"/>
  <path d="M32 14V50M14 32H50M32 14H46M50 32V46M32 50H18M14 32V18" stroke="#9B2318" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <circle cx="23" cy="23" r="2.6" fill="#B8860B"/>
  <circle cx="41" cy="23" r="2.6" fill="#B8860B"/>
  <circle cx="23" cy="41" r="2.6" fill="#B8860B"/>
  <circle cx="41" cy="41" r="2.6" fill="#B8860B"/>
</svg>`;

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

const esc = (raw: string): string =>
  String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const buildNorthChartSvg = (
  title: string,
  subtitle: string,
  baseRashiIndex: number,
  planets: PlanetPosition[]
): string => {
  const map = new Map<number, string[]>();
  for (let h = 1; h <= 12; h++) map.set(h, []);
  for (const p of planets) {
    const h = ((p.rashiIndex - baseRashiIndex + 12) % 12) + 1;
    map.get(h)?.push(p.abbrHi);
  }

  const labels = HOUSE_LAYOUT.map(({house, rashiPos, planetsPos}) => {
    const rNum = ((baseRashiIndex + house - 1) % 12) + 1;
    const list = map.get(house) ?? [];
    const rows = [list.slice(0, 2).join(' '), list.slice(2, 4).join(' '), list.slice(4).join(' ')].filter(Boolean);
    const pTexts = rows
      .map((txt, idx) => {
        const offset = (idx - (rows.length - 1) / 2) * 14;
        return `<text x="${planetsPos[0]}" y="${planetsPos[1] + offset}" text-anchor="middle" dominant-baseline="middle" font-size="${rows.length > 2 ? '11' : '12.5'}" font-weight="700" fill="#1A4A43">${esc(txt)}</text>`;
      })
      .join('');
    return `<text x="${rashiPos[0]}" y="${rashiPos[1]}" text-anchor="middle" dominant-baseline="middle" font-size="11.5" font-weight="700" fill="#9B2318">${rNum}</text>${pTexts}`;
  }).join('');

  return `
    <div class="chart-card">
      <div class="chart-title">${esc(title)}</div>
      <div class="chart-sub">${esc(subtitle)}</div>
      <svg viewBox="0 0 300 300" width="100%" style="max-width:210px;display:block;margin:6px auto 0;">
        <rect x="4" y="4" width="292" height="292" rx="8" fill="#FFFDF6" stroke="#8C1D13" stroke-width="2.6"/>
        <line x1="4" y1="4" x2="296" y2="296" stroke="#B8860B" stroke-width="1.6"/>
        <line x1="296" y1="4" x2="4" y2="296" stroke="#B8860B" stroke-width="1.6"/>
        <polygon points="150,4 296,150 150,296 4,150" fill="none" stroke="#8C1D13" stroke-width="1.8"/>
        ${labels}
      </svg>
    </div>
  `;
};

export const buildKundliPatrikaHtml = (report: KundliReport): string => {
  const generatedLabel = new Date(report.generatedAt).toLocaleDateString('hi-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const planetRows = report.planets
    .map(
      (p) => `
      <tr>
        <td class="bold">${esc(p.nameHi)} (${esc(p.abbrHi)})</td>
        <td>${esc(p.rashiName)}</td>
        <td class="num">${p.degreeInRashi.toFixed(1)}°</td>
        <td class="num">${p.houseFromLagna}वाँ</td>
        <td>${esc(p.nakshatraName)} (${p.nakshatraPada})</td>
        <td>${esc(p.navamsaRashiName)}</td>
        <td class="dignity ${p.dignity === 'उच्च' || p.dignity === 'स्वगृही' ? 'good' : p.dignity === 'नीच' ? 'warn' : ''}">${esc(p.dignity)}</td>
      </tr>`
    )
    .join('');

  const mahaRows = report.mahadashas
    .map(
      (m) => `
      <tr class="${m.status === 'active' ? 'active-row' : ''}">
        <td class="bold">${esc(m.planet)} महादशा ${m.status === 'active' ? '★ (वर्तमान)' : ''}</td>
        <td class="num">${esc(m.startDateLabel)} – ${esc(m.endDateLabel)}</td>
        <td class="num">${m.years} वर्ष</td>
        <td>${esc(m.status === 'active' ? 'सक्रिय' : m.status === 'past' ? 'बीत चुकी' : 'आगामी')}</td>
      </tr>`
    )
    .join('');

  const antarRows = report.activeAntardashas
    .map(
      (a) => `
      <tr class="${a.status === 'active' ? 'active-row' : ''}">
        <td class="bold">${esc(report.activeMahadasha.planet)} – ${esc(a.planet)} ${a.status === 'active' ? '★' : ''}</td>
        <td class="num">${esc(a.startDateLabel)} – ${esc(a.endDateLabel)}</td>
        <td class="num">${a.months} माह</td>
        <td>${esc(a.status === 'active' ? 'वर्तमान' : a.status === 'past' ? 'बीत चुकी' : 'आगामी')}</td>
      </tr>`
    )
    .join('');

  const bhavaRows = report.bhavaPhal
    .map(
      (b) => `
      <tr>
        <td class="bold" style="white-space:nowrap;">${b.house}. ${esc(b.nameHi)}</td>
        <td>${esc(b.rashiName)} (${esc(b.lord)})</td>
        <td>${b.planetsHere.length ? esc(b.planetsHere.join(', ')) : '—'}</td>
        <td>${esc(b.summaryHi)}</td>
      </tr>`
    )
    .join('');

  const yogaCards = report.yogas
    .map(
      (y) => `
      <div class="mini-card yoga-card">
        <div class="mini-title">${esc(y.title)}</div>
        <div class="mini-text">${esc(y.description)}</div>
      </div>`
    )
    .join('');

  const predItems: Array<[string, string]> = [
    ['स्वभाव एवं व्यक्तित्व', report.predictions.nature],
    ['शिक्षा एवं विद्या', report.predictions.education],
    ['करियर एवं आजीविका', report.predictions.career],
    ['धन एवं आर्थिक स्थिति', report.predictions.wealth],
    ['विवाह एवं नवांश फल', report.predictions.marriage],
    ['स्वास्थ्य एवं जीवन-ऊर्जा', report.predictions.health],
    ['भाग्योदय वर्ष एवं समय', report.predictions.fortuneYears],
    ['वर्तमान महादशा/अंतर्दशा मार्गदर्शन', report.predictions.currentGuidance],
  ];

  const predCards = predItems
    .map(
      ([t, txt]) => `
      <div class="mini-card">
        <div class="mini-title">${esc(t)}</div>
        <div class="mini-text">${esc(txt)}</div>
      </div>`
    )
    .join('');

  const remediesHtml = report.remedies
    .map((r, i) => `<li><strong>${i + 1}.</strong> ${esc(r)}</li>`)
    .join('');

  return `<!doctype html>
<html lang="hi">
<head>
  <meta charset="UTF-8"/>
  <title>श्री जन्म पत्रिका — ${esc(report.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@500;600;700&display=swap" rel="stylesheet"/>
  <style>
    @page {
      size: A4;
      margin: 9mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 0;
      background: #FFFBF0;
      color: #2B1B12;
      font-family: "Noto Sans Devanagari", "Noto Serif Devanagari", Georgia, serif;
      font-size: 11px;
      line-height: 1.5;
    }
    .patrika-page {
      border: 3px solid #7C1D13;
      border-radius: 10px;
      padding: 5px;
      background: #FFFBF0;
      margin-bottom: 10px;
    }
    .patrika-inner {
      border: 1.5px solid #B8860B;
      border-radius: 7px;
      padding: 14px 16px;
      background: #FFFDF7;
    }
    .page-break {
      page-break-before: always;
      break-before: page;
    }
    .avoid-break {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    /* Sacred Header */
    .sacred-banner {
      background: linear-gradient(135deg, #7C1D13 0%, #9E2A1E 50%, #7C1D13 100%);
      color: #FFF4D6;
      border: 2px solid #D4A43C;
      border-radius: 10px;
      padding: 12px 16px;
      text-align: center;
      margin-bottom: 12px;
    }
    .sacred-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .ganesh-text {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 20px;
      font-weight: 700;
      color: #F8D57E;
      letter-spacing: 0.4px;
    }
    .patrika-main-title {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 25px;
      font-weight: 700;
      color: #FFFFFF;
      margin: 4px 0 2px;
    }
    .patrika-brand-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin-top: 6px;
      font-size: 11px;
      color: #FDEBC0;
    }
    .patrika-brand-row svg {
      width: 30px;
      height: 30px;
      border-radius: 7px;
      border: 1px solid #F8D57E;
    }
    .nameplate {
      background: #FAF1D8;
      border: 1.5px solid #B8860B;
      border-radius: 8px;
      padding: 10px 14px;
      text-align: center;
      margin-bottom: 12px;
    }
    .nameplate .jataka {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 20px;
      font-weight: 700;
      color: #7C1D13;
    }
    .nameplate .meta {
      font-size: 10.5px;
      color: #4E3724;
      margin-top: 3px;
    }
    /* Section Headings */
    .sec-head {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 13.5px;
      font-weight: 700;
      color: #7C1D13;
      border-bottom: 2px solid #D4A43C;
      padding-bottom: 3px;
      margin: 12px 0 7px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .sec-head::before {
      content: "❖";
      color: #B8860B;
      font-size: 12px;
    }
    /* Grids & Tables */
    .info-grid {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
    }
    .info-grid td {
      border: 1px solid #E3D2AE;
      padding: 5px 8px;
      font-size: 10.2px;
      vertical-align: top;
    }
    .info-grid td.lbl {
      background: #FBF3DF;
      color: #6B3E16;
      font-weight: 700;
      width: 18%;
    }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
      font-size: 9.7px;
    }
    table.data-table th {
      background: #7C1D13;
      color: #FFF4D6;
      border: 1px solid #63160E;
      padding: 5px 6px;
      text-align: left;
      font-weight: 700;
    }
    table.data-table td {
      border: 1px solid #E0CDA4;
      padding: 4.5px 6px;
      vertical-align: top;
    }
    table.data-table tr:nth-child(even) td {
      background: #FCF7EA;
    }
    table.data-table tr.active-row td {
      background: #F5E6B8 !important;
      border-color: #B8860B;
    }
    .bold { font-weight: 700; color: #2B1B12; }
    .num { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .dignity.good { color: #1A4A43; font-weight: 700; }
    .dignity.warn { color: #9B2318; font-weight: 700; }
    /* Charts Row */
    .charts-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 8px 0 6px;
    }
    .chart-card {
      border: 1.5px solid #B8860B;
      border-radius: 8px;
      padding: 7px 6px 6px;
      background: #FAF3E2;
      text-align: center;
    }
    .chart-title {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 11px;
      font-weight: 700;
      color: #7C1D13;
    }
    .chart-sub {
      font-size: 8.8px;
      color: #6B5030;
    }
    .legend {
      font-size: 8.8px;
      text-align: center;
      color: #6B5030;
      margin: 4px 0 2px;
    }
    /* Cards */
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 7px;
    }
    .mini-card {
      border: 1px solid #DECAA0;
      border-left: 3.5px solid #7C1D13;
      border-radius: 7px;
      padding: 7px 9px;
      background: #FFFDF8;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .yoga-card {
      border-left-color: #1A4A43;
      background: #F4F9F6;
      border-color: #C7DCD2;
    }
    .mini-title {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 10.6px;
      font-weight: 700;
      color: #7C1D13;
      margin-bottom: 2px;
    }
    .yoga-card .mini-title { color: #1A4A43; }
    .mini-text {
      font-size: 9.6px;
      line-height: 1.48;
      color: #3B281B;
    }
    .remedy-list {
      margin: 4px 0 0;
      padding-left: 16px;
      font-size: 9.9px;
    }
    .remedy-list li { margin-bottom: 4px; }
    .highlight-box {
      background: #FBF1D6;
      border: 1.5px solid #C89B3C;
      border-radius: 8px;
      padding: 9px 12px;
      margin-bottom: 8px;
    }
    /* Developer Credit Footer Seal */
    .dev-footer {
      margin-top: 14px;
      border: 2px solid #1A4A43;
      border-radius: 10px;
      background: linear-gradient(135deg, #143631 0%, #1F5149 100%);
      color: #F6F4EF;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .dev-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .dev-left svg {
      width: 48px;
      height: 48px;
      flex-shrink: 0;
      border-radius: 10px;
      border: 1.5px solid #E2B459;
    }
    .dev-name {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 13.5px;
      font-weight: 700;
      color: #F8D57E;
    }
    .dev-info {
      font-size: 9.6px;
      color: #E7EFEA;
      line-height: 1.5;
    }
    .dev-info a {
      color: #FFE49E;
      text-decoration: none;
      font-weight: 600;
    }
    .dev-right {
      text-align: right;
      font-size: 9px;
      color: #D2E0DA;
      line-height: 1.45;
    }
    .disclaimer {
      margin-top: 8px;
      font-size: 8.6px;
      color: #6B5742;
      text-align: center;
      line-height: 1.4;
    }
  </style>
</head>
<body>

  <!-- ===== PAGE 1: SACRED COVER, PANCHANG, AVAKHADA & 3 CHARTS ===== -->
  <div class="patrika-page">
    <div class="patrika-inner">
      <div class="sacred-banner">
        <div class="sacred-top">
          ${SWASTIK_SVG}
          <div>
            <div class="ganesh-text">॥ श्री गणेशाय नमः ॥</div>
            <div class="patrika-main-title">संपूर्ण वैदिक जन्म पत्रिका</div>
          </div>
          ${SWASTIK_SVG}
        </div>
        <div class="patrika-brand-row">
          ${APP_LOGO_SVG}
          <span><strong>Lanternleaf</strong> · लाहिड़ी निरयण अयनांश पद्धति · संपूर्ण ऑफ़लाइन वैदिक गणना</span>
        </div>
      </div>

      <div class="nameplate">
        <div class="jataka">${esc(report.name)}</div>
        <div class="meta">
          <strong>जन्म तिथि:</strong> ${esc(report.dob)} &nbsp;|&nbsp;
          <strong>जन्म समय:</strong> ${esc(report.birthTime)} &nbsp;|&nbsp;
          <strong>जन्म स्थान:</strong> ${esc(report.resolvedCityNote)}
        </div>
        <div class="meta">
          <strong>निर्देशांक:</strong> ${esc(report.birthPanchang.coordinatesLabel)} &nbsp;|&nbsp;
          <strong>अयनांश:</strong> ${esc(report.birthPanchang.ayanamshaLabel)} &nbsp;|&nbsp;
          <strong>पत्रिका निर्माण तिथि:</strong> ${esc(generatedLabel)}
        </div>
      </div>

      <div class="sec-head">जन्म पंचांग विवरण</div>
      <table class="info-grid">
        <tr>
          <td class="lbl">जन्म वार</td><td>${esc(report.birthPanchang.vara)}</td>
          <td class="lbl">पक्ष व तिथि</td><td>${esc(report.birthPanchang.paksha)} — ${esc(report.birthPanchang.tithi)}</td>
          <td class="lbl">योग</td><td>${esc(report.birthPanchang.yoga)}</td>
        </tr>
        <tr>
          <td class="lbl">करण</td><td>${esc(report.birthPanchang.karana)}</td>
          <td class="lbl">जन्म नक्षत्र</td><td>${esc(report.moonNakshatra.name)} (चरण ${report.moonPada})</td>
          <td class="lbl">नामाक्षर</td><td class="bold">${esc(report.luckyLetter)}</td>
        </tr>
      </table>

      <div class="sec-head">विस्तृत अवकहड़ा चक्र एवं शुभ संकेत</div>
      <table class="info-grid">
        <tr>
          <td class="lbl">लग्न राशि</td><td class="bold">${esc(report.lagnaRashi.nameHi)} (${esc(report.lagnaRashi.lord)})</td>
          <td class="lbl">जन्म राशि (चंद्र)</td><td class="bold">${esc(report.moonRashi.nameHi)} (${esc(report.moonRashi.lord)})</td>
          <td class="lbl">नवांश लग्न (D9)</td><td class="bold">${esc(report.navamsaLagnaRashi.nameHi)}</td>
        </tr>
        <tr>
          <td class="lbl">सूर्य राशि</td><td>${esc(report.sunRashi.nameHi)} (${esc(report.sunRashi.nameEn)})</td>
          <td class="lbl">नक्षत्र स्वामी</td><td>${esc(report.avakhada.nakshatraLord)}</td>
          <td class="lbl">राशि तत्व / गुण</td><td>${esc(report.moonRashi.element)} / ${esc(report.moonRashi.quality)}</td>
        </tr>
        <tr>
          <td class="lbl">गण</td><td>${esc(report.moonNakshatra.gana)}</td>
          <td class="lbl">योनि</td><td>${esc(report.moonNakshatra.yoni)}</td>
          <td class="lbl">नाड़ी</td><td>${esc(report.moonNakshatra.nadi)}</td>
        </tr>
        <tr>
          <td class="lbl">वर्ण</td><td>${esc(report.avakhada.varna)}</td>
          <td class="lbl">वश्य</td><td>${esc(report.avakhada.vashya)}</td>
          <td class="lbl">पाया</td><td>${esc(report.avakhada.paya)}</td>
        </tr>
        <tr>
          <td class="lbl">शुभ रंग / वार</td><td>${esc(report.moonRashi.luckyColor)} · ${esc(report.moonRashi.luckyDay)}</td>
          <td class="lbl">शुभ अंक / दिशा</td><td>${esc(report.moonRashi.luckyNumber)} · ${esc(report.avakhada.luckyDirection)}</td>
          <td class="lbl">शुभ रत्न</td><td>${esc(report.moonRashi.luckyGem)}</td>
        </tr>
        <tr>
          <td class="lbl">इष्ट देव</td><td>${esc(report.avakhada.ishtaDevta)}</td>
          <td class="lbl">शुभ रुद्राक्ष</td><td>${esc(report.avakhada.rudraksha)}</td>
          <td class="lbl">भाग्योदय वर्ष</td><td>${esc(report.avakhada.bhagyodayaYears)}</td>
        </tr>
      </table>

      <div class="sec-head">त्रि-कुंडली चक्र (लग्न · चंद्र · नवांश D9)</div>
      <div class="charts-row avoid-break">
        ${buildNorthChartSvg('लग्न कुंडली (D1)', `लग्न: ${report.lagnaRashi.nameHi}`, report.lagnaIndex, report.planets)}
        ${buildNorthChartSvg('चंद्र कुंडली', `राशि: ${report.moonRashi.nameHi}`, report.moonRashi.index, report.planets)}
        ${buildNorthChartSvg('नवांश कुंडली (D9)', `नवांश: ${report.navamsaLagnaRashi.nameHi}`, report.navamsaLagnaIndex, report.navamsaPlanets)}
      </div>
      <div class="legend">सू=सूर्य · चं=चंद्र · मं=मंगल · बु=बुध · गु=गुरु · शु=शुक्र · श=शनि · रा=राहु · के=केतु</div>

      <div class="sec-head">वर्तमान दशा एवं मुख्य दोष सारांश</div>
      <div class="grid-3 avoid-break">
        <div class="mini-card">
          <div class="mini-title">वर्तमान महादशा / अंतर्दशा</div>
          <div class="mini-text"><strong>${esc(report.activeMahadasha.planet)}</strong> (${esc(report.activeMahadasha.startDateLabel)}–${esc(report.activeMahadasha.endDateLabel)})<br/>अंतर्दशा: <strong>${esc(report.activeAntardasha.planet)}</strong> (${esc(report.activeAntardasha.startDateLabel)}–${esc(report.activeAntardasha.endDateLabel)})</div>
        </div>
        <div class="mini-card">
          <div class="mini-title">मांगलिक व कालसर्प</div>
          <div class="mini-text">मांगलिक: <strong>${report.manglik.isManglik ? 'हाँ (आंशिक/पारंपरिक)' : 'नहीं (अमांगलिक)'}</strong><br/>कालसर्प योग: <strong>${report.kaalSarp.present ? 'संकेत उपस्थित' : 'दोष मुक्त'}</strong></div>
        </div>
        <div class="mini-card">
          <div class="mini-title">शनि साढ़े साती गोचर</div>
          <div class="mini-text"><strong>${esc(report.sadeSati.phaseLabel)}</strong><br/>वर्तमान शनि राशि: ${esc(report.sadeSati.currentSaturnRashi)}</div>
        </div>
      </div>
    </div>
  </div>

  <!-- ===== PAGE 2: NAVAGRAHA TABLE, 120-YEAR MAHADASHA & ANTARDASHA ===== -->
  <div class="patrika-page page-break">
    <div class="patrika-inner">
      <div class="sec-head" style="margin-top:0;">नवग्रह स्थिति तालिका (निरयण लाहिड़ी एवं नवांश D9)</div>
      <table class="data-table avoid-break">
        <thead>
          <tr>
            <th>ग्रह</th>
            <th>राशि (D1)</th>
            <th>अंश</th>
            <th>भाव</th>
            <th>नक्षत्र / चरण</th>
            <th>नवांश (D9)</th>
            <th>स्थिति</th>
          </tr>
        </thead>
        <tbody>${planetRows}</tbody>
      </table>

      <div class="sec-head">120 वर्षीय विंशोत्तरी महादशा चक्र</div>
      <table class="data-table avoid-break">
        <thead>
          <tr>
            <th>महादशा स्वामी</th>
            <th>समयावधि</th>
            <th>अवधि</th>
            <th>स्थिति</th>
          </tr>
        </thead>
        <tbody>${mahaRows}</tbody>
      </table>

      <div class="sec-head">सक्रिय ${esc(report.activeMahadasha.planet)} महादशा की अंतर्दशाएँ (उप-दशाएँ)</div>
      <table class="data-table avoid-break">
        <thead>
          <tr>
            <th>महादशा – अंतर्दशा</th>
            <th>समयावधि</th>
            <th>माह</th>
            <th>स्थिति</th>
          </tr>
        </thead>
        <tbody>${antarRows}</tbody>
      </table>

      <div class="highlight-box avoid-break">
        <div class="mini-title">वर्तमान ${esc(report.activeMahadasha.planet)} महादशा फल एवं उपाय</div>
        <div class="mini-text">${esc(report.activeMahadasha.phal)}</div>
        <div class="mini-text" style="margin-top:4px;"><strong>प्रमुख उपाय:</strong> ${esc(report.activeMahadasha.remedy)}</div>
      </div>
    </div>
  </div>

  <!-- ===== PAGE 3: ALL 12 HOUSES (BHAVA PHAL), DOSHAS & YOGAS ===== -->
  <div class="patrika-page page-break">
    <div class="patrika-inner">
      <div class="sec-head" style="margin-top:0;">संपूर्ण द्वादश भाव फल (1 से 12 भाव विश्लेषण)</div>
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:24%;">भाव</th>
            <th style="width:17%;">राशि (स्वामी)</th>
            <th style="width:18%;">स्थित ग्रह</th>
            <th>संक्षिप्त फल व महत्व</th>
          </tr>
        </thead>
        <tbody>${bhavaRows}</tbody>
      </table>

      <div class="sec-head">मांगलिक, कालसर्प एवं शनि साढ़े साती विचार</div>
      <div class="grid-3 avoid-break">
        <div class="mini-card">
          <div class="mini-title">मांगलिक विचार</div>
          <div class="mini-text">${esc(report.manglik.summary)}</div>
        </div>
        <div class="mini-card">
          <div class="mini-title">कालसर्प योग विचार</div>
          <div class="mini-text">${esc(report.kaalSarp.summary)}</div>
        </div>
        <div class="mini-card">
          <div class="mini-title">शनि साढ़े साती / ढैय्या</div>
          <div class="mini-text">${esc(report.sadeSati.summary)}</div>
        </div>
      </div>

      <div class="sec-head">कुंडली के प्रमुख शुभ योग</div>
      <div class="grid-2 avoid-break">${yogaCards}</div>
    </div>
  </div>

  <!-- ===== PAGE 4: PREDICTIONS, PAST LIFE, REMEDIES & DEVELOPER CREDIT ===== -->
  <div class="patrika-page page-break">
    <div class="patrika-inner">
      <div class="sec-head" style="margin-top:0;">संपूर्ण जीवन भविष्यफल</div>
      <div class="grid-2 avoid-break">${predCards}</div>

      <div class="sec-head">पिछला जन्म (पूर्व पुण्य व कर्म-संस्कार चिंतन — केतु भाव ${report.pastLife.ketuHouse})</div>
      <div class="highlight-box avoid-break">
        <div class="mini-title" style="font-size:12px;">${esc(report.pastLife.title)}</div>
        <div class="mini-text" style="margin-top:3px;">${esc(report.pastLife.insight)}</div>
        <div class="mini-text" style="margin-top:5px;"><strong>इस जन्म का मुख्य कर्म-पाठ:</strong> ${esc(report.pastLife.lesson)}</div>
      </div>
      <div class="grid-2 avoid-break">
        <div class="mini-card">
          <div class="mini-title">पूर्व पुण्य (पंचम भाव)</div>
          <div class="mini-text">${esc(report.pastLife.fifthHouseNote)}</div>
        </div>
        <div class="mini-card">
          <div class="mini-title">भाग्य व गुरु संस्कार (नवम भाव)</div>
          <div class="mini-text">${esc(report.pastLife.ninthHouseNote)}</div>
        </div>
      </div>

      <div class="sec-head">सरल वैदिक उपाय, बीज मंत्र व शुभ रुद्राक्ष</div>
      <div class="mini-card avoid-break">
        <div class="mini-text" style="margin-bottom:5px;">
          <strong>बीज मंत्र:</strong> ${esc(report.avakhada.beejMantra)} &nbsp;|&nbsp;
          <strong>रुद्राक्ष:</strong> ${esc(report.avakhada.rudraksha)} &nbsp;|&nbsp;
          <strong>इष्ट देव:</strong> ${esc(report.avakhada.ishtaDevta)}
        </div>
        <ul class="remedy-list">${remediesHtml}</ul>
      </div>

      <!-- Developer Seal Footer -->
      <div class="dev-footer">
        <div class="dev-left">
          ${APP_LOGO_SVG}
          <div>
            <div class="dev-name">Developed by Vishvjeet Kumar Singh</div>
            <div class="dev-info">
              📍 <strong>Address:</strong> Khagaria, Bihar, India<br/>
              📸 <strong>Instagram:</strong> <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer">@singh_vishvjit (${esc(INSTAGRAM_URL.split('?')[0])})</a><br/>
              💬 <strong>WhatsApp Channel:</strong> <a href="${WHATSAPP_CHANNEL_URL}" target="_blank" rel="noopener noreferrer">whatsapp.com/channel/0029VbEw8M2KGGGPhtKvLO2S</a>
            </div>
          </div>
        </div>
        <div class="dev-right">
          <strong style="color:#F8D57E;font-size:11px;">Lanternleaf</strong><br/>
          कहानी · भक्ति · पंचांग · कुंडली<br/>
          निर्माण: ${esc(generatedLabel)}<br/>
          शुभम भवतु ॥
        </div>
      </div>

      <div class="disclaimer">
        नोट: यह जन्म पत्रिका पारंपरिक वैदिक ज्योतिष एवं लाहिड़ी निरयण अयनांश पर आधारित ऑफ़लाइन गणना से तैयार की गई है। ग्रह अंश ~1° तक अनुमानित हैं। इसे आत्मचिंतन व आध्यात्मिक मार्गदर्शन के रूप में पढ़ें — किसी चिकित्सा, कानूनी या वित्तीय निर्णय हेतु योग्य विशेषज्ञ से परामर्श अवश्य लें।
      </div>
    </div>
  </div>

</body>
</html>`;
};

/**
 * Opens the browser's crisp vector Print / Save-as-PDF dialog using a hidden
 * same-origin iframe (never triggers popup blockers or window.open).
 */
export const exportKundliPdf = (report: KundliReport, onStatus?: (msg: string) => void): void => {
  if (typeof document === 'undefined') return;
  const html = buildKundliPatrikaHtml(report);

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.srcdoc = html;

  document.body.appendChild(iframe);
  onStatus?.('प्रिंट विंडो में “Save as PDF” चुनकर संपूर्ण पत्रिका सेव करें।');

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1500);
  };

  iframe.onload = () => {
    const win = iframe.contentWindow;
    if (!win) {
      cleanup();
      return;
    }
    const triggerPrint = () => {
      try {
        win.focus();
        win.print();
      } catch {
        // Ignore restricted WebView print errors
      } finally {
        cleanup();
      }
    };

    const docWithFonts = win.document as Document & {fonts?: {ready?: Promise<unknown>}};
    if (docWithFonts.fonts?.ready) {
      void docWithFonts.fonts.ready.then(() => window.setTimeout(triggerPrint, 250));
    } else {
      window.setTimeout(triggerPrint, 650);
    }
  };
};
