export interface HeroStory {
  id: number;
  region: string;
  beat: string;
  accent: string;
  headline: string;
  summary: string;
  statBadge: string;
  illustrationKey: 'hormuz' | 'ukraine' | 'doha' | 'pakistan' | 'fujian' | 'markets';
}

export interface WireItem {
  dateline: string;
  text: string;
}

export interface WireColumn {
  title: string;
  accent: string;
  items: WireItem[];
}

export const EDITION_META = {
  dayLabel: 'SUNDAY, 6 DECEMBER 2026',
  shortDate: '6 DEC 2026',
  kicker: 'WORLD NEWS · ONE DAY IN REVIEW',
  editionBadge: 'UTC WORLD EDITION · 8 REGIONS · 22 DISPATCHES',
  beatsLine: 'CONFLICT · DIPLOMACY · MARKETS · DISASTERS · CLIMATE · SPACE · SPORT',
};

export const HERO_STORIES: HeroStory[] = [
  {
    id: 1,
    region: 'MIDDLE EAST',
    beat: 'ENERGY',
    accent: '#DC2626',
    headline: 'Tankers Struck Near Hormuz; Iran Claims 5 Ablaze',
    summary: 'UKMTO logs hits off UAE; IRGC claims five tankers burned on unauthorized routes; Brent ~$93.',
    statBadge: 'BRENT ~$93',
    illustrationKey: 'hormuz',
  },
  {
    id: 2,
    region: 'EUROPE',
    beat: 'UKRAINE–RUSSIA',
    accent: '#2563EB',
    headline: 'Ukraine Strikes Tver Fuel Plant; ZNPP Line Fixed',
    summary: 'Overnight Dec 6 drones hit Redkino Kh-101 fuel site as IAEA truce restores Zaporizhzhia 330 kV power.',
    statBadge: '330 kV FIXED',
    illustrationKey: 'ukraine',
  },
  {
    id: 3,
    region: 'DIPLOMACY',
    beat: 'DOHA FORUM',
    accent: '#0D9488',
    headline: 'MI6 & UN Warn of AI "Unpeace" at Doha Forum',
    summary: 'UK spy chief cites 65+ conflicts & 1.6M Russian casualties; UNSG Guterres & Iran FM discuss Hormuz.',
    statBadge: '65+ CONFLICTS',
    illustrationKey: 'doha',
  },
  {
    id: 4,
    region: 'SOUTH ASIA',
    beat: 'SECURITY',
    accent: '#D97706',
    headline: 'Pakistan Rescues 1,000+ After Reko Diq Mine Raid',
    summary: 'BLF assault on Barrick camp kills 8 hostages (3 foreigners) & 1 soldier; forces kill 7 attackers.',
    statBadge: '1,000+ SAVED',
    illustrationKey: 'pakistan',
  },
  {
    id: 5,
    region: 'EAST ASIA',
    beat: 'DISASTER PROBE',
    accent: '#B91C1C',
    headline: 'China Detains 5 After Fujian Tunnel Blaze Kills 26',
    summary: 'Police detain both drivers & 3 others after Jikeng Expressway truck fire trapped sleeper bus of ~40.',
    statBadge: '26 DEAD · 5 HELD',
    illustrationKey: 'fujian',
  },
  {
    id: 6,
    region: 'AMERICAS',
    beat: 'MARKETS',
    accent: '#4F46E5',
    headline: 'Nasdaq & NYSE Arca Launch 23/5 Equity Trading',
    summary: '23-hour sessions start 9 p.m. ET Sunday after tech/crypto rout (Bitcoin ~$51K, $1B+ liquidated).',
    statBadge: '23/5 LAUNCH',
    illustrationKey: 'markets',
  },
];

export const WIRE_COLUMNS_FINALIST: WireColumn[] = [
  {
    title: 'MIDDLE EAST & EUROPE',
    accent: '#DC2626',
    items: [
      {
        dateline: 'ISRAEL',
        text: 'Gadi Eisenkot faces Dec 6 deadline of 28-day mandate to replace Netanyahu.',
      },
      {
        dateline: 'SAUDI / YEMEN',
        text: 'Saudi air defenses intercept Houthi drone targeting Riyadh early Dec 6.',
      },
      {
        dateline: 'LEBANON',
        text: 'Beirut clashes injure dozens over Hezbollah arms-shipment trial.',
      },
      {
        dateline: 'EUROPE',
        text: 'France halves 2027 Russian visas; raids shut €28M IPTV ring.',
      },
    ],
  },
  {
    title: 'AMERICAS',
    accent: '#2563EB',
    items: [
      {
        dateline: 'UNITED STATES',
        text: 'Ex-Maj. Nidal Hasan executed — first US military execution since 1961.',
      },
      {
        dateline: 'US / OMAN',
        text: 'Unmanned drone boat rescues downed US F-16 pilot off Oman; crash probed.',
      },
      {
        dateline: 'CANADA / MEXICO',
        text: 'Ottawa eyes G20 deal on 50% US auto tariff; protests hit Mexico’s INE.',
      },
      {
        dateline: 'ANDES / CUBA',
        text: 'El Niño floods hit Peru & Ecuador; Cuba condemns Havana leaflet flight.',
      },
    ],
  },
  {
    title: 'AFRICA & SOUTH ASIA',
    accent: '#D97706',
    items: [
      {
        dateline: 'THE GAMBIA',
        text: 'Vote count continues for Dec 6 results (~64% turnout) as Barrow seeks 3rd term.',
      },
      {
        dateline: 'SUDAN',
        text: 'RSF drones hit Darfur UN/CARE aid hub as UAE exits Sudan Quad.',
      },
      {
        dateline: 'DR CONGO / NIGERIA',
        text: 'South Kivu clashes push families to Burundi; Plateau raids kill 30.',
      },
      {
        dateline: 'SOUTH ASIA',
        text: 'Dhaka tops global pollution chart at AQI 300; IMF clears $340M Sri Lanka aid.',
      },
    ],
  },
  {
    title: 'INDO-PACIFIC, SCIENCE & SPORT',
    accent: '#0D9488',
    items: [
      {
        dateline: 'AUSTRALIA / NZ',
        text: '15,000 set for Bondi Hanukkah 1-yr vigil; 140 km/h gales hit NZ South Island.',
      },
      {
        dateline: 'SE ASIA',
        text: 'Philippine Senate sets Dec 17 Sara Duterte verdict; Bali pitches $194B grid.',
      },
      {
        dateline: 'SPACE / CLIMATE',
        text: 'SpaceX orbits NROL-132; NASA preps Roman reveal; WMO warns 2026 >1.5°C.',
      },
      {
        dateline: 'F1 & US SPORT',
        text: 'Hadjar on maiden pole for Dec 6 Abu Dhabi finale; ESPN sets CFP bracket.',
      },
    ],
  },
];
