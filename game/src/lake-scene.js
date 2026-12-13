// lake-scene.js — Mirrorwater itself: sky that runs dawn to night, the
// dock and angler, and the cut-away water so you can READ the fish below
// (shadows circling your bobber are information, not decoration).
import { drawFish } from './fish-art.js';

export const W = 1280, H = 720, SURFACE = 300;

const SKY = [ // [hour, top, horizon, sun/moon glow]
  [6, '#7fb2d9', '#f7d9a8'], [9, '#5ea9dd', '#cfeef7'],
  [13, '#4a9fd8', '#d8f2f2'], [17, '#6a8fc7', '#f2c98a'],
  [19, '#4a4a7d', '#f08a4b'], [20.5, '#23264d', '#8a5a7d'],
  [22, '#10142e', '#2a3054'],
];
export function skyAt(hour) {
  for (let i = 1; i < SKY.length; i++) {
    if (hour <= SKY[i][0]) {
      const [h0, t0, b0] = SKY[i - 1], [h1, t1, b1] = SKY[i];
      const f = (hour - h0) / (h1 - h0);
      return [mix(t0, t1, f), mix(b0, b1, f)];
    }
  }
  return [SKY.at(-1)[1], SKY.at(-1)[2]];
}
function mix(a, b, f) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * f)).join(',')})`;
}
export const isNight = (hour) => hour >= 19.6;

export function drawScene(ctx, s, t) {
  const [top, horizon] = skyAt(s.hour);
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE);
  g.addColorStop(0, top); g.addColorStop(1, horizon);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, SURFACE);

  // sun arc / moon
  const dayF = Math.min(1, Math.max(0, (s.hour - 6) / 13.5));
  const sunX = 180 + dayF * 920, sunY = SURFACE - 40 - Math.sin(dayF * Math.PI) * 190;
  if (s.hour < 19.8) {
    const rg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 120);
    rg.addColorStop(0, 'rgba(255,240,190,0.95)'); rg.addColorStop(0.25, 'rgba(255,214,130,0.55)');
    rg.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(sunX, sunY, 120, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#f4f0dc'; ctx.beginPath(); ctx.arc(1080, 84, 24, 0, 7); ctx.fill();
    ctx.fillStyle = top; ctx.beginPath(); ctx.arc(1092, 76, 20, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % W, sy = (i * 97) % 220;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.5 + i));
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + t * (4 + i)) % (W + 260)) - 130, cy = 46 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [12, -12, 24]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill();
    }
  }
  // far hills + pine shore
  ctx.fillStyle = 'rgba(38,74,84,0.55)';
  ctx.beginPath(); ctx.moveTo(0, SURFACE);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, SURFACE - 66 - Math.sin(x * 0.008 + 2) * 34 - (x % 240 === 0 ? 22 : 0));
  ctx.lineTo(W, SURFACE); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(24,54,48,0.9)';
  for (let i = 0; i < 26; i++) {
    const px = 30 + i * 50 + (i % 3) * 9, ph = 44 + (i * 29) % 40;
    if (px < 330) continue; // keep the dock clear
    ctx.beginPath();
    ctx.moveTo(px, SURFACE - ph); ctx.lineTo(px - 13, SURFACE); ctx.lineTo(px + 13, SURFACE);
    ctx.closePath(); ctx.fill();
  }

  // water body (cut-away)
  const spot = s.spot;
  const wg = ctx.createLinearGradient(0, SURFACE, 0, H);
  wg.addColorStop(0, spot.water[0]); wg.addColorStop(1, spot.water[1]);
  ctx.fillStyle = wg; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // light rays
  ctx.save(); ctx.globalAlpha = isNight(s.hour) ? 0.05 : 0.13;
  ctx.fillStyle = '#fff8d8';
  for (let i = 0; i < 6; i++) {
    const rx = 380 + i * 150 + Math.sin(t * 0.4 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE); ctx.lineTo(rx + 46, SURFACE);
    ctx.lineTo(rx + 130, H); ctx.lineTo(rx + 40, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  drawLakebed(ctx, s, t);
  // ambient fish silhouettes drifting at their depths
  for (const a of s.ambient) {
    drawFish(ctx, a.sp, a.x, a.y, a.len, a.dir < 0, t, { silhouette: !a.colored, alpha: 0.4, phase: a.phase });
  }
  // surface sparkle line
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.045 + t * 2.2) * 2.2;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 211 + Math.sin(t + i) * 8) % W;
    ctx.fillRect(sx, SURFACE + 6 + (i * 37) % 60, 14 + (i % 4) * 7, 2);
  }
  drawDockAndAngler(ctx, s, t);
}

function drawLakebed(ctx, s, t) {
  // sandy bed with stones
  ctx.fillStyle = 'rgba(16,42,52,0.85)';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, H - 26 - Math.sin(x * 0.01) * 12);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,140,140,0.5)';
  for (let i = 0; i < 22; i++) {
    const sx = (i * 149) % W, sy = H - 18 - (i * 31) % 26;
    ctx.beginPath(); ctx.ellipse(sx, sy, 16 + (i % 4) * 7, 7, 0, 0, 7); ctx.fill();
  }
  if (s.spotIdx === 0) { // reeds + lily pads
    ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const rx = 360 + i * 58 + (i % 3) * 12;
      ctx.beginPath(); ctx.moveTo(rx, H - 30);
      ctx.quadraticCurveTo(rx + Math.sin(t + i) * 8, SURFACE + 120, rx + Math.sin(t * 1.3 + i) * 12, SURFACE - 26 - (i % 4) * 14);
      ctx.stroke();
      ctx.fillStyle = '#7a4a2e';
      ctx.fillRect(rx - 4 + Math.sin(t * 1.3 + i) * 12, SURFACE - 52 - (i % 4) * 14, 8, 26);
    }
    ctx.fillStyle = '#3f9a5f';
    for (const [lx, lr] of [[520, 34], [760, 26], [1020, 38], [1180, 24]]) {
      ctx.beginPath(); ctx.ellipse(lx, SURFACE + 4, lr, 8, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#f2a7c3';
    ctx.beginPath(); ctx.arc(1020, SURFACE - 6, 9, 0, 7); ctx.fill();
  } else if (s.spotIdx === 1) { // the sunken arch
    ctx.strokeStyle = 'rgba(90,110,118,0.95)'; ctx.lineWidth = 44;
    ctx.beginPath(); ctx.arc(820, H - 30, 250, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,80,88,0.9)'; ctx.lineWidth = 44;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(820 + Math.cos(a) * 228, H - 30 + Math.sin(a) * 228);
      ctx.lineTo(820 + Math.cos(a) * 272, H - 30 + Math.sin(a) * 272);
      ctx.lineWidth = 5; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(70,130,90,0.8)';
    for (let i = 0; i < 12; i++) {
      const a = Math.PI + (i / 11) * Math.PI;
      ctx.beginPath();
      ctx.arc(820 + Math.cos(a) * 262, H - 30 + Math.sin(a) * 262, 12, 0, 7); ctx.fill();
    }
  } else { // deep bell pool: a drowned bell + rock spires
    ctx.fillStyle = 'rgba(30,48,66,0.95)';
    for (const [rx, rh] of [[480, 190], [1120, 240], [1240, 160]]) {
      ctx.beginPath();
      ctx.moveTo(rx - 56, H); ctx.lineTo(rx, H - rh); ctx.lineTo(rx + 56, H);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#8a6d3b';
    ctx.beginPath();
    ctx.moveTo(760, H - 26); ctx.quadraticCurveTo(756, H - 120, 800, H - 138);
    ctx.quadraticCurveTo(844, H - 120, 840, H - 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6d5527'; ctx.fillRect(748, H - 34, 104, 12);
    ctx.fillStyle = '#c9a7eb';
    for (let i = 0; i < 9; i++) { // glowing anemones
      const ax = 420 + i * 96, ay = H - 40 - (i % 3) * 16;
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 2 + i * 2);
      ctx.beginPath(); ctx.arc(ax, ay, 6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // rising bubbles
  ctx.strokeStyle = 'rgba(220,245,255,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 16; i++) {
    const bx = (i * 173 + 60) % W;
    const by = H - 40 - ((t * (14 + i % 5 * 4) + i * 67) % 340);
    ctx.beginPath(); ctx.arc(bx + Math.sin(t * 2 + i) * 5, by, 2.5 + (i % 3), 0, 7); ctx.stroke();
  }
}

export function rodTip(s) {
  const bend = s.rodBend || 0;
  return { x: 268 + bend * 46, y: 196 + bend * 58 };
}

function drawDockAndAngler(ctx, s, t) {
  // dock planks + posts
  ctx.fillStyle = '#6d4a2e';
  ctx.fillRect(0, SURFACE - 14, 300, 14);
  ctx.fillStyle = '#855c39';
  for (let x = 6; x < 296; x += 42) ctx.fillRect(x, SURFACE - 14, 36, 5);
  ctx.fillStyle = '#54381f';
  for (const px of [36, 150, 262]) ctx.fillRect(px, SURFACE, 14, 120);
  // creel bucket + lantern post
  ctx.fillStyle = '#a8763e';
  ctx.beginPath(); ctx.moveTo(196, SURFACE - 14); ctx.lineTo(204, SURFACE - 52);
  ctx.lineTo(240, SURFACE - 52); ctx.lineTo(248, SURFACE - 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d5626'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(222, SURFACE - 52, 20, Math.PI, 0); ctx.stroke();
  if ((s.gear.lantern > 0 && s.hour >= 17.2) || isNight(s.hour)) {
    ctx.fillStyle = '#3a2c1c'; ctx.fillRect(282, SURFACE - 96, 6, 82);
    const fl = 0.9 + Math.sin(t * 7) * 0.1;
    const rg = ctx.createRadialGradient(285, SURFACE - 104, 2, 285, SURFACE - 104, 90 * fl);
    rg.addColorStop(0, 'rgba(255,214,130,0.9)'); rg.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(285, SURFACE - 104, 90 * fl, 0, 7); ctx.fill();
    ctx.fillStyle = '#f7c948'; ctx.fillRect(274, SURFACE - 118, 22, 28);
    ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 3; ctx.strokeRect(274, SURFACE - 118, 22, 28);
  }
  // angler: seated, hat, coat — simple readable silhouette with warm colours
  const ax = 168, ay = SURFACE - 14, bob = Math.sin(t * 1.6) * 1.5;
  ctx.strokeStyle = '#31456b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 34); ctx.lineTo(ax + 34, ay - 30); ctx.lineTo(ax + 38, ay - 2); ctx.stroke(); // leg
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 34); ctx.lineTo(ax + 22, ay - 26); ctx.lineTo(ax + 24, ay - 2); ctx.stroke();
  ctx.fillStyle = '#c2543a'; // coat
  ctx.beginPath();
  ctx.moveTo(ax - 20, ay - 30); ctx.quadraticCurveTo(ax - 24, ay - 84 + bob, ax - 2, ay - 92 + bob);
  ctx.quadraticCurveTo(ax + 20, ay - 84 + bob, ax + 18, ay - 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b'; // head
  ctx.beginPath(); ctx.arc(ax + 2, ay - 104 + bob, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8b64c'; // straw hat
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 114 + bob, 27, 7, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 2, ay - 114 + bob, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b85c22'; ctx.fillRect(ax - 13, ay - 118 + bob, 30, 5);
  // arms to rod grip
  const tip = rodTip(s);
  ctx.strokeStyle = '#c2543a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax + 12, ay - 78 + bob); ctx.lineTo(ax + 48, ay - 66 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 10, ay - 68 + bob); ctx.lineTo(ax + 62, ay - 78 + bob); ctx.stroke();
  // rod, bending with tension
  ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ax + 40, ay - 62 + bob);
  ctx.quadraticCurveTo(ax + 150, ay - 118 + (s.rodBend || 0) * 30, tip.x, tip.y + bob * 0.4);
  ctx.stroke();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath(); ctx.arc(ax + 56, ay - 72 + bob, 8, 0, 7); ctx.fill(); // reel
}

export function drawLineAndBobber(ctx, s, t) {
  const tip = rodTip(s);
  if (!s.bobber) return;
  const b = s.bobber;
  const sag = s.mode === 'reeling' ? 4 : 46;
  ctx.strokeStyle = s.tension > 0.85 ? 'rgba(255,120,90,0.95)' : 'rgba(245,250,255,0.9)';
  ctx.lineWidth = s.mode === 'reeling' ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
  ctx.stroke();
  if (s.hooked) { // line continues down to the fish
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(s.hooked.x, s.hooked.y); ctx.stroke();
  } else if (s.mode === 'waiting' || s.mode === 'bite') {
    ctx.strokeStyle = 'rgba(245,250,255,0.55)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + 4, b.y + 52); ctx.stroke();
    ctx.fillStyle = '#f2c94c'; // the bait, glinting
    ctx.beginPath(); ctx.arc(b.x + 4, b.y + 56, 5 + Math.sin(t * 6) * 1.2, 0, 7); ctx.fill();
  }
  // bobber
  const dip = s.mode === 'bite' ? 9 : s.mode === 'waiting' ? Math.sin(t * 3) * 2.5 : 0;
  ctx.fillStyle = '#e23b3b';
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, 0, 7); ctx.stroke();
  // ripple rings
  for (let i = 0; i < 3; i++) {
    const r = ((t * 26 + i * 22) % 66) + 8;
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - r / 74)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(b.x, SURFACE + 3, r, r * 0.22, 0, 0, 7); ctx.stroke();
  }
}
