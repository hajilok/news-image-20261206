import type { HeroStory } from './stories.ts';

export interface MapPin {
  id: number;
  lat: number;
  lon: number;
  label: string;
  accent: string;
  badgeX: number;
  badgeY: number;
  anchor: 'start' | 'end';
}

export interface RegionalDot {
  lat: number;
  lon: number;
  name: string;
  color: string;
  dx: number;
  dy: number;
  anchor: 'start' | 'end';
}

// Accurate equirectangular projection cropped to 78N .. 58S across 992x124
// Provides generous top margin for Tver (56.6N -> y=19.5) and bottom margin for NZ (-43.5S -> y=110.8)
function project(lat: number, lon: number, w = 992, h = 124): [number, number] {
  const x = ((lon + 168) / 352) * w;
  const y = ((78 - lat) / 136) * h;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function polyPath(coords: Array<[number, number]>, w = 992, h = 124): string {
  return (
    coords
      .map(([lat, lon], idx) => {
        const [x, y] = project(lat, lon, w, h);
        return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ') + ' Z'
  );
}

// Crisp, geographically faithful coastline polygons [lat, lon] including UK, Scandinavia, Italy, Japan, SE Asia, NZ
const CONTINENTS: Array<Array<[number, number]>> = [
  // North America
  [
    [70, -162], [71, -154], [69, -135], [68, -112], [63, -92], [59, -78], [54, -79],
    [53, -64], [52, -55], [46, -60], [44, -67], [41, -70], [38, -75], [32, -80],
    [25, -80], [29, -85], [29, -95], [22, -98], [19, -91], [21, -87], [15, -84],
    [9, -79], [8, -83], [14, -92], [19, -104], [24, -109], [32, -117], [40, -124],
    [49, -125], [57, -136], [61, -150], [64, -165],
  ],
  // Cuba & Hispaniola
  [[23, -84], [22, -77], [20, -74], [20, -78], [22, -84]],
  // Greenland
  [[76, -56], [76, -20], [67, -28], [60, -44], [66, -54]],
  // South America
  [
    [11, -74], [10, -62], [6, -53], [0, -49], [-5, -35], [-14, -39], [-23, -43],
    [-34, -53], [-42, -64], [-54, -68], [-52, -74], [-40, -73], [-19, -71], [-5, -81], [4, -77],
  ],
  // Continental Europe (with Iberia, Italy, Greece, Scandinavia)
  [
    [36, -9], [43, -9], [43, -2], [48, -5], [51, 2], [54, 8], [57, 9], [55, 12],
    [59, 6], [64, 10], [70, 20], [70, 30], [65, 40], [60, 30], [59, 24], [55, 21],
    [54, 14], [52, 24], [47, 30], [45, 38], [42, 28], [38, 24], [40, 20], [45, 14],
    [41, 17], [38, 15], [44, 9], [43, 3], [36, -5],
  ],
  // Great Britain & Ireland
  [[58.5, -5], [57.5, -1.8], [52.5, 1.8], [50.2, -5.2], [54.5, -3.5]],
  [[55.2, -7.5], [53.4, -6.1], [51.6, -9.8], [54.2, -9.8]],
  // Iceland
  [[66, -24], [66, -14], [63.5, -15], [64, -23]],
  // Africa
  [
    [36, -6], [37, 10], [32, 15], [31, 32], [22, 37], [12, 44], [11, 51], [2, 45],
    [-5, 39], [-15, 40], [-26, 33], [-34, 26], [-34, 18], [-22, 14], [-10, 13],
    [-1, 9], [5, 9], [5, -4], [12, -16], [16, -17], [24, -16], [32, -9],
  ],
  // Madagascar
  [[-12, 49.3], [-18, 49.4], [-25, 47], [-25, 44], [-16, 44.6]],
  // Asia
  [
    [42, 28], [42, 41], [46, 48], [56, 60], [69, 66], [73, 105], [70, 142], [66, 175],
    [59, 163], [53, 141], [43, 135], [38, 128], [35, 129], [39, 121], [31, 122],
    [22, 114], [19, 106], [10, 106], [13, 100], [5, 103], [16, 97], [22, 88],
    [15, 80], [8, 77], [22, 69], [25, 61], [26, 56], [30, 48], [24, 55], [17, 54],
    [13, 44], [28, 35], [36, 36], [38, 27],
  ],
  // Sri Lanka
  [[9.8, 80.2], [7.5, 81.8], [6.0, 80.5], [7.5, 79.8]],
  // Japan
  [[45, 145], [42, 145], [42, 140], [44, 141]],
  [[41, 141], [35, 140.5], [33, 131], [35, 132], [38, 139]],
  // Philippines
  [[18.5, 121], [14, 124], [7, 126], [7, 122], [14, 120]],
  // Indonesia & New Guinea
  [[5.5, 95.5], [-5.5, 105.5], [-6.5, 104], [3.5, 98]],
  [[-6.2, 106], [-8.4, 115.5], [-8.8, 114.5], [-7.0, 106]],
  [[6.5, 117], [1.0, 118.5], [-3.5, 116], [-2.5, 110], [2.5, 109.5]],
  [[-1.0, 131], [-4.5, 141], [-9.5, 148], [-8.5, 140], [-3.5, 132]],
  // Australia + Tasmania
  [
    [-12, 131], [-12, 136], [-16, 136], [-11, 142.5], [-20, 149], [-28, 153.5],
    [-37.5, 150], [-38.5, 141], [-32, 132], [-34.5, 115], [-22, 114], [-16, 123],
  ],
  [[-41, 145], [-41, 148.2], [-43.5, 147], [-43, 145.3]],
  // New Zealand (North & South Islands)
  [[-34.5, 173], [-37.5, 178.5], [-41.3, 175.3], [-39.0, 174.0]],
  [[-41.0, 173.8], [-43.5, 172.8], [-46.6, 167.2], [-43.8, 169.0]],
];

// Exact location dots + staggered, collision-free numbered badges connected via crisp leader lines (all labels >= 11px!)
export const HERO_MAP_PINS: MapPin[] = [
  { id: 1, lat: 26.2, lon: 56.5, label: 'Hormuz', accent: '#EF4444', badgeX: 644, badgeY: 79, anchor: 'start' },
  { id: 2, lat: 56.6, lon: 36.3, label: 'Tver / ZNPP', accent: '#3B82F6', badgeX: 552, badgeY: 19, anchor: 'end' },
  { id: 3, lat: 25.3, lon: 51.5, label: 'Doha', accent: '#14B8A6', badgeX: 586, badgeY: 42, anchor: 'end' },
  { id: 4, lat: 29.1, lon: 63.0, label: 'Reko Diq', accent: '#F59E0B', badgeX: 682, badgeY: 26, anchor: 'start' },
  { id: 5, lat: 26.7, lon: 119.5, label: 'Fujian', accent: '#DC2626', badgeX: 828, badgeY: 46, anchor: 'start' },
  { id: 6, lat: 40.7, lon: -74.0, label: 'NYC 23/5', accent: '#6366F1', badgeX: 284, badgeY: 32, anchor: 'start' },
];

// Unnumbered secondary regional dispatch dots illuminating ALL 8 global regions (all labels >= 11px!)
export const REGIONAL_WIRE_DOTS: RegionalDot[] = [
  { lat: -5.2, lon: -80.6, name: 'Andes', color: '#60A5FA', dx: -8, dy: 4, anchor: 'end' },
  { lat: 13.4, lon: -16.6, name: 'Gambia', color: '#FBBF24', dx: -8, dy: 4, anchor: 'end' },
  { lat: 12.0, lon: 24.9, name: 'Darfur', color: '#FBBF24', dx: -8, dy: 4, anchor: 'end' },
  { lat: -3.4, lon: 29.1, name: 'DRC', color: '#FBBF24', dx: 8, dy: 4, anchor: 'start' },
  { lat: 23.8, lon: 90.4, name: 'Dhaka', color: '#FBBF24', dx: 8, dy: 8, anchor: 'start' },
  { lat: -8.4, lon: 115.2, name: 'Bali', color: '#2DD4BF', dx: -8, dy: 4, anchor: 'end' },
  { lat: -33.9, lon: 151.2, name: 'Bondi', color: '#2DD4BF', dx: -9, dy: 4, anchor: 'end' },
  { lat: -43.5, lon: 172.6, name: 'NZ', color: '#2DD4BF', dx: -9, dy: 4, anchor: 'end' },
];

export function renderWorldMapSvg(): string {
  const w = 992;
  const h = 124;

  const graticuleLines: string[] = [];
  for (const lat of [-30, 0, 30, 60]) {
    const [, y] = project(lat, 0, w, h);
    graticuleLines.push(
      `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="rgba(148,184,218,0.13)" stroke-width="0.8" ${lat === 0 ? 'stroke-dasharray="4 3"' : ''}/>`,
    );
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const [x] = project(0, lon, w, h);
    graticuleLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="rgba(148,184,218,0.13)" stroke-width="0.8"/>`);
  }

  const landPaths = CONTINENTS.map(
    (poly) =>
      `<path d="${polyPath(poly, w, h)}" fill="#264061" stroke="#486B94" stroke-width="0.95" stroke-linejoin="round"/>`,
  ).join('');

  const regionalDotsMarkup = REGIONAL_WIRE_DOTS.map((dot) => {
    const [cx, cy] = project(dot.lat, dot.lon, w, h);
    const lx = cx + dot.dx;
    const ly = cy + dot.dy;
    return `
      <g>
        <circle cx="${cx}" cy="${cy}" r="5.5" fill="${dot.color}" opacity="0.26"/>
        <circle cx="${cx}" cy="${cy}" r="2.8" fill="${dot.color}" stroke="#091529" stroke-width="0.9"/>
        <text x="${lx}" y="${ly}" text-anchor="${dot.anchor}" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="11" font-weight="700" fill="#E2E8F0">${dot.name}</text>
      </g>`;
  }).join('');

  const heroPinsMarkup = HERO_MAP_PINS.map((pin) => {
    const [cx, cy] = project(pin.lat, pin.lon, w, h);
    const pillH = 19;
    const numW = 17;
    const textW = Math.round(pin.label.length * 6.9 + 11);
    const totalW = numW + textW;
    const rectX = pin.anchor === 'end' ? pin.badgeX - totalW : pin.badgeX;
    const rectY = pin.badgeY - pillH / 2;
    const lineEndX = pin.anchor === 'end' ? rectX + totalW : rectX;
    const lineEndY = pin.badgeY;
    const numCx = rectX + numW / 2 + 1;
    const textX = rectX + numW + 5;
    return `
      <g>
        <line x1="${cx}" y1="${cy}" x2="${lineEndX}" y2="${lineEndY}" stroke="${pin.accent}" stroke-width="1.6" opacity="0.95"/>
        <circle cx="${cx}" cy="${cy}" r="6.5" fill="${pin.accent}" opacity="0.32"/>
        <circle cx="${cx}" cy="${cy}" r="3.4" fill="${pin.accent}" stroke="#FFFFFF" stroke-width="1.2"/>
        <rect x="${rectX}" y="${rectY}" width="${totalW}" height="${pillH}" rx="4" fill="rgba(8,19,37,0.95)" stroke="${pin.accent}" stroke-width="1.2"/>
        <rect x="${rectX}" y="${rectY}" width="${numW}" height="${pillH}" rx="3.5" fill="${pin.accent}"/>
        <text x="${numCx}" y="${pin.badgeY + 4}" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="11.5" font-weight="900" fill="#FFFFFF">${pin.id}</text>
        <text x="${textX}" y="${pin.badgeY + 4}" text-anchor="start" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="11.2" font-weight="800" fill="#FFFFFF">${pin.label}</text>
      </g>`;
  }).join('');

  return `
  <svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0A172B"/>
        <stop offset="100%" stop-color="#102542"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#oceanGrad)"/>
    ${graticuleLines.join('')}
    ${landPaths}
    ${regionalDotsMarkup}
    ${heroPinsMarkup}
  </svg>`;
}

export function renderHeroIllustration(key: HeroStory['illustrationKey']): string {
  switch (key) {
    case 'hormuz':
      return `
      <svg viewBox="0 0 320 104" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#111827"/>
            <stop offset="54%" stop-color="#4B1925"/>
            <stop offset="100%" stop-color="#9A3412"/>
          </linearGradient>
          <linearGradient id="hSea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E293B"/>
            <stop offset="100%" stop-color="#091121"/>
          </linearGradient>
          <radialGradient id="hGlow" cx="50%" cy="60%" r="50%">
            <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.95"/>
            <stop offset="48%" stop-color="#F97316" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="320" height="60" fill="url(#hSky)"/>
        <rect y="60" width="320" height="44" fill="url(#hSea)"/>
        <path d="M0,60 L0,44 L28,38 L54,50 L72,60 Z" fill="#1C1420"/>
        <path d="M256,60 L280,46 L302,36 L320,42 L320,60 Z" fill="#1C1420"/>
        <!-- Five distinct dark smoke plumes -->
        <path d="M48,58 C44,42 36,30 28,16 C42,12 54,20 58,36 Z" fill="#1C1917" opacity="0.74"/>
        <path d="M104,56 C98,36 88,20 76,8 C96,4 112,16 118,36 Z" fill="#0F172A" opacity="0.82"/>
        <path d="M168,58 C162,34 150,16 138,2 C162,0 184,12 190,32 Z" fill="#090D16" opacity="0.88"/>
        <path d="M226,56 C224,38 230,24 242,12 C254,16 258,30 250,46 Z" fill="#1C1917" opacity="0.78"/>
        <path d="M276,64 C278,48 286,38 298,26 C308,30 310,42 302,54 Z" fill="#1C1917" opacity="0.74"/>
        <!-- Five fire glows -->
        <circle cx="52" cy="56" r="15" fill="url(#hGlow)"/>
        <circle cx="108" cy="55" r="21" fill="url(#hGlow)"/>
        <circle cx="174" cy="59" r="26" fill="url(#hGlow)"/>
        <circle cx="230" cy="56" r="19" fill="url(#hGlow)"/>
        <circle cx="282" cy="64" r="15" fill="url(#hGlow)"/>
        <!-- Five tanker hulls with flames -->
        <g transform="translate(26,56)">
          <path d="M0,7 L40,7 L45,2 L4,2 Z" fill="#0F172A"/>
          <rect x="6" y="-3" width="7" height="5" fill="#1E293B"/>
          <path d="M20,2 Q25,-12 31,2 Z" fill="#EF4444"/>
          <path d="M23,2 Q25,-6 28,2 Z" fill="#FEF08A"/>
        </g>
        <g transform="translate(76,57)">
          <path d="M0,8 L54,8 L60,2 L5,2 Z" fill="#0B1120"/>
          <rect x="8" y="-3" width="9" height="5" fill="#1E293B"/>
          <path d="M26,2 C29,-13 36,-17 41,2 Z" fill="#F97316"/>
          <path d="M30,2 Q34,-8 38,2 Z" fill="#FEF08A"/>
        </g>
        <g transform="translate(122,65)">
          <path d="M0,13 L96,13 L105,3 L9,3 Z" fill="#070B14" stroke="#334155" stroke-width="0.8"/>
          <rect x="12" y="-6" width="14" height="9" fill="#1E293B"/>
          <rect x="15" y="-9" width="5" height="3" fill="#DC2626"/>
          <rect x="38" y="0" width="46" height="3" fill="#334155"/>
          <path d="M40,3 C44,-16 53,-22 59,-3 C65,-16 72,-10 74,3 Z" fill="#EF4444"/>
          <path d="M46,3 C49,-8 55,-12 59,0 C63,-8 67,-4 68,3 Z" fill="#FEF08A"/>
        </g>
        <g transform="translate(198,56)">
          <path d="M0,8 L52,8 L58,2 L5,2 Z" fill="#0B1120"/>
          <rect x="37" y="-3" width="8" height="5" fill="#1E293B"/>
          <path d="M18,2 C22,-13 29,-16 34,2 Z" fill="#EF4444"/>
          <path d="M22,2 Q26,-7 30,2 Z" fill="#FEF08A"/>
        </g>
        <g transform="translate(256,65)">
          <path d="M0,8 L48,8 L54,2 L5,2 Z" fill="#0F172A"/>
          <rect x="34" y="-3" width="8" height="5" fill="#1E293B"/>
          <path d="M14,2 Q20,-12 27,2 Z" fill="#F97316"/>
          <path d="M17,2 Q20,-6 24,2 Z" fill="#FEF08A"/>
        </g>
        <!-- Water fire reflections -->
        <ellipse cx="50" cy="70" rx="12" ry="1.8" fill="#F97316" opacity="0.5"/>
        <ellipse cx="108" cy="73" rx="17" ry="2.1" fill="#FB923C" opacity="0.55"/>
        <ellipse cx="176" cy="86" rx="34" ry="3.0" fill="#FB923C" opacity="0.68"/>
        <ellipse cx="226" cy="72" rx="16" ry="2.0" fill="#EF4444" opacity="0.55"/>
        <ellipse cx="278" cy="80" rx="14" ry="1.9" fill="#F97316" opacity="0.5"/>
      </svg>`;

    case 'ukraine':
      return `
      <svg viewBox="0 0 320 104" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="uLeft" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0B132B"/>
            <stop offset="100%" stop-color="#29182D"/>
          </linearGradient>
          <linearGradient id="uRight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0B2342"/>
            <stop offset="100%" stop-color="#164472"/>
          </linearGradient>
          <radialGradient id="uBlast" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="45%" stop-color="#F97316" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="#DC2626" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="164" height="104" fill="url(#uLeft)"/>
        <polygon points="164,0 320,0 320,104 148,104" fill="url(#uRight)"/>
        <!-- Left: Tver Redkino missile-fuel plant strike -->
        <circle cx="88" cy="56" r="32" fill="url(#uBlast)"/>
        <path d="M84,56 C76,34 62,18 44,8 C68,6 88,16 98,36 Z" fill="#1E1B24" opacity="0.82"/>
        <path d="M12,28 Q52,32 82,52" fill="none" stroke="#FBBF24" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M18,46 Q50,47 78,58" fill="none" stroke="#FB7185" stroke-width="1.3" stroke-dasharray="3 3"/>
        <rect x="20" y="64" width="18" height="40" fill="#0F172A"/>
        <rect x="42" y="48" width="8" height="56" fill="#1E293B"/>
        <rect x="56" y="58" width="22" height="46" fill="#0F172A"/>
        <circle cx="96" cy="74" r="14" fill="#1E293B" stroke="#475569" stroke-width="1"/>
        <rect x="115" y="62" width="24" height="42" fill="#0F172A"/>
        <polygon points="88,38 93,50 107,48 96,57 104,68 91,63 84,74 82,61 68,60 80,53 76,42 86,48" fill="#FEF08A"/>
        <line x1="164" y1="0" x2="148" y2="104" stroke="#F8FAFC" stroke-width="2.2" opacity="0.9"/>
        <!-- Right: Zaporizhzhia NPP + energized 330 kV pylon (label >= 11px!) -->
        <text x="238" y="18" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="11" font-weight="800" fill="#7DD3FC" letter-spacing="0.4">ZNPP 330 kV</text>
        <path d="M242,104 L242,70 A26,22 0 0,1 294,70 L294,104 Z" fill="#0F2942" stroke="#38BDF8" stroke-width="1.4"/>
        <rect x="234" y="74" width="68" height="30" fill="#0B1F36" stroke="#38BDF8" stroke-width="1"/>
        <path d="M294,104 L302,64 L318,64 L320,104 Z" fill="#163554"/>
        <g stroke="#E0F2FE" stroke-width="1.8" fill="none" stroke-linecap="round">
          <path d="M180,102 L195,30 L210,102"/>
          <line x1="174" y1="46" x2="216" y2="46"/>
          <line x1="178" y1="60" x2="212" y2="60"/>
          <line x1="184" y1="78" x2="206" y2="78"/>
          <line x1="186" y1="60" x2="206" y2="78"/>
          <line x1="204" y1="60" x2="184" y2="78"/>
        </g>
        <path d="M216,46 Q236,60 258,56" fill="none" stroke="#FACC15" stroke-width="2"/>
        <path d="M212,60 Q232,72 252,68" fill="none" stroke="#38BDF8" stroke-width="1.6"/>
        <polygon points="234,30 225,43 233,43 229,54 242,40 234,40" fill="#FACC15"/>
      </svg>`;

    case 'doha':
      return `
      <svg viewBox="0 0 320 104" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="dSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#072230"/>
            <stop offset="55%" stop-color="#0E4A5A"/>
            <stop offset="100%" stop-color="#196675"/>
          </linearGradient>
          <linearGradient id="dGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="100%" stop-color="#D97706"/>
          </linearGradient>
          <radialGradient id="dWarn" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#EF4444" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="320" height="104" fill="url(#dSky)"/>
        <g stroke="#5EEAD4" stroke-width="1" opacity="0.32" fill="none">
          <path d="M16,28 L58,28 L72,38 L106,38"/>
          <path d="M214,34 L248,34 L264,20 L304,20"/>
          <path d="M222,50 L262,50 L278,60 L308,60"/>
          <circle cx="16" cy="28" r="2.5" fill="#5EEAD4"/>
          <circle cx="304" cy="20" r="2.5" fill="#FBBF24"/>
          <circle cx="308" cy="60" r="2.5" fill="#FBBF24"/>
        </g>
        <path d="M0,92 L0,72 L16,72 L16,58 L26,52 L36,58 L36,74 L50,74 L55,44 C57,38 64,38 66,44 L71,74 L96,74 L224,74 L244,74 L248,48 L260,38 L270,48 L274,70 L288,70 L294,56 L306,56 L310,72 L320,72 L320,92 Z" fill="#061C29" opacity="0.88"/>
        <circle cx="160" cy="42" r="40" fill="url(#dWarn)"/>
        <g transform="translate(160,42)">
          <path d="M-33,14 A36,36 0 0,1 -31,-16" fill="none" stroke="#FDE68A" stroke-width="2.4" stroke-dasharray="5 3" stroke-linecap="round"/>
          <path d="M33,14 A36,36 0 0,0 31,-16" fill="none" stroke="#FDE68A" stroke-width="2.4" stroke-dasharray="5 3" stroke-linecap="round"/>
          <circle r="28" fill="#0A3042" stroke="#5EEAD4" stroke-width="1.6"/>
          <ellipse rx="14" ry="28" fill="none" stroke="#5EEAD4" stroke-width="1" opacity="0.65"/>
          <ellipse rx="28" ry="11" fill="none" stroke="#5EEAD4" stroke-width="1" opacity="0.65"/>
          <line x1="-28" y1="0" x2="28" y2="0" stroke="#5EEAD4" stroke-width="1" opacity="0.55"/>
          <line x1="0" y1="-28" x2="0" y2="28" stroke="#5EEAD4" stroke-width="1" opacity="0.55"/>
          <polygon points="0,-13 13,9 -13,9" fill="rgba(239,68,68,0.28)" stroke="#FDE047" stroke-width="1.5"/>
          <circle cx="0" cy="-13" r="2.8" fill="#EF4444"/>
          <circle cx="13" cy="9" r="2.8" fill="#F59E0B"/>
          <circle cx="-13" cy="9" r="2.8" fill="#F59E0B"/>
        </g>
        <rect x="0" y="84" width="320" height="20" fill="#04131E"/>
        <path d="M84,86 Q160,72 236,86 L236,104 L84,104 Z" fill="url(#dGold)" opacity="0.92"/>
        <circle cx="160" cy="73" r="5" fill="#061924"/>
        <path d="M150,85 C150,79 170,79 170,85 Z" fill="#061924"/>
        <rect x="152" y="83" width="16" height="13" rx="1.5" fill="#0F293D" stroke="#FEF08A" stroke-width="0.9"/>
        <circle cx="122" cy="79" r="4.2" fill="#082433"/>
        <path d="M113,91 C113,84 131,84 131,91 Z" fill="#082433"/>
        <circle cx="198" cy="79" r="4.2" fill="#082433"/>
        <path d="M189,91 C189,84 207,84 207,91 Z" fill="#082433"/>
        <circle cx="70" cy="84" r="4" fill="#0F3448"/>
        <path d="M62,96 C62,89 78,89 78,96 Z" fill="#0F3448"/>
        <circle cx="38" cy="86" r="4" fill="#0F3448"/>
        <path d="M30,98 C30,91 46,91 46,98 Z" fill="#0F3448"/>
      </svg>`;

    case 'pakistan':
      return `
      <svg viewBox="0 0 320 104" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3B1D14"/>
            <stop offset="55%" stop-color="#9A4219"/>
            <stop offset="100%" stop-color="#E59A4B"/>
          </linearGradient>
          <linearGradient id="pBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.78"/>
            <stop offset="100%" stop-color="#FEF08A" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="320" height="104" fill="url(#pSky)"/>
        <path d="M0,68 L46,36 L94,56 L148,28 L208,52 L264,34 L320,58 L320,104 L0,104 Z" fill="#4A2315"/>
        <path d="M0,78 L64,54 L130,72 L195,48 L268,68 L320,60 L320,104 L0,104 Z" fill="#2D150D"/>
        <path d="M35,104 Q160,70 285,104 Z" fill="#6B3418"/>
        <path d="M62,104 Q160,79 258,104" fill="none" stroke="#D97706" stroke-width="2" opacity="0.75"/>
        <path d="M88,104 Q160,87 232,104" fill="none" stroke="#F59E0B" stroke-width="1.8" opacity="0.8"/>
        <path d="M114,104 Q160,95 206,104" fill="none" stroke="#FDE68A" stroke-width="1.5" opacity="0.8"/>
        <polygon points="212,28 146,100 204,100" fill="url(#pBeam)"/>
        <g transform="translate(194,14)">
          <line x1="-18" y1="4" x2="48" y2="4" stroke="#FEF3C7" stroke-width="2.3"/>
          <rect x="13" y="4" width="4" height="6" fill="#1C1917"/>
          <path d="M2,10 L30,10 C38,10 42,15 36,19 L8,19 C2,19 -2,15 2,10 Z" fill="#1C1917" stroke="#FDE68A" stroke-width="1"/>
          <path d="M34,13 L56,11 L58,7 L60,15 L36,16 Z" fill="#1C1917"/>
          <line x1="6" y1="22" x2="32" y2="22" stroke="#1C1917" stroke-width="1.8"/>
          <line x1="12" y1="19" x2="12" y2="22" stroke="#1C1917" stroke-width="1.5"/>
          <line x1="26" y1="19" x2="26" y2="22" stroke="#1C1917" stroke-width="1.5"/>
          <circle cx="14" cy="14" r="2.4" fill="#38BDF8"/>
        </g>
        <rect x="42" y="76" width="28" height="12" fill="#1C1917"/>
        <rect x="74" y="80" width="22" height="8" fill="#1C1917"/>
        <rect x="46" y="79" width="5" height="4" fill="#FDE047"/>
        <rect x="55" y="79" width="5" height="4" fill="#FDE047"/>
      </svg>`;

    case 'fujian':
      // Crisp architectural tunnel fire scene with ZERO sub-10px portal micro-text
      return `
      <svg viewBox="0 0 320 104" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E293B"/>
            <stop offset="100%" stop-color="#475569"/>
          </linearGradient>
          <radialGradient id="fFire" cx="50%" cy="66%" r="56%">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="45%" stop-color="#F97316"/>
            <stop offset="100%" stop-color="#7F1D1D"/>
          </radialGradient>
        </defs>
        <rect width="320" height="104" fill="url(#fSky)"/>
        <!-- Billowing smoke plume -->
        <path d="M136,36 C126,18 142,2 176,2 C202,2 224,12 238,28 C222,36 196,40 178,46 Z" fill="#0F172A" opacity="0.84"/>
        <!-- Forested Fujian mountain ridge -->
        <path d="M0,42 Q64,18 135,24 Q210,12 320,38 L320,104 L0,104 Z" fill="#14302B"/>
        <path d="M0,54 Q80,32 160,30 Q240,28 320,50 L320,104 L0,104 Z" fill="#0F2320"/>
        <!-- Clean concrete tunnel portal with safety striping -->
        <rect x="92" y="34" width="136" height="54" rx="4" fill="#94A3B8" stroke="#475569" stroke-width="1.5"/>
        <rect x="100" y="39" width="120" height="6" fill="#1E293B"/>
        <line x1="104" y1="42" x2="216" y2="42" stroke="#FACC15" stroke-width="2" stroke-dasharray="10 8"/>
        <!-- Glowing burning tunnel arch -->
        <path d="M112,88 L112,62 A48,27 0 0,1 208,62 L208,88 Z" fill="url(#fFire)"/>
        <!-- Silhouette of trapped sleeper bus -->
        <rect x="132" y="66" width="56" height="19" rx="3" fill="#18181B"/>
        <rect x="138" y="70" width="12" height="7" fill="#FDBA74" opacity="0.85"/>
        <rect x="154" y="70" width="12" height="7" fill="#FDBA74" opacity="0.85"/>
        <rect x="170" y="70" width="12" height="7" fill="#FDBA74" opacity="0.85"/>
        <!-- Smoke curling out upper arch -->
        <path d="M124,59 Q160,47 196,59 Q176,64 160,62 Q144,64 124,59 Z" fill="#111827" opacity="0.86"/>
        <!-- Foreground expressway & flashing police/fire beacons -->
        <polygon points="88,88 232,88 296,104 24,104" fill="#1E293B"/>
        <line x1="160" y1="89" x2="160" y2="104" stroke="#FACC15" stroke-width="2" stroke-dasharray="5 4"/>
        <circle cx="72" cy="95" r="5" fill="#EF4444"/>
        <circle cx="72" cy="95" r="11" fill="#EF4444" opacity="0.36"/>
        <circle cx="248" cy="95" r="5" fill="#3B82F6"/>
        <circle cx="248" cy="95" r="11" fill="#3B82F6" opacity="0.36"/>
      </svg>`;

    case 'markets':
      // 100% faithful to Card 6 text: bold 23/5 clock + BTC ~$51K (-8%) sell-off chart ONLY (zero GOLD box, zero <10px text!)
      return `
      <svg viewBox="0 0 320 104" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="mBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0D132B"/>
            <stop offset="100%" stop-color="#1E1B4B"/>
          </linearGradient>
          <linearGradient id="mDrop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F43F5E" stop-opacity="0.44"/>
            <stop offset="100%" stop-color="#F43F5E" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="320" height="104" fill="url(#mBg)"/>
        <g stroke="#6366F1" stroke-width="0.6" opacity="0.22">
          <line x1="0" y1="26" x2="320" y2="26"/>
          <line x1="0" y1="54" x2="320" y2="54"/>
          <line x1="0" y1="82" x2="320" y2="82"/>
          <line x1="148" y1="0" x2="148" y2="104"/>
          <line x1="208" y1="0" x2="208" y2="104"/>
          <line x1="268" y1="0" x2="268" y2="104"/>
        </g>
        <!-- Left: Bold 23/5 Trading Clock Ring (all text >= 10.5px!) -->
        <g transform="translate(68,62)">
          <circle r="33" fill="#0F172A" stroke="#334155" stroke-width="6.5"/>
          <circle r="33" fill="none" stroke="#10B981" stroke-width="6.5" stroke-dasharray="194 14" stroke-dashoffset="48" stroke-linecap="round"/>
          <circle r="33" fill="none" stroke="#F59E0B" stroke-width="6.5" stroke-dasharray="9 199" stroke-dashoffset="61"/>
          <text y="2" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">23/5</text>
          <text y="16" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="10.5" font-weight="800" fill="#6EE7B7">9 PM ET</text>
        </g>
        <!-- Right: Clean BTC ~$51K (-8%) sell-off curve with spacious upper-right callout -->
        <path d="M130,34 L158,38 L182,32 L206,46 L230,42 L254,60 L278,56 L306,68 L306,96 L130,96 Z" fill="url(#mDrop)"/>
        <polyline points="130,34 158,38 182,32 206,46 230,42 254,60 278,56 306,68" fill="none" stroke="#FB7185" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="306" cy="68" r="4" fill="#F43F5E" stroke="#FFFFFF" stroke-width="1.3"/>
        <rect x="192" y="10" width="118" height="20" rx="3.5" fill="rgba(15,23,42,0.9)" stroke="#FB7185" stroke-width="1.2"/>
        <text x="251" y="24" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="11" font-weight="900" fill="#FECDD3">BTC ~$51K (-8%)</text>
      </svg>`;
  }
}
