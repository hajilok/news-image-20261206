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
    headline: 'Five Oil Tankers Ablaze Near Strait of Hormuz',
    summary: 'IRGC claims fires hit unauthorized ships; UKMTO logs vessel strikes off UAE as Brent holds ~$93/bbl.',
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
    beat: 'DISASTER',
    accent: '#B91C1C',
    headline: 'China Expressway Tunnel Blaze Kills 26 on Bus',
    summary: 'Truck fire in Fujian’s Jikeng Tunnel traps sleeper bus of ~40 passengers; police detain five people.',
    statBadge: '26 DEAD',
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
        text: 'Yashar leader Gadi Eisenkot faces Dec 6 deadline of 28-day mandate to replace Netanyahu.',
      },
      {
        dateline: 'YEMEN & LEBANON',
        text: 'Saudi-led coalition warns Sanaa fuel sites after Houthi port attack; Beirut arms-trial clashes injure dozens.',
      },
      {
        dateline: 'GAZA & GOLAN',
        text: 'Winter rains flood displaced Gaza tent camps; Israeli troops kill six armed infiltrators near Golan line.',
      },
      {
        dateline: 'EUROPE',
        text: 'France halves 2027 Russian tourist visas; raids shut €28M IPTV ring; Germany returns 8,000 artifacts to Greece.',
      },
    ],
  },
  {
    title: 'AMERICAS',
    accent: '#2563EB',
    items: [
      {
        dateline: 'UNITED STATES',
        text: 'Ex-Army Maj. Nidal Hasan executed by firing squad — first US military execution since 1961.',
      },
      {
        dateline: 'WASHINGTON',
        text: 'Ex-NSA John Bolton receives 6-month prison sentence & $2.25M fine; US probes Oman F-16 crash.',
      },
      {
        dateline: 'CANADA & MEXICO',
        text: 'Ottawa eyes Doral G20 deal to avert 50% US auto tariff; opposition protests hit Mexico’s INE over 2027 seat rules.',
      },
      {
        dateline: 'SOUTH AMERICA & CUBA',
        text: 'Severe El Niño floods displace tens of thousands in Peru & Ecuador; Cuba condemns Havana leaflet flight.',
      },
    ],
  },
  {
    title: 'AFRICA & SOUTH ASIA',
    accent: '#D97706',
    items: [
      {
        dateline: 'THE GAMBIA',
        text: 'Vote counting continues for Dec 6 presidential results (~64% turnout) as Barrow seeks third term.',
      },
      {
        dateline: 'SUDAN & NIGERIA',
        text: 'RSF drones hit marked Darfur UN/CARE aid hub as UAE exits Sudan Quad; Nigeria Plateau raids kill 30.',
      },
      {
        dateline: 'DR CONGO',
        text: 'Fresh South Kivu fighting near Uvira drives fleeing civilians across the border into Burundi.',
      },
      {
        dateline: 'SOUTH ASIA',
        text: 'Dhaka tops global air-pollution charts at AQI 300; IMF clears $340M Sri Lanka bailout tranche.',
      },
    ],
  },
  {
    title: 'INDO-PACIFIC, SCIENCE & SPORT',
    accent: '#0D9488',
    items: [
      {
        dateline: 'AUSTRALIA & NZ',
        text: '15,000 expected under heavy guard at Bondi Beach for Hanukkah attack 1-yr vigil; 140 km/h gales hit NZ.',
      },
      {
        dateline: 'SPACE',
        text: 'SpaceX launches NROL-132 spy satellite; NASA counts down to Dec 7 Roman Telescope first images.',
      },
      {
        dateline: 'CLIMATE & ENERGY',
        text: 'WMO warns peak El Niño pushes 2026 past 1.5°C as M6.1 Pacific quake hits; Bali pitches $194B energy grid.',
      },
      {
        dateline: 'F1 & US SPORT',
        text: 'Hadjar starts on maiden pole for Dec 6 Abu Dhabi F1 finale; ESPN unveils 12-team CFP bracket.',
      },
    ],
  },
];
