// Sunbreak Angler — the interface that stays out of the water: one slim top
// bar, one prompt pill, and panels (log, shop, collection, quests) that open
// only when asked and close back into the lake.

import { SPECIES, SPOTS, BAITS, GEAR, QUESTS, RARITY_COLOR, DAY_GOAL } from './species-spots-gear.js';
import { drawFish, drawFishShadow } from './fish-art.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, alpha = 0.92) {
  ctx.fillStyle = `rgba(10,38,54,${alpha})`;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,240,.45)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 18); ctx.stroke();
}
function text(ctx, s, x, y, size, color = '#eaf6fb', align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
export function clockText(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
function coinIcon(ctx, x, y, r = 10) {
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c98a12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 2.5, 0, 7); ctx.stroke();
  text(ctx, '¢', x, y + 0.5, r * 1.25, '#8a5a08', 'center', true);
}

// The one slim bar across the top: title, clock, coins toward the goal,
// catch count, species met, weather, and where you are standing.
export function drawTopBar(ctx, G) {
  panel(ctx, 14, 12, 1252, 56, 0.88);
  text(ctx, '☀ SUNBREAK ANGLER', 34, 34, 24, '#ffe9a8', 'left', true);
  text(ctx, 'one bright day on Mirrorwater', 34, 56, 13.5, '#a8cede');
  // day clock with a sun arc
  const cx = 448, cy = 52;
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 30, Math.PI, 0); ctx.stroke();
  const a = Math.PI + (G.hour - 6) / 14 * Math.PI;
  ctx.strokeStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(cx, cy, 30, Math.PI, a); ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, 6, 0, 7); ctx.fill();
  text(ctx, clockText(G.hour), cx, 60, 15, '#fff', 'center', true);
  coinIcon(ctx, 532, 33, 11);
  text(ctx, `${G.coins}`, 550, 33, 25, '#ffd166', 'left', true);
  text(ctx, `goal ${DAY_GOAL} by dark`, 550, 56, 13.5, '#a8cede');
  // goal progress
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  roundRect(ctx, 532, 62, 128, 5, 3); ctx.fill();
  ctx.fillStyle = '#7be0a3';
  roundRect(ctx, 532, 62, 128 * Math.min(1, G.coins / DAY_GOAL), 5, 3); ctx.fill();
  text(ctx, `🎣 ${G.caught} caught`, 700, 33, 21, '#fff', 'left', true);
  text(ctx, `${G.met.size}/${SPECIES.length} species · streak ×${G.streak}`, 700, 56, 13.5, '#a8cede');
  text(ctx, `${G.weather.icon} ${G.weather.name}`, 918, 33, 19, '#dff3fb', 'left', true);
  text(ctx, 'moves the bite', 918, 56, 13.5, '#a8cede');
  text(ctx, `📍 ${G.spot.name}`, 1250, 33, 19, '#ffe9a8', 'right', true);
  text(ctx, `${G.spot.best} · keys 1-4`, 1250, 56, 13.5, '#a8cede', 'right');
}

// Spot cards + bait, bottom-left, small enough to leave the lake alone.
export function drawSpotCards(ctx, G) {
  SPOTS.forEach((s, i) => {
    const x = 14 + i * 196, y = 648, active = G.spotIndex === i;
    panel(ctx, x, y, 186, 58, active ? 0.94 : 0.72);
    if (active) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6;
      roundRect(ctx, x, y, 186, 58, 18); ctx.stroke(); }
    text(ctx, `${i + 1}  ${s.name}`, x + 14, y + 19, 16.5, active ? '#ffe9a8' : '#dff3fb', 'left', true);
    text(ctx, active ? 'fishing here' : s.note, x + 14, y + 41, 13, active ? '#7be0a3' : '#8fb8c9');
  });
  panel(ctx, 806, 648, 460, 58, 0.8);
  text(ctx, `Bait: ${BAITS[G.baitIndex].name}`, 824, 667, 17, '#ffe9a8', 'left', true);
  text(ctx, `${BAITS[G.baitIndex].note} · B change · L log · S shop · Q quests · H help`,
       824, 690, 13.5, '#a8cede');
}

// One prompt pill, bottom centre — the game always says what to do next.
export function drawPrompt(ctx, G, t) {
  if (!G.prompt) return;
  ctx.font = '700 21px Georgia, serif';
  const w = Math.min(880, ctx.measureText(G.prompt).width + 56);
  const pulse = G.promptUrgent ? 1 + Math.sin(t * 14) * 0.02 : 1;
  ctx.save(); ctx.translate(640, 606); ctx.scale(pulse, pulse);
  panel(ctx, -w / 2, -26, w, 52, 0.92);
  if (G.promptUrgent) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    roundRect(ctx, -w / 2, -26, w, 52, 18); ctx.stroke(); }
  text(ctx, G.prompt, 0, 1, 21, G.promptUrgent ? '#ffe9a8' : '#eaf6fb', 'center', true);
  ctx.restore();
}

// Cast power: a vertical gauge by the dock, depth zones marked.
export function drawPowerGauge(ctx, G) {
  const x = 330, y = 210, h = 250;
  panel(ctx, x - 14, y - 34, 74, h + 66, 0.9);
  text(ctx, 'CAST', x + 23, y - 17, 14, '#ffe9a8', 'center', true);
  const zones = [['#7be0a3', 'shallows'], ['#ffd166', 'mid'], ['#ff8fa3', 'deep']];
  zones.forEach(([c], i) => {
    ctx.fillStyle = c; ctx.globalAlpha = 0.35;
    ctx.fillRect(x, y + h - (i + 1) * h / 3, 26, h / 3);
    ctx.globalAlpha = 1;
  });
  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y + h * (1 - G.power), 26, h * G.power);
  const zone = G.power < 1 / 3 ? 0 : G.power < 2 / 3 ? 1 : 2;
  text(ctx, zones[zone][1], x + 23, y + h + 17, 13.5, zones[zone][0], 'center', true);
}

// Tension meter while reeling: slack, safe green, snap red — plus the fish's
// remaining strength and the brace arrow when it runs.
export function drawTension(ctx, G) {
  const w = 512, x = 606 - w / 2, y = 512;
  panel(ctx, x - 18, y - 40, w + 36, 104, 0.92);
  text(ctx, G.surge ? `IT RUNS ${G.surge < 0 ? '◀ LEFT — press A!' : 'RIGHT ▶ — press D!'}`
                    : 'HOLD SPACE to reel · ease off in the red',
       606, y - 18, 19, G.surge ? '#ffd166' : '#eaf6fb', 'center', true);
  const safeLo = 0.3 - G.gear.line * 0.03, safeHi = 0.72 + G.gear.line * 0.05;
  ctx.fillStyle = '#4a90c9'; ctx.fillRect(x, y, w * safeLo, 26);
  ctx.fillStyle = '#37c978'; ctx.fillRect(x + w * safeLo, y, w * (safeHi - safeLo), 26);
  ctx.fillStyle = '#e4572e'; ctx.fillRect(x + w * safeHi, y, w * (1 - safeHi), 26);
  text(ctx, 'SLACK', x + w * safeLo / 2, y + 14, 13, '#fff', 'center', true);
  text(ctx, 'SAFE TENSION', x + w * (safeLo + safeHi) / 2, y + 14, 13.5, '#fff', 'center', true);
  text(ctx, 'SNAP!', x + w * (safeHi + 1) / 2, y + 14, 13, '#fff', 'center', true);
  const nx = x + w * Math.max(0, Math.min(1, G.tension));
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(nx - 8, y - 6); ctx.lineTo(nx + 8, y - 6); ctx.lineTo(nx, y + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, y, 4, 26);
  text(ctx, 'FISH', x, y + 46, 13, '#a8cede', 'left', true);
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  roundRect(ctx, x + 52, y + 40, w - 52, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffd166';
  roundRect(ctx, x + 52, y + 40, (w - 52) * Math.max(0, G.fishStamina), 12, 6); ctx.fill();
}

// The catch card: the fish, big, with what it was worth.
export function drawCatchCard(ctx, G, t) {
  const c = G.lastCatch; if (!c) return;
  const sp = c.species;
  panel(ctx, 360, 104, 560, 330, 0.95);
  if (c.isNew) text(ctx, '★ NEW SPECIES! ★', 640, 140, 27, '#ffd166', 'center', true);
  else text(ctx, c.combo > 1 ? `CAUGHT!  streak ×${c.combo}` : 'CAUGHT!', 640, 140, 27, '#7be0a3', 'center', true);
  drawFish(ctx, sp, 640, 254, 234, t * 6, 1, 1, Math.sin(t * 3) * 0.05);
  text(ctx, sp.name, 640, 338, 36, RARITY_COLOR[sp.rarity], 'center', true);
  text(ctx, `${c.cm} cm · ${c.kg} kg · ${sp.rarity.toUpperCase()} · +${c.coins} coins`,
       640, 374, 20, '#fff', 'center', true);
  coinIcon(ctx, 640 + ctx.measureText(`${c.cm} cm · ${c.kg} kg · ${sp.rarity.toUpperCase()} · +${c.coins} coins`).width / 2 + 20, 374, 10);
  text(ctx, `“${sp.blurb}”`, 640, 404, 16, '#a8cede', 'center');
}

// Compact day ledger, bottom-right — what the day was worth so far.
export function drawLedger(ctx, G, t) {
  const rows = G.log.slice(-3).reverse();
  const h = 58 + Math.max(1, rows.length) * 34;
  const x = 922, y = 648 - h - 12;
  panel(ctx, x, y, 344, h, 0.9);
  text(ctx, '📖 DAY LEDGER', x + 16, y + 22, 17, '#ffe9a8', 'left', true);
  text(ctx, `${G.caught} fish · ${G.earned} earned`, x + 328, y + 22, 14.5, '#a8cede', 'right');
  if (!rows.length) text(ctx, 'nothing yet — cast!', x + 16, y + 56, 15, '#8fb8c9');
  rows.forEach((r, i) => {
    const ry = y + 56 + i * 34;
    drawFish(ctx, r.species, x + 50, ry, 56, t * 4 + i, 1);
    text(ctx, r.species.name, x + 92, ry - 8, 15.5, RARITY_COLOR[r.species.rarity], 'left', true);
    text(ctx, `${r.cm} cm · ${clockText(r.hour)} · ${r.spot}`, x + 92, ry + 11, 12.5, '#8fb8c9');
    text(ctx, `+${r.coins}`, x + 300, ry, 16, '#ffd166', 'right', true);
    coinIcon(ctx, x + 316, ry, 8);
  });
}

// Full catch log + species collection (L).
export function drawLogPanel(ctx, G, t) {
  panel(ctx, 190, 88, 900, 540, 0.96);
  text(ctx, '📖 CATCH LOG', 226, 124, 27, '#ffe9a8', 'left', true);
  text(ctx, `${G.caught} fish · ${G.earned} coins earned · best ${G.best ? G.best.species.name + ' ' + G.best.cm + ' cm' : '—'}`,
       1054, 124, 16, '#a8cede', 'right');
  const rows = G.log.slice(-7).reverse();
  if (!rows.length) text(ctx, 'No fish yet. The lake is patient; be less so.', 226, 176, 18, '#8fb8c9');
  rows.forEach((r, i) => {
    const ry = 172 + i * 40;
    drawFish(ctx, r.species, 272, ry, 78, t * 4 + i, 1);
    text(ctx, r.species.name, 330, ry - 9, 17, RARITY_COLOR[r.species.rarity], 'left', true);
    text(ctx, `${r.cm} cm · ${r.kg} kg · ${clockText(r.hour)} · ${r.spot}`, 330, ry + 12, 13.5, '#8fb8c9');
    text(ctx, `+${r.coins}`, 1020, ry, 18, '#ffd166', 'right', true);
    coinIcon(ctx, 1038, ry, 9);
  });
  text(ctx, `SPECIES COLLECTION  ${G.met.size}/${SPECIES.length}`, 226, 472, 19, '#ffe9a8', 'left', true);
  SPECIES.forEach((sp, i) => {
    const x = 262 + (i % 8) * 108, y = 522 + Math.floor(i / 8) * 62;
    if (G.met.has(sp.id)) {
      drawFish(ctx, sp, x, y - 8, 84, t * 4 + i, 1);
      text(ctx, sp.name.split(' ').slice(-1)[0], x, y + 22, 12.5, RARITY_COLOR[sp.rarity], 'center', true);
    } else {
      drawFishShadow(ctx, sp, x, y - 8, 84, t * 4 + i, 1);
      text(ctx, '???', x, y + 22, 12.5, '#5f8296', 'center');
    }
  });
  text(ctx, 'L or SPACE to close', 640, 612, 15, '#8fb8c9', 'center');
}

// Dock shop (S): six upgrades, three levels each, bought with the day's coins.
export function drawShopPanel(ctx, G) {
  panel(ctx, 240, 88, 800, 540, 0.96);
  text(ctx, '🛖 DOCK SHOP', 276, 124, 27, '#ffe9a8', 'left', true);
  coinIcon(ctx, 930, 124, 11);
  text(ctx, `${G.coins} coins`, 950, 124, 20, '#ffd166', 'left', true);
  text(ctx, 'gear changes the cast, the fight and the price of a fish', 276, 154, 15.5, '#a8cede');
  GEAR.forEach((item, i) => {
    const y = 196 + i * 66, level = G.gear[item.id];
    const maxed = level >= 3, cost = maxed ? null : item.costs[level];
    const selected = G.shopIndex === i;
    if (selected) { ctx.fillStyle = 'rgba(255,209,102,.14)';
      roundRect(ctx, 268, y - 28, 744, 58, 14); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
      roundRect(ctx, 268, y - 28, 744, 58, 14); ctx.stroke(); }
    text(ctx, `${selected ? '▶ ' : ''}${item.name}`, 292, y - 8, 20, '#fff', 'left', true);
    text(ctx, item.note, 292, y + 15, 14, '#8fb8c9');
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < level ? '#ffd166' : 'rgba(255,255,255,.2)';
      ctx.beginPath(); ctx.arc(760 + p * 26, y, 8, 0, 7); ctx.fill();
    }
    if (maxed) text(ctx, 'MAX', 986, y, 18, '#7be0a3', 'right', true);
    else {
      text(ctx, `${cost}`, 952, y, 20, G.coins >= cost ? '#ffd166' : '#ff8fa3', 'right', true);
      coinIcon(ctx, 972, y, 10);
    }
  });
  text(ctx, '↑↓ choose · ENTER buy · S or SPACE close', 640, 606, 15.5, '#8fb8c9', 'center');
}

// Quests (Q): four small promises the day makes to you.
export function drawQuestPanel(ctx, G) {
  panel(ctx, 330, 140, 620, 430, 0.96);
  text(ctx, '✦ TODAY’S QUESTS', 640, 182, 27, '#ffe9a8', 'center', true);
  QUESTS.forEach((q, i) => {
    const y = 246 + i * 72, prog = Math.min(q.goal, G.questProgress[q.kind]);
    const done = G.questsDone.has(q.id);
    text(ctx, done ? '✓' : '○', 392, y, 26, done ? '#7be0a3' : '#8fb8c9', 'center', true);
    text(ctx, q.text, 428, y - 10, 20, done ? '#7be0a3' : '#fff', 'left', true);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    roundRect(ctx, 428, y + 8, 330, 10, 5); ctx.fill();
    ctx.fillStyle = done ? '#7be0a3' : '#ffd166';
    roundRect(ctx, 428, y + 8, 330 * prog / q.goal, 10, 5); ctx.fill();
    text(ctx, `${prog}/${q.goal}`, 772, y + 13, 14.5, '#a8cede');
    text(ctx, `+${q.reward}`, 876, y, 19, '#ffd166', 'right', true);
    coinIcon(ctx, 894, y, 9);
  });
  text(ctx, 'quest coins land the moment you finish one · Q or SPACE close', 640, 540, 15, '#8fb8c9', 'center');
}

export function drawHelpPanel(ctx) {
  panel(ctx, 300, 104, 680, 500, 0.96);
  text(ctx, 'HOW TO FISH MIRRORWATER', 640, 146, 26, '#ffe9a8', 'center', true);
  const lines = [
    ['CAST', 'hold SPACE, release — power picks shallows / mid / deep'],
    ['BITE', 'nibbles lie (…); strike SPACE only on the real !'],
    ['REEL', 'hold SPACE, keep tension in the green, ease off surges'],
    ['BRACE', 'when it runs ◀ ▶, press A / D the way it runs'],
    ['SPOTS', 'keys 1–4 — each water, hour and weather favours other fish'],
    ['BAIT', 'B cycles bait — deep and rare fish want better than bread'],
    ['DAY', '06:00 to dark; earn 400 coins, or land the Sunbell Koi'],
    ['PANELS', 'L log & collection · S shop · Q quests · M mute'],
  ];
  lines.forEach(([k, v], i) => {
    const y = 198 + i * 46;
    text(ctx, k, 356, y, 17, '#ffd166', 'left', true);
    text(ctx, v, 452, y, 17, '#eaf6fb');
  });
  text(ctx, 'mouse / touch works like SPACE · H or SPACE close', 640, 578, 15, '#8fb8c9', 'center');
}

// Title over the live lake.
export function drawTitle(ctx, G, t) {
  ctx.fillStyle = 'rgba(8,34,50,.38)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 128, 700, 372, 0.93);
  text(ctx, '☀ SUNBREAK ANGLER', 640, 196, 52, '#ffe9a8', 'center', true);
  text(ctx, 'one bright day on Mirrorwater — 16 species, 4 waters, 1 legend', 640, 240, 18, '#a8cede', 'center');
  SPECIES.slice(1, 8).forEach((sp, i) => {
    drawFish(ctx, sp, 408 + i * 78, 308, 92, t * 5 + i * 1.3, 1);
  });
  const lines = [
    'Hold SPACE to cast — power picks the depth. Nibbles lie; strike on !',
    'Reel in the green, brace A/D when it runs. Earn 400 by dark.',
  ];
  lines.forEach((s, i) => text(ctx, s, 640, 372 + i * 30, 18, '#eaf6fb', 'center'));
  const pulse = 0.75 + Math.sin(t * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  PRESS SPACE TO START THE DAY', 640, 458, 24, '#7be0a3', 'center', true);
  ctx.globalAlpha = 1;
}

// Day-end summary: what the day was worth, in full.
export function drawDayEnd(ctx, G, t) {
  ctx.fillStyle = 'rgba(8,26,44,.55)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 300, 96, 680, 520, 0.97);
  const won = G.coins >= DAY_GOAL || G.met.has('sunbell');
  text(ctx, won ? '🌅 A DAY WELL FISHED' : '🌙 DARK ON MIRRORWATER', 640, 150, 34,
       won ? '#7be0a3' : '#ffe9a8', 'center', true);
  text(ctx, G.met.has('sunbell') ? 'You landed the Sunbell Koi. The lake will talk about this.'
       : G.coins >= DAY_GOAL ? `Goal met: ${G.coins} coins before dark.`
       : `${G.coins} of ${DAY_GOAL} coins — the fish keep the rest.`, 640, 192, 18, '#a8cede', 'center');
  const stats = [
    ['Fish caught', `${G.caught}`], ['Species met', `${G.met.size}/${SPECIES.length}`],
    ['Coins earned', `${G.earned}`], ['Best catch', G.best ? `${G.best.species.name}, ${G.best.cm} cm` : '—'],
    ['Quests done', `${G.questsDone.size}/${QUESTS.length}`],
    ['Longest streak', `×${G.bestStreak}`],
  ];
  stats.forEach(([k, v], i) => {
    const x = 420 + (i % 2) * 330, y = 252 + Math.floor(i / 2) * 64;
    text(ctx, k, x, y - 12, 14.5, '#8fb8c9', 'center');
    text(ctx, v, x, y + 14, 23, '#fff', 'center', true);
  });
  if (G.best) drawFish(ctx, G.best.species, 640, 478, 240, t * 5, 1);
  text(ctx, 'SPACE — fish another day', 640, 576, 20, '#7be0a3', 'center', true);
}

// Floating "+92" style announcements over the water.
export function drawFloaters(ctx, G, dt) {
  G.floaters = G.floaters.filter(f => (f.life -= dt) > 0);
  for (const f of G.floaters) {
    f.y -= 34 * dt;
    ctx.globalAlpha = Math.min(1, f.life);
    text(ctx, f.text, f.x, f.y, f.size || 24, f.color || '#ffd166', 'center', true);
    ctx.globalAlpha = 1;
  }
}
