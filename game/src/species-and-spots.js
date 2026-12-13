// species-and-spots.js — the lake's data: 12 original species, 3 fishing
// spots, baits and shop gear. Every species has a home spot, a depth band,
// hours when it feeds, a fight temperament and a market value, so WHERE and
// WHEN you cast matters as much as how you reel.

export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', key: '1', depth: [0.15, 0.55],
    blurb: 'Warm shallows. Small fish, quick bites, dawn feeders.',
    water: ['#2e7d8c', '#14505f'], accent: '#7fd4a8' },
  { id: 'arch', name: 'Sunken Arch', key: '2', depth: [0.4, 0.8],
    blurb: 'A drowned stone arch. Mid-water hunters at midday.',
    water: ['#256b8a', '#0d3d56'], accent: '#6fc3e7' },
  { id: 'bell', name: 'Deep Bell Pool', key: '3', depth: [0.65, 1.0],
    blurb: 'Cold and dark. The big ones rise only at dusk.',
    water: ['#1d4e73', '#082a44'], accent: '#c9a7eb' },
];

// body: [main, belly, fin, pattern] — pattern: none|stripes|spots|bands|glow
export const SPECIES = [
  { id: 'minnow', name: 'Pebble Minnow', spot: 0, depth: 0.25, hours: [6, 18],
    size: [9, 16], value: 3, fight: 0.25, rarity: 'common',
    body: ['#b8c9c2', '#eef3ec', '#7d968b', 'none'], shape: 'slim',
    note: 'Travels in nervous silver schools.' },
  { id: 'perch', name: 'Ember Perch', spot: 0, depth: 0.4, hours: [6, 12],
    size: [18, 30], value: 9, fight: 0.45, rarity: 'common',
    body: ['#e08a3c', '#f7d9a8', '#b85c22', 'stripes'], shape: 'deep',
    note: 'Flashes orange when the sun is low.' },
  { id: 'frogfish', name: 'Mossback Croaker', spot: 0, depth: 0.5, hours: [16, 22],
    size: [20, 34], value: 14, fight: 0.5, rarity: 'uncommon',
    body: ['#5d8a4a', '#cfe0b0', '#3c5c2e', 'spots'], shape: 'round',
    note: 'Croaks at the bobber before it bites.' },
  { id: 'darter', name: 'Glass Darter', spot: 0, depth: 0.3, hours: [10, 16],
    size: [14, 22], value: 12, fight: 0.65, rarity: 'uncommon',
    body: ['#9fd8e8', '#eafcff', '#4a9ab8', 'bands'], shape: 'slim',
    note: 'Nearly invisible until it darts.' },
  { id: 'trout', name: 'Arch Trout', spot: 1, depth: 0.55, hours: [7, 15],
    size: [26, 44], value: 22, fight: 0.7, rarity: 'common',
    body: ['#7a9a8c', '#f2e3c8', '#c46a5a', 'spots'], shape: 'torpedo',
    note: 'Holds station under the old arch.' },
  { id: 'pike', name: 'Lantern Pike', spot: 1, depth: 0.65, hours: [15, 21],
    size: [38, 62], value: 38, fight: 0.9, rarity: 'uncommon',
    body: ['#3f6d5a', '#d8e6c0', '#274a3a', 'bands'], shape: 'long',
    note: 'Ambushes from the arch shadow. Surges hard.' },
  { id: 'catfish', name: 'Bellwhisker Cat', spot: 1, depth: 0.8, hours: [18, 22],
    size: [40, 68], value: 44, fight: 0.85, rarity: 'rare',
    body: ['#5a5f7d', '#c9cbe0', '#383c55', 'none'], shape: 'round',
    note: 'Whiskers ring like tiny bells, locals swear.' },
  { id: 'koi', name: 'Paper Koi', spot: 1, depth: 0.45, hours: [9, 14],
    size: [24, 40], value: 55, fight: 0.55, rarity: 'rare',
    body: ['#f4efe4', '#ffffff', '#d84f35', 'spots'], shape: 'deep',
    note: 'White as a letter never sent.' },
  { id: 'eel', name: 'Violet Ribbon Eel', spot: 2, depth: 0.85, hours: [17, 22],
    size: [45, 80], value: 60, fight: 1.0, rarity: 'rare',
    body: ['#7a4a9e', '#d9b8f2', '#4c2a6b', 'glow'], shape: 'eel',
    note: 'Ties itself in knots around your line.' },
  { id: 'sturgeon', name: 'Old Stoneback', spot: 2, depth: 0.95, hours: [6, 10],
    size: [60, 105], value: 85, fight: 1.15, rarity: 'rare',
    body: ['#6b6f66', '#d5d8c8', '#43463e', 'bands'], shape: 'torpedo',
    note: 'Older than the dock. Older than the village.' },
  { id: 'angler', name: 'Candlefish', spot: 2, depth: 0.9, hours: [19, 22],
    size: [30, 50], value: 95, fight: 0.8, rarity: 'epic',
    body: ['#2e3a5c', '#8fa3cc', '#1a2340', 'glow'], shape: 'round',
    note: 'Carries its own candle into the dark.' },
  { id: 'moonbell', name: 'Moonbell Koi', spot: 2, depth: 0.75, hours: [18, 21],
    size: [55, 90], value: 220, fight: 1.3, rarity: 'legendary',
    body: ['#f2c94c', '#fff3c4', '#e08a2e', 'glow'], shape: 'deep',
    note: 'The legend of Mirrorwater. One per dusk, if you are lucky.' },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', cost: 0, attract: 1.0,
    blurb: 'Free. Everything nibbles, nothing commits.' },
  { id: 'moth', name: 'Dusk Moth', cost: 6, attract: 1.35,
    blurb: 'Surface feeders cannot resist. Bigger average size.' },
  { id: 'lure', name: 'Bell Lure', cost: 14, attract: 1.7,
    blurb: 'Rings softly underwater. Rare fish come to look.' },
];

export const GEAR = [
  { id: 'rod', name: 'Rod', levels: ['Bamboo Rod', 'Cedar Rod', 'Carbon Rod', 'Moonwood Rod'],
    costs: [0, 40, 110, 260], blurb: 'Longer casts, faster reeling.' },
  { id: 'line', name: 'Line', levels: ['Twine', 'Braided Line', 'Silk Line', 'Bellwire'],
    costs: [0, 35, 95, 220], blurb: 'Wider safe tension, slower snap.' },
  { id: 'lantern', name: 'Lantern', levels: ['No Lantern', 'Paper Lantern', 'Brass Lantern', 'Moon Lantern'],
    costs: [0, 30, 80, 180], blurb: 'Fish longer into the night.' },
  { id: 'creel', name: 'Creel', levels: ['Small Creel', 'Woven Creel', 'Deep Creel', 'Grand Creel'],
    costs: [0, 25, 70, 160], blurb: 'Each catch sells for more.' },
];

export const DAY_GOAL_COINS = 300;
export const rarityColor = (r) => ({
  common: '#b8c9c2', uncommon: '#7fd4a8', rare: '#6fc3e7',
  epic: '#c9a7eb', legendary: '#f2c94c',
}[r] || '#fff');

export function speciesAt(spotIdx, hour, depthFrac, baitAttract, rng) {
  // Weighted pick: right spot, feeding now, near the bobber's depth.
  let best = null, bestScore = -1;
  for (const sp of SPECIES) {
    if (sp.spot !== spotIdx && rng() > 0.12) continue;
    const inHours = hour >= sp.hours[0] && hour <= sp.hours[1];
    const rareBoost = sp.rarity === 'legendary' ? 0.05
      : sp.rarity === 'epic' ? 0.14 : sp.rarity === 'rare' ? 0.3
      : sp.rarity === 'uncommon' ? 0.55 : 1;
    let w = rareBoost * (inHours ? 1 : 0.06)
      * Math.max(0.08, 1 - Math.abs(sp.depth - depthFrac) * 1.6)
      * (sp.rarity === 'common' ? 1 : baitAttract);
    w *= 0.35 + rng();
    if (w > bestScore) { bestScore = w; best = sp; }
  }
  return best || SPECIES[0];
}
