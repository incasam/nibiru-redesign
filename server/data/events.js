// Catalogul de evenimente pentru sezonul 2027.
// Categorii: festival | arena | berarie | center-stage

const MONTHS = { iun: 6, iul: 7, aug: 8, sep: 9 };
const iso = (day, mon, year = 2027) =>
  `${year}-${String(MONTHS[mon]).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const roundPrice = (n) => Math.max(9, Math.round(n / 10) * 10 - 1);

function parseList(str) {
  return str
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const m = s.match(/^(\d{1,2})\s+(iun|iul|aug|sep)\s+(.+)$/);
      if (!m) throw new Error(`Intrare invalidă: ${s}`);
      return { date: iso(Number(m[1]), m[2]), artist: m[3].trim() };
    });
}

const ARTIST_PALETTES = {
  'Irina Rimes': ['#ff8a5b', '#ff3d77', '#5b2cff'],
  'Alex Velea': ['#ffd23f', '#ff6b35', '#9b1d64'],
  Smiley: ['#3df5c2', '#2f8bff', '#40129b'],
  'Theo Rose': ['#ff9ad5', '#c86bfa', '#3a1c71'],
  BDLP: ['#ffcf4a', '#ff7a1a', '#7a1f00'],
  'Luis Gabriel': ['#ff5f6d', '#ffc371', '#5a1240'],
  'Iuly Neamțu': ['#f7b733', '#fc4a1a', '#4a0d2e'],
  'Tzancă Uraganu': ['#ffe259', '#ffa751', '#7b2d00'],
  'Costel Biju': ['#ffb347', '#ff5e62', '#4b134f'],
  'Alex Botea': ['#f9d423', '#e65c00', '#3b0a45'],
};

// ---------------------------------------------------------------- Festivaluri
const FESTIVALS = [
  {
    slug: 'galaxia-2027',
    title: 'Galaxia Festival 2027',
    short: 'Galaxia',
    genre: 'Latin · EDM · Pop',
    start: '2027-07-15',
    end: '2027-07-18',
    time: '16:00 — 03:00',
    price: 539,
    palette: ['#ff4fd8', '#7b5cff', '#21d4fd'],
    description:
      'Patru zile de muzică, dans și vibe de vară la malul mării. Galaxia aduce pe scena NIBIRU Arena cele mai mari nume din reggaeton, EDM și pop internațional, cu producție de stadion și artificii în fiecare noapte.',
    lineup: ['Becky G', 'Lucenzo'],
    recap: {
      start: '2026-07-16',
      end: '2026-07-19',
      attendance: '282.000+',
      days: 4,
      lineup: ['Ozuna', 'Nicky Jam', 'Farruko', 'DJ Snake', 'Hugel', 'Clean Bandit', 'Inna', 'Lucenzo', 'Timmy Trumpet', 'GORDO', 'Salvatore Ganacci', 'Antonia'],
    },
  },
  {
    slug: 'nebulax-2027',
    title: 'Nebula X Festival 2027',
    short: 'Nebula X',
    genre: 'Techno · House',
    start: '2027-07-22',
    end: '2027-07-25',
    time: '18:00 — 06:00',
    price: 199,
    palette: ['#00f5d4', '#00bbf9', '#3a0ca3'],
    description:
      'Festivalul de muzică electronică al NIBIRU: techno, house și afro house de la apus până la răsărit, cu un sound-system construit pentru dans și un light-show imersiv.',
    lineup: [],
    recap: {
      start: '2026-07-23',
      end: '2026-07-26',
      attendance: '55.000+',
      days: 4,
      lineup: ['Charlotte de Witte', 'Black Coffee', 'John Summit', 'Marco Carola', 'Shimza', 'The Martinez Brothers', 'Mahony', 'Patrick Mason', 'KAS:ST', 'Nusha'],
    },
  },
  {
    slug: 'rock-days-2027',
    title: 'Rock Days 2027',
    short: 'Rock Days',
    genre: 'Rock · Alternative',
    start: '2027-07-31',
    end: '2027-08-01',
    time: '17:00 — 02:00',
    price: 239,
    palette: ['#ff3c38', '#ff8c42', '#1b1b3a'],
    description:
      'Două zile de rock românesc și alternativ, de la legende ale genului la trupele care umplu acum sălile. Chitare, pogo și cântat la unison pe malul mării.',
    lineup: [],
    recap: {
      start: '2026-08-07',
      end: '2026-08-08',
      attendance: '50.000+',
      days: 2,
      lineup: ['Subcarpați', 'Vama', 'Irina Rimes', 'The Motans', 'IRIS', 'Zdob și Zdub', 'Vița de Vie', 'Direcția 5', 'Phoenix', 'Bosquito', 'Killa Fonic', 'Lupii lui Calancea'],
    },
  },
  {
    slug: 'kpop-days-2027',
    title: 'K-Pop Days 2027',
    short: 'K-Pop Days',
    genre: 'K-Pop',
    start: '2027-08-06',
    end: '2027-08-08',
    time: '16:00 — 01:00',
    price: 439,
    palette: ['#ff70a6', '#ffd670', '#7c3aed'],
    description:
      'Cel mai mare festival K-Pop din Europa revine la NIBIRU: idoli din Coreea, coregrafii spectaculoase, random play dance și o comunitate de fani din toată lumea.',
    lineup: [],
    recap: {
      start: '2026-07-31',
      end: '2026-08-02',
      attendance: '175.000+',
      days: 3,
      lineup: ['Taemin', 'Jeon Somi', 'Everglow', 'Whib', 'XENITH', 'JADENISBORED', 'DJ Yugo', 'DJ Sani', 'DJ Hun'],
    },
  },
  {
    slug: 'stardust-2027',
    title: 'STARDUST 2027',
    short: 'STARDUST',
    genre: '90s · 2000s',
    start: '2027-08-13',
    end: '2027-08-15',
    time: '18:00 — 03:00',
    price: 239,
    palette: ['#f9f871', '#ff9671', '#845ec2'],
    description:
      'Hiturile anilor ’90 și 2000 cântate live de artiștii care le-au făcut celebre. Nostalgie, dans și refrene pe care le știe toată lumea.',
    lineup: [],
    recap: {
      start: '2026-08-15',
      end: '2026-08-16',
      attendance: '170.000+',
      days: 2,
      lineup: ['Haddaway', 'Corona', 'Mad Stuntman', 'Eric Martin of Technotronic', 'ATC', 'Garcia', 'Nana', 'Jenny (Ace of Base)', 'Stela Enache'],
    },
  },
  {
    slug: 'retrograde-2027',
    title: 'Retrograde Festival 2027',
    short: 'Retrograde',
    genre: 'Hip-Hop · R&B',
    start: '2027-08-27',
    end: '2027-08-29',
    time: '17:00 — 03:00',
    price: 469,
    palette: ['#ffbe0b', '#fb5607', '#3a0ca3'],
    description:
      'Finalul de vară aparține hip-hop-ului și R&B-ului anilor 2000: legende internaționale și nume grele din scena locală, într-un weekend de închidere a sezonului.',
    lineup: [],
    recap: {
      start: '2026-08-28',
      end: '2026-08-30',
      attendance: '230.000+',
      days: 3,
      lineup: ['Timbaland', 'Eve', 'Fat Joe', 'Keri Hilson', 'Busta Rhymes', 'La Familia', 'Puya', 'Alex Velea', 'DJ Ioni', 'DJ Antenna'],
    },
  },
];

function festivalTiers(price) {
  return [
    {
      id: 'general',
      name: 'Abonament General',
      price,
      perks: ['Acces în toate zilele festivalului', 'Acces pe Promenada NIBIRU inclus', 'Plată în rate disponibilă'],
    },
    {
      id: 'vip',
      name: 'Abonament VIP',
      price: roundPrice(price * 2.2),
      perks: ['Acces pe platformele VIP', 'Intrare separată, fără cozi', 'Bar și toalete dedicate', 'Acces pe Promenada NIBIRU inclus'],
    },
    {
      id: 'day',
      name: 'Bilet o zi',
      price: roundPrice(price * 0.42),
      needsDate: true,
      perks: ['Acces într-o zi la alegere', 'Acces pe Promenada în ziua respectivă'],
    },
  ];
}

// ---------------------------------------------------------------- Arena
const ARENA = [
  ...[
    ['2027-06-29', '2027-06-30', '29-30-iunie'],
    ['2027-07-30', '2027-07-31', '30-31-iulie'],
    ['2027-08-19', '2027-08-20', '19-20-august'],
  ].map(([start, end, sfx]) => ({
    slug: `leo-de-la-rosiori-balkan-fire-${sfx}-2027`,
    title: 'Leo de la Roșiori — Balkan Fire',
    start,
    end,
    time: '21:00 — 03:00',
    priceFrom: 99,
    palette: ['#ff4d00', '#ffb800', '#4a0000'],
    description:
      'Balkan Fire aduce în NIBIRU Arena o noapte de manele, ritmuri balcanice și energie de stadion, cu Leo de la Roșiori și invitați speciali.',
    tiers: [
      { id: 'general', name: 'Acces general', price: 99, perks: ['Acces în NIBIRU Arena', 'Acces pe Promenada în ziua evenimentului'] },
      { id: 'vip', name: 'VIP', price: 249, perks: ['Platformă VIP cu vedere la scenă', 'Bar dedicat', 'Intrare separată'] },
    ],
  })),
  {
    slug: 'popcorn-days-2027',
    title: 'Popcorn Days 2027',
    start: '2027-08-24',
    end: '2027-08-26',
    time: '19:00 — 02:00',
    priceFrom: 119,
    palette: ['#ffe66d', '#ff6b6b', '#4ecdc4'],
    description:
      'Trei zile de pop, colorat și fără griji: artiști preferați ai generației Z, momente de karaoke uriaș și o scenă plină de confetti.',
    tiers: [
      { id: 'general', name: 'Abonament 3 zile', price: 119, perks: ['Acces în toate cele 3 zile', 'Acces pe Promenada inclus'] },
      { id: 'vip', name: 'Abonament VIP', price: 279, perks: ['Platformă VIP', 'Intrare separată', 'Acces pe Promenada inclus'] },
    ],
  },
  {
    slug: 'beach-please-festival-2027',
    title: 'BEACH, PLEASE! Festival',
    start: '2027-07-07',
    end: '2027-07-11',
    time: '16:00 — 05:00',
    priceFrom: null,
    comingSoon: true,
    palette: ['#00e5ff', '#ff00a8', '#1a0033'],
    description:
      'Cel mai mare festival de hip-hop din Europa. Detaliile despre bilete pentru ediția 2027 vor fi anunțate în curând.',
    tiers: [],
  },
];

// ---------------------------------------------------------------- Promenada Center Stage
const CENTER_STAGE = parseList(
  '24 iun Irina Rimes; 27 iun Alex Velea; 28 iun Smiley; 30 iun Theo Rose; 1 iul Irina Rimes; 4 iul Alex Velea; 5 iul Smiley; 14 iul Theo Rose; 15 iul Irina Rimes; 18 iul Alex Velea; 19 iul Smiley; 21 iul Theo Rose; 22 iul Irina Rimes; 25 iul Alex Velea; 26 iul Smiley; 28 iul Theo Rose; 29 iul Irina Rimes; 1 aug Alex Velea; 2 aug Smiley; 4 aug Theo Rose; 5 aug Irina Rimes; 9 aug Smiley; 11 aug Theo Rose; 12 aug Irina Rimes; 15 aug Alex Velea; 16 aug Smiley; 18 aug Theo Rose; 19 aug Irina Rimes; 22 aug Alex Velea; 23 aug Smiley; 25 aug Theo Rose; 26 aug Irina Rimes; 29 aug Alex Velea; 30 aug Smiley; 1 sep Theo Rose; 2 sep Irina Rimes; 5 sep Alex Velea'
);

// ---------------------------------------------------------------- Berăria NIBIRU
const BERARIE = parseList(
  '24 iun BDLP; 25 iun Luis Gabriel; 26 iun Iuly Neamțu; 27 iun Tzancă Uraganu; 1 iul Luis Gabriel; 2 iul Tzancă Uraganu; 4 iul Iuly Neamțu; 4 iul BDLP; 14 iul Tzancă Uraganu; 15 iul Iuly Neamțu; 16 iul BDLP; 16 iul Costel Biju; 19 iul Alex Botea; 20 iul Luis Gabriel; 22 iul BDLP; 23 iul Iuly Neamțu; 24 iul Costel Biju; 26 iul Tzancă Uraganu; 27 iul BDLP; 28 iul Luis Gabriel; 30 iul Iuly Neamțu; 1 aug Tzancă Uraganu; 2 aug BDLP; 2 aug Alex Botea; 3 aug Iuly Neamțu; 4 aug Luis Gabriel; 6 aug BDLP; 6 aug Costel Biju; 9 aug BDLP; 10 aug Luis Gabriel; 11 aug Iuly Neamțu; 12 aug Alex Botea; 13 aug BDLP; 14 aug Luis Gabriel; 14 aug Costel Biju; 15 aug Iuly Neamțu; 16 aug Tzancă Uraganu; 18 aug BDLP; 20 aug Iuly Neamțu; 21 aug Luis Gabriel; 22 aug BDLP; 23 aug Tzancă Uraganu; 24 aug Alex Botea; 27 aug BDLP; 28 aug Iuly Neamțu; 29 aug Costel Biju; 30 aug Luis Gabriel; 1 sep BDLP; 2 sep Alex Botea; 3 sep Iuly Neamțu'
);

// ---------------------------------------------------------------- Build
function build() {
  const list = [];

  for (const f of FESTIVALS) {
    list.push({
      slug: f.slug,
      title: f.title,
      short: f.short,
      genre: f.genre,
      category: 'festival',
      venue: 'nibiru-arena',
      start: f.start,
      end: f.end,
      time: f.time,
      priceFrom: f.price,
      palette: f.palette,
      description: f.description,
      lineup: f.lineup,
      recap: f.recap,
      tiers: festivalTiers(f.price),
      installments: true,
      featured: true,
    });
  }

  for (const a of ARENA) {
    list.push({ category: 'arena', venue: 'nibiru-arena', lineup: [], installments: false, ...a });
  }

  for (const c of CENTER_STAGE) {
    list.push({
      slug: `${slugify(c.artist)}-nibiru-center-stage-${c.date}`,
      title: c.artist,
      subtitle: 'NIBIRU Center Stage',
      category: 'center-stage',
      venue: 'promenada',
      start: c.date,
      end: c.date,
      time: '22:00 — 23:00',
      priceFrom: null,
      includedInPromenada: true,
      palette: ARTIST_PALETTES[c.artist] || ['#ff6a3d', '#ff2e88', '#7c5cff'],
      description: `${c.artist} urcă pe Center Stage, scena principală a Promenadei NIBIRU. Concertul este inclus în biletul de acces pe Promenadă — vii, îți iei ceva bun de mâncare și prinzi un loc în fața scenei.`,
      lineup: [c.artist],
      tiers: [],
    });
  }

  for (const b of BERARIE) {
    list.push({
      slug: `${slugify(b.artist)}-beraria-nibiru-${b.date}`,
      title: b.artist,
      subtitle: 'Berăria NIBIRU',
      category: 'berarie',
      venue: 'the-beer-garden',
      start: b.date,
      end: b.date,
      time: '22:00 — 00:00',
      priceFrom: 79,
      palette: ARTIST_PALETTES[b.artist] || ['#ffcf4a', '#ff7a1a', '#7a1f00'],
      description: `Seară de concert la Berăria NIBIRU cu ${b.artist}. Bere rece, mâncare bună și peste 1.000 de locuri la mese — powered by URSUS.`,
      lineup: [b.artist],
      tiers: [
        { id: 'general', name: 'Acces general', price: 79, perks: ['Acces în Berăria NIBIRU', 'Loc în picioare / la bar'] },
        { id: 'seat', name: 'Loc rezervat la masă', price: 129, perks: ['Loc garantat la masă', 'Zonă cu vedere la scenă'] },
        { id: 'table', name: 'Masă VIP (4 persoane)', price: 599, perks: ['Masă pentru 4 persoane în fața scenei', 'Ospătar dedicat', 'Platou de bun venit'] },
      ],
    });
  }

  return list.sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
}

export const events = build();

export const CATEGORIES = {
  festival: 'Festival',
  arena: 'NIBIRU Arena',
  'center-stage': 'Center Stage',
  berarie: 'Berăria NIBIRU',
};
