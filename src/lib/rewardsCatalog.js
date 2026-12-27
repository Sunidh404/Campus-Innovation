// Campus Innovation — Civic Milestone Rewards, Sponsors & Marvel/Techsrijan Merch Catalog
// Milestone-unlock model: claiming NEVER deducts Lifetime Civic XP.

export const HERO_HOODIE_THEMES = [
  {
    id: 'doom',
    name: 'Dr. Doom (Marvel Theme)',
    shortLabel: 'Dr. Doom',
    editionLabel: 'Dr. Doom Edition (Marvel Theme)',
    subtitle: 'Marvel Theme · Doctor Doom Fan-Inspired Limited Drop',
    description:
      'Ye Dr. Doom ki limited fan-inspired hoodie edition hai — Latverian Doom green heavyweight fleece, brushed metallic silver armor crest & armored hood drape.',
    primary: '#0b3b26',
    accent: '#cbd5e1',
    trim: '#10b981',
    badgeText: 'DOOM EDITION',
    isMarvel: true,
  },
  {
    id: 'stark',
    name: 'Iron Stark (Marvel Theme)',
    shortLabel: 'Iron Stark',
    editionLabel: 'Iron Stark Edition (Marvel Theme)',
    subtitle: 'Marvel Theme · Stark Crimson & Arc-Core Edition',
    description:
      'Stark crimson heavyweight fleece with metallic gold collar seams and a glowing cyan hexagonal arc-reactor chest emblem.',
    primary: '#7f1d1d',
    accent: '#22d3ee',
    trim: '#fbbf24',
    badgeText: 'STARK TECH',
    isMarvel: true,
  },
  {
    id: 'spider',
    name: 'Spider Stealth (Marvel Theme)',
    shortLabel: 'Spider Stealth',
    editionLabel: 'Spider Stealth Edition (Marvel Theme)',
    subtitle: 'Marvel Theme · Midnight Stealth & Crimson Web Crest',
    description:
      'Stealth midnight-black fleece featuring sharp crimson angular web lines and minimalist chest emblem.',
    primary: '#0f172a',
    accent: '#f43f5e',
    trim: '#e11d48',
    badgeText: 'SPIDER STEALTH',
    isMarvel: true,
  },
  {
    id: 'wakanda',
    name: 'Wakanda Panther (Marvel Theme)',
    shortLabel: 'Wakanda Panther',
    editionLabel: 'Wakanda Panther Edition (Marvel Theme)',
    subtitle: 'Marvel Theme · Vibranium Violet & Matte Obsidian',
    description:
      'Matte obsidian pullover accented with glowing vibranium violet collar chevron and brushed silver trim.',
    primary: '#111827',
    accent: '#a78bfa',
    trim: '#c4b5fd',
    badgeText: 'WAKANDA',
    isMarvel: true,
  },
  {
    id: 'classic',
    name: 'Techsrijan Classic (MMMUT)',
    shortLabel: 'Techsrijan Classic',
    editionLabel: 'Techsrijan Classic (MMMUT)',
    subtitle: 'MMMUT Gorakhpur × Techsrijan Signature Edition',
    description:
      'Heavyweight fleece pullover with embroidered MMMUT Prompt Paradox crest, emerald telemetry stripe & sleeve badge.',
    primary: '#0f172a',
    accent: '#10b981',
    trim: '#06b6d4',
    badgeText: 'MMMUT · TS',
    isMarvel: false,
  },
];

export const MERCH_SPONSORS = [
  { name: 'Techsrijan', role: 'Title Sponsor', tone: 'emerald' },
  { name: 'Prompt Paradox', role: 'Engineering Partner', tone: 'cyan' },
  { name: 'MMMUT SAC & Alumni Fund', role: 'Civic Pool', tone: 'indigo' },
  { name: 'Campus Cafe Perks', role: 'Student Perks', tone: 'amber' },
  { name: 'Demo Sponsor Slots', role: 'Add Your Brand', tone: 'slate' },
];

export const REWARDS_CATALOG = [
  {
    id: 'rw-starter-pack',
    xpRequired: 300,
    tierLabel: 'Starter Pack',
    title: 'Campus Innovation Sticker Pack & Lanyard',
    category: 'Accessories',
    tag: 'Starter Unlock',
    artwork: 'sticker-pack',
    sponsor: {
      name: 'Techsrijan',
      tagline: 'Powered by Techsrijan',
      badge: 'Festival Partner · Demo Slot',
    },
    colors: [
      { name: 'Obsidian Matte', primary: '#1e293b', accent: '#10b981', themeKey: 'classic' },
      { name: 'Emerald Holo', primary: '#064e3b', accent: '#06b6d4', themeKey: 'classic' },
    ],
    sizes: ['Standard'],
    description:
      'Die-cut vinyl laptop stickers + woven ID lanyard crafted for active MMMUT civic contributors.',
  },
  {
    id: 'rw-official-tee',
    xpRequired: 500,
    tierLabel: 'Everyday Merch',
    title: 'Campus Innovation Official Heavyweight Tee',
    category: 'Apparel',
    tag: 'Most Popular',
    artwork: 'tee',
    sponsor: {
      name: 'Techsrijan × Campus Threads',
      tagline: 'Powered by Techsrijan × Campus Threads',
      badge: 'Apparel Partner · Demo Slot',
    },
    colors: [
      { name: 'Jet Black', primary: '#111827', accent: '#10b981', themeKey: 'classic' },
      { name: 'Midnight Slate', primary: '#1e293b', accent: '#06b6d4', themeKey: 'classic' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      '240 GSM combed cotton oversized tee with subtle chest emblem & back telemetry print.',
  },
  {
    id: 'rw-civic-shades',
    xpRequired: 750,
    tierLabel: 'Accessories',
    title: 'Civic UV400 Sunglasses',
    category: 'Accessories',
    tag: 'Summer Drop',
    artwork: 'sunglasses',
    sponsor: {
      name: 'OpticLab × Techsrijan',
      tagline: 'Powered by OpticLab × Techsrijan',
      badge: 'Eyewear Partner · Demo Slot',
    },
    colors: [
      { name: 'Matte Black', primary: '#0f172a', accent: '#06b6d4', themeKey: 'classic' },
      { name: 'Smoke Cyan', primary: '#164e63', accent: '#22d3ee', themeKey: 'classic' },
    ],
    sizes: ['Free Size'],
    description:
      'Polarized UV400 frames with engraved temple mark and protective microfiber pouch.',
  },
  {
    id: 'rw-hero-hoodie',
    xpRequired: 1000,
    tierLabel: 'Signature Drop',
    featured: true,
    title: 'Campus Innovation Signature Oversized Hoodie',
    category: 'Apparel',
    tag: '1000 XP Hero',
    artwork: 'hoodie',
    sponsor: {
      name: 'Techsrijan',
      tagline: 'Powered by Techsrijan',
      badge: 'Title Merch Sponsor · Demo Slot',
    },
    themes: HERO_HOODIE_THEMES,
    colors: [
      { name: 'Dr. Doom (Marvel Theme)', primary: '#0b3b26', accent: '#cbd5e1', themeKey: 'doom' },
      { name: 'Iron Stark (Marvel Theme)', primary: '#7f1d1d', accent: '#22d3ee', themeKey: 'stark' },
      { name: 'Spider Stealth (Marvel Theme)', primary: '#0f172a', accent: '#f43f5e', themeKey: 'spider' },
      { name: 'Wakanda Panther (Marvel Theme)', primary: '#111827', accent: '#a78bfa', themeKey: 'wakanda' },
      { name: 'Techsrijan Classic (MMMUT)', primary: '#0f172a', accent: '#10b981', themeKey: 'classic' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description:
      'Heavyweight fleece pullover featuring switchable Marvel fan-inspired editions (Dr. Doom, Iron Stark, Spider Stealth, Wakanda) or Techsrijan Classic crest.',
  },
  {
    id: 'rw-doom-hoodie',
    xpRequired: 1200,
    tierLabel: 'Marvel Theme · Doctor Doom Special Edition',
    title: 'Dr. Doom Edition Oversized Hoodie',
    category: 'Apparel',
    tag: 'DOOM · MARVEL THEME',
    artwork: 'hoodie',
    isMarvelCollector: true,
    sponsor: {
      name: 'Techsrijan × Marvel Fan Drop',
      tagline: 'Powered by Techsrijan × Marvel Fan Drop',
      badge: 'Limited Collector Edition · Demo Slot',
    },
    colors: [
      { name: 'Latverian Doom Green', primary: '#0b3b26', accent: '#cbd5e1', themeKey: 'doom' },
      { name: 'God Emperor White & Gold', primary: '#e2e8f0', accent: '#eab308', themeKey: 'doom-white' },
      { name: 'Doctor Doom Stealth Black', primary: '#0a0f1a', accent: '#34d399', themeKey: 'doom-black' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description:
      'Dr. Doom ki signature cloak-style hoodie (Marvel-inspired fan theme) — Latverian Doom green heavyweight fleece, brushed metallic silver armor crest, oversized hood drape & sleeve insignia. Funded by Techsrijan demo sponsor pool.',
  },
  {
    id: 'rw-civic-jeans',
    xpRequired: 1500,
    tierLabel: 'Streetwear Tier',
    title: 'Limited Edition Civic Denim Jeans',
    category: 'Apparel',
    tag: 'Limited Run',
    artwork: 'jeans',
    sponsor: {
      name: 'Prompt Paradox × Techsrijan',
      tagline: 'Powered by Prompt Paradox × Techsrijan',
      badge: 'Streetwear Drop · Demo Slot',
    },
    colors: [
      { name: 'Washed Charcoal', primary: '#27272a', accent: '#10b981', themeKey: 'classic' },
      { name: 'Deep Indigo', primary: '#1e293b', accent: '#6366f1', themeKey: 'classic' },
    ],
    sizes: ['28', '30', '32', '34', '36'],
    description:
      'Relaxed-fit selvedge-inspired denim with custom woven patch & brushed pocket rivets.',
  },
  {
    id: 'rw-legend-box',
    xpRequired: 2500,
    tierLabel: 'Ultimate Bundle',
    title: 'Campus Legend Complete Swag Box',
    category: 'Bundles',
    tag: 'Top Civic Honor',
    artwork: 'swag-box',
    sponsor: {
      name: 'Techsrijan × MMMUT SAC & Alumni',
      tagline: 'Powered by Techsrijan × MMMUT SAC & Alumni',
      badge: 'Grand Civic Pool · Demo Slot',
    },
    colors: [{ name: 'Collector Edition', primary: '#111827', accent: '#f59e0b', themeKey: 'doom' }],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Full merch kit (Hoodie + UV Sunglasses + Denim Jeans + Tee + Sticker Pack) + official Certificate of Civic Impact.',
  },
];

export function generateVoucherCode(rewardId = 'RW') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seed = String(rewardId || 'RW')
    .replace(/[^a-z0-9]/gi, '')
    .toUpperCase();
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const entropy = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  let stateVal = (hash ^ entropy) >>> 0;
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    stateVal = (Math.imul(stateVal, 1664525) + 1013904223) >>> 0;
    suffix += chars[(stateVal >>> 16) % chars.length];
  }
  return `MMMUT-RW-${suffix}`;
}

export function getNextUnlockedOrTarget(xp = 0, claimedRewards = []) {
  const claimedSet = new Set((claimedRewards || []).map((c) => c.rewardId));
  const sorted = [...REWARDS_CATALOG].sort((a, b) => a.xpRequired - b.xpRequired);

  const claimable = sorted.filter((r) => xp >= r.xpRequired && !claimedSet.has(r.id));
  const nextReward = sorted.find((r) => xp < r.xpRequired) || null;
  const xpRemaining = nextReward ? Math.max(0, nextReward.xpRequired - xp) : 0;

  return {
    claimableCount: claimable.length,
    claimableRewards: claimable,
    nextReward,
    xpRemaining,
    claimedCount: claimedSet.size,
  };
}
