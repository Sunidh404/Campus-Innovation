// Campus Innovation — Civic Milestone Rewards & Merch Catalog
// Milestone-unlock model: claiming NEVER deducts Lifetime Civic XP.

export const REWARDS_CATALOG = [
  {
    id: 'rw-starter-pack',
    xpRequired: 300,
    tierLabel: 'Starter Pack',
    title: 'Campus Innovation Sticker Pack & Lanyard',
    category: 'Accessories',
    tag: 'Starter Unlock',
    artwork: 'sticker-pack',
    colors: [
      { name: 'Obsidian Matte', primary: '#1e293b', accent: '#10b981' },
      { name: 'Emerald Holo', primary: '#064e3b', accent: '#06b6d4' },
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
    colors: [
      { name: 'Jet Black', primary: '#111827', accent: '#10b981' },
      { name: 'Midnight Slate', primary: '#1e293b', accent: '#06b6d4' },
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
    colors: [
      { name: 'Matte Black', primary: '#0f172a', accent: '#06b6d4' },
      { name: 'Smoke Cyan', primary: '#164e63', accent: '#22d3ee' },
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
    colors: [
      { name: 'Obsidian Black', primary: '#0f172a', accent: '#10b981' },
      { name: 'Deep Emerald', primary: '#064e3b', accent: '#34d399' },
      { name: 'Indigo Dusk', primary: '#1e1b4b', accent: '#818cf8' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description:
      'Heavyweight fleece pullover with embroidered MMMUT Prompt Paradox crest & sleeve badge.',
  },
  {
    id: 'rw-civic-jeans',
    xpRequired: 1500,
    tierLabel: 'Streetwear Tier',
    title: 'Limited Edition Civic Denim Jeans',
    category: 'Apparel',
    tag: 'Limited Run',
    artwork: 'jeans',
    colors: [
      { name: 'Washed Charcoal', primary: '#27272a', accent: '#10b981' },
      { name: 'Deep Indigo', primary: '#1e293b', accent: '#6366f1' },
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
    colors: [{ name: 'Collector Edition', primary: '#111827', accent: '#f59e0b' }],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Full merch kit (Hoodie + UV Sunglasses + Denim Jeans + Tee + Sticker Pack) + Certificate of Civic Impact.',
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
