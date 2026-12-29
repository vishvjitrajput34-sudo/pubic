import type {
  HastRekhaReport,
  LineReading,
  MountReading,
  SpecialSignReading,
} from '../types/hastRekha';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbEw8M2KGGGPhtKvLO2S';
const INSTAGRAM_URL = 'https://www.instagram.com/singh_vishvjit?cnvx=ZGV5Mm9oeHJ3azBo';
const GANESH_COVER_PATH = '/src/assets/images/shri_ganesh_cover_1798491906748.jpg';
const DEVELOPER_PHOTO_PATH = '/assets/aistudio/WhatsApp_Image_2026-12-27_at_1.14.50_AM_f3d7fcaf.jpeg';

const APP_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="48" height="48" fill="none">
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

const esc = (raw: string): string =>
  String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const resolveAssetSrc = (assetPath: string): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${assetPath}`;
  }
  return assetPath;
};

const pageHeader = (title: string): string => `
  <div class="pill-header">
    <span class="line"></span>
    <span class="pill-title">${esc(title)}</span>
    <span class="line"></span>
  </div>`;

const pageFooter = (pageNum: number): string => `
  <div class="page-footer">
    <span class="pg-spacer"></span>
    <span class="pg-badge">${pageNum}</span>
    <span class="pg-brand">Lanternleaf</span>
  </div>`;

const wrapPage = (pageNum: number, title: string, bodyHtml: string): string => `
  <section class="sheet content-sheet page-break">
    <div class="sheet-inner">
      ${pageHeader(title)}
      <div class="sheet-body">${bodyHtml}</div>
      ${pageFooter(pageNum)}
    </div>
  </section>`;

const renderLineBox = (reading: LineReading, accentHex: string): string => `
  <div class="line-card avoid-break" style="border-left-color:${accentHex};">
    <div class="line-card-head">
      <div>
        <div class="line-title">${esc(reading.hindiTitle)}</div>
        <div class="line-sub">${esc(reading.name)}</div>
      </div>
      <span class="status-pill">${esc(reading.status)}</span>
    </div>
    <p class="line-p"><strong>दिखावट:</strong> ${esc(reading.appearance)}</p>
    <p class="line-p">${esc(reading.meaning)}</p>
    <div class="guidance-bar"><strong>मार्गदर्शन:</strong> ${esc(reading.guidance)}</div>
  </div>`;

const signBadgeStyle = (nature: SpecialSignReading['nature']): string => {
  if (nature === 'शुभ') return 'background:#E6F4EC;color:#1A5D3A;border-color:#A5D6B8;';
  if (nature === 'सावधानी') return 'background:#FDECEC;color:#9A2E25;border-color:#F0B5AF;';
  return 'background:#FFF5DF;color:#8B5A12;border-color:#ECD08D;';
};

const mountBadgeStyle = (prominence: MountReading['prominence']): string => {
  if (prominence.includes('बलवान')) return 'background:#E6F4EC;color:#1A5D3A;';
  if (prominence.includes('कमजोर')) return 'background:#FDECEC;color:#9A2E25;';
  if (prominence.includes('स्पष्ट नहीं')) return 'background:#EFECE6;color:#5E6764;';
  return 'background:#FFF5DF;color:#8B5A12;';
};

export interface HastRekhaPdfOptions {
  report: HastRekhaReport;
  userName?: string;
  palmPhotoUrl?: string | null;
}

export const buildHastRekhaPatrikaHtml = ({
  report,
  userName,
  palmPhotoUrl,
}: HastRekhaPdfOptions): string => {
  const ganeshSrc = resolveAssetSrc(GANESH_COVER_PATH);
  const devPhotoSrc = resolveAssetSrc(DEVELOPER_PHOTO_PATH);
  const displayName = userName?.trim() || 'जातक';
  const generatedLabel = new Date().toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Page 2: Identity + Overall Summary + Timeline
  const timelineHtml = report.futureTimeline
    .map(
      (phase) => `
      <div class="timeline-card avoid-break">
        <div class="tl-period">${esc(phase.period)}</div>
        <div class="tl-focus">${esc(phase.focus)}</div>
        <p class="tl-text">${esc(phase.prediction)}</p>
      </div>`
    )
    .join('');

  const page2Body = `
    <div class="three-col" style="margin-bottom:14px;">
      <div class="meta-card">
        <div class="meta-label">कौन सा हाथ है?</div>
        <div class="meta-value">${esc(report.detectedHand)}</div>
        <p class="meta-note">${esc(report.handSideExplanation)}</p>
        <div class="meta-chip">${esc(report.dominantNote)}</div>
      </div>
      <div class="meta-card">
        <div class="meta-label">पुरुष / महिला अनुमान</div>
        <div class="meta-value">${esc(report.estimatedGender)}</div>
        <div class="meta-sub">संभावना: ${esc(report.genderConfidence)}</div>
        <p class="meta-note">${esc(report.genderBasis)}</p>
      </div>
      <div class="meta-card">
        <div class="meta-label">हथेली प्रकार व फ़ोटो स्पष्टता</div>
        <div class="meta-value">${esc(report.palmElement)}</div>
        <div class="meta-sub" style="color:#1F7A4C;">गुणवत्ता: ${esc(report.imageQuality)}</div>
        <p class="meta-note">${esc(report.imageQualityNote)}</p>
      </div>
    </div>

    <div class="sub-head">संपूर्ण भविष्य सार</div>
    <div class="ornament"><span>✦</span></div>
    <div class="summary-box">
      <p>${esc(report.overallSummary)}</p>
    </div>

    <div class="vitality-box">
      <strong>ऊर्जा एवं जीवन काल संकेत:</strong> ${esc(report.estimatedLifeVitality)}
    </div>

    <div class="sub-head" style="margin-top:16px;">जीवन काल की प्रमुख अवस्थाएँ</div>
    <div class="ornament"><span>✦</span></div>
    <div class="two-col">${timelineHtml}</div>
  `;

  // Page 3: 4 Major Lines
  const page3Body = `
    <p class="intro-para">सामुद्रिक शास्त्र के अनुसार हथेली की चार प्रमुख रेखाएँ स्वास्थ्य, बुद्धि, प्रेम और करियर-समृद्धि का मूल आधार होती हैं।</p>
    ${renderLineBox(report.majorLines.lifeLine, '#1F7A4C')}
    ${renderLineBox(report.majorLines.headLine, '#2563EB')}
    ${renderLineBox(report.majorLines.heartLine, '#C93A2B')}
    ${renderLineBox(report.majorLines.fateAndSunLine, '#D97706')}
  `;

  // Page 4: Special Lines & Signs
  const signsRows = report.specialLines.specialSigns
    .map(
      (s) => `
      <tr>
        <td class="bold" style="width:20%;">${esc(s.signName)}</td>
        <td style="width:20%;">${esc(s.location)}</td>
        <td style="width:14%;text-align:center;">
          <span class="nature-badge" style="${signBadgeStyle(s.nature)}">${esc(s.nature)}</span>
        </td>
        <td style="width:46%;">${esc(s.meaning)}</td>
      </tr>`
    )
    .join('');

  const page4Body = `
    <p class="intro-para">विवाह-संतान, यात्रा-विदेश योग तथा हथेली पर दिखाई देने वाले शुभ व सावधानी चिह्नों का विस्तृत विश्लेषण।</p>
    ${renderLineBox(report.specialLines.marriageAndChildren, '#BE185D')}
    ${renderLineBox(report.specialLines.travelAndForeign, '#0284C7')}

    <div class="sub-head" style="margin-top:14px;">हथेली के विशेष चिह्न</div>
    <div class="ornament"><span>✦</span></div>
    <table class="data-table">
      <thead>
        <tr>
          <th>चिह्न</th>
          <th>स्थान</th>
          <th style="text-align:center;">प्रभाव</th>
          <th>विस्तृत अर्थ</th>
        </tr>
      </thead>
      <tbody>${signsRows}</tbody>
    </table>
  `;

  // Page 5: 6 Mounts + Hand Shape & Personality
  const mountsGrid = report.mounts
    .map(
      (m) => `
      <div class="mount-card avoid-break">
        <div class="mount-head">
          <div>
            <div class="mount-name">${esc(m.mountName)}</div>
            <div class="mount-planet">ग्रह: ${esc(m.planet)}</div>
          </div>
          <span class="mount-badge" style="${mountBadgeStyle(m.prominence)}">${esc(m.prominence)}</span>
        </div>
        <p class="mount-text">${esc(m.meaning)}</p>
      </div>`
    )
    .join('');

  const page5Body = `
    <div class="sub-head">ग्रहों का प्रभाव — सभी 6 प्रमुख पर्वत (Mounts)</div>
    <div class="ornament"><span>✦</span></div>
    <div class="two-col" style="gap:10px;">${mountsGrid}</div>

    <div class="sub-head" style="margin-top:18px;">स्वभाव और व्यक्तित्व (हथेली, उंगलियाँ और अंगूठा)</div>
    <div class="ornament"><span>✦</span></div>
    <div class="three-col" style="gap:10px;">
      <div class="profile-mini">
        <div class="pm-title">हथेली का आकार और रंग</div>
        <p>${esc(report.handAndFingersProfile.palmShapeAndColor)}</p>
      </div>
      <div class="profile-mini">
        <div class="pm-title">उंगलियों की लंबाई व बनावट</div>
        <p>${esc(report.handAndFingersProfile.fingersLengthAndShape)}</p>
      </div>
      <div class="profile-mini">
        <div class="pm-title">अंगूठा और इच्छाशक्ति</div>
        <p>${esc(report.handAndFingersProfile.thumbAndWillpower)}</p>
      </div>
    </div>
    <div class="summary-box" style="margin-top:12px;">
      <p><strong>व्यक्तित्व सारांश:</strong> ${esc(report.handAndFingersProfile.personalitySummary)}</p>
    </div>
  `;

  // Page 6: Lucky Points & Remedies
  const remediesHtml = report.remedies
    .map(
      (item, idx) => `
      <div class="remedy-item avoid-break">
        <span class="rem-num">${idx + 1}</span>
        <span>${esc(item)}</span>
      </div>`
    )
    .join('');

  const page6Body = `
    <div class="sub-head">हस्तरेखा अनुसार शुभ तत्व</div>
    <div class="ornament"><span>✦</span></div>
    <table class="kv-table" style="margin-bottom:18px;">
      <tbody>
        <tr><td>शुभ रंग (Lucky Color)</td><td>${esc(report.luckyPoints.luckyColor)}</td></tr>
        <tr><td>शुभ वार (Lucky Day)</td><td>${esc(report.luckyPoints.luckyDay)}</td></tr>
        <tr><td>शुभ अंक (Lucky Number)</td><td>${esc(report.luckyPoints.luckyNumber)}</td></tr>
        <tr><td>शुभ दिशा (Lucky Direction)</td><td>${esc(report.luckyPoints.luckyDirection)}</td></tr>
        <tr><td>अनुकूल ग्रह (Friendly Planet)</td><td>${esc(report.luckyPoints.friendlyPlanet)}</td></tr>
      </tbody>
    </table>

    <div class="sub-head">सरल सामुद्रिक उपाय एवं सुझाव</div>
    <div class="ornament"><span>✦</span></div>
    <div class="remedy-list">${remediesHtml}</div>

    <div class="quote-banner" style="margin-top:20px;">
      <div style="font-family:'Noto Serif Devanagari',serif;font-size:13.5px;font-weight:700;color:#B85B00;margin-bottom:6px;">
        सामुद्रिक शास्त्र का मूल संदेश
      </div>
      <p style="margin:0;font-size:10.6px;line-height:1.68;color:#3A3F50;">
        “हथेली की रेखाएँ दिशा और प्रवृत्ति का संकेत देती हैं, परंतु मनुष्य का सच्चा भाग्य उसके परिश्रम, शुद्ध विचार, विनम्र व्यवहार और सत्कर्मों से निर्मित होता है। नियमित ध्यान, सकारात्मक संकल्प और दूसरों की सेवा जीवन की हर रेखा को शुभ बनाती है।”
      </p>
    </div>

    <p class="tiny-note" style="margin-top:16px;">${esc(report.disclaimer)}</p>
  `;

  return `<!doctype html>
<html lang="hi">
<head>
  <meta charset="utf-8" />
  <title>हस्तरेखा AI पत्रिका — ${esc(displayName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #EFEAE1;
      color: #1F2430;
      font-family: "Noto Sans Devanagari", system-ui, sans-serif;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .sheet {
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      background: #FFFFFF;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .page-break {
      page-break-before: always;
      break-before: page;
    }
    @media screen {
      .sheet {
        margin: 14px auto;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.14);
      }
    }
    @media print {
      body { background: #FFFFFF; }
      .sheet { margin: 0; box-shadow: none; width: 210mm; height: 297mm; }
    }
    .mandala-bg {
      background-color: #FFFFFF;
      background-image:
        radial-gradient(circle at 20% 18%, rgba(245, 130, 13, 0.08) 0 85px, transparent 86px),
        radial-gradient(circle at 82% 84%, rgba(26, 74, 67, 0.07) 0 110px, transparent 111px);
    }
    /* COVER */
    .cover-sheet { justify-content: space-between; text-align: center; }
    .cover-top { padding: 34px 24px 10px; }
    .cover-ganesh {
      width: 170px;
      height: 170px;
      object-fit: cover;
      border-radius: 50%;
      border: 4px solid #F5820D;
      box-shadow: 0 10px 26px rgba(245, 130, 13, 0.28);
      display: block;
      margin: 0 auto 12px;
    }
    .cover-invocation {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 24px;
      font-weight: 700;
      color: #C95B14;
      letter-spacing: 0.04em;
    }
    .cover-band {
      background: #F5820D;
      color: #FFFFFF;
      padding: 26px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .cover-title {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 32px;
      font-weight: 700;
      line-height: 1.2;
    }
    .cover-name {
      font-size: 20px;
      font-weight: 700;
      color: #FFF6DC;
    }
    .cover-meta {
      font-size: 13px;
      font-weight: 500;
      opacity: 0.96;
    }
    .cover-palm-frame {
      margin-top: 8px;
      width: 148px;
      height: 162px;
      border-radius: 16px;
      padding: 5px;
      background: #FFF6DC;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
    }
    .cover-palm-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 12px;
      display: block;
    }
    .cover-bottom { padding: 24px 24px 36px; }
    .gen-by { font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #8C8275; margin-bottom: 10px; }
    .brand-lockup {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      text-align: left;
    }
    .brand-lockup svg { width: 48px; height: 48px; border-radius: 12px; }
    .brand-lockup-name { font-family: "Noto Serif Devanagari", serif; font-size: 24px; font-weight: 700; color: #1A4A43; line-height: 1.1; }
    .brand-lockup-tag { font-size: 11px; color: #6B645A; }
    /* CONTENT */
    .content-sheet {
      border-left: 7px solid #F5820D;
      border-right: 7px solid #F5820D;
    }
    .sheet-inner {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 18px 24px 14px;
    }
    .sheet-body { flex: 1; }
    .pill-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 14px;
    }
    .pill-header .line { flex: 1; height: 2px; background: #F5820D; }
    .pill-title {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 16.5px;
      font-weight: 700;
      color: #D96A00;
      border: 2px solid #F5820D;
      border-radius: 26px;
      padding: 4px 22px;
      background: #FFFFFF;
      white-space: nowrap;
    }
    .page-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 14px;
      padding-top: 8px;
      border-top: 1px dashed #E6D8C3;
    }
    .pg-spacer { width: 80px; }
    .pg-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1.5px solid #D9CBB5;
      font-size: 11px;
      font-weight: 700;
      color: #6B6256;
    }
    .pg-brand { width: 80px; text-align: right; font-size: 10.5px; color: #9E9588; }
    .sub-head {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 14px;
      font-weight: 700;
      color: #20243C;
      text-align: center;
      margin: 2px 0;
    }
    .ornament { text-align: center; font-size: 9px; color: #8A2C2C; margin-bottom: 10px; }
    .ornament::before, .ornament::after {
      content: "";
      display: inline-block;
      width: 56px;
      height: 1px;
      background: #D8CBB8;
      vertical-align: middle;
      margin: 0 6px;
    }
    .intro-para { font-size: 10.5px; color: #3A3F50; text-align: center; margin: 0 0 12px; }
    .tiny-note { font-size: 9.4px; color: #6B6F7D; text-align: center; margin: 0; line-height: 1.5; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .three-col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    /* Meta & Summary */
    .meta-card {
      border: 1.5px solid #EBDAC0;
      border-radius: 10px;
      padding: 11px 12px;
      background: #FFFBF4;
    }
    .meta-label { font-size: 9.5px; font-weight: 700; color: #B35A14; }
    .meta-value { font-family: "Noto Serif Devanagari", serif; font-size: 15px; font-weight: 700; color: #17211F; margin-top: 3px; }
    .meta-sub { font-size: 9.6px; font-weight: 700; color: #5E4A22; margin-top: 2px; }
    .meta-note { font-size: 9.3px; line-height: 1.48; color: #434E4B; margin: 5px 0 0; }
    .meta-chip {
      margin-top: 6px;
      background: #F4EAD8;
      border-radius: 6px;
      padding: 4px 6px;
      font-size: 8.6px;
      line-height: 1.38;
      color: #4D3B1D;
    }
    .summary-box {
      border: 1.5px solid #EAE2D2;
      border-left: 5px solid #1A4A43;
      border-radius: 8px;
      background: #F9FBF9;
      padding: 11px 14px;
      font-size: 10.6px;
      line-height: 1.68;
      color: #26312E;
    }
    .summary-box p { margin: 0; }
    .vitality-box {
      margin-top: 10px;
      border: 1.5px solid #F0D2A2;
      border-radius: 8px;
      background: #FFF7E6;
      padding: 9px 13px;
      font-size: 10.3px;
      line-height: 1.58;
      color: #553B10;
    }
    .timeline-card {
      border: 1px solid #EAE2D2;
      border-top: 3px solid #F5820D;
      border-radius: 8px;
      padding: 10px 12px;
      background: #FFFFFF;
    }
    .tl-period { font-size: 10px; font-weight: 700; color: #C95B14; }
    .tl-focus { font-size: 11.5px; font-weight: 700; color: #17211F; margin-top: 2px; }
    .tl-text { font-size: 9.8px; line-height: 1.52; color: #3A4240; margin: 5px 0 0; }
    /* Line Cards */
    .line-card {
      border: 1px solid #EAE2D2;
      border-left: 5px solid #1A4A43;
      border-radius: 9px;
      padding: 11px 14px;
      background: #FFFDF9;
      margin-bottom: 12px;
    }
    .line-card-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      margin-bottom: 6px;
    }
    .line-title { font-family: "Noto Serif Devanagari", serif; font-size: 13.5px; font-weight: 700; color: #17211F; }
    .line-sub { font-size: 9px; color: #6B7773; }
    .status-pill {
      font-size: 9px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 12px;
      background: #F4EAD8;
      color: #5E4A22;
      white-space: nowrap;
    }
    .line-p { font-size: 9.9px; line-height: 1.55; color: #303A37; margin: 4px 0; }
    .guidance-bar {
      margin-top: 6px;
      background: #FAF3E3;
      border-left: 3px solid #D97706;
      border-radius: 5px;
      padding: 6px 9px;
      font-size: 9.4px;
      line-height: 1.48;
      color: #4D3B1A;
    }
    /* Tables */
    table.data-table { width: 100%; border-collapse: collapse; font-size: 9.8px; }
    table.data-table th {
      background: #F5820D;
      color: #FFFFFF;
      font-weight: 700;
      padding: 7px 8px;
      text-align: left;
    }
    table.data-table td {
      padding: 7px 8px;
      vertical-align: top;
      border-bottom: 1px solid #F3E6D6;
      line-height: 1.48;
    }
    table.data-table tbody tr:nth-child(even) td { background: #FFF8F0; }
    .nature-badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 10px;
      border: 1px solid transparent;
      font-size: 8.8px;
      font-weight: 700;
    }
    table.kv-table { width: 100%; border-collapse: collapse; font-size: 11px; border: 1.5px solid #F5820D; }
    table.kv-table td { padding: 8px 14px; border-bottom: 1px solid #F4E6D4; }
    table.kv-table tr:nth-child(even) td { background: #FFF8EE; }
    table.kv-table td:first-child { font-weight: 700; color: #2D3142; width: 42%; }
    .bold { font-weight: 700; }
    /* Mounts */
    .mount-card {
      border: 1px solid #EAE2D2;
      border-radius: 8px;
      padding: 10px 11px;
      background: #FFFBF5;
    }
    .mount-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; margin-bottom: 5px; }
    .mount-name { font-size: 11.2px; font-weight: 700; color: #17211F; }
    .mount-planet { font-size: 8.8px; color: #6B7773; }
    .mount-badge { font-size: 8.4px; font-weight: 700; padding: 2px 6px; border-radius: 6px; white-space: nowrap; }
    .mount-text { font-size: 9.4px; line-height: 1.48; color: #36403D; margin: 0; }
    .profile-mini {
      border: 1px solid #EAE2D2;
      border-radius: 8px;
      padding: 10px;
      background: #FFFFFF;
    }
    .pm-title { font-size: 10px; font-weight: 700; color: #B35A14; margin-bottom: 5px; }
    .profile-mini p { font-size: 9.4px; line-height: 1.5; color: #343E3B; margin: 0; }
    /* Remedies */
    .remedy-list { display: flex; flex-direction: column; gap: 8px; }
    .remedy-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      border: 1px solid #EAE2D2;
      border-radius: 8px;
      padding: 9px 12px;
      background: #FFFDF8;
      font-size: 10.4px;
      line-height: 1.55;
      color: #2B3431;
    }
    .rem-num {
      flex-shrink: 0;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #F5820D;
      color: #FFFFFF;
      font-size: 10px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .quote-banner {
      border-left: 5px solid #F5820D;
      background: #FFF8EE;
      border-radius: 6px;
      padding: 14px 16px;
    }
    /* CLOSING */
    .closing-sheet { justify-content: space-between; text-align: center; }
    .closing-message {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 40px 48px;
    }
    .closing-message p {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 16px;
      line-height: 1.85;
      color: #363A48;
      max-width: 480px;
    }
    .closing-band {
      background: #F5820D;
      color: #FFFFFF;
      padding: 34px 32px 30px;
    }
    .closing-dev-card {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 24px;
      text-align: left;
      max-width: 600px;
      margin: 0 auto;
    }
    .closing-dev-photo-frame {
      flex-shrink: 0;
      width: 118px;
      height: 118px;
      border-radius: 18px;
      padding: 4px;
      background: #FFF4D6;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
    }
    .closing-dev-photo {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top;
      border-radius: 14px;
      display: block;
    }
    .closing-brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }
    .closing-brand svg {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      border: 1.5px solid #FFE3A8;
    }
    .closing-dev-name {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 20px;
      font-weight: 700;
      margin: 2px 0 4px;
    }
    .closing-links { font-size: 12px; line-height: 1.72; opacity: 0.96; }
    .closing-links a { color: #FFF4D6; text-decoration: underline; font-weight: 600; }
    .closing-disclaimer {
      margin-top: 16px;
      font-size: 9.2px;
      opacity: 0.88;
      max-width: 580px;
      margin-left: auto;
      margin-right: auto;
      line-height: 1.45;
      text-align: center;
    }
    .avoid-break { page-break-inside: avoid; break-inside: avoid; }
  </style>
</head>
<body>

  <!-- ===== PAGE 1: SACRED COVER PAGE ===== -->
  <section class="sheet cover-sheet mandala-bg">
    <div class="cover-top">
      <img src="${esc(ganeshSrc)}" alt="श्री गणेश" class="cover-ganesh" onerror="this.style.display='none'"/>
      <div class="cover-invocation">॥ श्री गणेशाय नमः ॥</div>
    </div>

    <div class="cover-band">
      <div class="cover-title">श्री हस्तरेखा AI पत्रिका</div>
      <div class="cover-name">${esc(displayName)}</div>
      <div class="cover-meta">${esc(report.detectedHand)} &nbsp;·&nbsp; ${esc(report.estimatedGender)}</div>
      <div class="cover-meta">${esc(generatedLabel)}</div>
      ${
        palmPhotoUrl
          ? `<div class="cover-palm-frame"><img src="${esc(palmPhotoUrl)}" alt="हथेली" class="cover-palm-img" /></div>`
          : ''
      }
    </div>

    <div class="cover-bottom">
      <div class="gen-by">generated by</div>
      <div class="brand-lockup">
        ${APP_LOGO_SVG}
        <div>
          <div class="brand-lockup-name">Lanternleaf</div>
          <div class="brand-lockup-tag">कहानी · भक्ति · पंचांग · कुंडली · हस्तरेखा AI</div>
        </div>
      </div>
    </div>
  </section>

  ${wrapPage(2, 'हाथ की पहचान, भविष्य सार एवं जीवन काल', page2Body)}
  ${wrapPage(3, '1. जीवन के मुख्य पहलू (प्रमुख रेखाएँ)', page3Body)}
  ${wrapPage(4, '2. विशेष रेखाएँ एवं शुभ-अशुभ चिह्न', page4Body)}
  ${wrapPage(5, '3. सभी 6 पर्वत एवं व्यक्तित्व विश्लेषण', page5Body)}
  ${wrapPage(6, 'शुभ तत्व एवं सरल सामुद्रिक उपाय', page6Body)}

  <!-- ===== PAGE 7: CLOSING & DEVELOPER CREDIT ===== -->
  <section class="sheet closing-sheet mandala-bg">
    <div class="closing-message">
      <div class="ornament" style="width:240px;"><span>✦</span></div>
      <p>
        Lanternleaf का उद्देश्य भारतीय संस्कृति, लोक-कथाओं, भक्ति साधना, दैनिक पंचांग, वैदिक कुंडली एवं सामुद्रिक शास्त्र (हस्तरेखा ज्ञान) को सरल, सुंदर और विश्वसनीय रूप में आपके जीवन से जोड़ना है।
      </p>
      <p style="font-size:18px;font-weight:700;color:#C95B14;margin-top:12px;">॥ शुभम् भवतु · कल्याणमस्तु ॥</p>
      <div class="ornament" style="width:240px;margin-top:10px;"><span>✦</span></div>
    </div>

    <div class="closing-band">
      <div class="closing-dev-card">
        <div class="closing-dev-photo-frame">
          <img src="${esc(devPhotoSrc)}" alt="Vishvjeet Kumar Singh" class="closing-dev-photo" onerror="this.parentElement.style.display='none'"/>
        </div>
        <div>
          <div class="closing-brand">
            ${APP_LOGO_SVG}
            <div style="text-align:left;">
              <div style="font-size:19px;font-weight:700;line-height:1.1;">Lanternleaf</div>
              <div style="font-size:10.5px;opacity:0.9;">Generated on ${esc(generatedLabel)}</div>
            </div>
          </div>
          <div class="closing-dev-name">Developed by Vishvjeet Kumar Singh</div>
          <div class="closing-links">
            📍 Khagaria, Bihar, India<br/>
            📸 Instagram: <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer">@singh_vishvjit</a><br/>
            💬 WhatsApp Channel: <a href="${WHATSAPP_CHANNEL_URL}" target="_blank" rel="noopener noreferrer">Join Lanternleaf Updates Channel</a>
          </div>
        </div>
      </div>

      <div class="closing-disclaimer">
        ${esc(report.disclaimer)}
      </div>
    </div>
  </section>

</body>
</html>`;
};

/**
 * Opens the browser's crisp vector Print / Save-as-PDF dialog using a hidden
 * same-origin iframe (matches exportKundliPdf behavior, never uses window.open).
 */
export const exportHastRekhaPdf = (
  options: HastRekhaPdfOptions,
  onStatus?: (msg: string) => void
): void => {
  if (typeof document === 'undefined') return;
  const html = buildHastRekhaPatrikaHtml(options);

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
  onStatus?.('प्रिंट विंडो में “Save as PDF” चुनकर संपूर्ण 7-पृष्ठ हस्तरेखा पत्रिका सेव करें।');

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 2000);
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
      void docWithFonts.fonts.ready.then(() => window.setTimeout(triggerPrint, 350));
    } else {
      window.setTimeout(triggerPrint, 750);
    }
  };
};
