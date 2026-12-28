// Recorded sounds. The files live in audio/ and build.mjs packs them into the page.
import files from 'virtual:audio';
let A, out, dry, wet, rooms = {}, conv, muffle; export const vol = { v: 0.7 };
const buf = {}, sets = {}, loops = {}, lastPick = {};
for (const k in files) { if (k.startsWith('loop_')) continue; const n = k.replace(/\d+$/, ''); (sets[n] ||= []).push(k); }
const bytes = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
function ir(sec, damp, early) { const n = A.sampleRate * sec | 0, b = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / n, w = (Math.random() * 2 - 1) * (1 - t) ** damp; lp += (w - lp) * (0.55 - t * 0.4); d[i] = lp; } for (const [t, g] of early) d[(t + c * 0.003) * A.sampleRate | 0] += g; } return b; }
export function initAudio() {
  if (A) { A.resume(); return; } try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  out = A.createGain(); out.gain.value = vol.v; const c = A.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 5; out.connect(c); c.connect(A.destination);
  dry = A.createGain(); dry.connect(out); conv = A.createConvolver(); wet = A.createGain(); wet.gain.value = 0.2; conv.connect(wet).connect(out);
  rooms = { street: [ir(1.1, 5, [[0.045, 0.25], [0.09, 0.16]]), 0.16], flat: [ir(0.4, 4, [[0.008, 0.3]]), 0.2], stairs: [ir(1.9, 3, [[0.012, 0.4], [0.03, 0.3]]), 0.42], bus: [ir(0.25, 5, [[0.006, 0.3]]), 0.16], lobby: [ir(2.4, 3, [[0.02, 0.3], [0.05, 0.25]]), 0.38], office: [ir(0.5, 5, [[0.012, 0.2]]), 0.14] }; room('street');
  muffle = A.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 18000; muffle.connect(out);
  for (const k in files) A.decodeAudioData(bytes(files[k].d), b => { buf[k] = b; }, () => {});
}
let cur = ''; export function room(n) { if (!A || cur === n) return; cur = n; conv.buffer = rooms[n][0]; wet.gain.setTargetAtTime(rooms[n][1], A.currentTime, 0.1); }
export const inside = on => { if (A) muffle.frequency.setTargetAtTime(on ? 520 : 18000, A.currentTime, 0.15); };
export const setVol = v => { vol.v = v; if (out) out.gain.value = v; };
export function ear(p, f) { if (!A) return; const L = A.listener; if (L.positionX) { L.positionX.value = p.x; L.positionY.value = p.y; L.positionZ.value = p.z; L.forwardX.value = f.x; L.forwardY.value = f.y; L.forwardZ.value = f.z; } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, 0, 1, 0); } }
function play(name, { v = 1, at = null, rate = 1, vary = 0.05, delay = 0, ref = 2.5 } = {}) {
  if (!A || A.state !== 'running') return; const S = sets[name]; if (!S) return; let k = S[Math.random() * S.length | 0]; if (S.length > 1 && k === lastPick[name]) k = S[(S.indexOf(k) + 1) % S.length]; lastPick[name] = k; const b = buf[k]; if (!b) return;
  const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = v * (0.9 + Math.random() * 0.2); s.connect(g); let e = g;
  if (at) { const p = A.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1.1; if (p.positionX) { p.positionX.value = at.x; p.positionY.value = at.y; p.positionZ.value = at.z; } else p.setPosition(at.x, at.y, at.z); g.connect(p); e = p; }
  e.connect(dry); e.connect(conv); s.start(A.currentTime + delay);
}
const one = (n, o = {}) => at => play(n, { ...o, at: at || null });
export const sfx = {
  step: (surf = 'concrete', v = 1) => play('step_' + surf, { v: 0.8 * v, vary: 0.08 }), rustle: one('cloth', { v: 0.5 }), dress: () => { play('cloth'); play('cloth', { delay: 0.35 }); play('cloth', { delay: 0.7, v: 0.7 }); },
  pick: one('pick'), click: one('click'), deny: one('deny'), ding: one('ding', { vary: 0.01 }), thud: one('thud'), crash: one('crash'), carhit: at => { play('carhit', { at }); play('squeal', { at, v: 0.8 }); }, glass: one('glass'), boom: () => play('boom', { v: 1.3 }), zap: () => { play('zap', { v: 1.1 }); play('thud', { delay: 0.7, v: 0.5 }); },
  spark: one('spark'), honk: at => { play('honk', { at, v: 1.2 }); if (Math.random() < 0.5) play('honk', { at, delay: 0.32, v: 0.9 }); }, flap: one('flap'), horn: one('horn', { vary: 0.02, ref: 5 }), bell: one('bell', { vary: 0.01, ref: 5 }), squeal: one('squeal'), rattle: one('rattle', { ref: 4 }), creak: one('creak'), hinge: one('hinge'), fan: one('fancreak', { v: 0.8 }),
  hiss: one('air', { v: 0.22 }), snap: one('snap', { ref: 5 }), splash: one('splash'), air: one('air'), whoosh: one('whoosh', { v: 0.8 }), piano: one('piano', { v: 1.2, vary: 0, ref: 8 }), slip: one('slip'), stamp: one('stamp', { vary: 0.02 }), paper: one('paper'), punch: one('punch', { vary: 0 }), alarm: () => play('alarm', { v: 0.7, vary: 0 }), brush: one('brush'), lighter: one('lighter'), coins: one('coins'), plug: one('plug'), door: one('door'),
  snore: one('snore', { vary: 0.03 }), cough: one('cough', { vary: 0.02 }), dog: one('dog', { v: 0.5 }), crow: one('crow', { v: 0.6 }), hammer: one('hammer', { ref: 4 }), drill: one('drill', { ref: 4 }), church: one('church', { vary: 0, v: 0.8 }), gasp: one('gasp'),
};
const GAIN = { bus: 6, busroll: 6, roller: 6, lift: 6, street: 8, city: 6.5, birds: 7, gas: 5, hum: 6 };
// name of loop -> volume, playback rate. Outdoor ones go through the muffler.
export function loop(name, v, rate = 1) {
  if (!A) return; let l = loops[name]; if (!l) { const k = Object.keys(files).find(f => f === 'loop_' + name); if (!buf[k] || v <= 0) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = buf[k]; s.loop = true; s.loopStart = 0.1; s.loopEnd = 0.1 + files[k].l; g.gain.value = 0; s.connect(g); g.connect(/street|city|birds/.test(name) ? muffle : out); s.start(0, 0.1 + Math.random() * files[k].l * 0.8); l = loops[name] = { s, g }; }
  l.g.gain.setTargetAtTime(v * (GAIN[name] || 1), A.currentTime, 0.12); l.s.playbackRate.setTargetAtTime(rate, A.currentTime, 0.15);
}
export const quiet = () => { for (const k in loops) loop(k, 0); };
