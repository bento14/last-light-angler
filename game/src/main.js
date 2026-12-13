// main.js — Last Light Angler: the state machine and game loop.
// IDLE → (hold) CASTING → FLIGHT → WAITING (nibbles… real bite!) →
// REELING (tension vs surges) → CAUGHT → IDLE, with LOG / SHOP overlays
// and a day clock that runs 06:00 to dark. Spots, hours, depth and bait
// decide what bites; reading the tension meter decides what lands.
import { SPECIES, SPOTS, BAITS, GEAR, speciesAt } from './species-and-spots.js';
import { drawScene, drawLineAndBobber, SURFACE, W, H } from './lake-scene.js';
import { drawFish } from './fish-art.js';
import {
  drawHud, drawPrompt, drawPowerMeter, drawTensionMeter, drawLogPanel,
  drawCollection, drawCatchCard, drawShop, drawTitle, drawDayEnd, text, panel,
} from './hud-and-panels.js';
import { wakeAudio, sfx } from './lake-audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || 7);
const rng = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

const s = {
  mode: 'title', overlay: null, hour: 6.2, spotIdx: 0, baitIdx: 0,
  coins: 20, earned: 0, catches: [], collection: new Set(),
  gear: { rod: 0, line: 0, lantern: 0, creel: 0 },
  power: 0, powerDir: 1, bobber: null, flight: null,
  waitT: 0, biteAt: 0, nibbleAt: 0, biteWindow: 0,
  hooked: null, tension: 0, reelProgress: 0, rodBend: 0,
  prompt: '', promptT: 0, lastCatch: null, particles: [], ambient: [],
  holding: false, clickT: 0, dayOver: false,
};
Object.defineProperty(s, 'spot', { get() { return SPOTS[this.spotIdx]; } });

function seedAmbient() {
  s.ambient = [];
  for (let i = 0; i < 9; i++) {
    const sp = SPECIES[Math.floor(rng() * SPECIES.length)];
    s.ambient.push({
      sp, x: 380 + rng() * 840, y: SURFACE + 50 + sp.depth * 300,
      len: 46 + rng() * 60, dir: rng() > 0.5 ? 1 : -1, phase: rng() * 9,
      speed: 12 + rng() * 22,
    });
  }
}
seedAmbient();

function say(msg, secs = 3.2) { s.prompt = msg; s.promptT = secs; }
function splash(x, y, n = 26, color = 'rgba(220,245,255,') {
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x, y, vx: (rng() - 0.5) * 260, vy: -60 - rng() * 220,
      life: 0.55 + rng() * 0.4, r: 2 + rng() * 3.5, color,
    });
  }
}

// ---------- input: SPACE is cast / hook / reel; mouse mirrors it ----------
const keys = new Set();
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  wakeAudio();
  keys.add(e.code);
  if (e.code === 'Space') { e.preventDefault(); pressAction(); }
  if (e.code === 'Digit1') pickSpot(0);
  if (e.code === 'Digit2') pickSpot(1);
  if (e.code === 'Digit3') pickSpot(2);
  if (e.code === 'KeyB') cycleBait();
  if (e.code === 'KeyL') toggleOverlay('log');
  if (e.code === 'KeyS') toggleOverlay('shop');
  if (s.overlay === 'shop' && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
    buyGear(Number(e.code.slice(-1)) - 1);
  }
});
addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'Space') releaseAction();
});
canvas.addEventListener('pointerdown', () => { wakeAudio(); pressAction(); });
addEventListener('pointerup', () => releaseAction());

function pickSpot(i) {
  if (s.overlay === 'shop') return; // digits buy gear there
  if (s.mode === 'reeling' || s.mode === 'flight') return;
  s.spotIdx = i; s.bobber = null; s.mode = s.mode === 'title' ? 'title' : 'idle';
  seedAmbient();
  say(`${SPOTS[i].name} — ${SPOTS[i].blurb}`, 3.6);
}
function cycleBait() {
  s.baitIdx = (s.baitIdx + 1) % BAITS.length;
  say(`Bait: ${BAITS[s.baitIdx].name} — ${BAITS[s.baitIdx].blurb}`, 3.4);
}
function toggleOverlay(name) {
  s.overlay = s.overlay === name ? null : name;
}
function buyGear(i) {
  const g = GEAR[i], lvl = s.gear[g.id];
  if (lvl >= 3) { say(`${g.name} is already the best on the lake.`); sfx.denied(); return; }
  const cost = g.costs[lvl + 1];
  if (s.coins < cost) { say(`Need ${cost} 🪙 for ${g.levels[lvl + 1]}.`); sfx.denied(); return; }
  s.coins -= cost; s.gear[g.id]++; sfx.coin();
  say(`${g.levels[lvl + 1]} — ${g.blurb}`);
}

function pressAction() {
  s.holding = true;
  if (s.overlay) { s.overlay = null; return; }
  if (s.mode === 'title') { s.mode = 'idle'; say('Hold SPACE to cast. Power sets the depth zone.'); return; }
  if (s.mode === 'dayend') { resetDay(); return; }
  if (s.mode === 'idle') { s.mode = 'casting'; s.power = 0; s.powerDir = 1; return; }
  if (s.mode === 'waiting') { // struck at a nibble — spooked it
    s.mode = 'idle'; s.bobber = null;
    say('Too soon — that was only a nibble. Wait for the !');
    sfx.splash(); return;
  }
  if (s.mode === 'bite') hookFish();
  if (s.mode === 'caught') { s.mode = 'idle'; s.lastCatch = null; }
}
function releaseAction() {
  const was = s.holding; s.holding = false;
  if (was && s.mode === 'casting') castLine();
}

function castLine() {
  const reach = 430 + s.power * (520 + s.gear.rod * 60);
  const tx = Math.min(1210, 300 + reach);
  s.flight = { x: 280, y: 200, tx, ty: SURFACE, t: 0, dur: 0.55 + s.power * 0.4 };
  s.mode = 'flight'; sfx.cast();
  s.depthFrac = 0.12 + s.power * 0.85; // power = depth zone
}
function landBobber() {
  s.bobber = { x: s.flight.tx, y: SURFACE };
  s.flight = null; s.mode = 'waiting'; s.waitT = 0;
  const bait = BAITS[s.baitIdx];
  if (bait.cost > 0) {
    if (s.coins >= bait.cost) s.coins -= bait.cost;
    else { s.baitIdx = 0; say('Out of coin for that bait — back to worms.'); }
  }
  s.biteAt = (2.2 + rng() * 4.5) / bait.attract;
  s.nibbleAt = 0.8 + rng() * 1.6;
  sfx.plop(); splash(s.bobber.x, SURFACE, 18);
  say('Watch the bobber… nibbles lie, the ! does not.', 2.6);
}
function hookFish() {
  const sp = speciesAt(s.spotIdx, s.hour, s.depthFrac, BAITS[s.baitIdx].attract, rng);
  const cm = Math.round(sp.size[0] + rng() * (sp.size[1] - sp.size[0])
    * (0.75 + BAITS[s.baitIdx].attract * 0.22));
  s.hooked = {
    sp, cm, x: s.bobber.x, y: SURFACE + 60 + sp.depth * 200,
    stamina: 0.65 + sp.fight * 0.8, surging: false, surgeT: 1.6 + rng() * 2,
    dir: rng() > 0.5 ? 1 : -1, phase: rng() * 9,
  };
  s.mode = 'reeling'; s.tension = 0.35; s.reelProgress = 0;
  sfx.hook(); splash(s.bobber.x, SURFACE, 30);
  say(`Hooked! Something ${sp.fight > 0.9 ? 'HEAVY' : sp.fight > 0.6 ? 'strong' : 'lively'}…`, 2.2);
}
function landCatch() {
  const h = s.hooked;
  const value = Math.round(h.sp.value * (0.7 + h.cm / h.sp.size[1] * 0.7)
    * (1 + s.gear.creel * 0.18));
  const isNew = !s.collection.has(h.sp.id);
  s.collection.add(h.sp.id);
  const c = {
    sp: h.sp, cm: h.cm, kg: (h.cm * h.cm * 0.00011).toFixed(1),
    value, hour: s.hour, spot: s.spotIdx, isNew,
  };
  s.catches.push(c); s.coins += value; s.earned += value;
  s.lastCatch = c; s.hooked = null; s.bobber = null; s.mode = 'caught';
  s.tension = 0; s.rodBend = 0;
  splash(330, SURFACE, 42); sfx.splash();
  sfx.catchJingle(h.sp.rarity === 'rare' || h.sp.rarity === 'epic' || h.sp.rarity === 'legendary');
}
function loseFish(why) {
  s.hooked = null; s.bobber = null; s.mode = 'idle';
  s.tension = 0; s.rodBend = 0;
  say(why, 3.4);
}
function resetDay() {
  s.hour = 6.2; s.coins = 20; s.earned = 0; s.catches = [];
  s.collection = new Set(); s.gear = { rod: 0, line: 0, lantern: 0, creel: 0 };
  s.mode = 'idle'; s.dayOver = false; s.bobber = null; s.hooked = null;
  say('A new dawn on Mirrorwater. Earn 300 🪙 before dark!');
}

// ---------- per-frame update ----------
function update(dt, t) {
  if (s.promptT > 0) { s.promptT -= dt; if (s.promptT <= 0) s.prompt = ''; }
  for (const a of s.ambient) {
    a.x += a.dir * a.speed * dt;
    if (a.x > 1260) a.dir = -1;
    if (a.x < 340) a.dir = 1;
    // curious fish drift toward a waiting bobber — a readable tell
    if (s.mode === 'waiting' && s.bobber && Math.abs(a.x - s.bobber.x) < 300) {
      a.x += Math.sign(s.bobber.x - a.x) * 26 * dt;
      a.y += Math.sign((SURFACE + 56) - a.y) * 14 * dt;
    }
  }
  s.particles = s.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of s.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }

  if (s.mode !== 'title' && s.mode !== 'dayend' && !s.overlay) {
    s.hour += dt / 26; // one game hour ≈ 26 seconds
    const darkAt = 20.4 + s.gear.lantern * 0.55;
    if (s.hour >= darkAt && s.mode !== 'reeling') { s.mode = 'dayend'; s.bobber = null; }
  }

  if (s.mode === 'casting') {
    s.power += s.powerDir * dt * 1.15;
    if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
    if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
    s.rodBend = -0.25 - s.power * 0.3;
  } else if (s.mode === 'flight' && s.flight) {
    const f = s.flight; f.t += dt / f.dur;
    f.x = 280 + (f.tx - 280) * f.t;
    f.y = 200 + (SURFACE - 200) * f.t - Math.sin(f.t * Math.PI) * 150;
    s.rodBend = 0.35 * (1 - f.t);
    if (f.t >= 1) landBobber();
  } else if (s.mode === 'waiting') {
    s.waitT += dt; s.rodBend *= 0.92;
    if (s.waitT >= s.nibbleAt && s.waitT < s.biteAt) {
      s.nibbleAt = s.waitT + 0.9 + rng() * 1.8;
      sfx.nibble(); splash(s.bobber.x, SURFACE, 5);
    }
    if (s.waitT >= s.biteAt) {
      s.mode = 'bite'; s.biteWindow = 0.95;
      sfx.bite(); splash(s.bobber.x, SURFACE, 34);
      say('!  BITE — SPACE NOW!', 1.1);
    }
  } else if (s.mode === 'bite') {
    s.biteWindow -= dt; s.rodBend = 0.45;
    if (s.biteWindow <= 0) {
      s.mode = 'idle'; s.bobber = null; s.rodBend = 0;
      say('It spat the hook. The window is short — be ready.');
    }
  } else if (s.mode === 'reeling' && s.hooked) {
    const h = s.hooked;
    h.surgeT -= dt;
    if (!h.surging && h.surgeT <= 0) {
      h.surging = true; h.surgeT = 0.85 + rng() * 0.5; sfx.surge();
      splash(h.x, SURFACE, 22);
    } else if (h.surging && h.surgeT <= 0) {
      h.surging = false; h.surgeT = 1.8 + rng() * 2.2 / h.sp.fight;
      h.dir = rng() > 0.5 ? 1 : -1;
    }
    const safeHi = 0.55 + s.gear.line * 0.07;
    if (s.holding) {
      s.tension += dt * (h.surging ? 1.5 : 0.62) * h.sp.fight;
      s.clickT -= dt;
      if (s.clickT <= 0) { sfx.reelClick(); s.clickT = 0.09; }
    } else {
      s.tension -= dt * (h.surging ? 1.15 : 0.75);
    }
    s.tension = Math.max(0, Math.min(1.12, s.tension));
    if (s.tension >= 1.1) { sfx.snap(); loseFish('SNAP! The line gave. Release during a surge!'); return; }
    const inSafe = s.tension >= 0.22 && s.tension <= safeHi;
    if (inSafe && s.holding) {
      s.reelProgress += dt * (0.16 + s.gear.rod * 0.035) / h.stamina;
    } else if (s.tension < 0.1 && !h.surging) {
      s.reelProgress -= dt * 0.05; // slack lets it recover and run
    }
    if (h.surging) s.reelProgress -= dt * 0.045 * h.sp.fight;
    s.reelProgress = Math.max(0, s.reelProgress);
    // fish position: drawn toward the dock as progress grows, thrashing
    const targetX = 340 + (1 - s.reelProgress) * (s.bobber.x - 340);
    h.x += (targetX - h.x) * dt * 2.4 + Math.sin(t * 7 + h.phase) * 46 * dt * h.sp.fight;
    h.y = SURFACE + 46 + (1 - s.reelProgress) * h.sp.depth * 190 + Math.sin(t * 5) * 12;
    if (s.bobber) { s.bobber.x = h.x; }
    s.rodBend = 0.25 + s.tension * 0.85;
    if (rng() < dt * 6) splash(h.x, SURFACE, 7);
    if (s.reelProgress >= 1) landCatch();
  } else {
    s.rodBend *= 0.9;
  }
}

// ---------- render ----------
function render(t) {
  drawScene(ctx, s, t);
  if (s.mode === 'flight' && s.flight) {
    s.bobber = { x: s.flight.x, y: s.flight.y };
    drawLineAndBobber(ctx, s, t);
    s.bobber = null;
  } else {
    drawLineAndBobber(ctx, s, t);
  }
  if (s.hooked) {
    const h = s.hooked;
    drawFish(ctx, h.sp, h.x, h.y, 90 + h.cm * 1.5, h.dir < 0, t,
      { thrash: true, phase: h.phase });
    if (h.surging) text(ctx, 'SURGE!', h.x, h.y - 74, 24, '#ff9a7a', 'center');
  }
  if (s.mode === 'bite' && s.bobber) {
    const bounce = Math.abs(Math.sin(t * 10)) * 12;
    text(ctx, '!', s.bobber.x, SURFACE - 58 - bounce, 56, '#ffd968', 'center');
  }
  for (const p of s.particles) {
    ctx.fillStyle = p.color + Math.min(1, p.life * 1.8) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  drawHud(ctx, s, t);
  drawPrompt(ctx, s, t);
  if (s.mode === 'casting') drawPowerMeter(ctx, s);
  if (s.mode === 'reeling') drawTensionMeter(ctx, s, t);
  if (s.mode === 'caught') { drawCatchCard(ctx, s, t); drawCollection(ctx, s, t); }
  if (s.overlay === 'log') { drawLogPanel(ctx, s, t); drawCollection(ctx, s, t); }
  if (s.overlay === 'shop') drawShop(ctx, s, t);
  if (s.mode === 'title') drawTitle(ctx, s, t);
  if (s.mode === 'dayend') { drawDayEnd(ctx, s, t); drawLogPanel(ctx, s, t, true); }
  if (s.stagedLog) drawLogPanel(ctx, s, t, true);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (!s.frozen) update(dt, t);
  render(t);
  requestAnimationFrame(frame);
}

// ---------- screenshot staging (?shot=cover|bite|catch|shop) ----------
// Real game states, arranged deterministically so each screenshot shows a
// complete fishing moment: water, line, fish, counted catch, log/shop.
function stage(name) {
  const byId = (id) => SPECIES.find((sp) => sp.id === id);
  const mk = (id, cm, value, hour, spot) =>
    ({ sp: byId(id), cm, kg: '1.2', value, hour, spot, isNew: false });
  s.catches = [
    mk('perch', 27, 11, 7.4, 0), mk('trout', 41, 26, 9.2, 1),
    mk('koi', 36, 58, 11.5, 1), mk('pike', 57, 44, 16.8, 1),
    mk('catfish', 61, 52, 18.6, 1), mk('eel', 72, 68, 19.1, 2),
    mk('angler', 44, 102, 19.7, 2),
  ];
  s.collection = new Set(s.catches.map((c) => c.sp.id));
  s.coins = 148; s.earned = 243; s.gear = { rod: 2, line: 2, lantern: 1, creel: 1 };
  s.baitIdx = 2;
  if (name === 'cover') { // dusk, legendary on the line, log open
    s.mode = 'reeling'; s.hour = 19.35; s.spotIdx = 2; s.stagedLog = true;
    s.bobber = { x: 700, y: SURFACE };
    s.hooked = { sp: byId('moonbell'), cm: 84, x: 700, y: SURFACE + 96,
      stamina: 2, surging: false, surgeT: 9, dir: -1, phase: 1 };
    s.tension = 0.48; s.reelProgress = 0.62; s.rodBend = 0.66;
    s.prompt = 'THE MOONBELL KOI — keep tension in the GREEN!';
    s.frozen = true;
  } else if (name === 'bite') { // morning bite at the reeds
    s.mode = 'bite'; s.hour = 7.6; s.spotIdx = 0; s.baitIdx = 1;
    s.bobber = { x: 820, y: SURFACE }; s.rodBend = 0.45;
    s.prompt = '!  BITE — SPACE NOW!';
    s.ambient[0] = { sp: byId('perch'), x: 826, y: SURFACE + 58, len: 96, dir: -1, phase: 2, speed: 0, colored: true };
    s.frozen = true;
  } else if (name === 'catch') { // catch card + collection
    s.mode = 'caught'; s.hour = 17.9; s.spotIdx = 1;
    s.lastCatch = { ...mk('sturgeon', 88, 92, 17.9, 1), isNew: true };
    s.catches.push(s.lastCatch); s.collection.add('sturgeon'); s.earned += 92;
    s.frozen = true;
  } else if (name === 'shop') { // shop + day log over the water
    s.mode = 'idle'; s.hour = 18.4; s.spotIdx = 2; s.overlay = 'shop';
    s.bobber = { x: 1060, y: SURFACE };
    s.frozen = true;
  }
  seedAmbient();
  if (name === 'bite') s.ambient[0] = { sp: byId('perch'), x: 826, y: SURFACE + 58, len: 96, dir: -1, phase: 2, speed: 0, colored: true };
}
const shot = params.get('shot');
if (shot) stage(shot);
requestAnimationFrame(frame);
