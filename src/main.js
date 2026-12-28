import { THREE, View, Geo, person } from './engine.js';
import { logo } from './signs.js';
import { DEF, KEYS, buildSettings, keyName } from './settings.js';
import { sfx, initAudio, setVol, quiet, mix, hush, room, inside, ear } from './audio.js';
import { ZONES } from './zones.js';
import { DEATHS } from './deaths.js';
import { loadAssets, tickActors, actors } from './assets.js';
import { setupReal } from './potato.js';
import { makeBody, physics as phys, poseBody, mid } from './body.js';
const $ = q => document.querySelector(q), V = (x, y, z) => new THREE.Vector3(x, y, z), IDS = Object.keys(DEATHS);
let view; try { view = new View($('#c')); } catch (e) { $('#boot').textContent = 'This game needs 3D graphics (WebGL 2), and this browser has them off or missing.'; throw e; } const cam = view.cam; cam.rotation.order = 'YXZ';
let save = { found: {}, passes: {}, ends: {}, best: 0, n: 0, sens: 1, vol: 0.7 };
try { Object.assign(save, JSON.parse(localStorage.getItem('running-late') || '{}')); } catch {}
save.set = { ...DEF, ...save.set }; save.keys = { ...Object.fromEntries(Object.entries(KEYS).map(([k, v]) => [k, v[1]])), ...save.keys };
const O = () => save.set, bound = c => Object.values(save.keys).includes(c), K = (a, ...alt) => !!(keys[save.keys[a]] || alt.some(c => keys[c] && !bound(c))); let ducked = false;
const ducking = () => (O().duck === 'toggle' ? ducked : K('duck', 'ControlLeft')) || touch.crouch;
const store = () => { try { localStorage.setItem('running-late', JSON.stringify(save)); } catch {} };
const clock = m => { m = Math.floor(m); const h = Math.floor(m / 60); return `${(h + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')}`; };

let mode = 'title', zone, yaw = 0, pitch = 0, items = new Map(), cp = null, passed = new Set(), eye = 1.6, bob = 0, shake = 0, lurch = 0, stepD = 0, dead = null, real = 0, capT = 0, fading = false, wake = 0, target = null;
const keys = {}, touch = { on: false, mx: 0, mz: 0, run: false, crouch: false, jump: false };
const p = V(0, 0, 0); p.v = V(0, 0, 0); p.g = true; p.fell = 0; p.top = 0;
const G = {
  p, time: 420, hold: false, stuck: false, has: i => items.has(i), take(i, n) { items.set(i, n); hud(); }, drop(i) { items.delete(i); hud(); },
  speed: () => Math.hypot(p.v.x, p.v.z), crouched: () => ducking() || low,
  say(t, s = 3.2) { $('#cap').textContent = t; $('#cap').classList.add('on'); capT = s; }, goal(t) { $('#goal').textContent = t; },
  shake(a) { shake = Math.max(shake, a); }, lurch(a) { lurch = a; }, face(y) { yaw = y; pitch = 0; },
  variant: id => (save.passes[id] || 0) >= 2, pass(id) { if (mode !== 'play' || passed.has(id)) return; passed.add(id); save.passes[id] = (save.passes[id] || 0) + 1; store(); },
  mark(z, o = {}) { cp = { z, o, time: G.time, items: new Map(items) }; },
  go(z, o = {}) { if (fading || mode !== 'play') return; fading = true; $('#fade').classList.add('on'); setTimeout(() => { load(z, o); if (!o.wrong) G.mark(z, o); fading = false; $('#fade').classList.remove('on'); }, G.fast ? 0 : 420); if (G.fast) { fading = true; } },
  die, end: ending,
};

function load(name, o = {}) {
  if (zone) { view.scene.remove(zone.group); actors.length = 0; zone.group.traverse(m => { if (m.isSkinnedMesh) m.skeleton.dispose(); if (m.userData.keep) return; if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map && !m.userData.mat) { m.material.map.dispose(); m.material.dispose(); } }); }
  quiet(); G.hold = G.stuck = false; zone = ZONES[name](G, o); view.scene.add(zone.group); view.sunSide = name === 'downtown' ? 1 : 1;
  const s = o.street ? { x: 0, y: 0.2, z: 9, yaw: 0 } : o.top ? zone.spawnTop : zone.spawn; p.set(s.x, s.y, s.z); p.v.set(0, 0, 0); p.fell = 0; p.top = p.y; p.g = true; yaw = s.yaw; pitch = 0; eye = 1.6;
  G.goal(o.street ? 'Get to the stop on Alder Street. Take the 14.' : o.top ? 'Clock in. Back wall, middle.' : zone.first); if (o.top) zone.top = true;
}
function clearBody() { bits.count = 0; if (dead) { view.scene.remove(dead.g); dead.g.traverse(m => { if (m.isSkinnedMesh) m.skeleton.dispose(); }); dead = null; } view.u.flash.value.w = 0; }
function begin(fresh) {
  ducked = false; touch.run = touch.crouch = touch.jump = false; touch.mx = touch.mz = 0; for (const q of ['#t-run', '#t-crouch']) $(q).classList.remove('on');
  clearBody(); passed = new Set(); $('#cert').hidden = $('#title').hidden = $('#endc').hidden = $('#pause').hidden = $('#log').hidden = true; $('#hud').hidden = false; $('#cap').classList.remove('on');
  if (fresh || !cp) { items = new Map(); G.time = 420; load('home'); cp = null; G.mark('home'); wake = 1.7; sfx.alarm(); G.say('7:00. Shift starts at 9:00. The 14 goes downtown.', 4.5); }
  else { items = new Map(cp.items); G.time = cp.time; load(cp.z, cp.o); wake = 0; }
  mode = 'play'; hud(); lock();
}
function hud() { $('#items').textContent = [...items.values()].join('  ·  '); }

const physics = (d, h) => phys(d, h, zone), pose = d => poseBody(d, zone);
function pickCam(d) { // find somewhere to stand where the body is actually visible
  const c = d.pts.hip, base = yaw + 0.7, a0 = V(c.x, c.y + 0.3, c.z), tries = []; if (c.y < d.sy - 1) for (let i = 0; i < 8; i++) tries.push(V(c.x + Math.sin(i * 0.8) * 0.55, d.sy + 2.3, c.z + Math.cos(i * 0.8) * 0.55), V(c.x + Math.sin(i * 0.8) * 0.3, d.sy + 1.5, c.z + Math.cos(i * 0.8) * 0.3));
  for (const r of [3.2, 2.5, 4.2, 1.8, 1.2]) for (const up of [1.6, 1.1, 2.4, 0.6]) for (let i = 0; i < 12; i++) { const a = base + i * 0.5236; tries.push(V(c.x + Math.sin(a) * r, c.y + up, c.z + Math.cos(a) * r)); }
  const inn = zone.indoor(c), chest = d.pts.head.clone(); chest.y += 0.15; const ok = tries.filter(q => zone.indoor(q) === inn && !zone.blocked(a0, q)), good = ok.filter(q => !zone.blocked(chest, q)); return good.slice(0, 26).find(q => sees(q, d)) || good[0] || ok[0] || V(c.x + 0.2, c.y + 1.4, c.z + 0.6);
}
// the real thing, against the models rather than the simple collision boxes
const ray = new THREE.Raycaster(); let seen = []; function sees(q, d) {
  for (const a of actors) { const w = a.getWorldPosition(V(0, 0, 0)), h = d.pts.hip, dx = h.x - q.x, dz = h.z - q.z, L = Math.hypot(dx, dz) || 1, k = ((w.x - q.x) * dx + (w.z - q.z) * dz) / (L * L); if (k > -0.1 && k < 0.95 && Math.abs((w.x - q.x) * dz - (w.z - q.z) * dx) / L < 0.5 && Math.abs(w.y + 0.9 - q.y) < 1.6) return false; }
  if (seen.zone !== zone) { seen = []; seen.zone = zone; zone.group.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.visible) seen.push(o); }); }
  let n = 0; for (const h of [d.pts.hip, d.pts.head, d.pts.chest]) { const v = tv.subVectors(h, q), L = v.length(); ray.set(q, v.normalize()); ray.far = Math.max(0.1, L - 0.25); if (!ray.intersectObjects(seen, false).length) n++; } return n > 1;
}
// ---- flying bits: fire, sparks, water, dust
const FX = { burn: ['#ffb52e', '#e8692c', '#c94f3d', '#5b5a58', '#3b3a3c'], shock: ['#fff6c0', '#ffe27a', '#ffffff'], wet: ['#8fc6e8', '#bfe8f0', '#5f9fc4'], flat: ['#cbc2af', '#a89f8c', '#e8dcc3'], '': ['#e8dcc3', '#cbc2af'] }, bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshBasicMaterial(), 110); bits.frustumCulled = false; bits.count = 0; view.scene.add(bits); let bl = []; const bm = new THREE.Object3D(), bc = new THREE.Color();
function burst(kind, at) { const C = FX[kind] || FX[''], n = kind === 'burn' ? 110 : kind === '' ? 14 : 55; bl = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.5, s = (kind === 'burn' ? 9 : kind === '' ? 2 : 4.5) * (0.3 + Math.random() * 0.8); bl.push({ p: at.clone(), v: V(Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s, Math.sin(a) * Math.cos(e) * s), r: (kind === 'burn' ? 0.42 : kind === 'shock' ? 0.05 : 0.1) * (0.4 + Math.random()), g: kind === 'burn' ? -1 : -9, l: 0.5 + Math.random() * (kind === 'burn' ? 1.1 : 0.7), t: 0 }); bits.setColorAt(i, bc.set(C[i % C.length])); } bits.count = n; bits.instanceColor.needsUpdate = true; }
function fly(dt) { if (!bits.count) return; let live = 0; bl.forEach((b, i) => { b.t += dt; b.v.y += b.g * dt; b.v.multiplyScalar(1 - dt * 1.8); b.p.addScaledVector(b.v, dt); const k = Math.max(0, 1 - b.t / b.l); if (k) live++; bm.position.copy(b.p); bm.rotation.set(b.t * 5 + i, b.t * 4, i); bm.scale.setScalar(b.r * Math.sqrt(k) + 1e-4); bm.updateMatrix(); bits.setMatrixAt(i, bm.matrix); }); bits.instanceMatrix.needsUpdate = true; if (!live) bits.count = 0; }
function die(id, { imp = V(0, 2, 0), style = '', flash = null, pin = false, from = null, note = null } = {}) {
  if (mode !== 'play' || G.god || wake > 0.3) return; mode = 'dying'; hush('die'); save.n++; const first = !save.found[id]; save.found[id] = (save.found[id] || 0) + 1; store();
  if (style === 'flat') sfx.crash();
  dead = { ...makeBody({ p, yaw, low: G.crouched() ? 0.65 : 1, style, dressed: items.has('uniform'), imp: style === 'flat' ? V(imp.x * 3, 1, imp.z * 3 + 2.5) : imp }), id, sy: p.y, chk: 0, t: 0, acc: 0, last: 0, first, pin, note, photo: null }; view.scene.add(dead.g); mid(dead); if (style === 'flat') for (let i = 0; i < 70; i++) physics(dead, 1 / 60);
  burst(style, V(p.x, p.y + 0.9, p.z)); dead.fix = from; dead.cam = from || pickCam(dead); dead.from = cam.position.clone(); shake = Math.max(shake, 0.5); $('#hud').hidden = true; G.hold = false; const f = view.u.flash.value; f.set(1, 1, 1, O().flash === 'off' ? 0.12 : 0.9); if (flash && O().flash !== 'off') { const c = new THREE.Color(flash); f.set(c.r, c.g, c.b, 1); }
}
function snap() { const o = $('#photo'), x = o.getContext('2d'), w = innerWidth, h = innerHeight, S = Math.min(w / 4, h / 3); x.drawImage($('#c'), (w - S * 4) / 2 * $('#c').width / w, (h - S * 3) / 2 * $('#c').height / h, S * 4 * $('#c').width / w, S * 3 * $('#c').height / h, 0, 0, o.width, o.height); }
function certificate() {
  mode = 'cert'; quiet(); if (document.exitPointerLock) document.exitPointerLock(); const D = dead.note || DEATHS[dead.id], n = Object.keys(save.found).length; sfx.paper(); setTimeout(() => sfx.stamp(), 300);
  $('#c-no').textContent = 'No. ' + String(save.n).padStart(5, '0'); $('#c-time').textContent = clock(G.time) + ' AM, Sunday'.replace(', Sunday', ''); $('#c-place').textContent = D[3]; $('#c-cause').textContent = D[0]; $('#c-factor').textContent = D[1]; $('#c-next').textContent = D[2];
  $('#c-new').textContent = dead.first ? `New. ${n} of ${IDS.length} on file` : `Again. ${save.found[dead.id]} times now`; const far = cp && (cp.z !== 'home' || cp.o.street); $('#b-again').textContent = far ? 'Try again from ' + ({ home: 'the front steps', ride: 'the bus', downtown: 'downtown', office: cp.o.top ? 'the 9th floor' : 'the lobby' })[cp.z] : 'Try again'; $('#b-wake').hidden = !far; $('#cert').hidden = false; $('#cert .sheet').scrollTop = 0;
}
const ENDS = { ontime: ['On time', 'You clock in at {t}. The machine stamps your card. Nobody else is here. You look at the date on the card.', 'It’s Sunday.', 'Employee of the day, by default'], late: ['Late', 'You clock in at {t}. A note is taped to the machine: “You’re fired. Sorry about Linda’s cake.” You go back down, walk outside and step off the curb.', 'The 14 is on time.', 'Terminated, then terminated'], fired: ['Fired by text', '9:30. Your phone buzzes one last time: “Don’t bother coming in. Linda has your mug.” You are still nowhere near a time clock. You step off the curb to read it again.', 'The 14 is on time.', 'Terminated in both senses'], sick: ['Called in sick', 'They tell you to feel better. You get back into bed. It’s warm. The fan is making that noise again.', 'You should have gone to work.', 'Stayed home'] };
function ending(k) { if (mode !== 'play') return; mode = 'end'; quiet(); if (document.exitPointerLock) document.exitPointerLock(); const first = !save.ends[k]; save.ends[k] = 1; if (k === 'ontime' && O().pace !== 'relaxed' && (!save.best || G.time < save.best)) save.best = G.time; if (k === 'sick') { save.found.fan = (save.found.fan || 0) + 1; save.n++; } store(); const E = ENDS[k]; if (k === 'late' || k === 'fired') { sfx.horn(); setTimeout(() => sfx.carhit(), 700); } else if (k === 'sick') { sfx.fan(); setTimeout(() => sfx.snap(), 900); setTimeout(() => sfx.crash(), 1300); } $('#e-h').textContent = E[0]; $('#e-t').textContent = E[1].replace('{t}', clock(G.time)); $('#e-p').textContent = E[2]; $('#e-n').textContent = `Ending ${Object.keys(save.ends).length} of 4` + (save.best ? `. Earliest arrival ${clock(save.best)}` : ''); $('#endc').hidden = false; $('#hud').hidden = true; cp = null; }

// ---- player
let low = false; const roof = (H, r = 0.2) => zone.cols.find(c => p.x > c.x0 - r && p.x < c.x1 + r && p.z > c.z0 - r && p.z < c.z1 + r && c.y0 > p.y + 0.9 && c.y0 < p.y + H);
function move(dt) {
  if (zone.t < 0.05) return; let f = (K('fwd', 'ArrowUp') ? 1 : 0) - (K('back', 'ArrowDown') ? 1 : 0), r = (K('right', 'ArrowRight') ? 1 : 0) - (K('left', 'ArrowLeft') ? 1 : 0); if (touch.mx || touch.mz) { r = touch.mx; f = -touch.mz; }
  low = ducking() || (low && !!roof(1.75, 0.3)); if (!low) { const at = (H, X, Z) => zone.cols.some(c => X > c.x0 - 0.27 && X < c.x1 + 0.27 && Z > c.z0 - 0.27 && Z < c.z1 + 0.27 && c.y1 > p.y + 0.38 && c.y0 < p.y + H), k = p.g ? 0 : 0.06, X = p.x + p.v.x * k, Z = p.z + p.v.z * k; if ((at(1.7, p.x, p.z) && !at(1.05, p.x, p.z)) || (k && at(1.7, X, Z) && !at(1.05, X, Z))) low = true; } // duck through a gap mid-jump
  const cr = low, run = ((K('run', 'ShiftRight') || touch.run) !== (O().run === 'always')) && !cr, l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; } let sp = cr ? 1.55 : run ? 5.7 : 3.05; if (G.hold || G.stuck || wake > 0) sp = 0;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), wx = (-sy * f + cy * r) * sp, wz = (-cy * f - sy * r) * sp, k = Math.min(1, dt * (p.g ? 12 : 5)); p.v.x += (wx - p.v.x) * k; p.v.z += (wz - p.v.z) * k;
  if ((K('jump') || touch.jump) && p.g && sp) { p.v.y = 4.3; p.g = false; p.top = p.y; } touch.jump = false; p.v.y -= 11.5 * dt;
  const H = cr ? 1.05 : 1.7, R = 0.27, hit = (x, z) => { for (const c of zone.cols) if (x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R && c.y1 > p.y + 0.38 && c.y0 < p.y + H) return true; return false; };
  for (let k = 0; k < 4; k++) { let b = null, bd = 0; for (const c of zone.cols) if (p.x > c.x0 - R && p.x < c.x1 + R && p.z > c.z0 - R && p.z < c.z1 + R && c.y1 > p.y + 0.38 && c.y0 < p.y + H) { const o = [p.x - c.x0 + R, c.x1 + R - p.x, p.z - c.z0 + R, c.z1 + R - p.z], m = Math.min(...o); if (m > bd) { bd = m; b = [m, o.indexOf(m)]; } } if (!b) break; const m = b[0] + 0.001; if (b[1] === 0) p.x -= m; else if (b[1] === 1) p.x += m; else if (b[1] === 2) p.z -= m; else p.z += m; } // pushed out of anything that moved into you
  const slip = (ax, to, h) => { // caught a door frame or a corner by the shoulder: ease round it
    const o = ax === 'x' ? 'z' : 'x', push = Math.abs(ax === 'x' ? wx : wz), side = Math.abs(ax === 'x' ? wz : wx); if (push < 0.5 || side > push * 1.5) return;
    for (const d of [0.08, 0.16, 0.24, 0.32, 0.4]) for (const e of [1, -1]) { const q = p[o] + d * e; if (!(ax === 'x' ? hit(to, q) : hit(q, to))) { const m = p[o] + e * Math.min(d, push * 0.8 * h); if (!(ax === 'x' ? hit(p.x, m) : hit(m, p.z))) p[o] = m; return; } } };
  const inside = false, n = Math.ceil(Math.max(Math.abs(p.v.x), Math.abs(p.v.z)) * dt / 0.1) || 1; for (let i = 0; i < n; i++) { let nx = p.x + p.v.x * dt / n, nz; if (inside || !hit(nx, p.z)) p.x = nx; else { slip('x', nx, dt / n); p.v.x = 0; } nz = p.z + p.v.z * dt / n; if (inside || !hit(p.x, nz)) p.z = nz; else { slip('z', nz, dt / n); p.v.z = 0; } }
  const was = p.y; p.y += p.v.y * dt; if (p.v.y > 0) { const c = roof(H); if (c) { p.y = Math.max(was - 0.02, Math.min(p.y, c.y0 - H - 0.005)); p.v.y = Math.min(0, p.v.y); } } const fl = zone.floorAt(p.x, p.z, Math.max(was, p.y), 0.4, 0.06); p.fell = 0;
  if (p.y <= fl + 0.002 || (p.g && p.v.y <= 0 && was - fl < 0.3)) { if (!p.g) { p.fell = p.top - fl; if (p.fell > 0.5) sfx.step(zone.surf(), 1.3); } p.y = p.g && fl > was ? Math.min(fl, was + dt * 4) : p.g && fl < was - 0.01 ? Math.max(fl, was - dt * 5) : fl; p.v.y = 0; p.g = true; p.top = p.y; } else { if (p.g) p.top = was; p.g = false; p.top = Math.max(p.top, p.y); }
  const v = G.speed(); if (p.g && v > 0.5) { stepD += v * dt; bob += v * dt; if (stepD > (run ? 1.5 : 1.1)) { stepD = 0; sfx.step(zone.surf(), cr ? 0.35 : run ? 1.2 : 0.8); } } eye += ((cr ? 0.92 : 1.6) - eye) * Math.min(1, dt * 11);
}
const fwd = V(0, 0, 0), tv = V(0, 0, 0);
function aim() { let best = null, bs = isTouch ? 0.78 : 0.86; cam.getWorldDirection(fwd); for (const i of zone.ints) { const d = i.p.distanceTo(cam.position); if (d > i.r) continue; const dot = tv.subVectors(i.p, cam.position).normalize().dot(fwd), sc = dot + (d < 0.8 ? 0.1 : 0); if (sc > bs && i.label()) { bs = sc; best = i; } } target = best; const e = $('#use'); if (best) { $('#use span').textContent = best.label(); e.classList.add('on'); } else e.classList.remove('on'); }
function use() { if (mode === 'play' && target && target.label() && wake <= 0) target.act(); }

function step(dt) {
  real += dt; tickActors(mode === 'dying' && dead.t < 0.7 ? dt * 0.42 : dt); if (capT > 0 && (capT -= dt) <= 0) $('#cap').classList.remove('on'); shake = Math.max(0, shake - dt * 1.1); lurch *= Math.exp(-dt * 3); const fw = view.u.flash.value; fw.w = Math.max(0, fw.w - dt * 2.6);
  if (mode === 'title') { zone.t += dt; for (const f of zone.ups.slice()) f(dt); const a = real * 0.05; cam.position.set(30 + Math.sin(a) * 3, 2.5, 1.2); cam.rotation.set(0.05, 1.18 + Math.sin(a * 1.3) * 0.08, 0); return; }
  if (mode === 'play') {
    wake = Math.max(0, wake - dt); const before = G.time; G.time += dt / ({ relaxed: 4.5, cruel: 2 }[O().pace] || 3); if (before < 525 && G.time >= 525) G.say('8:45. You should be nearly there.'); if (before < 540 && G.time >= 540) { G.say('9:00. You are now late. They might give you until half past.', 5); sfx.alarm(); } if (before < 555 && G.time >= 555) G.say('9:15. Your phone is buzzing. It is the office.', 4); if (G.time >= 570) { ending('fired'); return; }
    move(dt); zone.t += dt; const z = zone; for (const f of z.ups.slice()) { f(dt); if (mode !== 'play' || zone !== z) break; }
    if (zone.name === 'home' && p.z < 7.7 && p.y < 1 && !cp.o.street) G.mark('home', { street: true });
  }
  if (mode === 'play') { const w = wake > 0 ? Math.min(1, wake / 1.1) : 0, e = w * w * (3 - 2 * w); cam.position.set(p.x, p.y + eye + (O().bob === 'off' ? 0 : 1) * Math.sin(bob * 5.6) * 0.022 * Math.min(1, G.speed() / 3), p.z); cam.rotation.set(pitch + lurch * -0.12, yaw, O().bob === 'off' ? 0 : Math.sin(bob * 2.8) * 0.003); if (e) { cam.position.lerp(V(7.6, 4.0, 9.8), e); cam.rotation.x += e * 1.35; cam.rotation.z += e * 0.25; } aim(); $('#clk').textContent = clock(G.time); $('#clk').classList.toggle('late', G.time >= 540); }
  if (mode === 'dying' || mode === 'cert') {
    const d = dead, slow = d.t < 0.7 ? 0.42 : 1; d.t += dt; zone.t += dt * slow; const o = mode; mode = 'watch'; hush(o === 'cert' ? 2 : 1); for (const f of zone.ups.slice()) f(dt * slow); hush(0); mode = o; if (d.style !== 'flat') { d.acc += dt * slow; while (d.acc > 1 / 60) { d.acc -= 1 / 60; physics(d, 1 / 60); } } pose(d);
    const k = Math.min(1, d.t / 0.45), e = 1 - (1 - k) ** 3, h = d.pts.hip; d.look = d.look || h.clone(); d.look.lerp(h, Math.min(1, dt * 6)); const c = V(d.cam.x, d.cam.y, d.cam.z), dist = Math.hypot(h.x - c.x, h.z - c.z); if (dist > 7 && !d.fix) { d.cam.x += (h.x - c.x) * dt * 1.4; d.cam.z += (h.z - c.z) * dt * 1.4; } if (h.y < d.cam.y - 6) d.cam.y -= dt * 6; if (!d.fix && d.t > d.chk + 0.3) { d.chk = d.t; if (zone.blocked(V(h.x, h.y + 0.3, h.z), d.cam)) { const q = pickCam(d); if (d.t < 0.9) d.cam = q; else { d.cam = q; d.from.copy(q); } } } if (!d.fix && !d.re && d.t > 0.8) { d.re = 1; if (dist > 4.6 || !sees(d.cam, d)) { d.cam = pickCam(d); d.from.copy(d.cam); d.look.copy(h); } } fly(dt * slow); cam.position.lerpVectors(d.from, d.cam, e); cam.lookAt(d.look); if (mode === 'dying' && d.t > 2.7) certificate();
  }
  if (shake) { const q = shake * O().shake; cam.position.x += (Math.random() - 0.5) * q * 0.12; cam.position.y += (Math.random() - 0.5) * q * 0.12; cam.rotation.z += (Math.random() - 0.5) * q * 0.03; }
}
function draw() { const f = dead && mode !== 'play' ? dead.pts.hip : mode === 'title' ? V(24, 0, 0) : p; ear(cam.position, cam.getWorldDirection(new THREE.Vector3())); if (mode !== 'title' && mode !== 'end') room(zone.room()); inside(mode !== 'title' && zone.indoor(p) && zone.name !== 'ride'); const inn = mode !== 'title' && zone.indoor(p); view.render(f, inn && zone.name === 'office' && p.x < 20 ? 'warm' : inn, inn && zone.name === 'home' && p.y > 2.4); if (dead && !dead.photo && dead.t > 0.95) { dead.photo = 1; snap(); } }
let last = 0, slowN = 0; function frame(t) { requestAnimationFrame(frame); if (G.manual) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); if (t - last > 34) slowN++; else slowN = Math.max(0, slowN - 0.5); if (view.auto && slowN > 50 && view.scale > 0.5) { view.scale -= 0.15; slowN = 0; view.size(); } last = t; if (mode !== 'pause') step(dt); draw(); }

// ---- input
const cv = $('#c'); let isTouch = matchMedia('(pointer: coarse)').matches, drag = null;
function lock() { if (isTouch) return; try { const r = cv.requestPointerLock && cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch {} }
const look = (dx, dy, k = 0.0022) => { yaw -= dx * k * save.sens; pitch = Math.max(-1.5, Math.min(1.5, pitch - dy * k * save.sens * (O().invert === 'on' ? -1 : 1))); };
let locked = false; document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === cv; if (locked && !l && mode === 'play') pause(); locked = l; });
addEventListener('mousemove', e => { if (mode === 'play' && (locked || drag)) look(e.movementX, e.movementY); });
cv.addEventListener('mousedown', () => { if (isTouch) return; if (mode === 'play' && !locked) { drag = true; lock(); } else if (mode === 'play') use(); else if (mode === 'dying' && dead.t > 1) certificate(); }); addEventListener('mouseup', () => drag = null);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && mode === 'play') e.preventDefault(); if (e.repeat) return; keys[e.code] = 1; if (e.code === save.keys.duck && O().duck === 'toggle' && mode === 'play') ducked = !ducked; if (e.code === save.keys.use || (e.code === 'KeyF' && !bound('KeyF'))) use(); if (mode === 'cert' && (e.code === 'KeyR' || e.code === 'Enter')) { e.preventDefault(); begin(false); } if ((e.code === 'Escape' || (e.code === 'KeyP' && !bound('KeyP')))) { if (mode === 'play') pause(); else if (mode === 'pause' && e.code === 'KeyP') resume(); } });
addEventListener('keyup', e => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; if (mode === 'play') pause(); }); addEventListener('resize', () => view.size()); document.addEventListener('contextmenu', e => e.preventDefault());
function pause() { if (G.manual) return; mode = 'pause'; quiet(); $('#p-go').textContent = 'Keep going'; $('#pause h2').textContent = 'Paused'; $('#pause').classList.remove('fromtitle'); $('#pause').hidden = false; $('#pause .sheet').scrollTop = 0; if (document.exitPointerLock) document.exitPointerLock(); }
function resume() { $('#pause').hidden = true; mode = 'play'; lock(); }
// Touch: left thumb walks, right thumb looks, a tap uses whatever is in the middle of the screen. Switches on by itself the first time a finger lands.
let handed = false; function goTouch() {
  if (handed) return; handed = isTouch = true; document.body.classList.add('touch');  const T = new Map(), st = $('#stick'), nub = $('#stick i');
  cv.addEventListener('touchstart', e => { e.preventDefault(); initAudio(); for (const t of e.changedTouches) { if (mode === 'dying') { if (dead.t > 1) certificate(); return; } const u = t.clientX / innerWidth, left = (O().side === 'left' ? u > 0.58 : u < 0.42) && ![...T.values()].some(q => q.left); T.set(t.identifier, { left, x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, t0: performance.now(), far: 0 }); if (left) { st.style.left = t.clientX + 'px'; st.style.top = t.clientY + 'px'; st.classList.add('on'); } } }, { passive: false });
  cv.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const q = T.get(t.identifier); if (!q) continue; q.far = Math.max(q.far, Math.hypot(t.clientX - q.sx, t.clientY - q.sy)); if (q.left) { let dx = (t.clientX - q.sx) / 48, dy = (t.clientY - q.sy) / 48; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } if (l < 0.16) dx = dy = 0; touch.mx = dx; touch.mz = dy; nub.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; } else if (mode === 'play') look(t.clientX - q.x, t.clientY - q.y, 0.0052); q.x = t.clientX; q.y = t.clientY; } }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { const q = T.get(t.identifier); if (!q) continue; if (q.left) { touch.mx = touch.mz = 0; nub.style.transform = ''; st.classList.remove('on'); } if (e.type === 'touchend' && q.far < 12 && performance.now() - q.t0 < 320) use(); T.delete(t.identifier); } }; cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
  const tog = (q, k) => $(q).addEventListener('touchstart', e => { e.preventDefault(); touch[k] = !touch[k]; if (touch[k]) { const o = k === 'run' ? 'crouch' : 'run'; touch[o] = false; $('#t-' + o).classList.remove('on'); } $(q).classList.toggle('on', touch[k]); }); tog('#t-run', 'run'); tog('#t-crouch', 'crouch'); $('#t-jump').addEventListener('touchstart', e => { e.preventDefault(); touch.jump = true; }); $('#use').addEventListener('touchstart', e => { e.preventDefault(); use(); }); $('#t-pause').addEventListener('click', pause);
}
if (isTouch) goTouch(); else addEventListener('touchstart', goTouch, { capture: true, once: true, passive: true });

// ---- menus
function title() { clearBody(); items = new Map(); cp = null; for (const q of ['#cert', '#endc', '#pause', '#log', '#hud']) $(q).hidden = true; mode = 'title'; load('home'); p.set(30, 0, 60); zone.t = 5; $('#title').hidden = false; const n = Object.keys(save.found).length; $('#t-n').textContent = `${n} of ${IDS.length}`; $('#t-best').textContent = save.best ? `Earliest clock in: ${clock(save.best)}` : ''; if (!$('#logo').firstChild) $('#logo').innerHTML = logo(); if (document.exitPointerLock) document.exitPointerLock(); }
let back = '#title'; function log(from) { back = from; $(from).hidden = true; $('#log').hidden = false; const n = Object.keys(save.found).length; $('#l-n').textContent = `${n} of ${IDS.length} causes of death. ${save.n} certificates issued. ${Object.keys(save.ends).length} of 4 endings.`; const ol = $('#l-list'); ol.textContent = ''; let pl = ''; for (const id of IDS) { const D = DEATHS[id]; if (D[3] !== pl) { pl = D[3]; const h = document.createElement('li'); h.className = 'pl'; h.textContent = pl; ol.append(h); } const li = document.createElement('li'), c = save.found[id]; li.className = c ? 'got' : ''; const a = document.createElement('b'), b = document.createElement('span'); a.textContent = c ? D[0] : 'Not yet'; b.textContent = c ? D[1] + (c > 1 ? ` (${c} times)` : '') : ''; li.append(a, b); ol.append(li); } }
const on = (q, f) => $(q).addEventListener('click', () => { initAudio(); sfx.paper(); f(); });
on('#b-start', () => begin(true)); on('#b-log', () => log('#title')); on('#b-set', () => { $('#title').hidden = true; $('#pause').hidden = false; $('#p-go').textContent = 'Back'; $('#pause h2').textContent = 'Settings'; $('#pause').classList.add('fromtitle'); $('#pause .sheet').scrollTop = 0; }); on('#b-log2', () => log('#cert')); on('#l-back', () => { $('#log').hidden = true; $(back).hidden = false; }); on('#b-again', () => begin(false)); on('#b-wake', () => begin(true)); on('#b-menu', title); on('#e-again', () => begin(true)); on('#e-menu', title); on('#p-go', () => { $('#opts').drop();  if (mode === 'title') { $('#pause').hidden = true; $('#title').hidden = false; } else resume(); }); on('#p-restart', () => begin(true)); on('#p-menu', title);
const PIC = ['quality', 'shadows', 'ink', 'light', 'fov'];
function apply(k) { const s = O(); if (!k || PIC.includes(k)) view.setup({ ...s, shadows: s.shadows === 'on' }); setVol(save.vol); mix.fx = s.fx; mix.bg = s.bg; if (k === 'duck') ducked = false; const c = document.body.classList; for (const [n, v] of [['nocap', s.caps === 'off'], ['bigcap', s.caps === 'large'], ['nodot', s.dot === 'off'], ['noclk', s.clk === 'off'], ['swap', s.side === 'left'], ['tbs', s.big === 'small'], ['tbl', s.big === 'large']]) c.toggle(n, v); $('#use b').textContent = keyName(save.keys.use); if (k) store(); if (k === 'fx' || k === 'vol') sfx.pick(); }
const settings = () => buildSettings($('#opts'), save, apply); settings(); apply();
on('#p-reset', () => { save.set = { ...DEF }; save.sens = 1; save.vol = 0.7; save.keys = Object.fromEntries(Object.entries(KEYS).map(([a, v]) => [a, v[1]])); store(); settings(); apply(); });
{ const b = $('#p-wipe'); let sure = 0; b.addEventListener('blur', () => { sure = 0; b.textContent = 'Erase certificates'; }); on('#p-wipe', () => { if (!sure) { sure = 1; b.textContent = 'Sure? Press again'; return; } sure = 0; save.found = {}; save.passes = {}; save.ends = {}; save.best = 0; save.n = 0; store(); b.textContent = 'Erased'; if (mode === 'title') { $('#t-n').textContent = `0 of ${IDS.length}`; $('#t-best').textContent = ''; } }); }
{ const b = $('#p-full'), d = document, el = d.documentElement; if (!el.requestFullscreen) b.hidden = true; on('#p-full', () => { (d.fullscreenElement ? d.exitFullscreen() : el.requestFullscreen()).catch(() => {}); }); d.addEventListener('fullscreenchange', () => { b.textContent = d.fullscreenElement ? 'Leave full screen' : 'Full screen'; }); }
if (/[?&]dev\b/.test(location.search)) window.RL = { G, p, keys, step, draw, begin, load, use, aim, save, DEATHS, title, get mode() { return mode; }, set mode(m) { mode = m; }, get zone() { return zone; }, look: (y, q) => { yaw = y; pitch = q || 0; }, get dead() { return dead; }, get target() { return target; }, nowake() { wake = 0; }, view, cam, get fading() { return fading; } };
setupReal(view.r);
Promise.all([loadAssets(f => { $('#boot').textContent = 'Setting the alarm ' + Math.round(f * 100) + '%'; }), ...['900 20px Overpass', '700 20px Overpass', '700 20px "Courier Prime"', '400 20px "Reenie Beanie"'].map(f => document.fonts.load(f).catch(() => {}))]).catch(e => { $('#boot').textContent = 'Could not load the game files. Check your connection and refresh.'; throw e; }).then(() => { title(); requestAnimationFrame(frame); $('#boot').remove(); });
