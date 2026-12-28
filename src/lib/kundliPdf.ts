import type {DivisionalChart, KundliReport, PlanetPosition} from './kundli';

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

const resolveAssetSrc = (assetPath: string): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${assetPath}`;
  }
  return assetPath;
};

const renderNorthDiamondSvg = (
  baseRashiIndex: number,
  planets: Array<{rashiIndex: number; abbrHi: string}>,
  maxWidthPx: number,
  showAscLabel = false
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
    if (showAscLabel && house === 1) list.push('लग्न');
    const rows = [list.slice(0, 2).join(' '), list.slice(2, 4).join(' '), list.slice(4).join(' ')].filter(Boolean);
    const pTexts = rows
      .map((txt, idx) => {
        const offset = (idx - (rows.length - 1) / 2) * 14;
        const fill = txt.includes('लग्न') ? '#1F4FD8' : '#222638';
        return `<text x="${planetsPos[0]}" y="${planetsPos[1] + offset}" text-anchor="middle" dominant-baseline="middle" font-size="${rows.length > 2 ? '11.5' : '13'}" font-weight="700" fill="${fill}">${esc(txt)}</text>`;
      })
      .join('');
    return `<text x="${rashiPos[0]}" y="${rashiPos[1]}" text-anchor="middle" dominant-baseline="middle" font-size="11.5" font-weight="700" fill="#B86B00">${rNum}</text>${pTexts}`;
  }).join('');

  return `<svg viewBox="0 0 300 300" width="100%" style="max-width:${maxWidthPx}px;display:block;margin:0 auto;">
    <rect x="4" y="4" width="292" height="292" fill="#FFF8BE" stroke="#E0A526" stroke-width="3"/>
    <line x1="4" y1="4" x2="296" y2="296" stroke="#E0A526" stroke-width="1.8"/>
    <line x1="296" y1="4" x2="4" y2="296" stroke="#E0A526" stroke-width="1.8"/>
    <polygon points="150,4 296,150 150,296 4,150" fill="none" stroke="#E0A526" stroke-width="2"/>
    ${labels}
  </svg>`;
};

const buildVargaBox = (chart: DivisionalChart): string => `
  <div class="varga-card avoid-break">
    <div class="varga-title">${esc(chart.titleHi)}</div>
    ${renderNorthDiamondSvg(chart.lagnaIndex, chart.planets, 168, false)}
    <div class="varga-sub">${esc(chart.significanceHi)}</div>
  </div>`;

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

const wrapPage = (pageNum: number, title: string, bodyHtml: string, isFirst = false): string => `
  <section class="sheet content-sheet${isFirst ? '' : ' page-break'}">
    <div class="sheet-inner">
      ${pageHeader(title)}
      <div class="sheet-body">${bodyHtml}</div>
      ${pageFooter(pageNum)}
    </div>
  </section>`;

const renderFriendshipTable = (
  title: string,
  planets: string[],
  matrix: string[][]
): string => `
  <div class="sub-head">${esc(title)}</div>
  <div class="ornament"><span>✦</span></div>
  <table class="data-table compact-table">
    <thead>
      <tr>
        <th>ग्रह</th>
        ${planets.map((p) => `<th>${esc(p)}</th>`).join('')}
      </tr>
    </thead>
    <tbody>
      ${planets
        .map(
          (rowPlanet, i) => `
          <tr>
            <td class="bold">${esc(rowPlanet)}</td>
            ${matrix[i]
              .map((cell) => {
                const cls =
                  cell === 'अधिमित्र' || cell === 'मित्र'
                    ? 'txt-good'
                    : cell === 'अधिशत्रु' || cell === 'शत्रु'
                      ? 'txt-bad'
                      : 'txt-muted';
                return `<td class="${cls}">${esc(cell)}</td>`;
              })
              .join('')}
          </tr>`
        )
        .join('')}
    </tbody>
  </table>`;

const natureRoleBadge = (role: PlanetPosition['natureRole'] | string): {label: string; cls: string} => {
  if (role === 'योगकारक') return {label: 'योगकारक', cls: 'role-yogakarak'};
  if (role === 'शुभ') return {label: 'शुभ', cls: 'role-benefic'};
  if (role === 'पाप') return {label: 'अशुभ/पाप', cls: 'role-malefic'};
  return {label: 'सम / न्यूट्रल', cls: 'role-neutral'};
};

const KS_ALL_12 = [
  ['अनंत', '#FFA570'], ['कुलिक', '#72C2F1'], ['वासुकि', '#F28FB8'], ['शंखपाल', '#49BEAA'],
  ['पद्म', '#7CC6FE'], ['महापद्म', '#A9CE63'], ['तक्षक', '#FFD166'], ['कर्कोटक', '#FF9F89'],
  ['शंखचूड़', '#F2B088'], ['घातक', '#51B79E'], ['विषधर', '#F6C667'], ['शेषनाग', '#7FC8F8'],
];

export const buildKundliPatrikaHtml = (report: KundliReport): string => {
  const ganeshSrc = resolveAssetSrc(GANESH_COVER_PATH);
  const devPhotoSrc = resolveAssetSrc(DEVELOPER_PHOTO_PATH);
  const generatedLabel = new Date(report.generatedAt).toLocaleDateString('hi-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Page 2: Basic + Panchang + Ghat Chakra + Extended Avakhada
  const page2Body = `
    <div class="two-col">
      <div>
        <div class="sub-head">मौलिक जन्म विवरण</div>
        <div class="ornament"><span>✦</span></div>
        <table class="kv-box">
          <tr><td>जन्म तिथि</td><td class="bold">${esc(report.dob)}</td></tr>
          <tr><td>जन्म समय</td><td class="bold">${esc(report.birthTime)}</td></tr>
          <tr><td>जन्म स्थान</td><td class="bold">${esc(report.resolvedCityNote)}</td></tr>
          <tr><td>अक्षांश (Lat)</td><td>${report.lat.toFixed(2)}° N</td></tr>
          <tr><td>देशांतर (Lon)</td><td>${report.lon.toFixed(2)}° E</td></tr>
          <tr><td>टाइमज़ोन (IST)</td><td>+${report.tzOffsetHours} घंटे</td></tr>
          <tr><td>अयनांश (लाहिड़ी)</td><td>${report.ayanamshaDeg.toFixed(2)}°</td></tr>
          <tr><td>लग्न अंश</td><td>${esc(report.ascendantDms)}</td></tr>
          <tr><td>सूर्योदय</td><td class="bold">${esc(report.sunriseSunset.sunrise)}</td></tr>
          <tr><td>सूर्यास्त</td><td class="bold">${esc(report.sunriseSunset.sunset)}</td></tr>
        </table>

        <div class="sub-head" style="margin-top:16px;">घात चक्र (चंद्र राशि अनुसार)</div>
        <div class="ornament"><span>✦</span></div>
        <table class="kv-table">
          <tr><td>मास</td><td>${esc(report.ghatChakra.month)}</td></tr>
          <tr><td>तिथि</td><td>${esc(report.ghatChakra.tithi)}</td></tr>
          <tr><td>वार</td><td>${esc(report.ghatChakra.day)}</td></tr>
          <tr><td>नक्षत्र</td><td>${esc(report.ghatChakra.nakshatra)}</td></tr>
          <tr><td>योग</td><td>${esc(report.ghatChakra.yoga)}</td></tr>
          <tr><td>करण</td><td>${esc(report.ghatChakra.karana)}</td></tr>
          <tr><td>प्रहर</td><td>${esc(report.ghatChakra.prahar)}</td></tr>
        </table>
      </div>

      <div>
        <div class="sub-head">जन्म पंचांग विवरण</div>
        <div class="ornament"><span>✦</span></div>
        <table class="kv-table">
          <tr><td>वार</td><td>${esc(report.birthPanchang.vara)}</td></tr>
          <tr><td>पक्ष व तिथि</td><td>${esc(report.birthPanchang.paksha)} — ${esc(report.birthPanchang.tithi)}</td></tr>
          <tr><td>योग</td><td>${esc(report.birthPanchang.yoga)}</td></tr>
          <tr><td>नक्षत्र</td><td>${esc(report.moonNakshatra.name)} (चरण ${report.moonPada})</td></tr>
          <tr><td>करण</td><td>${esc(report.birthPanchang.karana)}</td></tr>
        </table>

        <div class="sub-head" style="margin-top:16px;">विस्तृत अवकहड़ा चक्र</div>
        <div class="ornament"><span>✦</span></div>
        <table class="kv-table">
          <tr><td>वर्ण</td><td>${esc(report.avakhada.varna)}</td></tr>
          <tr><td>वश्य</td><td>${esc(report.avakhada.vashya)}</td></tr>
          <tr><td>योनि</td><td>${esc(report.moonNakshatra.yoni)}</td></tr>
          <tr><td>गण</td><td>${esc(report.moonNakshatra.gana)}</td></tr>
          <tr><td>नाड़ी</td><td>${esc(report.moonNakshatra.nadi)}</td></tr>
          <tr><td>जन्म राशि (चंद्र)</td><td class="bold">${esc(report.moonRashi.nameHi)}</td></tr>
          <tr><td>राशि स्वामी</td><td>${esc(report.moonRashi.lord)}</td></tr>
          <tr><td>नक्षत्र स्वामी</td><td>${esc(report.avakhada.nakshatraLord)}</td></tr>
          <tr><td>तत्व / गुण</td><td>${esc(report.avakhada.tatva)} / ${esc(report.moonRashi.quality)}</td></tr>
          <tr><td>नामाक्षर</td><td class="bold">${esc(report.luckyLetter)}</td></tr>
          <tr><td>पाया</td><td>${esc(report.avakhada.paya)}</td></tr>
          <tr><td>लग्न राशि</td><td class="bold">${esc(report.lagnaRashi.nameHi)}</td></tr>
          <tr><td>लग्न स्वामी</td><td>${esc(report.lagnaRashi.lord)}</td></tr>
          <tr><td>नवांश लग्न (D9)</td><td>${esc(report.navamsaLagnaRashi.nameHi)}</td></tr>
          <tr><td>सूर्य राशि</td><td>${esc(report.sunRashi.nameHi)}</td></tr>
          <tr><td>इष्ट देव</td><td>${esc(report.avakhada.ishtaDevta)}</td></tr>
          <tr><td>भाग्योदय वर्ष</td><td>${esc(report.avakhada.bhagyodayaYears)}</td></tr>
        </table>
      </div>
    </div>
  `;

  // Page 3: Planetary Positions Table + 9 Summary Cards
  const planetRows = report.planets
    .map(
      (p) => `
      <tr>
        <td class="bold">${esc(p.nameHi)}</td>
        <td>${p.isRetrograde ? 'व' : '—'}</td>
        <td>${esc(p.rashiName)}</td>
        <td class="num">${esc(p.dmsLabel)}</td>
        <td>${esc(p.signLord)}</td>
        <td>${esc(p.nakshatraName)} (${p.nakshatraPada})</td>
        <td>${esc(p.nakshatraLord)}</td>
        <td class="num">${p.houseFromLagna}वाँ</td>
        <td>${esc(p.awastha)}</td>
        <td>${esc(p.navamsaRashiName)}</td>
      </tr>`
    )
    .join('');

  const planetCards = report.planetProfiles
    .map((pp) => {
      const b = natureRoleBadge(pp.natureRole);
      return `
        <div class="planet-mini-card">
          <div class="pm-sym" style="color:${pp.accentHex};">${esc(pp.symbol)}</div>
          <div class="pm-info">
            <div class="pm-name">${esc(pp.nameHi)}</div>
            <div class="pm-meta">${esc(pp.rashiName)}</div>
            <div class="pm-meta">${esc(pp.nakshatraLabel.split(' - ')[0])}</div>
            <div class="pm-role ${b.cls}">${esc(b.label)}</div>
          </div>
        </div>`;
    })
    .join('');

  const page3Body = `
    <table class="data-table">
      <thead>
        <tr>
          <th>ग्रह</th>
          <th>वक्र</th>
          <th>राशि</th>
          <th>अंश (DMS)</th>
          <th>राशि स्वामी</th>
          <th>नक्षत्र (चरण)</th>
          <th>नक्षत्र स्वामी</th>
          <th>भाव</th>
          <th>अवस्था</th>
          <th>नवांश D9</th>
        </tr>
      </thead>
      <tbody>
        ${planetRows}
        <tr>
          <td class="bold">लग्न</td>
          <td>—</td>
          <td>${esc(report.lagnaRashi.nameHi)}</td>
          <td class="num">${esc(report.ascendantDms)}</td>
          <td>${esc(report.lagnaRashi.lord)}</td>
          <td>—</td>
          <td>—</td>
          <td class="num">1ला</td>
          <td>—</td>
          <td>${esc(report.navamsaLagnaRashi.nameHi)}</td>
        </tr>
      </tbody>
    </table>

    <div class="planet-cards-grid">${planetCards}</div>
    <p class="tiny-note">संकेत: <strong>व</strong> = वक्री ग्रह (Retrograde) · सभी गणनाएँ लाहिड़ी निरयण अयनांश पर आधारित हैं।</p>
  `;

  // Page 4: Horoscope Charts (Lagna D1, Moon, Navamsa D9)
  const page4Body = `
    <div class="chart-feature-row">
      <div class="chart-wrap">
        <div class="chart-heading">लग्न कुंडली (जन्म चक्र — D1)</div>
        ${renderNorthDiamondSvg(report.lagnaIndex, report.planets, 250, true)}
      </div>
      <div class="chart-note-box">
        <p><strong>लग्न (Ascendant): ${esc(report.lagnaRashi.nameHi)} (${esc(report.ascendantDms)})</strong></p>
        <p>जन्म के समय पूर्वी क्षितिज पर उदित होने वाली राशि ही लग्न कहलाती है। यह जन्म कुंडली का सबसे प्रमुख आधार है — प्रथम भाव से शरीर, व्यक्तित्व, स्वास्थ्य, आयु और जीवन की दिशा का विचार किया जाता है। इसी के अनुसार अन्य सभी 12 भावों की गणना होती है।</p>
        <p style="margin-top:8px;">संकेत: सू=सूर्य · चं=चंद्र · मं=मंगल · बु=बुध · गु=गुरु · शु=शुक्र · श=शनि · रा=राहु · के=केतु</p>
      </div>
    </div>

    <div class="two-col" style="margin-top:16px;">
      <div class="chart-wrap">
        ${renderNorthDiamondSvg(report.moonRashi.index, report.planets, 235, false)}
        <div class="chart-heading" style="margin-top:8px;">चंद्र कुंडली (राशि: ${esc(report.moonRashi.nameHi)})</div>
        <div class="chart-note-box" style="margin-top:6px;">
          चंद्र कुंडली मन, भावनाओं, दशा फल और गोचर विश्लेषण के लिए अत्यंत महत्वपूर्ण है। जब कोई योग लग्न व चंद्र दोनों कुंडलियों में बने तो वह अधिक प्रभावशाली होता है।
        </div>
      </div>
      <div class="chart-wrap">
        ${renderNorthDiamondSvg(report.navamsaLagnaIndex, report.navamsaPlanets, 235, false)}
        <div class="chart-heading" style="margin-top:8px;">नवांश कुंडली (D9 — लग्न: ${esc(report.navamsaLagnaRashi.nameHi)})</div>
        <div class="chart-note-box" style="margin-top:6px;">
          नवांश (D9) सबसे महत्वपूर्ण विभागीय चक्र है। प्रत्येक राशि के 9 बराबर भाग (3°20') से यह बनता है और विवाह, जीवनसाथी एवं ग्रहों के आंतरिक बल को दर्शाता है।
        </div>
      </div>
    </div>
  `;

  // Page 5: Divisional Charts (Vargas D2/D3/D4/D7/D10/D12)
  const vargasForPage5 = report.divisionalCharts.filter((c) => c.id !== 'D9');
  const page5Body = `
    <p class="intro-para">वैदिक ज्योतिष में जीवन के अलग-अलग क्षेत्रों (धन, पराक्रम, संपत्ति, संतान, करियर, माता-पिता) के सूक्ष्म विश्लेषण हेतु विभागीय चक्र (षोडशवर्ग) देखे जाते हैं:</p>
    <div class="varga-grid">
      ${vargasForPage5.map((c) => buildVargaBox(c)).join('')}
    </div>
  `;

  // Page 6: Composite Friendship Tables
  const page6Body = `
    ${renderFriendshipTable('नैसर्गिक मैत्री (Permanent Friendship)', report.friendship.planets, report.friendship.permanent)}
    <div style="height:14px;"></div>
    ${renderFriendshipTable('तात्कालिक मैत्री (Temporal Friendship)', report.friendship.planets, report.friendship.temporal)}
    <div style="height:14px;"></div>
    ${renderFriendshipTable('पंचधा मैत्री (Five-Fold Friendship)', report.friendship.planets, report.friendship.fiveFold)}
  `;

  // Page 7: Complete 12 Houses (Bhava Phal)
  const bhavaRows = report.bhavaPhal
    .map(
      (b) => `
      <tr>
        <td class="bold" style="width:22%;">${b.house}. ${esc(b.nameHi)}</td>
        <td style="width:16%;">${esc(b.rashiName)} (${esc(b.lord)})</td>
        <td style="width:18%;">${b.planetsHere.length ? esc(b.planetsHere.join(', ')) : '—'}</td>
        <td>${esc(b.summaryHi)}</td>
      </tr>`
    )
    .join('');

  const page7Body = `
    <table class="data-table">
      <thead>
        <tr>
          <th>भाव</th>
          <th>राशि (स्वामी)</th>
          <th>स्थित ग्रह</th>
          <th>विस्तृत फल एवं महत्व</th>
        </tr>
      </thead>
      <tbody>${bhavaRows}</tbody>
    </table>
  `;

  // Page 8: Full 120-Year Vimshottari Mahadasha + All 9x9 Antardashas
  const dashaCards = report.allMahadashaAntardashas
    .map(({mahadasha, antardashas}) => `
      <div class="dasha-block${mahadasha.status === 'active' ? ' dasha-active' : ''}">
        <div class="dasha-block-head">
          <span>${esc(mahadasha.planet)} महादशा (${mahadasha.years} वर्ष)${mahadasha.status === 'active' ? ' ★' : ''}</span>
        </div>
        <div class="dasha-block-span">${esc(mahadasha.startDateLabel)} – ${esc(mahadasha.endDateLabel)}</div>
        <table class="dasha-mini-tbl">
          <tbody>
            ${antardashas
              .map(
                (ad) => `
                <tr class="${ad.status === 'active' ? 'ad-active' : ''}">
                  <td>${esc(ad.planet)}</td>
                  <td class="num">${esc(ad.endDateLabel)}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`)
    .join('');

  const page8Body = `
    <div class="dasha-grid-9">${dashaCards}</div>
    <div class="sub-head" style="margin-top:14px;">वर्तमान चल रही दशा (Current Dasha)</div>
    <div class="ornament"><span>✦</span></div>
    <table class="data-table">
      <thead>
        <tr><th>दशा स्तर</th><th>स्वामी ग्रह</th><th>प्रारंभ</th><th>समाप्ति</th></tr>
      </thead>
      <tbody>
        <tr>
          <td class="bold">महादशा</td>
          <td class="bold">${esc(report.activeMahadasha.planet)}</td>
          <td class="num">${esc(report.activeMahadasha.startDateLabel)}</td>
          <td class="num">${esc(report.activeMahadasha.endDateLabel)}</td>
        </tr>
        <tr>
          <td class="bold">अंतर्दशा</td>
          <td class="bold">${esc(report.activeAntardasha.planet)}</td>
          <td class="num">${esc(report.activeAntardasha.startDateLabel)}</td>
          <td class="num">${esc(report.activeAntardasha.endDateLabel)}</td>
        </tr>
      </tbody>
    </table>
    <p class="tiny-note">नोट: प्रत्येक उप-तालिका की तिथियाँ उस अंतर्दशा की समाप्ति तिथि दर्शाती हैं। सक्रिय महादशा व अंतर्दशा सुनहरे बॉर्डर से चिह्नित हैं।</p>
  `;

  // Page 9: Kaal Sarp, Manglik Analysis & Shani Sade Sati
  const ksPills = KS_ALL_12.map(
    ([name, bg]) => `<span class="ks-pill" style="background:${bg};">${esc(name)}</span>`
  ).join('');

  const page9Body = `
    <div class="dosha-section">
      <div class="sub-head">कालसर्प दोष विश्लेषण (12 प्रकार)</div>
      <div class="ornament"><span>✦</span></div>
      <div class="ks-pills-grid">${ksPills}</div>
      <div class="two-col" style="margin-top:8px;">
        <div class="status-box ${report.kaalSarp.present ? 'status-warn' : 'status-ok'}">
          <div class="status-big">${report.kaalSarp.present ? '⚠' : '☺'}</div>
          <div class="status-label">${report.kaalSarp.present ? esc(report.kaalSarp.typeNameHi) : 'कालसर्प दोष उपस्थित नहीं है'}</div>
          <p class="small-txt">${esc(report.kaalSarp.summary)}</p>
        </div>
        <div class="remedy-box">
          <div class="bold" style="margin-bottom:4px;color:#0F5E54;">कालसर्प शांति के सरल उपाय:</div>
          <ul>${report.kaalSarp.remedies.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        </div>
      </div>
    </div>

    <div class="dosha-section" style="margin-top:14px;">
      <div class="sub-head">मांगलिक विश्लेषण (Manglik Analysis)</div>
      <div class="ornament"><span>✦</span></div>
      <div class="manglik-bar">
        <div class="manglik-bar-title">कुल अनुमानित मांगलिक प्रतिशत</div>
        <div class="manglik-bar-val">${report.manglik.percentage}%</div>
      </div>
      <div class="two-col" style="margin-top:8px;">
        <div class="status-box ${report.manglik.isManglik ? 'status-warn' : 'status-ok'}">
          <div class="status-label">${report.manglik.isManglik ? 'आंशिक/पारंपरिक मांगलिक संकेत' : 'अमांगलिक (दोष मुक्त)'}</div>
          <ul class="compact-ul">${report.manglik.factors.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        </div>
        <div class="remedy-box">
          <div class="bold" style="margin-bottom:4px;color:#0F5E54;">मांगलिक शांति उपाय:</div>
          <ul>${report.manglik.remedies.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        </div>
      </div>
    </div>

    <div class="dosha-section" style="margin-top:14px;">
      <div class="sub-head">शनि साढ़े साती एवं ढैय्या विचार (लाइव गोचर)</div>
      <div class="ornament"><span>✦</span></div>
      <div class="status-box ${report.sadeSati.status === 'free' ? 'status-ok' : 'status-warn'}">
        <div class="status-label">${esc(report.sadeSati.phaseLabel)} · वर्तमान शनि राशि: ${esc(report.sadeSati.currentSaturnRashi)}</div>
        <p class="small-txt">${esc(report.sadeSati.summary)}</p>
        <div class="bold" style="margin:6px 0 3px;color:#0F5E54;font-size:10px;">प्रमुख उपाय:</div>
        <ul class="compact-ul">${report.sadeSati.remedies.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      </div>
    </div>
  `;

  // Page 10: Yogas & Complete Life Predictions
  const predItems: Array<[string, string]> = [
    ['स्वभाव एवं व्यक्तित्व', report.predictions.nature],
    ['शिक्षा एवं विद्या', report.predictions.education],
    ['करियर एवं आजीविका', report.predictions.career],
    ['धन एवं आर्थिक स्थिति', report.predictions.wealth],
    ['विवाह एवं पारिवारिक जीवन', report.predictions.marriage],
    ['स्वास्थ्य एवं जीवन-ऊर्जा', report.predictions.health],
    ['भाग्योदय वर्ष एवं समय', report.predictions.fortuneYears],
    ['वर्तमान समय का मार्गदर्शन', report.predictions.currentGuidance],
  ];

  const page10Body = `
    <div class="sub-head">कुंडली के प्रमुख शुभ योग</div>
    <div class="ornament"><span>✦</span></div>
    <div class="two-col">
      ${report.yogas
        .map(
          (y) => `
          <div class="yoga-card">
            <div class="yoga-title">${esc(y.title)}</div>
            <div class="small-txt">${esc(y.description)}</div>
          </div>`
        )
        .join('')}
    </div>

    <div class="sub-head" style="margin-top:16px;">संपूर्ण जीवन भविष्यफल</div>
    <div class="ornament"><span>✦</span></div>
    <div class="two-col">
      ${predItems
        .map(
          ([title, text]) => `
          <div class="pred-card">
            <div class="pred-title">${esc(title)}</div>
            <div class="small-txt">${esc(text)}</div>
          </div>`
        )
        .join('')}
    </div>
  `;

  // Page 11: 3-Tier Gemstone Suggestions & Rudraksha Report
  const gemCards = report.gemstones
    .map(
      (g) => `
      <div class="gem-col">
        <div class="gem-head" style="background:${g.accentHex};">${esc(g.roleHi)}</div>
        <div class="gem-name" style="background:${g.accentHex}22;color:#222638;">${esc(g.nameHi)}</div>
        <div class="gem-body">
          <p class="small-txt"><strong>आधार:</strong> ${esc(g.houseBasisHi)}</p>
          <p class="small-txt" style="margin-top:4px;">${esc(g.description)}</p>
          <table class="gem-kv">
            <tr><td>वज़न</td><td>${esc(g.weight)}</td></tr>
            <tr><td>धातु</td><td>${esc(g.metal)}</td></tr>
            <tr><td>अंगुली</td><td>${esc(g.finger)}</td></tr>
            <tr><td>दिन</td><td>${esc(g.day)}</td></tr>
            <tr><td>देवता</td><td>${esc(g.deity)}</td></tr>
            <tr><td>उपरत्न</td><td>${esc(g.substitutes)}</td></tr>
          </table>
          <div class="gem-mantra"><strong>मंत्र:</strong> ${esc(g.mantra)}</div>
          <p class="small-txt" style="margin-top:5px;"><strong>सावधानी:</strong> ${esc(g.caution)}</p>
        </div>
      </div>`
    )
    .join('');

  const page11Body = `
    <p class="intro-para">प्रत्येक ग्रह से जुड़ा विशिष्ट रत्न उसकी सकारात्मक ऊर्जा को बढ़ाता है। कुंडली के अनुसार प्रथम (लग्न), पंचम (पुण्य) और नवम (भाग्य) भाव स्वामी के रत्न निम्न प्रकार हैं:</p>
    <div class="three-col">${gemCards}</div>

    <div class="rudra-box" style="margin-top:18px;">
      <div class="sub-head">रुद्राक्ष परामर्श रिपोर्ट (Rudraksha Report)</div>
      <div class="ornament"><span>✦</span></div>
      <div class="rudra-title">${esc(report.rudrakshaReport.comboTitle)}</div>
      <div class="rudra-mantra">${esc(report.rudrakshaReport.mantra)}</div>
      <div class="rudra-highlight">मुख्य ग्रह स्वामी: <strong>${esc(report.rudrakshaReport.rulingPlanet)}</strong></div>
      <p class="small-txt" style="text-align:center;max-width:580px;margin:8px auto 0;">${esc(report.rudrakshaReport.summary)}</p>
      <p class="small-txt" style="text-align:center;max-width:580px;margin:5px auto 0;"><strong>लाभ:</strong> ${esc(report.rudrakshaReport.benefits)}</p>
    </div>
    <p class="tiny-note">नोट: कोई भी रत्न या रुद्राक्ष धारण करने से पूर्व किसी अनुभवी विद्वान से कुंडली की सूक्ष्म जाँच अवश्य कराएँ।</p>
  `;

  // Page 12: Numerology Report (Favourable Points & Guidance)
  const num = report.numerology;
  const page12Body = `
    <div class="num-hero-row">
      <div class="num-tile">
        <div class="num-big" style="color:#2E9B5C;">${num.destinyNumber}</div>
        <div class="num-pill" style="border-color:#2E9B5C;color:#2E9B5C;">भाग्यांक (Destiny)</div>
      </div>
      <div class="num-tile">
        <div class="num-big" style="color:#E6492D;">${num.radicalNumber}</div>
        <div class="num-pill" style="border-color:#E6492D;color:#E6492D;">मूलांक (Radical)</div>
      </div>
      <div class="num-tile">
        <div class="num-big" style="color:#1E6BC4;">${num.nameNumber}</div>
        <div class="num-pill" style="border-color:#1E6BC4;color:#1E6BC4;">नामांक (Name)</div>
      </div>
    </div>

    <table class="kv-table" style="margin-top:14px;">
      <tr><td>आपका नाम</td><td class="bold">${esc(report.name)}</td></tr>
      <tr><td>जन्म तिथि</td><td>${esc(report.dob)}</td></tr>
      <tr><td>मूलांक स्वामी ग्रह</td><td class="bold">${esc(num.radicalRuler)}</td></tr>
      <tr><td>मित्र अंक</td><td>${esc(num.friendlyNums)}</td></tr>
      <tr><td>सम (Neutral) अंक</td><td>${esc(num.neutralNums)}</td></tr>
      <tr><td>शत्रु (अशुभ) अंक</td><td>${esc(num.evilNums)}</td></tr>
      <tr><td>शुभ वार</td><td>${esc(num.luckyDays)}</td></tr>
      <tr><td>शुभ रत्न / उपरत्न</td><td>${esc(num.luckyStone)} / ${esc(num.subStone)}</td></tr>
      <tr><td>इष्ट देव</td><td>${esc(num.luckyGod)}</td></tr>
      <tr><td>शुभ धातु</td><td>${esc(num.luckyMetal)}</td></tr>
      <tr><td>शुभ रंग</td><td>${esc(num.luckyColor)}</td></tr>
      <tr><td>शुभ मंत्र</td><td class="bold">${esc(num.mantra)}</td></tr>
    </table>

    <div class="two-col" style="margin-top:14px;">
      <div class="pred-card">
        <div class="pred-title">आपके बारे में (मूलांक ${num.radicalNumber} स्वभाव)</div>
        <div class="small-txt">${esc(num.aboutText)}</div>
      </div>
      <div class="pred-card">
        <div class="pred-title">शुभ व्रत एवं वास्तु सुझाव</div>
        <div class="small-txt"><strong>व्रत:</strong> ${esc(num.fastNote)}</div>
        <div class="small-txt" style="margin-top:5px;"><strong>वास्तु:</strong> ${esc(num.vastuNote)}</div>
      </div>
    </div>
  `;

  // Page 13: Past Life (Purva Janma / Ketu) & Simple Remedies
  const page13Body = `
    <div class="quote-banner">
      <div class="bold" style="color:#B85B00;font-size:12px;">केतु भाव ${report.pastLife.ketuHouse} · ${esc(report.pastLife.ketuRashi)} राशि</div>
      <div style="font-size:16px;font-weight:700;color:#222638;margin:4px 0;">${esc(report.pastLife.title)}</div>
      <p class="small-txt">${esc(report.pastLife.insight)}</p>
      <p class="small-txt" style="margin-top:6px;"><strong>इस जन्म का मुख्य कर्म-पाठ:</strong> ${esc(report.pastLife.lesson)}</p>
    </div>

    <div class="two-col" style="margin-top:14px;">
      <div class="pred-card">
        <div class="pred-title">पूर्व पुण्य विचार (पंचम भाव)</div>
        <div class="small-txt">${esc(report.pastLife.fifthHouseNote)}</div>
      </div>
      <div class="pred-card">
        <div class="pred-title">भाग्य व गुरु संस्कार (नवम भाव)</div>
        <div class="small-txt">${esc(report.pastLife.ninthHouseNote)}</div>
      </div>
    </div>

    <div class="sub-head" style="margin-top:18px;">व्यक्तिगत सरल वैदिक उपाय एवं जीवन मार्गदर्शन</div>
    <div class="ornament"><span>✦</span></div>
    <div class="remedy-box">
      <p class="small-txt" style="margin-bottom:8px;">
        <strong>मुख्य बीज मंत्र:</strong> ${esc(report.avakhada.beejMantra)} &nbsp;|&nbsp;
        <strong>शुभ रुद्राक्ष:</strong> ${esc(report.avakhada.rudraksha)} &nbsp;|&nbsp;
        <strong>इष्ट देव:</strong> ${esc(report.avakhada.ishtaDevta)}
      </p>
      <ul>
        ${report.remedies.map((r) => `<li>${esc(r)}</li>`).join('')}
      </ul>
    </div>
  `;

  // Pages 14–16: All 9 Individual Planet Profiles (3 planets per page)
  const renderPlanetProfileCard = (pp: KundliReport['planetProfiles'][number]): string => {
    const badge = natureRoleBadge(pp.natureRole);
    return `
      <div class="profile-card">
        <div class="profile-head" style="background:${pp.accentHex};">
          <span class="profile-sym">${esc(pp.symbol)}</span>
          <div>
            <div class="profile-name">${esc(pp.nameHi)} (${esc(pp.englishName)})</div>
            <div class="profile-karaka">${esc(pp.karakaSummary)}</div>
          </div>
        </div>
        <div class="profile-grid">
          <div><span>राशि</span><strong>${esc(pp.rashiName)}</strong></div>
          <div><span>अंश</span><strong>${esc(pp.dmsLabel)}</strong></div>
          <div><span>नक्षत्र</span><strong>${esc(pp.nakshatraLabel)}</strong></div>
          <div><span>स्वामित्व</span><strong>${esc(pp.housesOwnedLabel)}</strong></div>
          <div><span>स्थित भाव</span><strong>${esc(pp.housePlacedName)}</strong></div>
          <div><span>अस्त/अवस्था/वक्र</span><strong>${pp.isCombust ? 'अस्त' : 'उदित'} / ${esc(pp.awastha)}${pp.isRetrograde ? ' / वक्री' : ''}</strong></div>
        </div>
        <div class="profile-role-bar ${badge.cls}">कुंडली में प्रभाव: ${esc(badge.label)}</div>
        <div class="profile-texts">
          <p><strong>भाव फल:</strong> ${esc(pp.houseInsight)}</p>
          <p><strong>राशि फल:</strong> ${esc(pp.signInsight)}</p>
        </div>
        <div class="profile-mantra"><strong>${esc(pp.nameHi)} बीज मंत्र:</strong> <span>॥ ${esc(pp.mantra)} ॥</span></div>
      </div>`;
  };

  const p14Cards = report.planetProfiles.slice(0, 3).map(renderPlanetProfileCard).join('');
  const p15Cards = report.planetProfiles.slice(3, 6).map(renderPlanetProfileCard).join('');
  const p16Cards = report.planetProfiles.slice(6, 9).map(renderPlanetProfileCard).join('');

  return `<!doctype html>
<html lang="hi">
<head>
  <meta charset="UTF-8"/>
  <title>संपूर्ण जन्म पत्रिका — ${esc(report.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@500;600;700&display=swap" rel="stylesheet"/>
  <style>
    @page {
      size: A4;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 0;
      background: #ECE7DE;
      color: #222638;
      font-family: "Noto Sans Devanagari", "Noto Serif Devanagari", Georgia, serif;
      font-size: 11px;
      line-height: 1.48;
    }
    .sheet {
      width: 210mm;
      min-height: 296mm;
      background: #FFFFFF;
      position: relative;
      overflow: hidden;
      margin: 14px auto;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.14);
      display: flex;
      flex-direction: column;
    }
    @media print {
      body { background: #FFFFFF; }
      .sheet {
        margin: 0;
        box-shadow: none;
        width: 210mm;
        height: 296mm;
        page-break-after: always;
        break-after: page;
      }
      .sheet:last-of-type {
        page-break-after: auto;
        break-after: auto;
      }
    }
    .mandala-bg {
      background-color: #FFFFFF;
      background-image:
        radial-gradient(circle at 20% 15%, rgba(245, 130, 13, 0.06) 0, rgba(245, 130, 13, 0.06) 36px, transparent 37px),
        radial-gradient(circle at 80% 18%, rgba(245, 130, 13, 0.05) 0, rgba(245, 130, 13, 0.05) 48px, transparent 49px),
        radial-gradient(circle at 50% 50%, transparent 0, transparent 220px, rgba(0, 0, 0, 0.025) 221px, transparent 224px),
        radial-gradient(circle at 12% 84%, rgba(245, 130, 13, 0.06) 0, rgba(245, 130, 13, 0.06) 44px, transparent 45px),
        radial-gradient(circle at 88% 82%, rgba(245, 130, 13, 0.05) 0, rgba(245, 130, 13, 0.05) 56px, transparent 57px),
        repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.018) 0, rgba(0,0,0,0.018) 1.5px, transparent 1.5px, transparent 22px);
    }
    /* ===== COVER PAGE ===== */
    .cover-sheet {
      justify-content: space-between;
      align-items: center;
      text-align: center;
    }
    .cover-top {
      padding: 46px 32px 24px;
      width: 100%;
    }
    .cover-ganesh {
      width: 300px;
      height: 300px;
      object-fit: contain;
      display: block;
      margin: 0 auto 24px;
      mix-blend-mode: multiply;
    }
    .cover-invocation {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 38px;
      font-weight: 700;
      color: #C95B14;
      letter-spacing: 0.6px;
      margin: 6px 0 0;
    }
    .cover-band {
      width: 100%;
      background: #F5820D;
      color: #FFFFFF;
      padding: 36px 28px;
    }
    .cover-title {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 36px;
      font-weight: 500;
      letter-spacing: 1px;
      margin: 0 0 12px;
    }
    .cover-name {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 4px;
    }
    .cover-meta {
      font-size: 14px;
      font-weight: 500;
      margin: 2px 0;
      opacity: 0.96;
    }
    .cover-bottom {
      padding: 34px 28px 44px;
      width: 100%;
    }
    .gen-by {
      font-size: 12px;
      color: #555;
      margin-bottom: 10px;
    }
    .brand-lockup {
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }
    .brand-lockup-name {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 28px;
      font-weight: 700;
      color: #1A4A43;
      line-height: 1.05;
      text-align: left;
    }
    .brand-lockup-tag {
      font-size: 11px;
      color: #B85B00;
      font-style: italic;
      text-align: left;
    }
    /* ===== CONTENT PAGE CHROME (Reference Saffron Side Bars) ===== */
    .content-sheet {
      border-left: 11px solid #F5820D;
      border-right: 11px solid #F5820D;
      background-image:
        radial-gradient(circle at 96% 12%, rgba(245, 130, 13, 0.045) 0, rgba(245, 130, 13, 0.045) 85px, transparent 86px),
        radial-gradient(circle at 6% 88%, rgba(245, 130, 13, 0.045) 0, rgba(245, 130, 13, 0.045) 110px, transparent 111px);
    }
    .sheet-inner {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 16px 22px 14px;
    }
    .sheet-body {
      flex: 1;
    }
    .pill-header {
      display: flex;
      align-items: center;
      gap: 0;
      margin-bottom: 14px;
    }
    .pill-header .line {
      flex: 1;
      height: 2px;
      background: #F5820D;
    }
    .pill-title {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 19px;
      font-weight: 700;
      color: #F5820D;
      border: 2px solid #F5820D;
      border-radius: 14px;
      padding: 5px 22px;
      background: #FFFFFF;
      white-space: nowrap;
    }
    .page-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 8px;
      margin-top: 10px;
    }
    .pg-spacer { width: 80px; }
    .pg-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1.5px dashed #C7B9A5;
      color: #6B5C4A;
      font-size: 11px;
      font-weight: 700;
    }
    .pg-brand {
      width: 80px;
      text-align: right;
      font-size: 10.5px;
      color: #A09A90;
    }
    /* Subheads */
    .sub-head {
      font-family: "Noto Serif Devanagari", serif;
      font-size: 14px;
      font-weight: 700;
      color: #20243C;
      text-align: center;
      margin: 2px 0 2px;
    }
    .ornament {
      text-align: center;
      font-size: 9px;
      color: #8A2C2C;
      margin-bottom: 8px;
      position: relative;
    }
    .ornament::before, .ornament::after {
      content: "";
      display: inline-block;
      width: 58px;
      height: 1px;
      background: #D8CBB8;
      vertical-align: middle;
      margin: 0 6px;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .three-col {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    /* Tables */
    table.kv-box {
      width: 100%;
      border-collapse: collapse;
      border: 1.5px solid #F5820D;
      font-size: 10.6px;
    }
    table.kv-box td {
      padding: 6px 10px;
      border-bottom: 1px solid #F5E6D3;
    }
    table.kv-box td:first-child { font-weight: 600; color: #3B3B48; width: 42%; }
    table.kv-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.4px;
    }
    table.kv-table td {
      padding: 5.5px 10px;
    }
    table.kv-table tr:nth-child(even) td { background: #FDEEEF; }
    table.kv-table td:first-child { font-weight: 600; color: #2D3142; width: 44%; }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.7px;
      margin-bottom: 10px;
    }
    table.data-table th {
      background: #F5820D;
      color: #FFFFFF;
      font-weight: 700;
      padding: 6.5px 6px;
      text-align: left;
      white-space: nowrap;
    }
    table.data-table td {
      padding: 5.5px 6px;
      vertical-align: top;
      border-bottom: 1px solid #F7E8EA;
    }
    table.data-table tbody tr:nth-child(even) td { background: #FDEEEF; }
    table.compact-table th, table.compact-table td {
      text-align: center;
      padding: 5.5px 4px;
      font-size: 9.8px;
    }
    table.compact-table td:first-child, table.compact-table th:first-child { text-align: left; padding-left: 8px; }
    .bold { font-weight: 700; }
    .num { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .txt-good { color: #1F7A4C; font-weight: 700; }
    .txt-bad { color: #C93A2B; font-weight: 700; }
    .txt-muted { color: #666B7A; }
    .small-txt { font-size: 9.8px; line-height: 1.48; margin: 0; color: #313545; }
    .intro-para { font-size: 10.3px; color: #3A3F50; text-align: center; margin: 0 0 12px; }
    .tiny-note { font-size: 9.2px; color: #6B6F7D; text-align: center; margin: 8px 0 0; }
    /* Planet Mini Cards (Page 3) */
    .planet-cards-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 16px;
    }
    .planet-mini-card {
      border: 1px solid #EAEAEA;
      border-radius: 6px;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      background: #FFFFFF;
    }
    .pm-sym { font-size: 32px; line-height: 1; font-weight: 700; }
    .pm-name { font-size: 12px; font-weight: 700; color: #20243C; }
    .pm-meta { font-size: 9.6px; color: #555A6B; }
    .pm-role { font-size: 9.5px; font-weight: 700; margin-top: 3px; }
    .role-yogakarak { color: #1F7A4C; }
    .role-benefic { color: #2E8B57; }
    .role-malefic { color: #C93A2B; }
    .role-neutral { color: #1E88B5; }
    /* Charts */
    .chart-feature-row {
      display: grid;
      grid-template-columns: 1.1fr 0.9fr;
      gap: 16px;
      align-items: center;
    }
    .chart-wrap { text-align: center; }
    .chart-heading { font-family: "Noto Serif Devanagari", serif; font-size: 12.5px; font-weight: 700; color: #20243C; margin-bottom: 6px; }
    .chart-note-box {
      border: 1px solid #EAE2D2;
      border-radius: 6px;
      padding: 12px 14px;
      background: #FFFDF8;
      font-size: 10.2px;
      line-height: 1.55;
      color: #3A3F50;
      text-align: left;
    }
    .varga-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px 12px;
    }
    .varga-card { text-align: center; }
    .varga-title { font-size: 11px; font-weight: 700; color: #20243C; margin-bottom: 5px; }
    .varga-sub { font-size: 9.4px; color: #4A4E5D; margin-top: 4px; }
    /* Vimshottari 9-Grid */
    .dasha-grid-9 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px 12px;
    }
    .dasha-block {
      border: 1px solid #EFE4DC;
      border-radius: 6px;
      padding: 6px 7px;
      background: #FFFFFF;
    }
    .dasha-block.dasha-active {
      border: 2px solid #F5820D;
      background: #FFF9F1;
    }
    .dasha-block-head {
      font-size: 11px;
      font-weight: 700;
      color: #20243C;
      text-align: center;
      border-bottom: 1px dashed #D8CBB8;
      padding-bottom: 2px;
    }
    .dasha-block-span {
      font-size: 8.6px;
      text-align: center;
      color: #6B5C4A;
      margin: 2px 0 4px;
    }
    .dasha-mini-tbl {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.8px;
    }
    .dasha-mini-tbl td { padding: 2px 4px; }
    .dasha-mini-tbl tr:nth-child(even) td { background: #FDEEEF; }
    .dasha-mini-tbl tr.ad-active td { background: #FFE0B5 !important; font-weight: 700; }
    /* Doshas */
    .ks-pills-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 5px;
      margin-bottom: 6px;
    }
    .ks-pill {
      color: #FFFFFF;
      font-size: 9.8px;
      font-weight: 700;
      text-align: center;
      padding: 4px 6px;
      border-radius: 4px;
    }
    .status-box {
      border: 1.5px solid #DFD5C3;
      border-radius: 6px;
      padding: 10px 12px;
      text-align: center;
    }
    .status-ok { border-color: #96CFA7; background: #F4FBF6; }
    .status-warn { border-color: #F2B088; background: #FFF8F2; }
    .status-big { font-size: 24px; line-height: 1.1; color: #2E8B57; }
    .status-warn .status-big { color: #C95B14; }
    .status-label { font-size: 11.5px; font-weight: 700; color: #20243C; margin: 3px 0 5px; }
    .remedy-box {
      background: #F4F5F6;
      border-left: 5px solid #0F7B6C;
      padding: 9px 12px;
      border-radius: 4px;
      font-size: 9.6px;
    }
    .remedy-box ul, .compact-ul { margin: 0; padding-left: 16px; text-align: left; }
    .remedy-box li, .compact-ul li { margin-bottom: 3px; line-height: 1.44; }
    .manglik-bar {
      display: flex;
      border: 1px solid #EAEAEA;
      border-radius: 4px;
      overflow: hidden;
    }
    .manglik-bar-title {
      flex: 1;
      text-align: center;
      font-weight: 700;
      font-size: 12.5px;
      color: #F5820D;
      padding: 8px;
      background: #FFFFFF;
    }
    .manglik-bar-val {
      background: #F5820D;
      color: #FFFFFF;
      font-weight: 700;
      font-size: 16px;
      padding: 8px 20px;
      display: flex;
      align-items: center;
    }
    /* Yogas & Predictions */
    .yoga-card {
      border: 1px solid #C9E2D4;
      border-left: 4px solid #1F7A4C;
      background: #F3FAF6;
      border-radius: 5px;
      padding: 8px 10px;
    }
    .yoga-title { font-size: 11px; font-weight: 700; color: #1A5C3B; margin-bottom: 2px; }
    .pred-card {
      border: 1px solid #ECE2D2;
      border-left: 4px solid #F5820D;
      background: #FFFDF9;
      border-radius: 5px;
      padding: 8px 10px;
    }
    .pred-title { font-size: 11px; font-weight: 700; color: #B85B00; margin-bottom: 3px; }
    /* Gemstones & Rudraksha */
    .gem-col { border: 1px solid #E5E5E5; border-radius: 5px; overflow: hidden; background: #FFFFFF; }
    .gem-head { color: #FFFFFF; font-size: 11.5px; font-weight: 700; text-align: center; padding: 7px 6px; }
    .gem-name { font-size: 11px; font-weight: 700; text-align: center; padding: 6px; }
    .gem-body { padding: 8px 9px; }
    .gem-kv { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 9px; }
    .gem-kv td { padding: 3px 4px; border-bottom: 1px solid #F2F2F2; }
    .gem-kv td:first-child { font-weight: 700; color: #555; width: 34%; }
    .gem-mantra {
      margin-top: 6px;
      background: #FFF5D8;
      border-radius: 4px;
      padding: 5px 6px;
      font-size: 9px;
      color: #6B3E00;
    }
    .rudra-box {
      border: 1.5px solid #E8C5A0;
      border-radius: 8px;
      padding: 14px 16px;
      background: #FFFBF4;
      text-align: center;
    }
    .rudra-title { font-size: 14px; font-weight: 700; color: #20243C; }
    .rudra-mantra { font-size: 13px; font-weight: 700; color: #C95B14; margin: 5px 0 8px; }
    .rudra-highlight {
      display: inline-block;
      border: 1.5px solid #E6492D;
      border-radius: 6px;
      padding: 5px 18px;
      font-size: 11px;
      background: #FFFFFF;
    }
    /* Numerology */
    .num-hero-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      text-align: center;
      margin: 8px 0 10px;
    }
    .num-big { font-size: 56px; font-weight: 700; line-height: 1.05; }
    .num-pill {
      display: inline-block;
      margin-top: 6px;
      border: 1.5px solid;
      border-radius: 16px;
      padding: 3px 16px;
      font-size: 10.5px;
      font-weight: 700;
    }
    /* Past Life Quote Banner */
    .quote-banner {
      border-left: 5px solid #F5820D;
      background: #FFF8EE;
      border-radius: 5px;
      padding: 14px 16px;
    }
    /* Individual Planet Profiles (3 per page) */
    .profile-card {
      border: 1px solid #EAE2D2;
      border-radius: 6px;
      overflow: hidden;
      margin-bottom: 13px;
      background: #FFFFFF;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .profile-head {
      color: #FFFFFF;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .profile-sym { font-size: 28px; line-height: 1; font-weight: 700; }
    .profile-name { font-size: 13.5px; font-weight: 700; }
    .profile-karaka { font-size: 9.2px; opacity: 0.94; line-height: 1.38; }
    .profile-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      padding: 8px 10px;
      background: #FFFFFF;
    }
    .profile-grid > div {
      border: 1px solid #E5E8EC;
      border-radius: 4px;
      padding: 4px 6px;
      text-align: center;
    }
    .profile-grid span { display: block; font-size: 8.2px; color: #666B7A; }
    .profile-grid strong { display: block; font-size: 9.4px; color: #20243C; }
    .profile-role-bar {
      margin: 0 10px;
      text-align: center;
      font-size: 10px;
      font-weight: 700;
      padding: 4px;
      border-radius: 4px;
      background: #E9F5EC;
    }
    .profile-role-bar.role-malefic { background: #FCE8E6; }
    .profile-role-bar.role-neutral { background: #E6F2FA; }
    .profile-texts { padding: 7px 11px; font-size: 9.5px; line-height: 1.46; color: #313545; }
    .profile-texts p { margin: 3px 0; }
    .profile-mantra {
      margin: 0 10px 9px;
      background: #F6F7F8;
      border-radius: 4px;
      padding: 5px 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 9.6px;
    }
    .profile-mantra span { color: #C95B14; font-weight: 700; }
    /* ===== CLOSING / BACK COVER ===== */
    .closing-sheet {
      justify-content: space-between;
      text-align: center;
    }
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
    .closing-links {
      font-size: 12px;
      line-height: 1.72;
      opacity: 0.96;
    }
    .closing-links a {
      color: #FFF4D6;
      text-decoration: underline;
      font-weight: 600;
    }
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
      <div class="cover-title">संपूर्ण जन्म पत्रिका</div>
      <div class="cover-name">${esc(report.name)}</div>
      <div class="cover-meta">${esc(report.dob)} &nbsp;·&nbsp; ${esc(report.birthTime)}</div>
      <div class="cover-meta">${esc(report.resolvedCityNote)}</div>
    </div>

    <div class="cover-bottom">
      <div class="gen-by">generated by</div>
      <div class="brand-lockup">
        ${APP_LOGO_SVG}
        <div>
          <div class="brand-lockup-name">Lanternleaf</div>
          <div class="brand-lockup-tag">कहानी · भक्ति · पंचांग · संपूर्ण कुंडली</div>
        </div>
      </div>
    </div>
  </section>

  ${wrapPage(2, 'बुनियादी ज्योतिषीय विवरण', page2Body)}
  ${wrapPage(3, 'ग्रह स्थिति एवं विवरण', page3Body)}
  ${wrapPage(4, 'मुख्य कुंडली चक्र', page4Body)}
  ${wrapPage(5, 'विभागीय चक्र (षोडशवर्ग)', page5Body)}
  ${wrapPage(6, 'ग्रह मैत्री चक्र', page6Body)}
  ${wrapPage(7, 'संपूर्ण द्वादश भाव फल (1 से 12 भाव)', page7Body)}
  ${wrapPage(8, 'विंशोत्तरी महादशा एवं अंतर्दशा', page8Body)}
  ${wrapPage(9, 'कालसर्प, मांगलिक एवं साढ़े साती', page9Body)}
  ${wrapPage(10, 'प्रमुख योग एवं संपूर्ण भविष्यफल', page10Body)}
  ${wrapPage(11, 'रत्न सुझाव एवं रुद्राक्ष रिपोर्ट', page11Body)}
  ${wrapPage(12, 'अंक ज्योतिष (Numerology)', page12Body)}
  ${wrapPage(13, 'पिछला जन्म एवं सरल वैदिक उपाय', page13Body)}
  ${wrapPage(14, 'नवग्रह प्रोफ़ाइल — I (सूर्य, चंद्र, मंगल)', p14Cards)}
  ${wrapPage(15, 'नवग्रह प्रोफ़ाइल — II (बुध, गुरु, शुक्र)', p15Cards)}
  ${wrapPage(16, 'नवग्रह प्रोफ़ाइल — III (शनि, राहु, केतु)', p16Cards)}

  <!-- ===== PAGE 17: CLOSING & DEVELOPER CREDIT ===== -->
  <section class="sheet closing-sheet mandala-bg">
    <div class="closing-message">
      <div class="ornament" style="width:240px;"><span>✦</span></div>
      <p>
        Lanternleaf का उद्देश्य भारतीय संस्कृति, लोक-कथाओं, भक्ति साधना, दैनिक पंचांग एवं वैदिक ज्योतिष को सरल, सुंदर और विश्वसनीय रूप में आपके जीवन से जोड़ना है। यह जन्म पत्रिका लाहिड़ी निरयण अयनांश पर आधारित संपूर्ण ऑफ़लाइन गणना द्वारा तैयार की गई है।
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
        नोट: ग्रह अंश ~1° तक अनुमानित हैं। यह पत्रिका आत्मचिंतन एवं पारंपरिक मार्गदर्शन हेतु है — चिकित्सा, कानूनी या वित्तीय निर्णय हेतु योग्य विशेषज्ञ से परामर्श अवश्य लें।
      </div>
    </div>
  </section>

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
  onStatus?.('प्रिंट विंडो में “Save as PDF” चुनकर संपूर्ण 17-पृष्ठ जन्म पत्रिका सेव करें।');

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
