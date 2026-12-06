export interface IllustratedStory {
  id: number;
  slot: 'centerpiece' | 'feature' | 'matrix';
  region: string;
  beat: string;
  accent: string;
  headline: string;
  deck: string;
  source: string;
  statBadge?: string;
  imageFile: string;
}

export interface WireDispatch {
  place: string;
  text: string;
  source: string;
}

export interface WireColumn {
  title: string;
  accent: string;
  items: WireDispatch[];
}

export const EDITION_META = {
  dayLabel: 'SUNDAY, 6 DECEMBER 2026',
  kicker30: 'THE WORLD IN ONE DAY · 6 CONTINENTS · 30 SOURCED REPORTS',
  seal30: '12 DRAWN SCENES · 18 WIRE BRIEFS · WORLD EDITION',
};

export const ILLUSTRATED_STORIES: IllustratedStory[] = [
  {
    id: 1,
    slot: 'centerpiece',
    region: 'MIDDLE EAST',
    beat: 'CONFLICT',
    accent: '#B91C1C',
    headline: 'Israeli Pre-Dawn Strike Kills Hamas Military Chief in Gaza City',
    deck: 'Airstrike on al-Daraj kills Al-Qassam head Nafez Sabih—5th chief slain since 2023—and 5 others, medics say.',
    source: 'Times of Israel / AP',
    statBadge: 'GAZA CITY · PRE-DAWN',
    imageFile: 'scene_01_gaza.jpg',
  },
  {
    id: 2,
    slot: 'feature',
    region: 'MARITIME',
    beat: 'ENERGY',
    accent: '#C2410C',
    headline: 'Hormuz Tanker Blasts Hold Brent at $91.63',
    deck: 'Iran’s Guard reports 5 tankers ablaze in eastern strait; maritime agency logs UAE hits.',
    source: 'Al Jazeera / UKMTO',
    statBadge: 'BRENT $91.63',
    imageFile: 'scene_02_hormuz.jpg',
  },
  {
    id: 3,
    slot: 'feature',
    region: 'EUROPE',
    beat: 'UKRAINE',
    accent: '#1D4ED8',
    headline: 'Ukraine Strikes Tver Plant on Armed Forces Day',
    deck: 'Drones hit fuel site 500 km in Russia as Zelenskyy cites 875 sq km retaken; strikes kill 13.',
    source: 'Kyiv Independent',
    statBadge: '500 KM STRIKE',
    imageFile: 'scene_03_ukraine.jpg',
  },
  {
    id: 4,
    slot: 'matrix',
    region: 'ISRAEL',
    beat: 'POLITICS',
    accent: '#1E40AF',
    headline: 'Eisenkot’s Yashar Ties Likud at 27 Seats',
    deck: 'Six ex-Bennett MPs join before midnight deadline as he weighs a minority cabinet.',
    source: 'AP',
    imageFile: 'scene_04_israel.jpg',
  },
  {
    id: 5,
    slot: 'matrix',
    region: 'AFRICA',
    beat: 'ELECTIONS',
    accent: '#15803D',
    headline: 'Barrow Leads Early Gambia Vote at 55.6%',
    deck: 'Partial returns put incumbent ahead of Darboe (64% est. turnout) in marble vote.',
    source: 'Africanews',
    imageFile: 'scene_05_gambia.jpg',
  },
  {
    id: 6,
    slot: 'matrix',
    region: 'SOUTH ASIA',
    beat: 'SECURITY',
    accent: '#B45309',
    headline: 'Barrick Halts Pakistan Mine After Siege',
    deck: 'Baloch separatist raid at Reko Diq kills 8 (3 foreigners); troops free 1,000+ workers.',
    source: 'Al Jazeera',
    imageFile: 'scene_06_pakistan.jpg',
  },
  {
    id: 7,
    slot: 'matrix',
    region: 'EAST ASIA',
    beat: 'DISASTER',
    accent: '#991B1B',
    headline: 'China Detains 5 After Tunnel Blaze Kills 26',
    deck: 'Truck blaze trapped a 40-seat coach in Fujian’s Jikeng tunnel; 10 also injured.',
    source: 'CBS / Xinhua',
    imageFile: 'scene_07_fujian.jpg',
  },
  {
    id: 8,
    slot: 'matrix',
    region: 'EUROPE',
    beat: 'POLITICS',
    accent: '#1D4ED8',
    headline: 'Le Pen & Meloni Meet in Rome on EU Bloc',
    deck: 'Leaders hold Atreju talks eyeing a post-2027 EU bloc with Spanish & Polish allies.',
    source: 'Guardian',
    imageFile: 'scene_08_rome.jpg',
  },
  {
    id: 9,
    slot: 'matrix',
    region: 'DIPLOMACY',
    beat: 'DOHA FORUM',
    accent: '#0F766E',
    headline: 'Doha Forum Closes Amid Iran Warning',
    deck: 'Iran FM warns crisis could spiral as UN chief, Syria’s Al-Sharaa & Gulf FMs meet.',
    source: 'Arab News',
    imageFile: 'scene_09_doha.jpg',
  },
  {
    id: 10,
    slot: 'matrix',
    region: 'AMERICAS',
    beat: 'MARKETS',
    accent: '#4338CA',
    headline: 'Nasdaq & NYSE Arca Open 23/5 Trading',
    deck: 'Overnight US sessions open 9 p.m. ET as Bitcoin steadies near $43.7K after rout.',
    source: 'Reuters / Nasdaq',
    imageFile: 'scene_10_wallstreet.jpg',
  },
  {
    id: 11,
    slot: 'matrix',
    region: 'OCEANIA',
    beat: 'SOCIETY',
    accent: '#0369A1',
    headline: 'Thousands Join Bondi Hanukkah Vigil',
    deck: 'PM Albanese joins Sydney beachfront memorial marking one year since 2025 attack.',
    source: 'Guardian',
    imageFile: 'scene_11_bondi.jpg',
  },
  {
    id: 12,
    slot: 'matrix',
    region: 'SPORT',
    beat: 'FINALES',
    accent: '#B45309',
    headline: 'Ngetich Wins Valencia; Dunne Takes F2',
    deck: 'Ngetich (2:15:31) & Deriba win Valencia; Dunne takes F2 as Hadjar claims F1 pole.',
    source: 'World Athletics / F1',
    imageFile: 'scene_12_sport_diptych.jpg',
  },
];

export const WIRE_COLUMNS_18: WireColumn[] = [
  {
    title: 'MIDDLE EAST & EUROPE',
    accent: '#B91C1C',
    items: [
      { place: 'SAUDI ARABIA', text: 'Air defenses down 3 Houthi drones over Riyadh; debris hurts 4.', source: 'Al Arabiya' },
      { place: 'GAZA', text: 'Winter floods damage 103,000+ tents, affecting over 220,000 people.', source: 'UN OCHA' },
      { place: 'UKRAINE', text: '9th IAEA local truce restores 330 kV power to Zaporizhzhia plant.', source: 'IAEA' },
      { place: 'GERMANY', text: 'Wind lull forces utilities onto reserve oil, spiking power prices.', source: 'Guardian' },
      { place: 'FRANCE', text: 'Paris vows to halve 2027 Russian visas & curb diplomatic travel.', source: 'Al Jazeera' },
      { place: 'UK', text: 'MI6 chief Metreweli warns at Doha Forum of AI risks in 65+ wars.', source: 'UK Gov' },
    ],
  },
  {
    title: 'AFRICA & AMERICAS',
    accent: '#1D4ED8',
    items: [
      { place: 'NIGERIA', text: 'Plateau State armed raids kill 72–80 and raze 1,000+ homes.', source: 'Amnesty / AP' },
      { place: 'SOMALIA', text: 'Baidoa clashes leave dozens of casualties; 12 MPs suspended.', source: 'Arab News' },
      { place: 'SUDAN', text: 'Drones hit Blue Nile as Egypt & Saudi Arabia push ceasefire.', source: 'Sudan Trib.' },
      { place: 'US WEATHER', text: 'Level-3 tornado threat hits Tennessee after 10-inch Calif. rain.', source: 'NOAA' },
      { place: 'BRAZIL', text: 'Lula (81) has skin surgery after clashing with Milei at Mercosur.', source: 'AFP' },
      { place: 'PERU / ECUADOR', text: 'Peru takes Pacific Alliance helm amid El Niño floods.', source: 'Al Jazeera' },
    ],
  },
  {
    title: 'ASIA-PACIFIC, SCIENCE & EARTH',
    accent: '#0F766E',
    items: [
      { place: 'INDONESIA', text: 'Pre-dawn collapse of Java’s Singosari Market kills at least two.', source: 'Straits Times' },
      { place: 'PHILIPPINES', text: 'China water-cannon protest; Senate sets Dec 17 VP Duterte verdict.', source: 'Manila Times' },
      { place: 'SRI LANKA', text: 'Police arrest 120 in Colombo cyber raids; Cricket Bill passes.', source: 'Daily Mirror' },
      { place: 'NEW ZEALAND', text: 'Recounts keep 2 Labour seats; gale fire shuts Lewis Pass.', source: 'RNZ' },
      { place: 'SPACE', text: 'SpaceX orbits US spy satellite; NASA previews Roman telescope.', source: 'AP / NASA' },
      { place: 'VOLCANOES', text: 'Popocatépetl & Sangay loft 20,000-ft ash; Kīlauea window opens.', source: 'USGS / VAAC' },
    ],
  },
];
