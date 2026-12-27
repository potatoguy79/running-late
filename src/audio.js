// Every sound is synthesised, so there is nothing to download.
let A, out, noiseB; export const vol = { v: 0.7 };
export function initAudio() { if (A) { A.resume(); return; } try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  out = A.createGain(); out.gain.value = vol.v; const c = A.createDynamicsCompressor(); out.connect(c); c.connect(A.destination);
  noiseB = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
export const setVol = v => { vol.v = v; if (out) out.gain.value = v; };
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
function tone(f, d, v = 0.2, type = 'sine', to = f, delay = 0) { if (!A) return; const t = A.currentTime + delay, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); env(g, t, 0.006, d, v); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.1); }
function noise(d, v = 0.2, f = 1000, q = 0.7, to = f, delay = 0, type = 'bandpass') { if (!A) return; const t = A.currentTime + delay, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noiseB; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d); b.Q.value = q; env(g, t, 0.005, d, v); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + 0.1); }
export const sfx = {
  step: () => noise(0.07, 0.11, 380 + Math.random() * 200, 1.2, 160), pick: () => { tone(660, 0.09, 0.12, 'triangle'); tone(990, 0.14, 0.12, 'triangle', 990, 0.07); },
  click: () => noise(0.03, 0.25, 2600, 2), deny: () => tone(170, 0.16, 0.14, 'square', 130), ding: () => { tone(1180, 0.9, 0.14); tone(885, 1.1, 0.13, 'sine', 885, 0.22); },
  thud: () => { tone(110, 0.3, 0.6, 'sine', 38); noise(0.2, 0.4, 300, 0.6, 90); }, crash: () => { tone(90, 0.5, 0.7, 'sine', 30); noise(0.7, 0.6, 900, 0.4, 160); noise(0.25, 0.35, 3200, 0.8, 1500, 0.04); },
  boom: () => { tone(70, 1.4, 0.9, 'sine', 22); noise(1.6, 0.9, 600, 0.3, 60); }, zap: () => { for (let i = 0; i < 9; i++) noise(0.05, 0.4, 2000 + Math.random() * 3000, 1.5, 900, i * 0.06); tone(118, 0.6, 0.3, 'sawtooth'); },
  spark: () => { noise(0.04, 0.13, 4200, 2); noise(0.03, 0.1, 5200, 2, 5200, 0.07); }, honk: () => { for (const d of [0, 0.19]) { tone(430, 0.13, 0.22, 'sawtooth', 310, d); tone(650, 0.12, 0.1, 'square', 460, d); } },
  horn: () => { tone(392, 0.5, 0.16, 'sawtooth', 390); tone(494, 0.5, 0.14, 'sawtooth', 492); }, bell: () => { for (const d of [0, 0.12, 0.3, 0.42]) tone(2350, 0.18, 0.12, 'sine', 2350, d); },
  squeal: () => { tone(2100, 0.9, 0.09, 'sawtooth', 1300); noise(0.9, 0.2, 2500, 5, 1500); }, hiss: () => noise(0.5, 0.035, 6000, 0.6), rattle: () => { for (let i = 0; i < 5; i++) noise(0.03, 0.14, 700 + Math.random() * 500, 4, 600, i * 0.055); },
  creak: () => { tone(210, 0.4, 0.07, 'sawtooth', 290); tone(318, 0.3, 0.05, 'sawtooth', 240, 0.15); }, snap: () => noise(0.09, 0.6, 1800, 1, 500), splash: () => noise(0.8, 0.45, 1500, 0.5, 400), air: () => noise(0.7, 0.16, 3000, 0.6, 900), whoosh: () => noise(0.35, 0.3, 500, 1.2, 1500),
  piano: () => { for (const f of [65, 98, 139, 185, 233, 311, 370, 494, 622]) tone(f, 2.4, 0.13, 'triangle', f * 0.98, Math.random() * 0.12); }, slip: () => tone(500, 0.35, 0.2, 'sine', 1500),
  stamp: () => { tone(140, 0.12, 0.6, 'sine', 50); noise(0.06, 0.4, 900, 0.8, 300); }, womp: () => [311, 293, 277, 208].forEach((f, i) => tone(f, i === 3 ? 0.9 : 0.24, 0.13, 'sawtooth', f * (i === 3 ? 0.88 : 0.98), i * 0.26)),
  win: () => [392, 494, 587, 784].forEach((f, i) => tone(f, 0.5, 0.16, 'triangle', f, i * 0.13)), alarm: () => { for (let i = 0; i < 4; i++) tone(1950, 0.07, 0.12, 'square', 1950, i * 0.13); }, brush: () => noise(1.4, 0.5, 700, 0.4, 1400),
};
let loops = {};
export function loop(name, kind, v) { if (!A) return; let l = loops[name]; if (!l) { if (v <= 0) return; const g = A.createGain(); g.gain.value = 0; g.connect(out); let s; if (kind === 'engine') { s = A.createOscillator(); s.type = 'sawtooth'; s.frequency.value = 46; const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; s.connect(f).connect(g); } else { s = A.createBufferSource(); s.buffer = noiseB; s.loop = true; const f = A.createBiquadFilter(); f.type = kind === 'hiss' ? 'highpass' : 'lowpass'; f.frequency.value = kind === 'hiss' ? 5000 : 260; s.connect(f).connect(g); } s.start(); l = loops[name] = { g, s }; } l.g.gain.setTargetAtTime(v, A.currentTime, 0.12); if (kind === 'engine' && l.s.frequency) l.s.frequency.setTargetAtTime(40 + v * 260, A.currentTime, 0.2); }
export const quiet = () => { for (const k in loops) loop(k, '', 0); };
