// fish-art.js — every fish is drawn from its species data: body shape,
// colours and pattern, so a Lantern Pike never looks like a Pebble Minnow.
// One function draws silhouettes underwater, the hooked fish thrashing at
// the surface, and the big portrait on the catch card.

export function drawFish(ctx, sp, x, y, len, flip, t, opts = {}) {
  const [main, belly, fin, pattern] = sp.body;
  const h = len * (sp.shape === 'deep' ? 0.52 : sp.shape === 'round' ? 0.5
    : sp.shape === 'eel' ? 0.2 : sp.shape === 'long' ? 0.26
    : sp.shape === 'slim' ? 0.3 : 0.38);
  const wag = Math.sin(t * (opts.thrash ? 14 : 5) + (opts.phase || 0));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  if (opts.silhouette) ctx.globalAlpha = opts.alpha ?? 0.55;
  const col = (c) => (opts.silhouette ? '#0a2e42' : c);

  if (sp.shape === 'eel') {
    ctx.strokeStyle = col(main); ctx.lineCap = 'round';
    ctx.lineWidth = h * 0.9;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const px = -len / 2 + (i / 10) * len;
      const py = Math.sin(i * 1.1 + t * 6) * h * 0.55;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = col(belly);
    ctx.beginPath(); ctx.arc(len / 2 - h * 0.2, Math.sin(11 + t * 6) * h * 0.4, h * 0.32, 0, 7); ctx.fill();
  } else {
    // tail fin, wagging
    ctx.fillStyle = col(fin);
    ctx.beginPath();
    ctx.moveTo(-len * 0.38, 0);
    ctx.lineTo(-len * 0.62, -h * 0.62 + wag * h * 0.18);
    ctx.lineTo(-len * 0.55, wag * h * 0.1);
    ctx.lineTo(-len * 0.62, h * 0.62 + wag * h * 0.18);
    ctx.closePath(); ctx.fill();
    // dorsal fin
    ctx.beginPath();
    ctx.moveTo(-len * 0.18, -h * 0.42);
    ctx.quadraticCurveTo(len * 0.02, -h * 0.85, len * 0.2, -h * 0.4);
    ctx.closePath(); ctx.fill();
    // body
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, col(main)); g.addColorStop(0.65, col(main));
    g.addColorStop(1, col(belly));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-len * 0.42, 0);
    ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.28, -h * 0.34);
    ctx.quadraticCurveTo(len * 0.52, -h * 0.12, len * 0.52, 0);
    ctx.quadraticCurveTo(len * 0.52, h * 0.16, len * 0.26, h * 0.38);
    ctx.quadraticCurveTo(-len * 0.12, h * 0.6, -len * 0.42, 0);
    ctx.fill();
    // patterns, clipped to the body
    if (!opts.silhouette && pattern !== 'none') {
      ctx.save(); ctx.clip();
      if (pattern === 'stripes' || pattern === 'bands') {
        ctx.fillStyle = fin; ctx.globalAlpha *= 0.75;
        const n = pattern === 'stripes' ? 5 : 4;
        for (let i = 0; i < n; i++) {
          const px = -len * 0.3 + i * len * 0.16;
          ctx.beginPath();
          ctx.moveTo(px, -h * 0.6); ctx.lineTo(px + len * 0.07, -h * 0.6);
          ctx.lineTo(px + len * 0.02, h * 0.6); ctx.lineTo(px - len * 0.05, h * 0.6);
          ctx.closePath(); ctx.fill();
        }
      } else if (pattern === 'spots') {
        ctx.fillStyle = fin; ctx.globalAlpha *= 0.8;
        for (let i = 0; i < 9; i++) {
          const px = -len * 0.32 + ((i * 37) % 70) / 100 * len;
          const py = -h * 0.3 + ((i * 53) % 60) / 100 * h;
          ctx.beginPath(); ctx.arc(px, py, h * 0.11, 0, 7); ctx.fill();
        }
      } else if (pattern === 'glow') {
        ctx.fillStyle = '#ffe9a3';
        for (let i = 0; i < 7; i++) {
          const px = -len * 0.34 + i * len * 0.12;
          ctx.beginPath(); ctx.arc(px, Math.sin(i * 2 + t * 3) * h * 0.12, h * 0.09, 0, 7); ctx.fill();
        }
      }
      ctx.restore();
    }
    // pectoral fin + gill curve
    ctx.fillStyle = col(fin); ctx.globalAlpha *= 0.9;
    ctx.beginPath();
    ctx.moveTo(len * 0.14, h * 0.12);
    ctx.quadraticCurveTo(len * 0.02, h * 0.55 + wag * h * 0.08, len * 0.26, h * 0.34);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = opts.silhouette ? (opts.alpha ?? 0.55) : 1;
    if (!opts.silhouette) {
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = Math.max(1, h * 0.05);
      ctx.beginPath();
      ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1); ctx.stroke();
      // eye + mouth
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.12, h * 0.13, 0, 7); ctx.fill();
      ctx.fillStyle = '#14202a';
      ctx.beginPath(); ctx.arc(len * 0.4, -h * 0.12, h * 0.07, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = Math.max(1, h * 0.045);
      ctx.beginPath();
      if (opts.thrash) ctx.arc(len * 0.47, h * 0.1, h * 0.1, 0, 7);
      else { ctx.moveTo(len * 0.44, h * 0.08); ctx.quadraticCurveTo(len * 0.52, h * 0.02, len * 0.5, -h * 0.06); }
      ctx.stroke();
      if (sp.id === 'catfish') { // bell whiskers
        ctx.strokeStyle = belly; ctx.lineWidth = Math.max(1, h * 0.04);
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(len * 0.48, h * 0.05 * s);
          ctx.quadraticCurveTo(len * 0.72, h * 0.3 * s, len * 0.8, h * 0.12 * s); ctx.stroke();
        }
      }
      if (sp.id === 'angler') { // its candle
        ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.5, h * 0.06);
        ctx.beginPath(); ctx.moveTo(len * 0.3, -h * 0.4);
        ctx.quadraticCurveTo(len * 0.55, -h * 0.95, len * 0.72, -h * 0.7); ctx.stroke();
        const fl = 0.85 + Math.sin(t * 9) * 0.15;
        const rg = ctx.createRadialGradient(len * 0.72, -h * 0.7, 0, len * 0.72, -h * 0.7, h * 0.55 * fl);
        rg.addColorStop(0, 'rgba(255,233,163,0.95)'); rg.addColorStop(1, 'rgba(255,233,163,0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(len * 0.72, -h * 0.7, h * 0.55 * fl, 0, 7); ctx.fill();
      }
      if (sp.rarity === 'legendary') { // moonbell glow halo
        const rg = ctx.createRadialGradient(0, 0, len * 0.2, 0, 0, len * 0.75);
        rg.addColorStop(0, 'rgba(255,220,120,0.35)'); rg.addColorStop(1, 'rgba(255,220,120,0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(0, 0, len * 0.75, 0, 7); ctx.fill();
      }
    }
  }
  ctx.restore();
}
