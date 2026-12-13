// Sunbreak Angler — the living catalogue: species, spots, baits, gear, quests.
// Every name, fish and place here is original to Mirrorwater.

// depth: 0 shallows, 1 mid-water, 2 deep. hours: [first, last] feeding hour.
// temperament drives the fight: calm, darting, surging or timid.
export const SPECIES = [
  { id:'minnow',  name:'Pocket Minnow', shape:'round', pattern:'plain',
    body:'#9fd8e8', belly:'#eaf7fb', mark:'#4a90a8', cm:[8,16],   coins:6,
    rarity:'common', spots:[0,1], depth:0, hours:[6,20], temper:'calm',
    blurb:'Small enough to keep in a teacup. Brave enough not to mind.' },
  { id:'perch',   name:'Ember Perch', shape:'round', pattern:'stripes',
    body:'#f2a541', belly:'#ffe3b3', mark:'#b3541e', cm:[18,34],  coins:18,
    rarity:'common', spots:[0,1,3], depth:0, hours:[6,18], temper:'darting',
    blurb:'Striped like a campfire that learned to swim.' },
  { id:'dace',    name:'Silver Dace', shape:'long', pattern:'plain',
    body:'#c7d6dd', belly:'#ffffff', mark:'#7d99a8', cm:[15,28],  coins:14,
    rarity:'common', spots:[0,3], depth:0, hours:[7,17], temper:'darting',
    blurb:'A thrown coin that never lands.' },
  { id:'frogfish',name:'Mossback', shape:'flat', pattern:'spots',
    body:'#6d9c59', belly:'#cfe3b8', mark:'#3d5c2e', cm:[20,38],  coins:24,
    rarity:'common', spots:[0,3], depth:1, hours:[6,12], temper:'calm',
    blurb:'Half fish, half garden. Entirely unbothered.' },
  { id:'trout',   name:'Rainbow Trout', shape:'long', pattern:'spots',
    body:'#8fb8a8', belly:'#f6e8d8', mark:'#d96c85', cm:[26,48],  coins:38,
    rarity:'uncommon', spots:[1,3], depth:1, hours:[6,11], temper:'darting',
    blurb:'Wears the whole morning on one flank.' },
  { id:'pike',    name:'Lantern Pike', shape:'long', pattern:'stripes',
    body:'#4e7d5a', belly:'#d9e8c9', mark:'#f4d35e', cm:[42,78],  coins:55,
    rarity:'uncommon', spots:[1,2], depth:1, hours:[15,20], temper:'surging',
    blurb:'Its spots light up a half-second before it lunges.' },
  { id:'koi',     name:'Paper Koi', shape:'round', pattern:'patches',
    body:'#fdf6ec', belly:'#ffffff', mark:'#e4572e', cm:[30,55],  coins:64,
    rarity:'uncommon', spots:[0,1], depth:1, hours:[9,16], temper:'calm',
    blurb:'Folded by somebody patient, a long time ago.' },
  { id:'cat',     name:'Bellwhisker Cat', shape:'cat', pattern:'plain',
    body:'#5b6b8c', belly:'#c3cbdd', mark:'#2e3a52', cm:[45,90],  coins:72,
    rarity:'uncommon', spots:[1,2], depth:2, hours:[16,20], temper:'surging',
    blurb:'You hear its whiskers before you see the fish.' },
  { id:'eel',     name:'Violet Ribbon Eel', shape:'eel', pattern:'plain',
    body:'#8e5bb5', belly:'#d9c2ef', mark:'#5b2a86', cm:[55,110], coins:88,
    rarity:'rare', spots:[2,3], depth:2, hours:[17,20], temper:'darting',
    blurb:'A ribbon the lake ties around the deep places.' },
  { id:'stone',   name:'Old Stoneback', shape:'flat', pattern:'stripes',
    body:'#8a8d84', belly:'#d8d5c4', mark:'#55584e', cm:[60,105], coins:96,
    rarity:'rare', spots:[1,2], depth:2, hours:[6,20], temper:'surging',
    blurb:'Older than the dock. Older than the village, probably.' },
  { id:'candle',  name:'Candlefish', shape:'round', pattern:'glowdots',
    body:'#2e4370', belly:'#7d92c4', mark:'#ffd166', cm:[24,44],  coins:110,
    rarity:'rare', spots:[2], depth:2, hours:[18,20], temper:'timid',
    blurb:'Carries its own small evening with it.' },
  { id:'glass',   name:'Glasswing Tetra', shape:'round', pattern:'plain',
    body:'#bfeef2', belly:'#ffffff', mark:'#57b8c9', cm:[10,18],  coins:84,
    rarity:'rare', spots:[3], depth:0, hours:[8,13], temper:'timid',
    blurb:'Mostly window, a little fish.' },
  { id:'salmon',  name:'Copper Salmon', shape:'long', pattern:'spots',
    body:'#c97b4a', belly:'#f3d9c2', mark:'#7c3f21', cm:[50,92],  coins:118,
    rarity:'rare', spots:[3,1], depth:1, hours:[6,10], temper:'surging',
    blurb:'Runs uphill in its sleep.' },
  { id:'moon',    name:'Moonmoth Ray', shape:'flat', pattern:'glowdots',
    body:'#4a5d8f', belly:'#c9d4f2', mark:'#ffe9a8', cm:[48,86],  coins:140,
    rarity:'epic', spots:[2,3], depth:2, hours:[18,20], temper:'calm',
    blurb:'It does not swim so much as agree to be somewhere else.' },
  { id:'king',    name:'Thistlecrown Bass', shape:'round', pattern:'stripes',
    body:'#3f7d6b', belly:'#e6efc9', mark:'#173f33', cm:[55,98],  coins:165,
    rarity:'epic', spots:[1,2,3], depth:1, hours:[11,15], temper:'surging',
    blurb:'Every bass in the lake has heard of this one.' },
  { id:'sunbell', name:'Sunbell Koi', shape:'koi', pattern:'glowdots',
    body:'#ffb703', belly:'#fff3d6', mark:'#fb8500', cm:[70,120], coins:320,
    rarity:'legendary', spots:[2], depth:2, hours:[18,20], temper:'surging',
    blurb:'Rings, very faintly, when the light goes. The day’s whole point.' },
];

export const SPOTS = [
  { name:'Reed Shallows', note:'warm, busy, forgiving', sky:'#ffe8c2', water:'#2e8fb8',
    deep:'#14607f', prop:'reeds', best:'dawn perch & paper koi' },
  { name:'Sunken Arch', note:'old stone, older fish', sky:'#ffe3ae', water:'#2a7fae',
    deep:'#0f4f73', prop:'arch', best:'trout, pike & stoneback' },
  { name:'Deep Bell Pool', note:'where the light rings', sky:'#ffd9a0', water:'#1f6f9e',
    deep:'#0a3d63', prop:'bell', best:'catfish, eel & the Sunbell' },
  { name:'Mistfall Cove', note:'falls, foam, glass wings', sky:'#e8f4e2', water:'#2f9e9a',
    deep:'#126b6e', prop:'falls', best:'salmon at dawn, tetra at noon' },
];

export const BAITS = [
  { name:'Crumb Bread', note:'shallows love it', depthBias:0, rareBonus:0 },
  { name:'Garden Worm', note:'honest mid-water bait', depthBias:1, rareBonus:0.02 },
  { name:'Bell Lure', note:'calls the deep ones up', depthBias:2, rareBonus:0.05 },
  { name:'Moon Moth', note:'rare fish cannot resist', depthBias:1, rareBonus:0.12 },
];

export const GEAR = [
  { id:'rod',    name:'Longer Rod',   note:'steadier cast power',      costs:[60,140,280] },
  { id:'line',   name:'Braided Line', note:'wider safe tension',       costs:[50,120,240] },
  { id:'reel',   name:'Smooth Reel',  note:'reels fish in faster',     costs:[55,130,260] },
  { id:'sonar',  name:'Pocket Sonar', note:'names the shadows below',  costs:[80,180,340] },
  { id:'lantern',name:'Dusk Lantern', note:'rare fish bite at dusk',   costs:[70,160,300] },
  { id:'creel',  name:'Woven Creel',  note:'+15% coins per catch',     costs:[65,150,290] },
];

export const WEATHERS = [
  { name:'Sunny',   icon:'☀', bite:1.0,  rare:0 },
  { name:'Breeze',  icon:'≋', bite:1.15, rare:0.02 },
  { name:'Soft Rain', icon:'☂', bite:1.3, rare:0.05 },
  { name:'Mist',    icon:'≈', bite:0.9,  rare:0.09 },
];

export const QUESTS = [
  { id:'five',  text:'Land 5 fish',            goal:5,   reward:60,  kind:'catches' },
  { id:'rare',  text:'Land a rare-or-better',  goal:1,   reward:90,  kind:'rare' },
  { id:'earn',  text:'Earn 300 coins',         goal:300, reward:120, kind:'earned' },
  { id:'kinds', text:'Meet 6 species',         goal:6,   reward:150, kind:'species' },
];

export const RARITY_COLOR = {
  common:'#bfe3ef', uncommon:'#8fe3b0', rare:'#7cc7ff',
  epic:'#d3a6ff', legendary:'#ffd166',
};
export const DAY_GOAL = 400;
export const DEPTH_NAMES = ['shallows', 'mid-water', 'the deep'];
