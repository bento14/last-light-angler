// Sunbreak Angler — the game loop and state machine.
// title → idle → charging → casting → waiting → bite → reeling → caught,
// with log/shop/quest/help panels over the top and a day that ends at dark.
// Fixed-timestep update, render every frame (game-development skill: state
// machine first, input as actions, 60fps budget).

import { SPECIES, SPOTS, BAITS, GEAR, WEATHERS, QUESTS, DEPTH_NAMES } from './species-spots-gear.js';
import { drawFish, drawFishShadow } from './fish-art.js';
import { drawSky, drawWater, SURFACE_Y } from './lake-scene.js';
import { drawDock, drawAngler, drawLine, drawBobber, spawnSplash, drawParticles, addRipple } from './angler-and-line.js';
import { drawTopBar, drawSpotCards, drawPrompt, drawPowerGauge, drawTension,
         drawCatchCard, drawLedger, drawLogPanel, drawShopPanel, drawQuestPanel,
         drawHelpPanel, drawTitle, drawDayEnd, drawFloaters, clockText } from './hud-panels.js';
import { wakeAudio, toggleMute, sfx } from './audio-synth.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');

function freshDay() {
  return {
    state: 'title', panel: null, hour: 7.2, weather: WEATHERS[0], weatherTimer: 70,
    spotIndex: 0, spot: SPOTS[0], baitIndex: 0,
    coins: 40, earned: 0, caught: 0, met: new Set(), log: [], best: null,
    streak: 0, bestStreak: 0, gear: { rod:0, line:0, reel:0, sonar:0, lantern:0, creel:0 },
    shopIndex: 0, questsDone: new Set(),
    questProgress: { catches: 0, rare: 0, earned: 0, species: 0 },
    power: 0, powerDir: 1, castX: 760, bobberX: 760, bobberDip: 0,
    fish: null, fishX: 820, fishY: 470, fishDepth: 1, tension: 0.45,
    fishStamina: 1, surge: 0, surgeTimer: 0, slackTimer: 0,
    waitTimer: 0, nibbleTimer: 0, biteWindow: 0, castAnim: 0,
    rodBend: 0.12, lean: 0, prompt: '', promptUrgent: false,
    particles: [], ripples: [], floaters: [], lastCatch: null,
    shadows: [], shadowTimer: 0, birdTimer: 6, reelTickTimer: 0,
  };
}
let G = freshDay();

// ---------- picking the fish that will bite ----------
function pickSpecies(depthZone) {
  const bait = BAITS[G.baitIndex];
  const pool = SPECIES.map(sp => {
    let w = { common: 46, uncommon: 26, rare: 13, epic: 6, legendary: 2.2 }[sp.rarity];
    if (!sp.spots.includes(G.spotIndex)) w *= 0.06;
    if (G.hour < sp.hours[0] || G.hour > sp.hours[1]) w *= 0.05;
    w *= sp.depth === depthZone ? 2.6 : Math.abs(sp.depth - depthZone) === 1 ? 0.55 : 0.12;
    if (bait.depthBias === sp.depth) w *= 1.5;
    if (sp.rarity === 'rare' || sp.rarity === 'epic' || sp.rarity === 'legendary') {
      w *= 1 + bait.rareBonus * 6 + G.weather.rare * 4;
      if (G.hour > 17.4) w *= 1 + G.gear.lantern * 0.45;
    }
    return [sp, w];
  });
  let total = pool.reduce((s, [, w]) => s + w, 0), roll = Math.random() * total;
  for (const [sp, w] of pool) { if ((roll -= w) <= 0) return sp; }
  return SPECIES[0];
}
function rollFish(depthZone) {
  const sp = pickSpecies(depthZone);
  const cm = Math.round(sp.cm[0] + Math.random() * (sp.cm[1] - sp.cm[0]));
  const kg = Math.max(0.1, Math.round(cm * cm * 0.00016 * 10) / 10);
  const sizeBonus = 0.7 + (cm - sp.cm[0]) / Math.max(1, sp.cm[1] - sp.cm[0]) * 0.8;
  const coins = Math.round(sp.coins * sizeBonus * (1 + G.gear.creel * 0.15));
  return { species: sp, cm, kg, coins };
}

// Ambient shadows cruising the spot — sonar names them at level 1+.
function refreshShadows() {
  G.shadows = [];
  const n = 4 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const sp = pickSpecies(i % 3);
    G.shadows.push({ sp, x: 420 + Math.random() * 760,
      y: SURFACE_Y + 70 + sp.depth * 105 + Math.random() * 50,
      dir: Math.random() < 0.5 ? -1 : 1, speed: 14 + Math.random() * 26,
      size: 74 + Math.random() * 90, phase: Math.random() * 9 });
  }
}
refreshShadows();

// ---------- actions (input abstraction: keys/mouse/touch → actions) ----------
function pressAction() {
  wakeAudio();
  if (G.panel) { G.panel = null; return; }
  if (G.state === 'title') { G.state = 'idle'; setPrompt(); return; }
  if (G.state === 'dayend') { G = freshDay(); G.state = 'idle'; refreshShadows(); setPrompt(); return; }
  if (G.state === 'idle') { G.state = 'charging'; G.power = 0; G.powerDir = 1; }
  else if (G.state === 'waiting') scareFish('Too soon — you yanked it away from curious mouths.');
  else if (G.state === 'bite') hookFish();
  else if (G.state === 'caught') { G.state = 'idle'; G.lastCatch = null; setPrompt(); }
}
function releaseAction() {
  if (G.state === 'charging') castLine();
}
let actionHeld = false;

function setPrompt() {
  G.promptUrgent = false;
  if (G.state === 'idle') {
    G.prompt = `Hold SPACE to cast into ${G.spot.name} — power picks the depth`;
  }
}
function castLine() {
  const zone = G.power < 1 / 3 ? 0 : G.power < 2 / 3 ? 1 : 2;
  G.fishDepth = zone;
  G.bobberX = 470 + G.power * 640;
  G.castX = G.bobberX;
  G.state = 'casting'; G.castAnim = 0;
  G.fish = rollFish(zone);
  G.prompt = ''; sfx.castWhoosh();
}
function landBobber() {
  G.state = 'waiting';
  const base = 2.2 + Math.random() * 3.4;
  G.waitTimer = base / G.weather.bite;
  G.nibbleTimer = 0.8 + Math.random() * 1.2;
  G.prompt = `Watch the bobber in ${DEPTH_NAMES[G.fishDepth]}… nibbles lie, strike on !`;
  sfx.plop(); spawnSplash(G, G.bobberX, SURFACE_Y, 16, 0.7);
  addRipple(G, G.bobberX, SURFACE_Y + 6);
}
function scareFish(message) {
  G.state = 'idle'; G.streak = 0; G.fish = null;
  G.prompt = message + '  Hold SPACE to cast again.';
  spawnSplash(G, G.bobberX, SURFACE_Y, 10, 0.6); sfx.plop();
}
function hookFish() {
  G.state = 'reeling';
  G.tension = 0.46; G.fishStamina = 1; G.slackTimer = 0;
  G.fishX = G.bobberX; G.fishY = SURFACE_Y + 80 + G.fishDepth * 100;
  G.surge = 0; G.surgeTimer = 1.4 + Math.random() * 1.4;
  G.prompt = ''; sfx.hook(); sfx.splashBig();
  spawnSplash(G, G.fishX, SURFACE_Y, 42, 1.25); addRipple(G, G.fishX, SURFACE_Y + 6);
}
function loseFish(message) {
  G.state = 'idle'; G.streak = 0; G.fish = null; G.surge = 0;
  G.prompt = message + '  Hold SPACE to cast again.';
}
function landFish() {
  const c = G.fish;
  G.state = 'caught'; G.surge = 0;
  G.caught++; G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak);
  const comboBonus = G.streak >= 3 ? Math.round(c.coins * 0.2) : 0;
  c.coins += comboBonus; c.combo = G.streak;
  c.isNew = !G.met.has(c.species.id);
  G.met.add(c.species.id);
  G.coins += c.coins; G.earned += c.coins;
  c.hour = G.hour; c.spot = G.spot.name;
  G.log.push(c);
  if (!G.best || c.coins > G.best.coins) G.best = c;
  G.lastCatch = c;
  G.questProgress.catches = G.caught;
  if (['rare', 'epic', 'legendary'].includes(c.species.rarity)) G.questProgress.rare++;
  G.questProgress.earned = G.earned;
  G.questProgress.species = G.met.size;
  for (const q of QUESTS) {
    if (!G.questsDone.has(q.id) && G.questProgress[q.kind] >= q.goal) {
      G.questsDone.add(q.id); G.coins += q.reward;
      G.floaters.push({ text: `✦ QUEST DONE +${q.reward}`, x: 640, y: 120, life: 2.6, size: 27 });
      sfx.questDone();
    }
  }
  G.floaters.push({ text: `+${c.coins} coins`, x: 430, y: 250, life: 2.2, size: 30 });
  sfx.splashBig(); sfx.fanfare(c.species.rarity !== 'common'); sfx.coin();
  spawnSplash(G, 400, SURFACE_Y, 46, 1.3); addRipple(G, 400, SURFACE_Y + 6);
  G.prompt = 'SPACE — cast again';
  refreshShadows();
}

// ---------- fixed-timestep update ----------
function update(dt, t) {
  if (G.state !== 'title' && G.state !== 'dayend' && !G.panel) {
    G.hour += dt / 46; // one game hour ≈ 46 real seconds
    if (G.hour >= 20) { G.hour = 20; G.state = 'dayend'; G.prompt = ''; return; }
    G.weatherTimer -= dt;
    if (G.weatherTimer <= 0) {
      G.weatherTimer = 65 + Math.random() * 55;
      G.weather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
      G.floaters.push({ text: `${G.weather.icon} ${G.weather.name} over Mirrorwater`,
                        x: 640, y: 108, life: 2.4, size: 22, color: '#dff3fb' });
    }
  }
  G.birdTimer -= dt;
  if (G.birdTimer <= 0) { G.birdTimer = 5 + Math.random() * 9; if (G.hour < 18) sfx.birdChirp(); }
  for (const s of G.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x < 380) s.dir = 1; if (s.x > 1230) s.dir = -1;
  }
  G.lean += ((G.surge || 0) * 0.7 - G.lean) * dt * 5;

  if (G.state === 'charging') {
    const speed = 0.85 - G.gear.rod * 0.14;
    G.power += G.powerDir * speed * dt;
    if (G.power > 1) { G.power = 1; G.powerDir = -1; }
    if (G.power < 0) { G.power = 0; G.powerDir = 1; }
    G.rodBend = 0.12 + G.power * 0.4;
    G.prompt = 'Release SPACE to cast — green shallows · gold mid · rose deep';
  } else if (G.state === 'casting') {
    G.castAnim += dt * 2.1;
    G.rodBend = Math.max(0.12, G.rodBend - dt * 1.6);
    if (G.castAnim >= 1) landBobber();
  } else if (G.state === 'waiting') {
    G.rodBend += (0.14 - G.rodBend) * dt * 4;
    G.bobberDip = Math.sin(t * 2.4) * 2.4;
    G.nibbleTimer -= dt; G.waitTimer -= dt;
    if (G.nibbleTimer <= 0 && G.waitTimer > 0.7) {
      G.nibbleTimer = 0.9 + Math.random() * 1.6;
      G.bobberDip = 7; sfx.nibble(); addRipple(G, G.bobberX, SURFACE_Y + 6);
      G.prompt = '… a nibble. Not yet. Wait for the !';
    }
    if (G.waitTimer <= 0) {
      G.state = 'bite'; G.biteWindow = 0.95;
      G.prompt = '❗ BITE — SPACE NOW!'; G.promptUrgent = true;
      sfx.bite(); spawnSplash(G, G.bobberX, SURFACE_Y, 26, 0.95);
      addRipple(G, G.bobberX, SURFACE_Y + 6);
    }
  } else if (G.state === 'bite') {
    G.bobberDip = 13 + Math.sin(t * 30) * 3;
    G.biteWindow -= dt;
    if (G.biteWindow <= 0) scareFish('It tasted the hook and left, wiser.');
  } else if (G.state === 'reeling') {
    const temper = G.fish.species.temper;
    const fight = { calm: 0.75, darting: 1.0, surging: 1.25, timid: 0.85 }[temper];
    G.surgeTimer -= dt;
    if (G.surgeTimer <= 0 && !G.surge) {
      G.surge = Math.random() < 0.5 ? -1 : 1;
      G.surgeTimer = 0.85;
      sfx.surge(); spawnSplash(G, G.fishX, SURFACE_Y, 20, 0.9);
    } else if (G.surge && G.surgeTimer <= 0) {
      G.surge = 0; G.surgeTimer = (temper === 'surging' ? 1.5 : 2.3) + Math.random() * 1.3;
    }
    if (actionHeld) {
      G.tension += dt * (0.34 * fight + (G.surge ? 0.3 : 0));
      const safeHi = 0.72 + G.gear.line * 0.05;
      if (G.tension < safeHi) {
        G.fishStamina -= dt * (0.16 + G.gear.reel * 0.035);
        G.fishX += (400 - G.fishX) * dt * (0.34 + G.gear.reel * 0.07);
        G.fishY += (SURFACE_Y + 46 - G.fishY) * dt * 0.8;
      }
      G.reelTickTimer -= dt;
      if (G.reelTickTimer <= 0) { G.reelTickTimer = 0.09; sfx.reelTick(); }
    } else {
      G.tension -= dt * 0.42;
      G.fishStamina = Math.min(1, G.fishStamina + dt * 0.035);
      G.fishX += (G.bobberX - G.fishX) * dt * 0.12;
    }
    if (G.surge) G.fishX += G.surge * dt * 120;
    G.fishX = Math.max(360, Math.min(1210, G.fishX));
    G.rodBend = 0.25 + G.tension * 0.75;
    const safeLo = 0.3 - G.gear.line * 0.03;
    if (G.tension < safeLo) { G.slackTimer += dt; } else G.slackTimer = 0;
    if (G.tension >= 1) { sfx.snap(); loseFish('SNAP — the line parted in a silver sigh.'); }
    else if (G.slackTimer > 1.6) loseFish('Slack line — it shook the hook free.');
    else if (G.fishStamina <= 0 || G.fishX < 415) landFish();
  } else {
    G.rodBend += (0.12 - G.rodBend) * dt * 4;
  }
}

// ---------- render ----------
function render(dt, t) {
  drawSky(ctx, G, t);
  drawWater(ctx, G, t);
  // cruising shadows under the surface (sonar names them)
  for (const s of G.shadows) {
    const y = s.y + Math.sin(t * 1.6 + s.phase) * 7;
    if (G.gear.sonar > 0 && G.state !== 'title') {
      drawFish(ctx, s.sp, s.x, y, s.size, t * 5 + s.phase, s.dir, 0.55);
      ctx.fillStyle = 'rgba(190,240,255,.85)';
      ctx.font = '600 13px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(s.sp.name, s.x, y - s.size * 0.34);
    } else {
      drawFishShadow(ctx, s.sp, s.x, y, s.size, t * 5 + s.phase, s.dir);
    }
  }
  drawDock(ctx, G, t);
  const tip = drawAngler(ctx, G, t);

  if (G.state === 'casting') {
    const p = G.castAnim;
    const x = tip.x + (G.bobberX - tip.x) * p;
    const y = tip.y + (SURFACE_Y - tip.y) * p - Math.sin(p * Math.PI) * 150;
    drawLine(ctx, tip, x, y, false);
    drawBobber(ctx, x, y, 0);
  } else if (G.state === 'waiting' || G.state === 'bite') {
    drawLine(ctx, tip, G.bobberX, SURFACE_Y - 8, G.state === 'bite');
    drawBobber(ctx, G.bobberX, SURFACE_Y - 2, G.bobberDip);
    if (G.state === 'bite') {
      ctx.fillStyle = '#ffd166'; ctx.font = '900 54px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('!', G.bobberX, SURFACE_Y - 62 + Math.sin(t * 16) * 5);
    }
    // the interested fish, circling under the bobber
    const circling = G.fish.species;
    drawFishShadow(ctx, circling, G.bobberX + Math.sin(t * 1.8) * 66,
                   SURFACE_Y + 74 + G.fishDepth * 92, 118, t * 6,
                   Math.cos(t * 1.8) > 0 ? 1 : -1);
  } else if (G.state === 'reeling' && G.fish) {
    const leap = G.fishStamina < 0.45 ? Math.max(0, Math.sin(t * 3.4)) * 74 : 0;
    const fy = G.fishY - leap;
    const fightSize = 148 + G.fish.cm * 0.78;
    drawLine(ctx, tip, G.fishX - fightSize * 0.52, fy - 4, true);
    drawFish(ctx, G.fish.species, G.fishX, fy, fightSize,
             t * 13, -1, 1, leap > 8 ? -0.42 : Math.sin(t * 7) * 0.14);
    if (leap > 30 && Math.random() < 0.35) spawnSplash(G, G.fishX, SURFACE_Y, 3, 0.8);
  } else if (G.state === 'caught' && G.lastCatch) {
    drawLine(ctx, tip, 430, SURFACE_Y - 30, false);
  }

  drawParticles(ctx, G, dt);
  drawTopBar(ctx, G);
  if (G.state !== 'title' && G.state !== 'dayend') {
    drawSpotCards(ctx, G);
    if (G.log.length && !G.panel && G.state !== 'caught') drawLedger(ctx, G, t);
  }
  if (G.state === 'charging') drawPowerGauge(ctx, G);
  if (G.state === 'reeling') drawTension(ctx, G);
  if (G.state === 'caught') drawCatchCard(ctx, G, t);
  drawFloaters(ctx, G, dt);
  if (!G.panel) drawPrompt(ctx, G, t);
  if (G.panel === 'log') drawLogPanel(ctx, G, t);
  else if (G.panel === 'shop') drawShopPanel(ctx, G);
  else if (G.panel === 'quests') drawQuestPanel(ctx, G);
  else if (G.panel === 'help') drawHelpPanel(ctx);
  if (G.state === 'title') drawTitle(ctx, G, t);
  if (G.state === 'dayend') drawDayEnd(ctx, G, t);
}

// ---------- input ----------
function buySelected() {
  const item = GEAR[G.shopIndex], level = G.gear[item.id];
  if (level >= 3) { sfx.denied(); return; }
  const cost = item.costs[level];
  if (G.coins < cost) { sfx.denied();
    G.floaters.push({ text: 'not enough coins yet', x: 640, y: 108, life: 1.8, size: 21, color: '#ff8fa3' });
    return; }
  G.coins -= cost; G.gear[item.id]++;
  sfx.buy();
  G.floaters.push({ text: `${item.name} Lv${G.gear[item.id]}!`, x: 640, y: 108, life: 2.2, size: 25 });
}
function brace(dir) {
  if (G.state !== 'reeling' || !G.surge) return;
  if (dir === G.surge) {
    G.tension = Math.max(0.34, G.tension - 0.3);
    G.surge = 0; G.surgeTimer = 2.2;
    G.floaters.push({ text: 'BRACED! ✓', x: G.fishX, y: SURFACE_Y - 90, life: 1.1, size: 26, color: '#7be0a3' });
    sfx.hook();
  } else {
    G.tension += 0.22;
    G.floaters.push({ text: 'wrong way!', x: G.fishX, y: SURFACE_Y - 90, life: 1.1, size: 24, color: '#ff8fa3' });
  }
}
window.addEventListener('keydown', e => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  wakeAudio();
  if (k === ' ' || k === 'enter') {
    e.preventDefault();
    if (G.panel === 'shop' && k === 'enter') { buySelected(); return; }
    if (!actionHeld) { actionHeld = true; pressAction(); }
  } else if (k >= '1' && k <= '4' && (G.state === 'idle' || G.state === 'title')) {
    G.spotIndex = Number(k) - 1; G.spot = SPOTS[G.spotIndex];
    refreshShadows(); setPrompt();
    G.floaters.push({ text: `📍 ${G.spot.name} — ${G.spot.best}`, x: 640, y: 108, life: 2.2, size: 22, color: '#dff3fb' });
  } else if (k === 'b' && G.state === 'idle') {
    G.baitIndex = (G.baitIndex + 1) % BAITS.length; sfx.nibble();
  } else if (k === 'l') G.panel = G.panel === 'log' ? null : 'log';
  else if (k === 's') G.panel = G.panel === 'shop' ? null : 'shop';
  else if (k === 'q') G.panel = G.panel === 'quests' ? null : 'quests';
  else if (k === 'h') G.panel = G.panel === 'help' ? null : 'help';
  else if (k === 'm') G.floaters.push({ text: toggleMute() ? '🔇 muted' : '🔊 sound on',
                                         x: 640, y: 108, life: 1.4, size: 20, color: '#dff3fb' });
  else if (k === 'a' || k === 'arrowleft') brace(-1);
  else if (k === 'd' || k === 'arrowright') brace(1);
  else if (G.panel === 'shop' && k === 'arrowup') G.shopIndex = (G.shopIndex + GEAR.length - 1) % GEAR.length;
  else if (G.panel === 'shop' && k === 'arrowdown') G.shopIndex = (G.shopIndex + 1) % GEAR.length;
  else if (k === 'escape') G.panel = null;
});
window.addEventListener('keyup', e => {
  if (e.key === ' ') { actionHeld = false; releaseAction(); }
});
canvas.addEventListener('pointerdown', () => { if (!actionHeld) { actionHeld = true; pressAction(); } });
window.addEventListener('pointerup', () => { if (actionHeld) { actionHeld = false; releaseAction(); } });

// ---------- main loop: fixed update, free render ----------
let last = performance.now(), accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  accumulator += dt;
  const step = 1 / 60;
  while (accumulator >= step) { update(step, now / 1000); accumulator -= step; }
  render(dt, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test/screenshot hooks: stage real game states for verification shots.
window.__angler = {
  get G() { return G; },
  stage(name) {
    G = freshDay(); refreshShadows();
    const seedLog = [
      ['perch', 29, 0.2, 24, 7.6], ['trout', 44, 0.5, 52, 9.4],
      ['koi', 48, 0.6, 78, 11.2], ['pike', 66, 1.0, 84, 15.8],
      ['cat', 74, 1.3, 96, 17.4], ['eel', 92, 1.6, 118, 18.3],
      ['candle', 38, 0.4, 132, 18.9],
    ];
    const seed = () => {
      for (const [id, cm, kg, coins, hour] of seedLog) {
        const sp = SPECIES.find(s => s.id === id);
        G.log.push({ species: sp, cm, kg, coins, hour, spot: SPOTS[sp.spots[0]].name });
        G.met.add(id); G.earned += coins;
      }
      G.caught = G.log.length; G.coins = 186; G.streak = 3; G.bestStreak = 4;
      G.best = G.log[6];
      G.questProgress = { catches: 7, rare: 2, earned: G.earned, species: 7 };
      G.questsDone = new Set(['five', 'rare', 'kinds']);
    };
    if (name === 'cover') {
      seed(); G.hour = 18.6; G.spotIndex = 2; G.spot = SPOTS[2]; G.baitIndex = 3;
      G.gear = { rod:1, line:1, reel:1, sonar:1, lantern:1, creel:0 };
      G.state = 'reeling';
      G.fish = { species: SPECIES[15], cm: 104, kg: 2.4, coins: 320 };
      G.fishX = 776; G.fishY = SURFACE_Y + 34; G.fishStamina = 0.32;
      G.tension = 0.64; G.rodBend = 0.72; G.surge = 0; G.surgeTimer = 9;
      G.shadows = [
        { sp: SPECIES[7], x: 520, y: 520, dir: 1, speed: 18, size: 128, phase: 1 },
        { sp: SPECIES[8], x: 1050, y: 560, dir: -1, speed: 22, size: 150, phase: 3 },
        { sp: SPECIES[10], x: 660, y: 612, dir: 1, speed: 14, size: 92, phase: 5 },
      ];
      spawnSplash(G, 776, SURFACE_Y, 60, 1.4); addRipple(G, 776, SURFACE_Y + 6);
    } else if (name === 'bite') {
      seed(); G.hour = 9.4; G.spotIndex = 3; G.spot = SPOTS[3]; G.baitIndex = 1;
      G.gear.sonar = 1; G.state = 'bite'; G.biteWindow = 0.9;
      G.bobberX = 880; G.fishDepth = 1;
      G.fish = { species: SPECIES[12], cm: 78, kg: 1.4, coins: 118 };
      G.prompt = '❗ BITE — SPACE NOW!'; G.promptUrgent = true;
      spawnSplash(G, 880, SURFACE_Y, 34, 1);
    } else if (name === 'catch') {
      seed(); G.hour = 17.9; G.spotIndex = 1; G.spot = SPOTS[1];
      G.state = 'caught';
      const sp = SPECIES[14];
      G.lastCatch = { species: sp, cm: 88, kg: 1.9, coins: 196, isNew: true, combo: 4 };
      G.met.add(sp.id); G.caught = 8; G.coins = 382;
      G.prompt = 'SPACE — cast again';
    } else if (name === 'shop') {
      seed(); G.hour = 16.2; G.spotIndex = 0; G.spot = SPOTS[0];
      G.state = 'idle'; G.panel = 'shop'; G.shopIndex = 3; G.coins = 264;
      G.gear = { rod:2, line:1, reel:1, sonar:1, lantern:0, creel:1 };
      setPrompt();
    }
    return G.state;
  },
};
