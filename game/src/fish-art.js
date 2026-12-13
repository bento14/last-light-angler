// Sunbreak Angler — hand-drawn fish. One painter, every species: body shape
// from the catalogue, pattern painted on, fins and tail that beat with `wig`.

function bodyPath(ctx, shape, L, H) {
  ctx.beginPath();
  if (shape === 'eel') {
    ctx.moveTo(-L * 0.55, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.55, L * 0.15, H * 0.5, L * 0.5, -H * 0.1);
    ctx.bezierCurveTo(L * 0.15, H * 0.95, -L * 0.2, -H * 0.1, -L * 0.55, H * 0.28);
  } else if (shape === 'flat') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.25, -H * 0.95, L * 0.3, -H * 0.9, L * 0.52, -H * 0.08);
    ctx.bezierCurveTo(L * 0.3, H * 0.75, -L * 0.25, H * 0.85, -L * 0.5, 0);
  } else if (shape === 'long') {
    ctx.moveTo(-L * 0.52, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.62, L * 0.28, -H * 0.55, L * 0.54, -H * 0.05);
    ctx.bezierCurveTo(L * 0.28, H * 0.55, -L * 0.2, H * 0.62, -L * 0.52, 0);
  } else { // round, cat, koi
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.22, -H * 0.95, L * 0.3, -H * 0.85, L * 0.53, -H * 0.06);
    ctx.bezierCurveTo(L * 0.3, H * 0.8, -L * 0.22, H * 0.9, -L * 0.5, 0);
  }
  ctx.closePath();
}

function tailFin(ctx, sp, L, H, wig) {
  const sway = Math.sin(wig) * H * 0.22;
  ctx.fillStyle = sp.mark;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  if (sp.shape === 'eel') {
    ctx.quadraticCurveTo(-L * 0.72, sway - H * 0.3, -L * 0.8, sway);
    ctx.quadraticCurveTo(-L * 0.72, sway + H * 0.3, -L * 0.46, H * 0.12);
  } else {
    ctx.lineTo(-L * 0.78, -H * 0.62 + sway);
    ctx.quadraticCurveTo(-L * 0.66, sway, -L * 0.78, H * 0.62 + sway);
  }
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
}

function paintPattern(ctx, sp, L, H) {
  ctx.save();
  bodyPath(ctx, sp.shape, L, H); ctx.clip();
  // pale belly
  ctx.fillStyle = sp.belly; ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.ellipse(L * 0.05, H * 0.62, L * 0.55, H * 0.55, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = sp.mark; ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const x = -L * 0.34 + i * L * 0.17;
      ctx.beginPath();
      ctx.moveTo(x, -H); ctx.quadraticCurveTo(x + L * 0.07, 0, x, H);
      ctx.lineTo(x + L * 0.075, H); ctx.quadraticCurveTo(x + L * 0.14, 0, x + L * 0.075, -H);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'spots' || sp.pattern === 'glowdots') {
    const glow = sp.pattern === 'glowdots';
    for (let i = 0; i < 14; i++) {
      const x = -L * 0.42 + ((i * 37) % 80) / 100 * L;
      const y = -H * 0.45 + ((i * 53) % 80) / 100 * H;
      const r = H * (0.07 + (i % 3) * 0.035);
      if (glow) { ctx.shadowColor = sp.mark; ctx.shadowBlur = 14; }
      ctx.fillStyle = sp.mark; ctx.globalAlpha = glow ? 0.95 : 0.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = sp.mark; ctx.globalAlpha = 0.85;
    for (const [px, py, pr] of [[-0.25,-0.25,0.3],[0.12,0.2,0.36],[0.38,-0.3,0.24],[-0.02,-0.45,0.2]]) {
      ctx.beginPath(); ctx.ellipse(px * L, py * H, pr * H, pr * H * 0.7, 0.5, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // wet sheen along the back
  const sheen = ctx.createLinearGradient(0, -H, 0, H * 0.2);
  sheen.addColorStop(0, 'rgba(255,255,255,.5)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(-L * 0.6, -H, L * 1.2, H * 1.2);
  ctx.restore();
}

// Draw a fish centred at (x, y), facing right, `size` = body length in px.
// flip = -1 faces left. alpha < 1 makes an underwater shadow.
export function drawFish(ctx, sp, x, y, size, wig, flip = 1, alpha = 1, tilt = 0) {
  const L = size, H = size * (sp.shape === 'eel' ? 0.3 : sp.shape === 'flat' ? 0.52 : 0.46);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  tailFin(ctx, sp, L, H, wig);
  // dorsal fin
  ctx.fillStyle = sp.mark; ctx.globalAlpha = alpha * 0.8;
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -H * 0.72);
  ctx.quadraticCurveTo(L * 0.02, -H * 1.28, L * 0.24, -H * 0.7);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.5, -L * 0.18, -H * 0.72);
  ctx.fill(); ctx.globalAlpha = alpha;
  bodyPath(ctx, sp.shape, L, H);
  ctx.fillStyle = sp.body; ctx.fill();
  paintPattern(ctx, sp, L, H);
  // pectoral fin, rowing
  ctx.fillStyle = sp.mark; ctx.globalAlpha = alpha * 0.75;
  ctx.save(); ctx.translate(L * 0.12, H * 0.28); ctx.rotate(0.7 + Math.sin(wig * 1.4) * 0.35);
  ctx.beginPath(); ctx.ellipse(0, H * 0.22, H * 0.16, H * 0.34, 0, 0, 7); ctx.fill();
  ctx.restore(); ctx.globalAlpha = alpha;
  // gill curve
  ctx.strokeStyle = 'rgba(20,40,50,.35)'; ctx.lineWidth = Math.max(1.5, H * 0.05);
  ctx.beginPath(); ctx.arc(L * 0.3, 0, H * 0.55, -1.1, 1.1); ctx.stroke();
  // catfish whiskers with tiny bells
  if (sp.shape === 'cat') {
    ctx.strokeStyle = sp.mark; ctx.lineWidth = Math.max(1.5, H * 0.045);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.48, s * H * 0.12);
      ctx.quadraticCurveTo(L * 0.72, s * H * 0.3, L * 0.8, s * H * 0.55); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(L * 0.8, s * H * 0.55, H * 0.09, 0, 7); ctx.fill();
    }
  }
  // eye + mouth
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.22, H * 0.125, 0, 7); ctx.fill();
  ctx.fillStyle = '#14242e';
  ctx.beginPath(); ctx.arc(L * 0.39, -H * 0.22, H * 0.068, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.415, -H * 0.26, H * 0.026, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,50,.6)'; ctx.lineWidth = Math.max(1.5, H * 0.05);
  ctx.beginPath(); ctx.arc(L * 0.5, H * 0.08, H * 0.13, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

// A plain silhouette for sonar shadows and unknown collection slots.
export function drawFishShadow(ctx, sp, x, y, size, wig, flip = 1) {
  drawFish(ctx, { ...sp, body:'#0b3d55', belly:'#0b3d55', mark:'#0b3d55', pattern:'plain' },
           x, y, size, wig, flip, 0.5);
}
