// Sunbreak Angler — every sound is synthesised live: plops, nibbles, the
// reel's ratchet, a landed fish's little fanfare. No audio files, no network.

let ctx = null, master = null, muted = false;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.25, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

export const sfx = {
  castWhoosh() { noiseBurst(0.32, 0.16, 1400); },
  plop()       { tone(420, 0.16, 'sine', 0.3, 130); noiseBurst(0.1, 0.1, 900); },
  nibble()     { tone(880, 0.07, 'triangle', 0.12); },
  bite()       { tone(1320, 0.12, 'square', 0.14); tone(1760, 0.16, 'square', 0.12, null, 0.09);
                 noiseBurst(0.22, 0.22, 1800); },
  hook()       { tone(660, 0.1, 'triangle', 0.25, 990); },
  reelTick()   { tone(2100, 0.03, 'square', 0.05); },
  surge()      { tone(300, 0.28, 'sawtooth', 0.1, 520); noiseBurst(0.3, 0.14, 1100); },
  snap()       { tone(1900, 0.2, 'square', 0.16, 240); noiseBurst(0.16, 0.2, 2600); },
  splashBig()  { noiseBurst(0.5, 0.34, 1000); tone(240, 0.3, 'sine', 0.2, 90); },
  coin()       { tone(1568, 0.09, 'triangle', 0.2); tone(2093, 0.16, 'triangle', 0.18, null, 0.07); },
  fanfare(rare) {
    const notes = rare ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
    notes.forEach((n, i) => tone(n, 0.24, 'triangle', 0.22, null, i * 0.11));
  },
  questDone()  { [784, 988, 1175].forEach((n, i) => tone(n, 0.2, 'triangle', 0.2, null, i * 0.09)); },
  buy()        { tone(988, 0.1, 'triangle', 0.2); tone(1319, 0.18, 'triangle', 0.2, null, 0.08); },
  denied()     { tone(196, 0.18, 'square', 0.12); },
  birdChirp()  { const f = 2400 + Math.random() * 900;
                 tone(f, 0.09, 'sine', 0.05, f * 1.25); tone(f * 1.1, 0.08, 'sine', 0.04, f, 0.13); },
};
