// lake-audio.js — tiny WebAudio synth: plops, splashes, the reel's click,
// a bell when the legend bites. No audio files, everything is oscillators
// and filtered noise, started on the first key press.
let ac = null;
export function wakeAudio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* silent */ } }
  if (ac && ac.state === 'suspended') ac.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
}
function noise(dur, gain = 0.15, freq = 900) {
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ac.destination); src.start();
}
export const sfx = {
  cast: () => noise(0.35, 0.06, 1600),
  plop: () => { tone(420, 0.18, 'sine', 0.14, 130); noise(0.12, 0.1, 700); },
  nibble: () => tone(880, 0.07, 'sine', 0.05),
  bite: () => { tone(1180, 0.16, 'triangle', 0.16); noise(0.25, 0.16, 1100); },
  hook: () => tone(660, 0.12, 'triangle', 0.14, 990),
  reelClick: () => tone(1900, 0.03, 'square', 0.025),
  surge: () => tone(196, 0.4, 'sawtooth', 0.07, 147),
  snap: () => { noise(0.2, 0.2, 2400); tone(1400, 0.25, 'sine', 0.1, 300); },
  splash: () => noise(0.4, 0.18, 800),
  catchJingle: (rare) => {
    [523, 659, 784, rare ? 1047 : 880].forEach((f, i) =>
      setTimeout(() => tone(f, 0.28, 'triangle', 0.13), i * 95));
    if (rare) setTimeout(() => tone(1568, 0.7, 'sine', 0.12), 420); // the bell
  },
  coin: () => { tone(1320, 0.09, 'square', 0.05); setTimeout(() => tone(1760, 0.16, 'square', 0.05), 70); },
  denied: () => tone(220, 0.18, 'square', 0.06, 185),
};
