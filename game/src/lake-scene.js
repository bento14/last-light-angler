// Sunbreak Angler — Mirrorwater itself: sky by the hour, mountains, pines,
// the four spots' props, animated water and the world under the surface.

export const SURFACE_Y = 318;

// Sky palettes keyed by hour: dawn, morning, noon, golden, dusk.
const SKIES = [
  { at: 6,  top:'#7fb2d9', mid:'#f6c177', low:'#ffe3ae', sun:'#fff3c4', sunY:250 },
  { at: 9,  top:'#5fb6dd', mid:'#a8ddf0', low:'#eaf7e8', sun:'#fff8d6', sunY:130 },
  { at: 13, top:'#4aa8d8', mid:'#9fd9ee', low:'#e6f6ef', sun:'#ffffff', sunY:86 },
  { at: 17, top:'#6a9fd0', mid:'#f2b880', low:'#ffd9a0', sun:'#ffe9a8', sunY:210 },
  { at: 20, top:'#3c4a7d', mid:'#c96f4a', low:'#ffb37c', sun:'#ffcf87', sunY:292 },
];

function lerp(a, b, t) { return a + (b - a) * t; }
function mixHex(h1, h2, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const [a, b] = [p(h1), p(h2)];
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}
export function skyAt(hour) {
  let i = 0;
  while (i < SKIES.length - 2 && hour > SKIES[i + 1].at) i++;
  const a = SKIES[i], b = SKIES[i + 1];
  const t = Math.max(0, Math.min(1, (hour - a.at) / (b.at - a.at)));
  return { top: mixHex(a.top, b.top, t), mid: mixHex(a.mid, b.mid, t),
           low: mixHex(a.low, b.low, t), sun: mixHex(a.sun, b.sun, t),
           sunY: lerp(a.sunY, b.sunY, t) };
}

function ridge(ctx, baseY, amp, color, seed) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= 1280; x += 64) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp
                  - Math.sin(x * 0.011 + seed * 2) * amp * 0.3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1280, SURFACE_Y); ctx.closePath(); ctx.fill();
}

function pine(ctx, x, baseY, h, color) {
  ctx.fillStyle = '#5a3d26'; ctx.fillRect(x - 2, baseY - h * 0.16, 4, h * 0.16);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), y = baseY - h * (0.12 + i * 0.27);
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - h * 0.42);
    ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
  }
}

function cloud(ctx, x, y, s, alpha) {
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  for (const [dx, dy, r] of [[0,0,34],[36,6,26],[-38,8,24],[12,-14,26]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
  }
}

export function drawSky(ctx, G, t) {
  const sky = skyAt(G.hour);
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  g.addColorStop(0, sky.top); g.addColorStop(0.62, sky.mid); g.addColorStop(1, sky.low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, SURFACE_Y);
  // sun with a soft halo, travelling the day
  const sunX = 240 + (G.hour - 6) / 14 * 800;
  const halo = ctx.createRadialGradient(sunX, sky.sunY, 8, sunX, sky.sunY, 150);
  halo.addColorStop(0, 'rgba(255,244,190,.85)'); halo.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 160, sky.sunY - 160, 320, 320);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sky.sunY, 34, 0, 7); ctx.fill();
  cloud(ctx, (t * 9) % 1500 - 120, 74, 1, 0.85);
  cloud(ctx, (t * 6 + 620) % 1500 - 120, 128, 0.75, 0.7);
  cloud(ctx, (t * 12 + 1050) % 1500 - 120, 52, 0.6, 0.6);
  // birds heading home as the light goes
  ctx.strokeStyle = 'rgba(30,50,70,.65)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((t * 26 + i * 190) % 1450) - 80, by = 92 + i * 17 + Math.sin(t * 2 + i) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by - flap); ctx.quadraticCurveTo(bx, by + 4, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by + 4, bx + 13, by - flap); ctx.stroke();
  }
  ridge(ctx, 300, 150, 'rgba(90,120,150,.55)', 1.3);
  ridge(ctx, 312, 96, 'rgba(52,96,110,.8)', 4.1);
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 50 + ((i * 29) % 17);
    pine(ctx, x, SURFACE_Y + 4, 44 + ((i * 37) % 42), i % 2 ? '#1f5c46' : '#27694e');
  }
  if (G.weather.name === 'Mist') {
    ctx.fillStyle = 'rgba(240,248,250,.34)'; ctx.fillRect(0, 190, 1280, 128);
  }
}

function spotProps(ctx, G, t) {
  const prop = G.spot.prop;
  if (prop === 'reeds') {
    for (let i = 0; i < 16; i++) {
      const x = 430 + i * 52 + ((i * 23) % 19), sway = Math.sin(t * 1.3 + i) * 4;
      ctx.strokeStyle = '#2e7d52'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, SURFACE_Y + 26);
      ctx.quadraticCurveTo(x + sway, SURFACE_Y - 34, x + sway * 1.8, SURFACE_Y - 72 - (i % 4) * 9);
      ctx.stroke();
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath(); ctx.ellipse(x + sway * 1.8, SURFACE_Y - 78 - (i % 4) * 9, 4, 11, 0.2, 0, 7); ctx.fill();
    }
    for (const [x, y] of [[520,352],[760,338],[1020,360],[1180,344]]) {
      ctx.fillStyle = '#3f9e63';
      ctx.beginPath(); ctx.ellipse(x, y, 30, 8, 0, 0.25, 6.05); ctx.fill();
      ctx.fillStyle = '#ffb7c9';
      ctx.beginPath(); ctx.arc(x + 8, y - 6, 6, 0, 7); ctx.fill();
    }
  } else if (prop === 'arch') {
    ctx.strokeStyle = '#7d8b96'; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(880, SURFACE_Y + 130, 190, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(880, SURFACE_Y + 130, 206, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke();
    for (const [x, y, r] of [[700,330,26],[1064,336,32],[880,158,20]]) {
      ctx.fillStyle = '#93a3ad'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#4e9e6a'; ctx.beginPath(); ctx.arc(x - 6, y - r * 0.6, r * 0.45, 0, 7); ctx.fill();
    }
  } else if (prop === 'bell') {
    // the sunken bell, green with age, under the deep pool
    ctx.save(); ctx.translate(900, 560); ctx.rotate(0.16);
    ctx.fillStyle = '#4e8f7b';
    ctx.beginPath(); ctx.moveTo(-56, 44);
    ctx.bezierCurveTo(-50, -30, -26, -62, 0, -62);
    ctx.bezierCurveTo(26, -62, 50, -30, 56, 44);
    ctx.lineTo(66, 58); ctx.lineTo(-66, 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#38685a'; ctx.fillRect(-66, 44, 132, 8);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, 66, 12, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,209,102,.26)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(900, 560, 84 + i * 26 + Math.sin(t * 1.6 + i) * 5, 0, 7); ctx.stroke();
    }
  } else if (prop === 'falls') {
    const g = ctx.createLinearGradient(0, 120, 0, SURFACE_Y + 60);
    g.addColorStop(0, 'rgba(220,245,255,.95)'); g.addColorStop(1, 'rgba(160,225,245,.55)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(1078, 118); ctx.lineTo(1168, 118);
    ctx.lineTo(1196, SURFACE_Y + 46); ctx.lineTo(1048, SURFACE_Y + 46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const x = 1076 + i * 17, off = (t * 190 + i * 47) % 240;
      ctx.beginPath(); ctx.moveTo(x, 128 + off); ctx.lineTo(x - 4, 168 + off); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 9; i++) {
      const x = 1052 + i * 17, y = SURFACE_Y + 30 + Math.sin(t * 5 + i * 2) * 5;
      ctx.beginPath(); ctx.arc(x, y, 9 + (i % 3) * 4, 0, 7); ctx.fill();
    }
  }
}

export function drawWater(ctx, G, t) {
  const g = ctx.createLinearGradient(0, SURFACE_Y, 0, 720);
  g.addColorStop(0, G.spot.water); g.addColorStop(1, G.spot.deep);
  ctx.fillStyle = g; ctx.fillRect(0, SURFACE_Y, 1280, 720 - SURFACE_Y);
  // god-rays slanting through the water
  ctx.save(); ctx.beginPath(); ctx.rect(0, SURFACE_Y, 1280, 402); ctx.clip();
  for (let i = 0; i < 7; i++) {
    const x = 180 + i * 165 + Math.sin(t * 0.4 + i) * 22;
    const ray = ctx.createLinearGradient(x, SURFACE_Y, x + 130, 720);
    ray.addColorStop(0, 'rgba(255,246,200,.20)'); ray.addColorStop(1, 'rgba(255,246,200,0)');
    ctx.fillStyle = ray;
    ctx.beginPath(); ctx.moveTo(x, SURFACE_Y); ctx.lineTo(x + 62, SURFACE_Y);
    ctx.lineTo(x + 196, 720); ctx.lineTo(x + 70, 720); ctx.closePath(); ctx.fill();
  }
  // lake bed: sand, stones, weed
  ctx.fillStyle = 'rgba(238,220,170,.5)';
  ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 676);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 676 + Math.sin(x * 0.01) * 12);
  ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 22; i++) {
    const x = 40 + i * 58 + ((i * 31) % 23), h = 34 + ((i * 41) % 46);
    ctx.strokeStyle = 'rgba(46,140,90,.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 712);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.4 + i) * 9, 712 - h * 0.6,
                         x + Math.sin(t * 1.4 + i + 1) * 13, 712 - h);
    ctx.stroke();
  }
  for (const [x, y, r] of [[240,692,26],[560,704,34],[980,694,28],[1200,706,38]]) {
    ctx.fillStyle = 'rgba(110,125,135,.85)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, 7); ctx.fill();
  }
  // rising bubbles
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 18; i++) {
    const x = (i * 173 + 60) % 1240, y = 700 - ((t * (16 + i % 5 * 4) + i * 89) % 360);
    ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 3), 0, 7); ctx.stroke();
  }
  ctx.restore();
  spotProps(ctx, G, t);
  // surface sparkle line
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.035 + t * 2.6) * 2.6;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const x = (i * 211 + t * 34) % 1300 - 10, y = SURFACE_Y + 14 + (i % 4) * 17;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + (i % 3) * 16, y); ctx.stroke();
  }
  if (G.weather.name === 'Soft Rain') {
    ctx.strokeStyle = 'rgba(220,240,255,.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const x = (i * 97 + t * 420) % 1320 - 20, y = (i * 61 + t * 640) % 720;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < 12; i++) {
      const x = (i * 149 + 70) % 1240, ph = (t * 1.8 + i * 0.37) % 1;
      ctx.beginPath(); ctx.ellipse(x, SURFACE_Y + 8 + (i % 3) * 12, 4 + ph * 17, 2 + ph * 5, 0, 0, 7); ctx.stroke();
    }
  }
}
