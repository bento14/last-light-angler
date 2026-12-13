// hud-and-panels.js — everything the player reads: the day clock, coins and
// catch count, spot tabs, the tension meter, the catch log, the shop and
// the catch card. Panels sit at the edges; the water stays the star.
import { SPOTS, SPECIES, BAITS, GEAR, DAY_GOAL_COINS, rarityColor } from './species-and-spots.js';
import { drawFish } from './fish-art.js';
import { W, H } from './lake-scene.js';

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = 'rgba(10,26,38,0.88)';
  ctx.strokeStyle = 'rgba(160,210,230,0.45)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}
export function text(ctx, str, x, y, size, color = '#f4f8f4', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
export const clockLabel = (hour) => {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export function drawHud(ctx, s, t) {
  panel(ctx, 14, 12, 560, 58);
  text(ctx, 'LAST LIGHT ANGLER', 30, 32, 21, '#ffe9a3');
  text(ctx, 'one dusk at Mirrorwater', 30, 54, 13, '#a8c8d8', 'left', 500);
  // day clock arc
  const cx = 330, cy = 52;
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, 30, Math.PI, 0); ctx.stroke();
  const f = Math.min(1, Math.max(0, (s.hour - 6) / 16));
  ctx.strokeStyle = '#f2c94c';
  ctx.beginPath(); ctx.arc(cx, cy, 30, Math.PI, Math.PI + f * Math.PI); ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(cx + Math.cos(Math.PI + f * Math.PI) * 30, cy + Math.sin(Math.PI + f * Math.PI) * 30, 6, 0, 7); ctx.fill();
  text(ctx, clockLabel(s.hour), cx, cy + 12, 15, '#ffffff', 'center');
  text(ctx, `🪙 ${s.coins}`, 400, 32, 20, '#ffd968');
  text(ctx, `goal ${DAY_GOAL_COINS}`, 400, 54, 12, '#a8c8d8', 'left', 500);
  text(ctx, `🎣 ${s.catches.length} caught`, 478, 32, 17, '#ffffff');
  text(ctx, `${s.collection.size}/12 species`, 478, 54, 12, '#a8c8d8', 'left', 500);
  // goal progress
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(14, 76, 560, 8, 4); ctx.fill();
  ctx.fillStyle = '#7fd4a8';
  ctx.beginPath(); ctx.roundRect(14, 76, 560 * Math.min(1, s.earned / DAY_GOAL_COINS), 8, 4); ctx.fill();

  // spot tabs, top right
  SPOTS.forEach((sp, i) => {
    const x = 612 + i * 218;
    ctx.fillStyle = i === s.spotIdx ? 'rgba(24,70,84,0.95)' : 'rgba(10,26,38,0.72)';
    ctx.strokeStyle = i === s.spotIdx ? sp.accent : 'rgba(160,210,230,0.35)';
    ctx.lineWidth = i === s.spotIdx ? 2.6 : 1.4;
    ctx.beginPath(); ctx.roundRect(x, 12, 208, 58, 12); ctx.fill(); ctx.stroke();
    text(ctx, `${sp.key}  ${sp.name}`, x + 14, 32, 16, i === s.spotIdx ? '#ffffff' : '#c8dde8');
    text(ctx, i === s.spotIdx ? 'fishing here' : 'press ' + sp.key, x + 14, 54, 12, sp.accent, 'left', 600);
  });
  // bait + keys, bottom left
  panel(ctx, 14, H - 64, 560, 50);
  text(ctx, `Bait: ${BAITS[s.baitIdx].name}  (B to change)`, 28, H - 48, 15, '#ffe9a3');
  text(ctx, 'SPACE cast / hook / reel   ·   L log   ·   S shop   ·   1-3 spot', 28, H - 27, 13, '#a8c8d8', 'left', 500);
}

export function drawPrompt(ctx, s, t) {
  if (!s.prompt) return;
  const w = Math.max(340, s.prompt.length * 11.5);
  panel(ctx, W / 2 - w / 2, 96, w, 46, 23);
  text(ctx, s.prompt, W / 2, 120, 20, '#ffffff', 'center');
}

export function drawPowerMeter(ctx, s) {
  const x = 330, y = 470, w = 420, h = 26;
  panel(ctx, x - 16, y - 44, w + 32, 96);
  text(ctx, 'CAST POWER — release SPACE!', x + w / 2, y - 24, 17, '#ffe9a3', 'center');
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#7fd4a8'); g.addColorStop(0.62, '#f2c94c'); g.addColorStop(1, '#e2574c');
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(x, y, w * s.power, h, 8); ctx.fill();
  // depth zones: where this power lands
  const zone = s.power < 0.38 ? 'SHALLOW — small, quick fish'
    : s.power < 0.72 ? 'MID-WATER — the good hunters' : 'DEEP — big, rare, stubborn';
  text(ctx, zone, x + w / 2, y + h + 18, 15, '#c8dde8', 'center', 600);
}

export function drawTensionMeter(ctx, s, t) {
  const x = 360, y = 606, w = 560, h = 30;
  panel(ctx, x - 18, y - 52, w + 36, 118);
  const surge = s.hooked && s.hooked.surging;
  text(ctx, surge ? '⚠ IT SURGES — RELEASE SPACE!' : 'HOLD SPACE to reel · ease off in the red',
    x + w / 2, y - 30, 18, surge ? '#ff9a7a' : '#ffe9a3', 'center');
  // zones: slack | safe (green) | danger
  const safeLo = 0.22, safeHi = 0.55 + s.gear.line * 0.07;
  ctx.fillStyle = '#3a6ea8'; ctx.fillRect(x, y, w * safeLo, h);
  ctx.fillStyle = '#43b581'; ctx.fillRect(x + w * safeLo, y, w * (safeHi - safeLo), h);
  ctx.fillStyle = '#e2574c'; ctx.fillRect(x + w * safeHi, y, w * (1 - safeHi), h);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
  text(ctx, 'SLACK', x + w * safeLo / 2, y + h / 2, 12, '#dbeeff', 'center');
  text(ctx, 'SAFE TENSION', x + w * (safeLo + safeHi) / 2, y + h / 2, 13, '#eafff2', 'center');
  text(ctx, 'SNAP!', x + w * (safeHi + 1) / 2, y + h / 2, 12, '#ffe3de', 'center');
  const nx = x + w * Math.min(1, s.tension);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 8, y - 20); ctx.lineTo(nx + 8, y - 20);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, y - 4, 4, h + 8);
  // fish stamina / distance bar
  text(ctx, 'FISH', x, y + h + 20, 13, '#a8c8d8');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x + 52, y + h + 12, w - 52, 14, 7); ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.roundRect(x + 52, y + h + 12, (w - 52) * (1 - s.reelProgress), 14, 7); ctx.fill();
}

export function drawLogPanel(ctx, s, t, compact = false) {
  const x = compact ? 930 : 700, y = compact ? 96 : 96, w = 336;
  const rows = compact ? 5 : 8;
  panel(ctx, x, y, w, 92 + rows * 34);
  text(ctx, '📖 CATCH LOG', x + 18, y + 26, 19, '#ffe9a3');
  text(ctx, `${s.catches.length} fish · 🪙 ${s.earned} earned`, x + 18, y + 52, 14, '#a8c8d8', 'left', 600);
  const recent = s.catches.slice(-rows).reverse();
  if (!recent.length) text(ctx, 'Nothing yet. The lake is waiting.', x + 18, y + 92, 14, '#c8dde8', 'left', 500);
  recent.forEach((c, i) => {
    const ry = y + 86 + i * 34;
    drawFish(ctx, c.sp, x + 44, ry, 62, false, t, { phase: i });
    text(ctx, c.sp.name, x + 88, ry - 8, 15, rarityColor(c.sp.rarity));
    text(ctx, `${c.cm} cm · ${clockLabel(c.hour)} · ${SPOTS[c.spot].name}`, x + 88, ry + 11, 12, '#a8c8d8', 'left', 500);
    text(ctx, `+${c.value}🪙`, x + w - 16, ry, 15, '#ffd968', 'right');
  });
}

export function drawCollection(ctx, s, t) {
  const x = 330, y = 452, w = 620;
  panel(ctx, x, y, w, 196);
  text(ctx, `SPECIES COLLECTION  ${s.collection.size}/12`, x + 20, y + 26, 17, '#ffe9a3');
  SPECIES.forEach((sp, i) => {
    const cx = x + 58 + (i % 6) * 100, cy = y + 78 + Math.floor(i / 6) * 72;
    const got = s.collection.has(sp.id);
    if (got) drawFish(ctx, sp, cx, cy, 76, false, t, { phase: i * 1.7 });
    else drawFish(ctx, sp, cx, cy, 76, false, t, { silhouette: true, alpha: 0.5, phase: i });
    text(ctx, got ? sp.name.split(' ').slice(-1)[0] : '???', cx, cy + 30, 11,
      got ? rarityColor(sp.rarity) : '#7d97a8', 'center', 600);
  });
}

export function drawCatchCard(ctx, s, t) {
  const c = s.lastCatch; if (!c) return;
  const x = 340, y = 108, w = 600, h = 330;
  panel(ctx, x, y, w, h, 20);
  ctx.strokeStyle = rarityColor(c.sp.rarity); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.stroke();
  text(ctx, c.isNew ? '★ NEW SPECIES! ★' : 'CAUGHT!', x + w / 2, y + 36, 26,
    c.isNew ? '#ffd968' : '#ffffff', 'center');
  // splash ring behind the fish
  ctx.strokeStyle = 'rgba(160,220,240,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 168, 190, 34, 0, 0, 7); ctx.stroke();
  drawFish(ctx, c.sp, x + w / 2, y + 150, Math.min(360, 150 + c.cm * 2.2), false, t, { thrash: true });
  text(ctx, c.sp.name, x + w / 2, y + 228, 34, rarityColor(c.sp.rarity), 'center');
  text(ctx, `${c.cm} cm · ${c.kg} kg · ${c.sp.rarity.toUpperCase()} · +${c.value} 🪙`,
    x + w / 2, y + 262, 19, '#ffffff', 'center');
  text(ctx, `“${c.sp.note}”`, x + w / 2, y + 292, 15, '#a8c8d8', 'center', 500);
  text(ctx, 'SPACE to cast again', x + w / 2, y + h - 18, 14, '#ffe9a3', 'center', 600);
}

export function drawShop(ctx, s, t) {
  const x = 356, y = 92, w = 568, h = 520;
  panel(ctx, x, y, w, h, 18);
  text(ctx, '🛖 THE DOCK SHOP', x + 24, y + 34, 24, '#ffe9a3');
  text(ctx, `🪙 ${s.coins}`, x + w - 24, y + 34, 22, '#ffd968', 'right');
  text(ctx, 'Gear changes the cast, the fight and the night. Keys 1-4 buy, S closes.',
    x + 24, y + 64, 13.5, '#a8c8d8', 'left', 500);
  GEAR.forEach((g, i) => {
    const ry = y + 104 + i * 82, lvl = s.gear[g.id];
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.roundRect(x + 18, ry - 32, w - 36, 72, 12); ctx.fill();
    text(ctx, `${i + 1}. ${g.name}: ${g.levels[lvl]}`, x + 34, ry - 12, 18, '#ffffff');
    text(ctx, g.blurb, x + 34, ry + 14, 13, '#a8c8d8', 'left', 500);
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = p <= lvl ? '#7fd4a8' : 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(x + w - 150 + p * 22, ry - 12, 7, 0, 7); ctx.fill();
    }
    if (lvl < 3) {
      const cost = g.costs[lvl + 1];
      text(ctx, `→ ${g.levels[lvl + 1]}`, x + w - 34, ry + 14, 14, '#c8dde8', 'right', 600);
      text(ctx, `${cost} 🪙`, x + w - 34, ry - 12, 17, s.coins >= cost ? '#ffd968' : '#e2574c', 'right');
    } else text(ctx, 'MAX', x + w - 34, ry - 12, 16, '#7fd4a8', 'right');
  });
  const by = y + 104 + 4 * 82;
  text(ctx, `Bait (B): ${BAITS.map((b, i) => (i === s.baitIdx ? '▶' : '') + b.name).join('   ')}`,
    x + 24, by + 6, 15, '#ffe9a3');
  text(ctx, BAITS[s.baitIdx].blurb, x + 24, by + 30, 13, '#a8c8d8', 'left', 500);
}

export function drawTitle(ctx, s, t) {
  ctx.fillStyle = 'rgba(8,20,34,0.45)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 120, 700, 400, 22);
  text(ctx, 'LAST LIGHT ANGLER', W / 2, 186, 52, '#ffe9a3', 'center');
  text(ctx, 'One dusk at Mirrorwater. Earn 300 🪙 before dark —', W / 2, 232, 19, '#ffffff', 'center', 600);
  text(ctx, 'or land the legendary Moonbell Koi.', W / 2, 260, 19, '#ffffff', 'center', 600);
  const lines = [
    'HOLD + RELEASE SPACE — cast (power = depth zone)',
    'Wait for the real bite (!), not the nibbles — SPACE to hook',
    'HOLD SPACE to reel, keep tension in the GREEN,',
    'RELEASE when it surges or the line snaps',
    '1/2/3 spots · B bait · L log · S shop — spots & hours matter',
  ];
  lines.forEach((l, i) => text(ctx, l, W / 2, 312 + i * 32, 17, '#c8dde8', 'center', 600));
  if (Math.sin(t * 3) > -0.2) text(ctx, '▶  PRESS SPACE TO FISH', W / 2, 486, 24, '#7fd4a8', 'center');
}

export function drawDayEnd(ctx, s, t) {
  ctx.fillStyle = 'rgba(6,12,28,0.62)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 300, 96, 680, 500, 22);
  const won = s.earned >= DAY_GOAL_COINS || s.collection.has('moonbell');
  text(ctx, won ? '🌙 A DAY WORTH TELLING' : '🌙 DARKNESS FALLS', W / 2, 150, 36, '#ffe9a3', 'center');
  text(ctx, won ? 'The dock shop pays out and the village hears of it.'
    : 'The lake keeps its secrets tonight. Tomorrow, again.',
    W / 2, 190, 16, '#c8dde8', 'center', 600);
  const best = s.catches.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
  const rows = [
    ['Fish caught', `${s.catches.length}`],
    ['Species found', `${s.collection.size} / 12`],
    ['Coins earned', `🪙 ${s.earned}  (goal ${DAY_GOAL_COINS})`],
    ['Best catch', best ? `${best.sp.name} · ${best.cm} cm · +${best.value} 🪙` : '—'],
    ['Moonbell Koi', s.collection.has('moonbell') ? '★ LANDED ★' : 'still a legend'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 380, 248 + i * 44, 18, '#a8c8d8');
    text(ctx, v, 900, 248 + i * 44, 18, '#ffffff', 'right');
  });
  if (best) drawFish(ctx, best.sp, W / 2, 500, 240, false, t, {});
  text(ctx, 'SPACE — fish another day', W / 2, 566, 19, '#7fd4a8', 'center');
}
