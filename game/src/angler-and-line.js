// Sunbreak Angler — the fisher on the dock, the bending rod, the line,
// the bobber, and every splash the lake throws back.

import { SURFACE_Y } from './lake-scene.js';

export const DOCK = { x: 118, y: 300, tipX: 300, tipY: 196 };

export function drawDock(ctx, G, t) {
  // posts into the water, planks, a bucket and the lantern post
  ctx.fillStyle = '#6e4a2a';
  for (const x of [36, 128, 224]) ctx.fillRect(x, DOCK.y, 15, 128);
  ctx.fillStyle = '#8a5f36'; ctx.fillRect(0, DOCK.y - 12, 308, 15);
  ctx.fillStyle = '#75502e';
  for (let x = 6; x < 308; x += 42) ctx.fillRect(x, DOCK.y - 12, 3, 15);
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
  for (const x of [43, 135, 231]) {
    ctx.beginPath(); ctx.ellipse(x, SURFACE_Y + 12, 24 + Math.sin(t * 2 + x) * 4, 5, 0, 0, 7); ctx.stroke();
  }
  // creel bucket with the day's catch peeking out
  ctx.fillStyle = '#b07a3f';
  ctx.beginPath(); ctx.moveTo(196, DOCK.y - 12); ctx.lineTo(204, DOCK.y - 52);
  ctx.lineTo(252, DOCK.y - 52); ctx.lineTo(260, DOCK.y - 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7c5225'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(228, DOCK.y - 52, 24, Math.PI, 0); ctx.stroke();
  if (G.caught > 0) {
    ctx.fillStyle = '#f2a541';
    ctx.beginPath(); ctx.moveTo(216, DOCK.y - 52); ctx.lineTo(228, DOCK.y - 76);
    ctx.lineTo(240, DOCK.y - 52); ctx.closePath(); ctx.fill();
  }
  // lantern post — lit as dusk comes on (brighter with the gear)
  ctx.fillStyle = '#5a3d26'; ctx.fillRect(282, 196, 8, DOCK.y - 196);
  const lit = G.hour > 17.4 || G.gear.lantern > 0;
  if (lit) {
    const glow = ctx.createRadialGradient(286, 186, 4, 286, 186, 90 + G.gear.lantern * 26);
    glow.addColorStop(0, 'rgba(255,205,110,.75)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(180, 80, 220, 220);
  }
  ctx.fillStyle = lit ? '#ffd166' : '#cfe3ea';
  ctx.fillRect(274, 172, 24, 28);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3; ctx.strokeRect(274, 172, 24, 28);
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.moveTo(268, 172); ctx.lineTo(286, 156); ctx.lineTo(304, 172);
  ctx.closePath(); ctx.fill();
}

// rodBend 0..1 pulls the tip toward the fish; lean shifts the angler's weight.
export function rodTip(G) {
  const bend = G.rodBend || 0;
  return { x: DOCK.tipX - bend * 26, y: DOCK.tipY + bend * 52 };
}

export function drawAngler(ctx, G, t) {
  const lean = (G.lean || 0) * 9, bob = Math.sin(t * 1.8) * 1.6;
  const hipX = 150 + lean, hipY = 252 + bob;
  ctx.lineCap = 'round';
  // legs, seated on the dock edge
  ctx.strokeStyle = '#2e4a6b'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + 34, hipY + 16);
  ctx.lineTo(hipX + 36, DOCK.y + 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX - 6, hipY + 4); ctx.lineTo(hipX + 22, hipY + 24);
  ctx.lineTo(hipX + 20, DOCK.y + 30); ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(hipX + 28, DOCK.y + 22, 22, 9); ctx.fillRect(hipX + 12, DOCK.y + 26, 22, 9);
  // torso in a rust-red jacket
  ctx.strokeStyle = '#d95d39'; ctx.lineWidth = 27;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + 12 + lean, hipY - 46); ctx.stroke();
  // head + straw hat
  const headX = hipX + 17 + lean, headY = hipY - 66;
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(headX, headY, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9b949';
  ctx.beginPath(); ctx.ellipse(headX, headY - 9, 27, 7, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(headX, headY - 11, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b3541e'; ctx.fillRect(headX - 15, headY - 14, 30, 5);
  // arms to the rod grip
  const gripX = hipX + 52 + lean, gripY = hipY - 30;
  ctx.strokeStyle = '#d95d39'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(hipX + 12 + lean, hipY - 42); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 10 + lean, hipY - 36); ctx.lineTo(gripX - 16, gripY + 9); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(gripX, gripY, 7, 0, 7); ctx.fill();
  // the rod itself, bending under load
  const tip = rodTip(G);
  ctx.strokeStyle = '#5a3d26'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(gripX - 22, gripY + 13);
  ctx.quadraticCurveTo((gripX + tip.x) / 2 + 16, (gripY + tip.y) / 2 - 34, tip.x, tip.y);
  ctx.stroke();
  // reel drum
  ctx.fillStyle = '#8a93a0';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 13, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4a5560'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 13, 8, 0, 7); ctx.stroke();
  return tip;
}

// Line from rod tip to a point in the water, sagging with slack, taut under load.
export function drawLine(ctx, tip, x, y, taut) {
  ctx.strokeStyle = taut ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.75)';
  ctx.lineWidth = taut ? 2.4 : 1.8;
  const sag = taut ? 6 : Math.max(18, (x - tip.x) * 0.16);
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + x) / 2, Math.max(tip.y, y) + sag - 30, x, y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dip) {
  ctx.save(); ctx.translate(x, y + dip);
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, -20); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -22, 4, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 5, 20 + dip * 2, 4.5, 0, 0, 7); ctx.stroke();
}

// Splash particles: {x, y, vx, vy, life} — spawned by bites, leaps and landings.
export function spawnSplash(G, x, y, count, power = 1) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
    const v = (90 + Math.random() * 190) * power;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
                       life: 0.55 + Math.random() * 0.5, r: 2 + Math.random() * 3.4 });
  }
}
export function drawParticles(ctx, G, dt) {
  ctx.fillStyle = 'rgba(240,250,255,.92)';
  G.particles = G.particles.filter(p => (p.life -= dt) > 0);
  for (const p of G.particles) {
    p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  // expanding ripple rings: {x, y, r, life}
  G.ripples = G.ripples.filter(r => (r.life -= dt) > 0);
  for (const r of G.ripples) {
    r.r += 46 * dt;
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.life) * 0.7})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, 7); ctx.stroke();
  }
}
export function addRipple(G, x, y) { G.ripples.push({ x, y, r: 8, life: 0.9 }); }
