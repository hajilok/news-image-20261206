import type { HeroStory } from './stories.ts';

export interface MapPin {
  id: number;
  lat: number;
  lon: number;
  label: string;
  accent: string;
  dx: number;
  dy: number;
  anchor: 'start' | 'end' | 'middle';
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

// Accurate equirectangular projection cropped to 74N .. 54S across 988x150
function project(lat: number, lon: number, w = 988, h = 150): [number, number] {
  const x = ((lon + 168) / 352) * w;
  const y = ((74 - lat) / 128) * h;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function polyPath(coords: Array<[number, number]>, w = 988, h = 150): string {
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
  [[74, -56], [74, -20], [67, -28], [60, -44], [66, -54]],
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
  // Japan (Honshu / Hokkaido / Kyushu)
  [[45, 145], [42, 145], [42, 140], [44, 141]],
  [[41, 141], [35, 140.5], [33, 131], [35, 132], [38, 139]],
  // Philippines
  [[18.5, 121], [14, 124], [7, 126], [7, 122], [14, 120]],
  // Indonesia (Sumatra, Java/Bali, Borneo, New Guinea)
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

// Strictly 1-to-1 numbered pins for Hero Cards 1..6 ONLY (zero orphan numbers!)
export const HERO_MAP_PINS: MapPin[] = [
  { id: 1, lat: 26.2, lon: 56.5, label: '1 Hormuz', accent: '#EF4444', dx: 12, dy: 25, anchor: 'start' },
  { id: 2, lat: 56.6, lon: 36.3, label: '2 Tver / ZNPP', accent: '#3B82F6', dx: 12, dy: -6, anchor: 'start' },
  { id: 3, lat: 25.3, lon: 51.5, label: '3 Doha Forum', accent: '#14B8A6', dx: -16, dy: -16, anchor: 'end' },
  { id: 4, lat: 29.1, lon: 63.0, label: '4 Reko Diq', accent: '#F59E0B', dx: 16, dy: -14, anchor: 'start' },
  { id: 5, lat: 26.7, lon: 119.5, label: '5 Fujian', accent: '#DC2626', dx: 12, dy: 3, anchor: 'start' },
  { id: 6, lat: 40.7, lon: -74.0, label: '6 NYC 23/5', accent: '#6366F1', dx: 12, dy: -6, anchor: 'start' },
];

// Unnumbered secondary regional dispatch dots illuminating ALL 8 global regions at 300px
export const REGIONAL_WIRE_DOTS: RegionalDot[] = [
  { lat: 19.4, lon: -99.1, name: 'Mexico', color: '#60A5FA', dx: -8, dy: 3, anchor: 'end' },
  { lat: -5.2, lon: -80.6, name: 'Andes', color: '#60A5FA', dx: -8, dy: 4, anchor: 'end' },
  { lat: 13.4, lon: -16.6, name: 'Gambia', color: '#FBBF24', dx: -8, dy: 3, anchor: 'end' },
  { lat: 12.0, lon: 24.9, name: 'Darfur', color: '#FBBF24', dx: -8, dy: 11, anchor: 'end' },
  { lat: -3.4, lon: 29.1, name: 'DRC', color: '#FBBF24', dx: 8, dy: 4, anchor: 'start' },
  { lat: 23.8, lon: 90.4, name: 'Dhaka', color: '#FBBF24', dx: 8, dy: 8, anchor: 'start' },
  { lat: -8.4, lon: 115.2, name: 'Bali', color: '#2DD4BF', dx: -8, dy: 4, anchor: 'end' },
  { lat: -33.9, lon: 151.2, name: 'Bondi', color: '#2DD4BF', dx: -9, dy: 3, anchor: 'end' },
  { lat: -43.5, lon: 172.6, name: 'NZ', color: '#2DD4BF', dx: -7, dy: 4, anchor: 'end' },
];

export function renderWorldMapSvg(): string {
  const w = 988;
  const h = 150;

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
        <circle cx="${cx}" cy="${cy}" r="2.7" fill="${dot.color}" stroke="#091529" stroke-width="0.8"/>
        <text x="${lx}" y="${ly}" text-anchor="${dot.anchor}" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="8.6" font-weight="700" fill="#CBD5E1">${dot.name}</text>
      </g>`;
  }).join('');

  const heroPinsMarkup = HERO_MAP_PINS.map((pin) => {
    const [cx, cy] = project(pin.lat, pin.lon, w, h);
    const lx = cx + pin.dx;
    const ly = cy + pin.dy;
    const textW = pin.label.length * 6.1 + 12;
    const rectX = pin.anchor === 'end' ? lx - textW + 5 : lx - 5;
    const lineEndX = pin.anchor === 'end' ? rectX + textW : rectX;
    const lineEndY = ly - 2.5;
    return `
      <g>
        <line x1="${cx}" y1="${cy}" x2="${lineEndX}" y2="${lineEndY}" stroke="${pin.accent}" stroke-width="1.5" opacity="0.92"/>
        <circle cx="${cx}" cy="${cy}" r="10.5" fill="${pin.accent}" opacity="0.28"/>
        <circle cx="${cx}" cy="${cy}" r="6.3" fill="${pin.accent}" stroke="#FFFFFF" stroke-width="1.4"/>
        <text x="${cx}" y="${cy + 3.2}" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="8.8" font-weight="900" fill="#FFFFFF">${pin.id}</text>
        <rect x="${rectX}" y="${ly - 10.2}" width="${textW}" height="15" rx="3" fill="rgba(9,20,38,0.92)" stroke="${pin.accent}" stroke-width="1.1"/>
        <text x="${lx}" y="${ly + 0.6}" text-anchor="${pin.anchor}" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="10" font-weight="800" fill="#FFFFFF">${pin.label}</text>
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
      // Depicts FIVE unmistakable oil tankers ablaze across the Strait of Hormuz (matching "Five Oil Tankers Ablaze")
      return `
      <svg viewBox="0 0 320 118" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#111827"/>
            <stop offset="52%" stop-color="#4B1925"/>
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
        <rect width="320" height="68" fill="url(#hSky)"/>
        <rect y="68" width="320" height="50" fill="url(#hSea)"/>
        <!-- Headlands framing the Strait -->
        <path d="M0,68 L0,50 L28,44 L54,58 L72,68 Z" fill="#1C1420"/>
        <path d="M256,68 L280,52 L302,42 L320,48 L320,68 Z" fill="#1C1420"/>
        <!-- Five distinct dark smoke plumes -->
        <path d="M48,66 C44,48 36,36 28,20 C42,16 54,24 58,42 Z" fill="#1C1917" opacity="0.72"/>
        <path d="M104,64 C98,42 88,24 76,10 C96,6 112,18 118,40 Z" fill="#0F172A" opacity="0.80"/>
        <path d="M168,66 C162,40 150,20 138,4 C162,2 184,14 190,36 Z" fill="#090D16" opacity="0.86"/>
        <path d="M226,64 C224,44 230,28 242,14 C254,18 258,34 250,52 Z" fill="#1C1917" opacity="0.76"/>
        <path d="M276,72 C278,56 286,44 298,32 C308,36 310,48 302,62 Z" fill="#1C1917" opacity="0.72"/>
        <!-- Five fire glows -->
        <circle cx="52" cy="64" r="16" fill="url(#hGlow)"/>
        <circle cx="108" cy="63" r="22" fill="url(#hGlow)"/>
        <circle cx="174" cy="67" r="28" fill="url(#hGlow)"/>
        <circle cx="230" cy="64" r="20" fill="url(#hGlow)"/>
        <circle cx="282" cy="72" r="16" fill="url(#hGlow)"/>
        <!-- Tanker 1 (far left background) -->
        <g transform="translate(26,64)">
          <path d="M0,7 L40,7 L45,2 L4,2 Z" fill="#0F172A"/>
          <rect x="6" y="-3" width="7" height="5" fill="#1E293B"/>
          <path d="M20,2 Q25,-12 31,2 Z" fill="#EF4444"/>
          <path d="M23,2 Q25,-6 28,2 Z" fill="#FEF08A"/>
        </g>
        <!-- Tanker 2 (mid-left) -->
        <g transform="translate(76,65)">
          <path d="M0,9 L54,9 L60,3 L5,3 Z" fill="#0B1120"/>
          <rect x="8" y="-3" width="9" height="6" fill="#1E293B"/>
          <path d="M26,3 C29,-13 36,-17 41,3 Z" fill="#F97316"/>
          <path d="M30,3 Q34,-8 38,3 Z" fill="#FEF08A"/>
        </g>
        <!-- Tanker 3 (foreground center VLCC) -->
        <g transform="translate(122,74)">
          <path d="M0,14 L96,14 L105,4 L9,4 Z" fill="#070B14" stroke="#334155" stroke-width="0.8"/>
          <rect x="12" y="-6" width="14" height="10" fill="#1E293B"/>
          <rect x="15" y="-10" width="5" height="4" fill="#DC2626"/>
          <rect x="38" y="0" width="46" height="4" fill="#334155"/>
          <path d="M40,4 C44,-16 53,-22 59,-3 C65,-16 72,-10 74,4 Z" fill="#EF4444"/>
          <path d="M46,4 C49,-8 55,-12 59,0 C63,-8 67,-4 68,4 Z" fill="#FEF08A"/>
        </g>
        <!-- Tanker 4 (mid-right) -->
        <g transform="translate(198,64)">
          <path d="M0,9 L52,9 L58,3 L5,3 Z" fill="#0B1120"/>
          <rect x="37" y="-3" width="8" height="6" fill="#1E293B"/>
          <path d="M18,3 C22,-13 29,-16 34,3 Z" fill="#EF4444"/>
          <path d="M22,3 Q26,-7 30,3 Z" fill="#FEF08A"/>
        </g>
        <!-- Tanker 5 (far right) -->
        <g transform="translate(256,74)">
          <path d="M0,9 L48,9 L54,3 L5,3 Z" fill="#0F172A"/>
          <rect x="34" y="-3" width="8" height="6" fill="#1E293B"/>
          <path d="M14,3 Q20,-12 27,3 Z" fill="#F97316"/>
          <path d="M17,3 Q20,-6 24,3 Z" fill="#FEF08A"/>
        </g>
        <!-- Five shimmering fire reflections on water -->
        <ellipse cx="50" cy="78" rx="12" ry="1.8" fill="#F97316" opacity="0.5"/>
        <ellipse cx="108" cy="81" rx="17" ry="2.2" fill="#FB923C" opacity="0.55"/>
        <ellipse cx="176" cy="96" rx="34" ry="3.2" fill="#FB923C" opacity="0.68"/>
        <ellipse cx="226" cy="80" rx="16" ry="2.0" fill="#EF4444" opacity="0.55"/>
        <ellipse cx="278" cy="90" rx="14" ry="2.0" fill="#F97316" opacity="0.5"/>
      </svg>`;

    case 'ukraine':
      return `
      <svg viewBox="0 0 320 118" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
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
        <rect width="164" height="118" fill="url(#uLeft)"/>
        <polygon points="164,0 320,0 320,118 148,118" fill="url(#uRight)"/>
        <!-- Left: Tver Redkino missile-fuel plant strike -->
        <circle cx="88" cy="64" r="34" fill="url(#uBlast)"/>
        <path d="M84,64 C76,40 62,22 44,10 C68,8 88,20 98,42 Z" fill="#1E1B24" opacity="0.82"/>
        <path d="M12,30 Q52,35 82,58" fill="none" stroke="#FBBF24" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M18,50 Q50,51 78,64" fill="none" stroke="#FB7185" stroke-width="1.3" stroke-dasharray="3 3"/>
        <rect x="20" y="72" width="18" height="46" fill="#0F172A"/>
        <rect x="42" y="54" width="8" height="64" fill="#1E293B"/>
        <rect x="56" y="66" width="22" height="52" fill="#0F172A"/>
        <circle cx="96" cy="84" r="15" fill="#1E293B" stroke="#475569" stroke-width="1"/>
        <rect x="115" y="70" width="24" height="48" fill="#0F172A"/>
        <polygon points="88,44 93,58 107,55 96,65 104,76 91,71 84,82 82,69 68,68 80,60 76,48 86,55" fill="#FEF08A"/>
        <!-- Diagonal editorial split -->
        <line x1="164" y1="0" x2="148" y2="118" stroke="#F8FAFC" stroke-width="2.2" opacity="0.9"/>
        <!-- Right: Zaporizhzhia NPP + energized 330 kV pylon -->
        <text x="238" y="18" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="9.8" font-weight="800" fill="#7DD3FC" letter-spacing="0.6">ZNPP 330 kV LINE</text>
        <path d="M242,118 L242,80 A26,24 0 0,1 294,80 L294,118 Z" fill="#0F2942" stroke="#38BDF8" stroke-width="1.4"/>
        <rect x="234" y="84" width="68" height="34" fill="#0B1F36" stroke="#38BDF8" stroke-width="1"/>
        <path d="M294,118 L302,72 L318,72 L320,118 Z" fill="#163554"/>
        <g stroke="#E0F2FE" stroke-width="1.8" fill="none" stroke-linecap="round">
          <path d="M180,116 L195,35 L210,116"/>
          <line x1="174" y1="53" x2="216" y2="53"/>
          <line x1="178" y1="69" x2="212" y2="69"/>
          <line x1="184" y1="89" x2="206" y2="89"/>
          <line x1="186" y1="69" x2="206" y2="89"/>
          <line x1="204" y1="69" x2="184" y2="89"/>
        </g>
        <path d="M216,53 Q236,68 258,64" fill="none" stroke="#FACC15" stroke-width="2"/>
        <path d="M212,69 Q232,82 252,78" fill="none" stroke="#38BDF8" stroke-width="1.6"/>
        <polygon points="234,35 225,49 233,49 229,61 242,46 234,46" fill="#FACC15"/>
      </svg>`;

    case 'doha':
      // Unmistakable diplomatic summit podium + delegate silhouettes + UN laurel/AI-threat globe + Doha skyline
      return `
      <svg viewBox="0 0 320 118" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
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
        <rect width="320" height="118" fill="url(#dSky)"/>
        <!-- Subtle AI circuit branches radiating from diplomatic globe -->
        <g stroke="#5EEAD4" stroke-width="1" opacity="0.32" fill="none">
          <path d="M16,32 L58,32 L72,44 L106,44"/>
          <path d="M214,38 L248,38 L264,24 L304,24"/>
          <path d="M222,56 L262,56 L278,68 L308,68"/>
          <circle cx="16" cy="32" r="2.5" fill="#5EEAD4"/>
          <circle cx="304" cy="24" r="2.5" fill="#FBBF24"/>
          <circle cx="308" cy="68" r="2.5" fill="#FBBF24"/>
        </g>
        <!-- Doha West Bay skyline silhouette in background -->
        <path d="M0,104 L0,82 L16,82 L16,66 L26,60 L36,66 L36,84 L50,84 L55,50 C57,43 64,43 66,50 L71,84 L96,84 L224,84 L244,84 L248,54 L260,44 L270,54 L274,80 L288,80 L294,64 L306,64 L310,82 L320,82 L320,104 Z" fill="#061C29" opacity="0.88"/>
        <!-- Diplomatic globe + UN laurel arcs + AI warning triangle -->
        <circle cx="160" cy="48" r="44" fill="url(#dWarn)"/>
        <g transform="translate(160,48)">
          <!-- UN-style laurel arcs flanking globe -->
          <path d="M-36,16 A40,40 0 0,1 -34,-18" fill="none" stroke="#FDE68A" stroke-width="2.4" stroke-dasharray="5 3" stroke-linecap="round"/>
          <path d="M36,16 A40,40 0 0,0 34,-18" fill="none" stroke="#FDE68A" stroke-width="2.4" stroke-dasharray="5 3" stroke-linecap="round"/>
          <circle r="31" fill="#0A3042" stroke="#5EEAD4" stroke-width="1.6"/>
          <ellipse rx="16" ry="31" fill="none" stroke="#5EEAD4" stroke-width="1" opacity="0.65"/>
          <ellipse rx="31" ry="12" fill="none" stroke="#5EEAD4" stroke-width="1" opacity="0.65"/>
          <line x1="-31" y1="0" x2="31" y2="0" stroke="#5EEAD4" stroke-width="1" opacity="0.55"/>
          <line x1="0" y1="-31" x2="0" y2="31" stroke="#5EEAD4" stroke-width="1" opacity="0.55"/>
          <!-- AI threat alert nodes -->
          <polygon points="0,-14 14,10 -14,10" fill="rgba(239,68,68,0.28)" stroke="#FDE047" stroke-width="1.5"/>
          <circle cx="0" cy="-14" r="3" fill="#EF4444"/>
          <circle cx="14" cy="10" r="3" fill="#F59E0B"/>
          <circle cx="-14" cy="10" r="3" fill="#F59E0B"/>
        </g>
        <!-- Summit hall foreground: podium speaker + flanking diplomats -->
        <rect x="0" y="96" width="320" height="22" fill="#04131E"/>
        <path d="M84,98 Q160,82 236,98 L236,118 L84,118 Z" fill="url(#dGold)" opacity="0.92"/>
        <!-- Center speaker + lectern -->
        <circle cx="160" cy="83" r="5.5" fill="#061924"/>
        <path d="M150,96 C150,89 170,89 170,96 Z" fill="#061924"/>
        <rect x="152" y="94" width="16" height="14" rx="1.5" fill="#0F293D" stroke="#FEF08A" stroke-width="0.9"/>
        <!-- Flanking summit delegates -->
        <circle cx="122" cy="89" r="4.5" fill="#082433"/>
        <path d="M113,102 C113,95 131,95 131,102 Z" fill="#082433"/>
        <circle cx="198" cy="89" r="4.5" fill="#082433"/>
        <path d="M189,102 C189,95 207,95 207,102 Z" fill="#082433"/>
        <circle cx="70" cy="95" r="4.2" fill="#0F3448"/>
        <path d="M61,108 C61,101 79,101 79,108 Z" fill="#0F3448"/>
        <circle cx="38" cy="97" r="4.2" fill="#0F3448"/>
        <path d="M29,110 C29,103 47,103 47,110 Z" fill="#0F3448"/>
      </svg>`;

    case 'pakistan':
      return `
      <svg viewBox="0 0 320 118" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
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
        <rect width="320" height="118" fill="url(#pSky)"/>
        <path d="M0,78 L46,42 L94,64 L148,32 L208,60 L264,38 L320,66 L320,118 L0,118 Z" fill="#4A2315"/>
        <path d="M0,88 L64,62 L130,82 L195,56 L268,78 L320,68 L320,118 L0,118 Z" fill="#2D150D"/>
        <path d="M35,118 Q160,80 285,118 Z" fill="#6B3418"/>
        <path d="M62,118 Q160,90 258,118" fill="none" stroke="#D97706" stroke-width="2" opacity="0.75"/>
        <path d="M88,118 Q160,99 232,118" fill="none" stroke="#F59E0B" stroke-width="1.8" opacity="0.8"/>
        <path d="M114,118 Q160,108 206,118" fill="none" stroke="#FDE68A" stroke-width="1.5" opacity="0.8"/>
        <polygon points="212,34 146,112 204,112" fill="url(#pBeam)"/>
        <g transform="translate(194,20)">
          <line x1="-18" y1="4" x2="48" y2="4" stroke="#FEF3C7" stroke-width="2.3"/>
          <rect x="13" y="4" width="4" height="6" fill="#1C1917"/>
          <path d="M2,10 L30,10 C38,10 42,15 36,19 L8,19 C2,19 -2,15 2,10 Z" fill="#1C1917" stroke="#FDE68A" stroke-width="1"/>
          <path d="M34,13 L56,11 L58,7 L60,15 L36,16 Z" fill="#1C1917"/>
          <line x1="6" y1="22" x2="32" y2="22" stroke="#1C1917" stroke-width="1.8"/>
          <line x1="12" y1="19" x2="12" y2="22" stroke="#1C1917" stroke-width="1.5"/>
          <line x1="26" y1="19" x2="26" y2="22" stroke="#1C1917" stroke-width="1.5"/>
          <circle cx="14" cy="14" r="2.4" fill="#38BDF8"/>
        </g>
        <rect x="42" y="88" width="28" height="12" fill="#1C1917"/>
        <rect x="74" y="92" width="22" height="8" fill="#1C1917"/>
        <rect x="46" y="91" width="5" height="4" fill="#FDE047"/>
        <rect x="55" y="91" width="5" height="4" fill="#FDE047"/>
      </svg>`;

    case 'fujian':
      return `
      <svg viewBox="0 0 320 118" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E293B"/>
            <stop offset="100%" stop-color="#475569"/>
          </linearGradient>
          <radialGradient id="fFire" cx="50%" cy="65%" r="55%">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="45%" stop-color="#F97316"/>
            <stop offset="100%" stop-color="#7F1D1D"/>
          </radialGradient>
        </defs>
        <rect width="320" height="118" fill="url(#fSky)"/>
        <path d="M138,44 C128,22 142,4 176,4 C202,4 224,14 238,34 C222,42 196,46 178,52 Z" fill="#0F172A" opacity="0.82"/>
        <path d="M0,48 Q64,22 135,28 Q210,16 320,44 L320,118 L0,118 Z" fill="#14302B"/>
        <path d="M0,62 Q80,38 160,36 Q240,34 320,58 L320,118 L0,118 Z" fill="#0F2320"/>
        <rect x="90" y="42" width="140" height="58" rx="4" fill="#94A3B8" stroke="#475569" stroke-width="1.5"/>
        <rect x="100" y="46" width="120" height="10" fill="#1E293B"/>
        <path d="M112,100 L112,73 A48,29 0 0,1 208,73 L208,100 Z" fill="url(#fFire)"/>
        <rect x="132" y="77" width="56" height="20" rx="3" fill="#18181B"/>
        <rect x="138" y="81" width="12" height="7" fill="#FDBA74" opacity="0.8"/>
        <rect x="154" y="81" width="12" height="7" fill="#FDBA74" opacity="0.8"/>
        <rect x="170" y="81" width="12" height="7" fill="#FDBA74" opacity="0.8"/>
        <path d="M124,69 Q160,57 196,69 Q176,74 160,72 Q144,74 124,69 Z" fill="#111827" opacity="0.85"/>
        <text x="160" y="54" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="8" font-weight="800" fill="#F8FAFC" letter-spacing="0.8">JIKENG TUNNEL · FUJIAN</text>
        <polygon points="88,100 232,100 296,118 24,118" fill="#1E293B"/>
        <line x1="160" y1="101" x2="160" y2="118" stroke="#FACC15" stroke-width="2" stroke-dasharray="5 4"/>
        <circle cx="72" cy="108" r="5" fill="#EF4444"/>
        <circle cx="72" cy="108" r="11" fill="#EF4444" opacity="0.34"/>
        <circle cx="248" cy="108" r="5" fill="#3B82F6"/>
        <circle cx="248" cy="108" r="11" fill="#3B82F6" opacity="0.34"/>
      </svg>`;

    case 'markets':
      return `
      <svg viewBox="0 0 320 118" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="mBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0D132B"/>
            <stop offset="100%" stop-color="#1E1B4B"/>
          </linearGradient>
          <linearGradient id="mDrop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F43F5E" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#F43F5E" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="320" height="118" fill="url(#mBg)"/>
        <g stroke="#6366F1" stroke-width="0.6" opacity="0.22">
          <line x1="0" y1="28" x2="320" y2="28"/>
          <line x1="0" y1="58" x2="320" y2="58"/>
          <line x1="0" y1="88" x2="320" y2="88"/>
          <line x1="145" y1="0" x2="145" y2="118"/>
          <line x1="205" y1="0" x2="205" y2="118"/>
          <line x1="265" y1="0" x2="265" y2="118"/>
        </g>
        <g transform="translate(68,69)">
          <circle r="35" fill="#0F172A" stroke="#334155" stroke-width="6.5"/>
          <circle r="35" fill="none" stroke="#10B981" stroke-width="6.5" stroke-dasharray="206 14" stroke-dashoffset="52" stroke-linecap="round"/>
          <circle r="35" fill="none" stroke="#F59E0B" stroke-width="6.5" stroke-dasharray="9 211" stroke-dashoffset="65"/>
          <text y="-2" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="20" font-weight="900" fill="#FFFFFF">23/5</text>
          <text y="11" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="7.5" font-weight="800" fill="#6EE7B7" letter-spacing="0.4">SUN 21:00 ET</text>
          <text y="21" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="6.5" font-weight="700" fill="#CBD5E1">NASDAQ · ARCA</text>
        </g>
        <path d="M128,38 L156,42 L180,35 L204,52 L228,48 L252,70 L278,66 L306,84 L306,104 L128,104 Z" fill="url(#mDrop)"/>
        <polyline points="128,38 156,42 180,35 204,52 228,48 252,70 278,66 306,84" fill="none" stroke="#FB7185" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="306" cy="84" r="3.8" fill="#F43F5E" stroke="#FFFFFF" stroke-width="1.2"/>
        <polyline points="128,76 164,72 198,64 234,53 270,44 306,32" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-dasharray="5 3"/>
        <circle cx="306" cy="32" r="3.4" fill="#FBBF24"/>
        <rect x="210" y="9" width="100" height="18" rx="3" fill="rgba(15,23,42,0.86)" stroke="#FBBF24" stroke-width="1.1"/>
        <text x="260" y="21.5" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="9.5" font-weight="900" fill="#FEF08A">GOLD $3,820</text>
        <rect x="126" y="86" width="100" height="18" rx="3" fill="rgba(15,23,42,0.88)" stroke="#FB7185" stroke-width="1.1"/>
        <text x="176" y="98.5" text-anchor="middle" font-family="'Liberation Sans','Noto Sans',sans-serif" font-size="9.2" font-weight="900" fill="#FECDD3">BTC ~$51K (-8%)</text>
      </svg>`;
  }
}
