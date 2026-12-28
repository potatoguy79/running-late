import { THREE, View, Geo, person } from './engine.js';
import { sfx, initAudio, setVol, quiet, room, inside, ear } from './audio.js';
import { ZONES } from './zones.js';
import { DEATHS } from './deaths.js';
const $ = q => document.querySelector(q), V = (x, y, z) => new THREE.Vector3(x, y, z), IDS = Object.keys(DEATHS);
let view; try { view = new View($('#c')); } catch (e) { $('#boot').textContent = 'This game needs 3D graphics (WebGL 2), and this browser has them off or missing.'; throw e; } const cam = view.cam; cam.rotation.order = 'YXZ';
let save = { found: {}, passes: {}, ends: {}, best: 0, n: 0, sens: 1, vol: 0.7 };
try { Object.assign(save, JSON.parse(localStorage.getItem('running-late') || '{}')); } catch {}
const store = () => { try { localStorage.setItem('running-late', JSON.stringify(save)); } catch {} };
const clock = m => { m = Math.floor(m); const h = Math.floor(m / 60); return `${(h + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')}`; };

let mode = 'title', zone, yaw = 0, pitch = 0, items = new Map(), cp = null, passed = new Set(), eye = 1.6, bob = 0, shake = 0, lurch = 0, stepD = 0, dead = null, real = 0, capT = 0, fading = false, wake = 0, target = null;
const keys = {}, touch = { on: false, mx: 0, mz: 0, run: false, crouch: false, jump: false };
const p = V(0, 0, 0); p.v = V(0, 0, 0); p.g = true; p.fell = 0; p.top = 0;
const G = {
  p, time: 420, hold: false, stuck: false, has: i => items.has(i), take(i, n) { items.set(i, n); hud(); }, drop(i) { items.delete(i); hud(); },
  speed: () => Math.hypot(p.v.x, p.v.z), crouched: () => !!(keys.KeyC || keys.ControlLeft || touch.crouch),
  say(t, s = 3.2) { $('#cap').textContent = t; $('#cap').classList.add('on'); capT = s; }, goal(t) { $('#goal').textContent = t; },
  shake(a) { shake = Math.max(shake, a); }, lurch(a) { lurch = a; }, face(y) { yaw = y; pitch = 0; },
  variant: id => (save.passes[id] || 0) >= 2, pass(id) { if (mode !== 'play' || passed.has(id)) return; passed.add(id); save.passes[id] = (save.passes[id] || 0) + 1; store(); },
  mark(z, o = {}) { cp = { z, o, time: G.time, items: new Map(items) }; },
  go(z, o = {}) { if (fading || mode !== 'play') return; fading = true; $('#fade').classList.add('on'); setTimeout(() => { load(z, o); if (!o.wrong) G.mark(z, o); fading = false; $('#fade').classList.remove('on'); }, G.fast ? 0 : 420); if (G.fast) { fading = true; } },
  die, end: ending,
};

function load(name, o = {}) {
  if (zone) { view.scene.remove(zone.group); zone.group.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map) { m.material.map.dispose(); m.material.dispose(); } }); }
  quiet(); G.hold = G.stuck = false; zone = ZONES[name](G, o); view.scene.add(zone.group); view.sunSide = name === 'downtown' ? 1 : 1;
  const s = o.street ? { x: 0, y: 0.2, z: 9, yaw: 0 } : o.top ? zone.spawnTop : zone.spawn; p.set(s.x, s.y, s.z); p.v.set(0, 0, 0); p.fell = 0; p.top = p.y; p.g = true; yaw = s.yaw; pitch = 0; eye = 1.6;
  G.goal(o.street ? 'Get to the stop on Alder Street. Take the 14.' : o.top ? 'Clock in. Back wall, middle.' : zone.first); if (o.top) zone.top = true;
}
function clearBody() { bits.count = 0; if (dead) { view.scene.remove(dead.g); dead = null; } view.u.flash.value.w = 0; }
function begin(fresh) {
  clearBody(); passed = new Set(); $('#cert').hidden = $('#title').hidden = $('#endc').hidden = $('#pause').hidden = $('#log').hidden = true; $('#hud').hidden = false; $('#cap').classList.remove('on');
  if (fresh || !cp) { items = new Map(); G.time = 420; load('home'); cp = null; G.mark('home'); wake = 1.7; sfx.alarm(); G.say('7:00. Shift starts at 9:00. The 14 goes downtown.', 4.5); }
  else { items = new Map(cp.items); G.time = cp.time; load(cp.z, cp.o); wake = 0; }
  mode = 'play'; hud(); lock();
}
function hud() { $('#items').textContent = [...items.values()].join('  ·  '); }

// ---- the body: a small verlet ragdoll
const PT = { head: [0, 1.62, 0], chest: [0, 1.3, 0], hip: [0, 0.86, 0], eL: [-0.36, 1.1, 0], eR: [0.36, 1.1, 0], hL: [-0.42, 0.84, 0], hR: [0.42, 0.84, 0], kL: [-0.12, 0.45, -0.03], kR: [0.12, 0.45, -0.03], fL: [-0.13, 0.06, 0], fR: [0.13, 0.06, 0] };
const ST = [['head', 'chest'], ['chest', 'hip'], ['head', 'hip', 0.4], ['chest', 'eL'], ['chest', 'eR'], ['eL', 'hL'], ['eR', 'hR'], ['hip', 'kL'], ['hip', 'kR'], ['kL', 'fL'], ['kR', 'fR'], ['kL', 'kR', 0.15], ['eL', 'eR', 0.15], ['hip', 'eL', 0.05], ['hip', 'eR', 0.05]];
function body(style, imp) {
  const burnt = style === 'burn' || style === 'shock', dressed = items.has('uniform'), top = burnt ? '#2b2b2e' : dressed ? '#f7f2e6' : '#86a9c4', leg = burnt ? '#1d1d20' : dressed ? '#39424e' : '#86a9c4', skin = burnt ? '#46403c' : '#d9a47c';
  const g = new THREE.Group(), pts = {}, cy = Math.cos(yaw), sy = Math.sin(yaw), low = G.crouched() ? 0.65 : 1;
  for (const k in PT) { const [x, y, z] = PT[k]; const q = V(p.x + x * cy + z * sy, p.y + y * low, p.z - x * sy + z * cy); const kick = k === 'head' || k === 'chest' ? 1.15 : k[0] === 'f' ? 0.65 : 1; q.o = q.clone().addScaledVector(V(imp.x * kick + Math.random() - 0.5, imp.y * (0.9 + Math.random() * 0.2), imp.z * kick + Math.random() - 0.5), -1 / 60); pts[k] = q; }
  const st = ST.map(([a, b, w = 1]) => ({ a: pts[a], b: pts[b], w, l: Math.hypot(...PT[a].map((v, i) => v - PT[b][i])) }));
  const bone = (a, b, w, d, c, over = 0.04) => { const l = Math.hypot(...PT[a].map((v, i) => v - PT[b][i])); const m = new Geo().box(0, -l / 2 - over, 0, w, l + over * 2, d, c).mesh(); m.a = pts[a]; m.b = pts[b]; g.add(m); return m; };
  const hd = new Geo().egg(0, 0, 0, 0.16, skin, 0.94, 1.16, 1).egg(0, 0.06, 0.03, 0.17, '#3a2c25', 1, 0.8, 1).box(0, -0.02, -0.17, 0.045, 0.06, 0.05, skin).egg(-0.055, 0.03, -0.15, 0.018, '#1d2430').egg(0.055, 0.03, -0.15, 0.018, '#1d2430').egg(0, -0.08, -0.145, 0.03, '#5d2a24', 1, 0.8, 0.5).mesh(); hd.a = hd.b = pts.head; if (burnt) hd.add(new Geo().box(-.07, .16, 0, .05, .16, .05, '#1d1d20', [0, 0, .4]).box(.06, .16, .04, .05, .18, .05, '#1d1d20', [0, 0, -.3]).box(0, .18, -.05, .05, .17, .05, '#1d1d20').mesh()); g.add(hd);
  const t = bone('chest', 'hip', 0.42, 0.24, top, 0.1); if (dressed && !burnt) t.add(new Geo().box(0, -0.25, -0.13, 0.08, 0.45, 0.02, '#b8493d').mesh());
  for (const s of ['L', 'R']) { bone('chest', 'e' + s, 0.13, 0.13, top); bone('e' + s, 'h' + s, 0.11, 0.11, skin); bone('hip', 'k' + s, 0.17, 0.17, leg); bone('k' + s, 'f' + s, 0.14, 0.14, leg); const f = new Geo().box(0, -0.06, -0.04, 0.14, 0.1, 0.27, '#23262c').mesh(); f.a = f.b = pts['f' + s]; g.add(f); }
  view.scene.add(g); return { g, pts, st, hd };
}
const UP = V(0, 1, 0), tv = V(0, 0, 0);
function physics(d, h) {
  const list = Object.values(d.pts), flat = d.style === 'flat';
  for (const q of list) { const vx = q.x - q.o.x, vy = q.y - q.o.y, vz = q.z - q.o.z; q.o.copy(q); q.x += vx * 0.995; q.y += vy * 0.995 - 9.8 * h * h; q.z += vz * 0.995; if (d.style === 'shock' && d.t < 0.8) { q.x += (Math.random() - 0.5) * 0.035; q.z += (Math.random() - 0.5) * 0.035; } }
  for (let i = 0; i < 6; i++) { for (const s of d.st) { tv.subVectors(s.b, s.a); const l = tv.length() || 0.001, k = (l - s.l) / l * 0.5 * s.w; s.a.addScaledVector(tv, k); s.b.addScaledVector(tv, -k); }
    for (const q of list) { const f = zone.floorAt(q.x, q.z, q.y, 0.12) + 0.09; if (q.y < f) { if (q.o.y - q.y > 0.045 && i === 0 && d.last < d.t - 0.25) { d.last = d.t; sfx.thud(); } q.y = f; q.o.x += (q.x - q.o.x) * 0.22; q.o.z += (q.z - q.o.z) * 0.22; }
      for (const c of zone.cols) if (q.o.y < c.y0 && q.y > c.y0 - 0.1 && q.y < c.y1 + 0.6 && q.x > c.x0 && q.x < c.x1 && q.z > c.z0 && q.z < c.z1) { q.y = c.y0 - 0.1; q.o.y = q.y + 0.01; }
      for (const c of zone.cols) if (q.y > c.y0 && q.y < c.y1 - 0.25 && q.x > c.x0 - 0.08 && q.x < c.x1 + 0.08 && q.z > c.z0 - 0.08 && q.z < c.z1 + 0.08) { const a = [q.x - c.x0 + 0.08, c.x1 + 0.08 - q.x, q.z - c.z0 + 0.08, c.z1 + 0.08 - q.z], m = Math.min(...a), j = a.indexOf(m); if (j === 0) q.x -= m; else if (j === 1) q.x += m; else if (j === 2) q.z -= m; else q.z += m; } } }
  if (d.pin) for (const k of ['chest', 'hip']) { const q = d.pts[k], f = zone.floorAt(q.x, q.z, q.y, 0.3) + 0.1; q.y += (f - q.y) * 0.2; }
}
function pose(d) {
  for (const m of d.g.children) { if (m.a === m.b) { m.position.copy(m.a); const o = m === d.hd ? d.pts.chest : null; if (o) m.quaternion.setFromUnitVectors(UP, tv.subVectors(m.a, o).normalize()); continue; } m.position.addVectors(m.a, m.b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, tv.subVectors(m.a, m.b).normalize()); }
  if (d.style === 'flat') { const f = zone.floorAt(d.pts.hip.x, d.pts.hip.z, d.pts.hip.y, 0.5); d.g.scale.y = 0.1; d.g.position.y = f * 0.9 + 0.02; }
}
function pickCam(d) { // find somewhere to stand where the body is actually visible
  const c = d.pts.hip, base = yaw + 0.7, a0 = V(c.x, c.y + 0.3, c.z), tries = []; if (c.y < d.sy - 1) for (let i = 0; i < 8; i++) tries.push(V(c.x + Math.sin(i * 0.8) * 0.55, d.sy + 2.3, c.z + Math.cos(i * 0.8) * 0.55), V(c.x + Math.sin(i * 0.8) * 0.3, d.sy + 1.5, c.z + Math.cos(i * 0.8) * 0.3));
  for (const r of [4.2, 3.2, 2.3, 1.6, 1.1]) for (const up of [1.7, 1.1, 2.6, 0.6]) for (let i = 0; i < 12; i++) { const a = base + i * 0.5236; tries.push(V(c.x + Math.sin(a) * r, c.y + up, c.z + Math.cos(a) * r)); }
  const chest = d.pts.head.clone(); chest.y += 0.15; return tries.find(q => !zone.blocked(a0, q) && !zone.blocked(chest, q)) || tries.find(q => !zone.blocked(a0, q)) || V(c.x + 0.2, c.y + 1.4, c.z + 0.6);
}
// ---- flying bits: fire, sparks, water, dust
const FX = { burn: ['#ffb52e', '#e8692c', '#c94f3d', '#5b5a58', '#3b3a3c'], shock: ['#fff6c0', '#ffe27a', '#ffffff'], wet: ['#8fc6e8', '#bfe8f0', '#5f9fc4'], flat: ['#cbc2af', '#a89f8c', '#e8dcc3'], '': ['#e8dcc3', '#cbc2af'] }, bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshBasicMaterial(), 110); bits.frustumCulled = false; bits.count = 0; view.scene.add(bits); let bl = []; const bm = new THREE.Object3D(), bc = new THREE.Color();
function burst(kind, at) { const C = FX[kind] || FX[''], n = kind === 'burn' ? 110 : kind === '' ? 14 : 55; bl = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.5, s = (kind === 'burn' ? 9 : kind === '' ? 2 : 4.5) * (0.3 + Math.random() * 0.8); bl.push({ p: at.clone(), v: V(Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s, Math.sin(a) * Math.cos(e) * s), r: (kind === 'burn' ? 0.42 : kind === 'shock' ? 0.05 : 0.1) * (0.4 + Math.random()), g: kind === 'burn' ? -1 : -9, l: 0.5 + Math.random() * (kind === 'burn' ? 1.1 : 0.7), t: 0 }); bits.setColorAt(i, bc.set(C[i % C.length])); } bits.count = n; bits.instanceColor.needsUpdate = true; }
function fly(dt) { if (!bits.count) return; let live = 0; bl.forEach((b, i) => { b.t += dt; b.v.y += b.g * dt; b.v.multiplyScalar(1 - dt * 1.8); b.p.addScaledVector(b.v, dt); const k = Math.max(0, 1 - b.t / b.l); if (k) live++; bm.position.copy(b.p); bm.rotation.set(b.t * 5 + i, b.t * 4, i); bm.scale.setScalar(b.r * Math.sqrt(k) + 1e-4); bm.updateMatrix(); bits.setMatrixAt(i, bm.matrix); }); bits.instanceMatrix.needsUpdate = true; if (!live) bits.count = 0; }
function die(id, { imp = V(0, 2, 0), style = '', flash = null, pin = false, from = null } = {}) {
  if (mode !== 'play' || G.god || wake > 0.3) return; mode = 'dying'; save.n++; const first = !save.found[id]; save.found[id] = (save.found[id] || 0) + 1; store();
  if (style === 'flat') sfx.crash();
  dead = { ...body(style, style === 'flat' ? V(imp.x * 3, 1, imp.z * 3 + 2.5) : imp), id, style, sy: p.y, chk: 0, t: 0, acc: 0, last: 0, first, pin, photo: null }; if (style === 'flat') for (let i = 0; i < 70; i++) physics(dead, 1 / 60);
  burst(style, V(p.x, p.y + 0.9, p.z)); dead.fix = from; dead.cam = from || pickCam(dead); dead.from = cam.position.clone(); shake = Math.max(shake, 0.5); $('#hud').hidden = true; G.hold = false; const f = view.u.flash.value; f.set(1, 1, 1, 0.9); if (flash) { const c = new THREE.Color(flash); f.set(c.r, c.g, c.b, 1); }
}
function snap() { const o = $('#photo'), x = o.getContext('2d'), w = innerWidth, h = innerHeight, S = Math.min(w / 4, h / 3); x.drawImage($('#c'), (w - S * 4) / 2 * $('#c').width / w, (h - S * 3) / 2 * $('#c').height / h, S * 4 * $('#c').width / w, S * 3 * $('#c').height / h, 0, 0, o.width, o.height); }
function certificate() {
  mode = 'cert'; quiet(); if (document.exitPointerLock) document.exitPointerLock(); const D = DEATHS[dead.id], n = Object.keys(save.found).length; sfx.paper(); setTimeout(() => sfx.stamp(), 300);
  $('#c-no').textContent = 'No. ' + String(save.n).padStart(5, '0'); $('#c-time').textContent = clock(G.time) + ' AM, Sunday'.replace(', Sunday', ''); $('#c-place').textContent = D[3]; $('#c-cause').textContent = D[0]; $('#c-factor').textContent = D[1]; $('#c-next').textContent = D[2];
  $('#c-new').textContent = dead.first ? `New. ${n} of ${IDS.length} on file` : `Again. ${save.found[dead.id]} times now`; const far = cp && (cp.z !== 'home' || cp.o.street); $('#b-again').textContent = far ? 'Try again from ' + ({ home: 'the front steps', ride: 'the bus', downtown: 'downtown', office: cp.o.top ? 'the 9th floor' : 'the lobby' })[cp.z] : 'Try again'; $('#b-wake').hidden = !far; $('#cert').hidden = false; $('#cert .sheet').scrollTop = 0;
}
const ENDS = { ontime: ['On time', 'You clock in at {t}. The machine stamps your card. Nobody else is here. You look at the date on the card.', 'It’s Sunday.', 'Employee of the day, by default'], late: ['Late', 'You clock in at {t}. A note is taped to the machine: “You’re fired. Sorry about Linda’s cake.” You go back down, walk outside and step off the curb.', 'The 14 is on time.', 'Terminated, then terminated'], sick: ['Called in sick', 'They tell you to feel better. You get back into bed. It’s warm. The fan is making that noise again.', 'You should have gone to work.', 'Stayed home'] };
function ending(k) { if (mode !== 'play') return; mode = 'end'; quiet(); if (document.exitPointerLock) document.exitPointerLock(); const first = !save.ends[k]; save.ends[k] = 1; if (k === 'ontime' && (!save.best || G.time < save.best)) save.best = G.time; if (k === 'sick') { save.found.fan = (save.found.fan || 0) + 1; save.n++; } store(); const E = ENDS[k]; if (k === 'late') { sfx.horn(); setTimeout(() => sfx.carhit(), 700); } else if (k === 'sick') { sfx.fan(); setTimeout(() => sfx.snap(), 900); setTimeout(() => sfx.crash(), 1300); } $('#e-h').textContent = E[0]; $('#e-t').textContent = E[1].replace('{t}', clock(G.time)); $('#e-p').textContent = E[2]; $('#e-n').textContent = `Ending ${Object.keys(save.ends).length} of 3` + (save.best ? `. Earliest arrival ${clock(save.best)}` : ''); $('#endc').hidden = false; $('#hud').hidden = true; cp = null; }

// ---- player
function move(dt) {
  if (zone.t < 0.05) return; let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); if (touch.mx || touch.mz) { r = touch.mx; f = -touch.mz; }
  const cr = G.crouched(), run = (keys.ShiftLeft || keys.ShiftRight || touch.run) && !cr, l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; } let sp = cr ? 1.55 : run ? 5.7 : 3.05; if (G.hold || G.stuck || wake > 0) sp = 0;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), wx = (-sy * f + cy * r) * sp, wz = (-cy * f - sy * r) * sp, k = Math.min(1, dt * (p.g ? 12 : 3)); p.v.x += (wx - p.v.x) * k; p.v.z += (wz - p.v.z) * k;
  if ((keys.Space || touch.jump) && p.g && sp) { p.v.y = 4.3; p.g = false; p.top = p.y; } touch.jump = false; p.v.y -= 11.5 * dt;
  const H = cr ? 1.05 : 1.7, R = 0.27, hit = (x, z) => { for (const c of zone.cols) if (x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R && c.y1 > p.y + 0.38 && c.y0 < p.y + H) return true; return false; };
  const inside = hit(p.x, p.z), n = Math.ceil(Math.max(Math.abs(p.v.x), Math.abs(p.v.z)) * dt / 0.1) || 1; for (let i = 0; i < n; i++) { const nx = p.x + p.v.x * dt / n, nz = p.z + p.v.z * dt / n; if (inside || !hit(nx, p.z)) p.x = nx; else p.v.x = 0; if (inside || !hit(p.x, nz)) p.z = nz; else p.v.z = 0; }
  const was = p.y; p.y += p.v.y * dt; const fl = zone.floorAt(p.x, p.z, Math.max(was, p.y), 0.4, 0.06); p.fell = 0;
  if (p.y <= fl + 0.002 || (p.g && p.v.y <= 0 && was - fl < 0.3)) { if (!p.g) { p.fell = p.top - fl; if (p.fell > 0.5) sfx.step(zone.surf(), 1.3); } p.y = p.g && fl > was ? Math.min(fl, was + dt * 4) : p.g && fl < was - 0.01 ? Math.max(fl, was - dt * 5) : fl; p.v.y = 0; p.g = true; p.top = p.y; } else { if (p.g) p.top = was; p.g = false; p.top = Math.max(p.top, p.y); }
  const v = G.speed(); if (p.g && v > 0.5) { stepD += v * dt; bob += v * dt; if (stepD > (run ? 1.5 : 1.1)) { stepD = 0; sfx.step(zone.surf(), cr ? 0.35 : run ? 1.2 : 0.8); } } eye += ((cr ? 0.92 : 1.6) - eye) * Math.min(1, dt * 11);
}
const fwd = V(0, 0, 0);
function aim() { let best = null, bs = 0.86; cam.getWorldDirection(fwd); for (const i of zone.ints) { const d = i.p.distanceTo(cam.position); if (d > i.r) continue; const dot = tv.subVectors(i.p, cam.position).normalize().dot(fwd), sc = dot + (d < 0.8 ? 0.1 : 0); if (sc > bs && i.label()) { bs = sc; best = i; } } target = best; const e = $('#use'); if (best) { $('#use span').textContent = best.label(); e.classList.add('on'); } else e.classList.remove('on'); }
function use() { if (mode === 'play' && target && target.label() && wake <= 0) target.act(); }

function step(dt) {
  real += dt; if (capT > 0 && (capT -= dt) <= 0) $('#cap').classList.remove('on'); shake = Math.max(0, shake - dt * 1.1); lurch *= Math.exp(-dt * 3); const fw = view.u.flash.value; fw.w = Math.max(0, fw.w - dt * 2.6);
  if (mode === 'title') { zone.t += dt; for (const f of zone.ups.slice()) f(dt); const a = real * 0.05; cam.position.set(30 + Math.sin(a) * 3, 2.5, 1.2); cam.rotation.set(0.05, 1.18 + Math.sin(a * 1.3) * 0.08, 0); return; }
  if (mode === 'play') {
    wake = Math.max(0, wake - dt); const before = G.time; G.time += dt / 2; if (before < 525 && G.time >= 525) G.say('8:45. You should be nearly there.'); if (before < 540 && G.time >= 540) { G.say('9:00. You are now late. Go in anyway, maybe nobody noticed.', 5); sfx.alarm(); }
    move(dt); zone.t += dt; const z = zone; for (const f of z.ups.slice()) { f(dt); if (mode !== 'play' || zone !== z) break; }
    if (zone.name === 'home' && p.z < 7.7 && p.y < 1 && !cp.o.street) G.mark('home', { street: true });
  }
  if (mode === 'play') { const w = wake > 0 ? Math.min(1, wake / 1.1) : 0, e = w * w * (3 - 2 * w); cam.position.set(p.x, p.y + eye + Math.sin(bob * 5.6) * 0.022 * Math.min(1, G.speed() / 3), p.z); cam.rotation.set(pitch + lurch * -0.12, yaw, Math.sin(bob * 2.8) * 0.003); if (e) { cam.position.lerp(V(7.6, 4.0, 9.8), e); cam.rotation.x += e * 1.35; cam.rotation.z += e * 0.25; } aim(); $('#clk').textContent = clock(G.time); $('#clk').classList.toggle('late', G.time >= 540); }
  if (mode === 'dying' || mode === 'cert') {
    const d = dead, slow = d.t < 0.7 ? 0.42 : 1; d.t += dt; zone.t += dt * slow; const o = mode; mode = 'watch'; for (const f of zone.ups.slice()) f(dt * slow); mode = o; if (d.style !== 'flat') { d.acc += dt * slow; while (d.acc > 1 / 60) { d.acc -= 1 / 60; physics(d, 1 / 60); } } pose(d);
    const k = Math.min(1, d.t / 0.45), e = 1 - (1 - k) ** 3, h = d.pts.hip; d.look = d.look || h.clone(); d.look.lerp(h, Math.min(1, dt * 6)); const c = V(d.cam.x, d.cam.y, d.cam.z), dist = Math.hypot(h.x - c.x, h.z - c.z); if (dist > 7 && !d.fix) { d.cam.x += (h.x - c.x) * dt * 1.4; d.cam.z += (h.z - c.z) * dt * 1.4; } if (h.y < d.cam.y - 6) d.cam.y -= dt * 6; if (!d.fix && d.t > d.chk + 0.3) { d.chk = d.t; if (zone.blocked(V(h.x, h.y + 0.3, h.z), d.cam)) { const q = pickCam(d); if (d.t < 0.9) d.cam = q; else { d.cam = q; d.from.copy(q); } } } fly(dt * slow); cam.position.lerpVectors(d.from, d.cam, e); cam.lookAt(d.look); if (mode === 'dying' && d.t > 2.7) certificate();
  }
  if (shake) { cam.position.x += (Math.random() - 0.5) * shake * 0.12; cam.position.y += (Math.random() - 0.5) * shake * 0.12; cam.rotation.z += (Math.random() - 0.5) * shake * 0.03; }
}
function draw() { const f = dead && mode !== 'play' ? dead.pts.hip : mode === 'title' ? V(24, 0, 0) : p; ear(cam.position, cam.getWorldDirection(new THREE.Vector3())); if (mode !== 'title' && mode !== 'end') room(zone.room()); inside(mode !== 'title' && zone.indoor(p) && zone.name !== 'ride'); view.render(f, mode !== 'title' && zone.indoor(p)); if (dead && !dead.photo && dead.t > 0.95) { dead.photo = 1; snap(); } }
let last = 0, slowN = 0; function frame(t) { requestAnimationFrame(frame); if (G.manual) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); if (t - last > 34) slowN++; else slowN = Math.max(0, slowN - 0.5); if (slowN > 50 && view.scale > 0.5) { view.scale -= 0.15; slowN = 0; view.size(); } last = t; if (mode !== 'pause') step(dt); draw(); }

// ---- input
const cv = $('#c'), isTouch = matchMedia('(pointer: coarse)').matches; let drag = null;
function lock() { if (isTouch) return; try { const r = cv.requestPointerLock && cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch {} }
const look = (dx, dy, k = 0.0022) => { yaw -= dx * k * save.sens; pitch = Math.max(-1.5, Math.min(1.5, pitch - dy * k * save.sens)); };
let locked = false; document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === cv; if (locked && !l && mode === 'play') pause(); locked = l; });
addEventListener('mousemove', e => { if (mode === 'play' && (locked || drag)) look(e.movementX, e.movementY); });
cv.addEventListener('mousedown', () => { if (isTouch) return; if (mode === 'play' && !locked) { drag = true; lock(); } else if (mode === 'play') use(); else if (mode === 'dying' && dead.t > 1) certificate(); }); addEventListener('mouseup', () => drag = null);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && mode === 'play') e.preventDefault(); if (e.repeat) return; keys[e.code] = 1; if (e.code === 'KeyE' || e.code === 'KeyF') use(); if (mode === 'cert' && (e.code === 'KeyR' || e.code === 'Enter')) { e.preventDefault(); begin(false); } if ((e.code === 'Escape' || e.code === 'KeyP')) { if (mode === 'play') pause(); else if (mode === 'pause' && e.code === 'KeyP') resume(); } });
addEventListener('keyup', e => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; if (mode === 'play') pause(); }); addEventListener('resize', () => view.size()); document.addEventListener('contextmenu', e => e.preventDefault());
function pause() { if (G.manual) return; mode = 'pause'; quiet(); $('#p-go').textContent = 'Keep going'; $('#pause h2').textContent = 'Paused'; $('#pause').hidden = false; if (document.exitPointerLock) document.exitPointerLock(); }
function resume() { $('#pause').hidden = true; mode = 'play'; lock(); }
if (isTouch) { document.body.classList.add('touch'); $('.keys').textContent = 'Left side of the screen walks, right side looks around. Tap the prompt to use things.'; const T = {}; const st = $('#stick'), nub = $('#stick i');
  cv.addEventListener('touchstart', e => { e.preventDefault(); initAudio(); for (const t of e.changedTouches) { if (mode === 'dying' && dead.t > 1) { certificate(); return; } const left = t.clientX < innerWidth * 0.42; T[t.identifier] = { left, x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY }; if (left) { st.style.left = t.clientX + 'px'; st.style.top = t.clientY + 'px'; st.classList.add('on'); } } }, { passive: false });
  cv.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const q = T[t.identifier]; if (!q) continue; if (q.left) { let dx = (t.clientX - q.sx) / 52, dy = (t.clientY - q.sy) / 52; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } touch.mx = dx; touch.mz = dy; nub.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; } else if (mode === 'play') { look(t.clientX - q.x, t.clientY - q.y, 0.0052); } q.x = t.clientX; q.y = t.clientY; } }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { if (T[t.identifier] && T[t.identifier].left) { touch.mx = touch.mz = 0; nub.style.transform = ''; st.classList.remove('on'); } delete T[t.identifier]; } }; cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
  const tog = (q, k) => $(q).addEventListener('touchstart', e => { e.preventDefault(); touch[k] = !touch[k]; $(q).classList.toggle('on', touch[k]); }); tog('#t-run', 'run'); tog('#t-crouch', 'crouch'); $('#t-jump').addEventListener('touchstart', e => { e.preventDefault(); touch.jump = true; }); $('#use').addEventListener('touchstart', e => { e.preventDefault(); use(); }); $('#t-pause').addEventListener('click', pause); }

// ---- menus
function title() { clearBody(); items = new Map(); cp = null; for (const q of ['#cert', '#endc', '#pause', '#log', '#hud']) $(q).hidden = true; mode = 'title'; load('home'); p.set(30, 0, 60); zone.t = 5; $('#title').hidden = false; const n = Object.keys(save.found).length; $('#t-n').textContent = `${n} of ${IDS.length}`; $('#t-best').textContent = save.best ? `On time once, at ${clock(save.best)}` : 'Not yet'; if (document.exitPointerLock) document.exitPointerLock(); }
let back = '#title'; function log(from) { back = from; $(from).hidden = true; $('#log').hidden = false; const n = Object.keys(save.found).length; $('#l-n').textContent = `${n} of ${IDS.length} causes of death. ${save.n} certificates issued. ${Object.keys(save.ends).length} of 3 endings.`; const ol = $('#l-list'); ol.textContent = ''; let pl = ''; for (const id of IDS) { const D = DEATHS[id]; if (D[3] !== pl) { pl = D[3]; const h = document.createElement('li'); h.className = 'pl'; h.textContent = pl; ol.append(h); } const li = document.createElement('li'), c = save.found[id]; li.className = c ? 'got' : ''; const a = document.createElement('b'), b = document.createElement('span'); a.textContent = c ? D[0] : 'Not yet'; b.textContent = c ? D[1] + (c > 1 ? ` (${c} times)` : '') : ''; li.append(a, b); ol.append(li); } }
const on = (q, f) => $(q).addEventListener('click', () => { initAudio(); sfx.paper(); f(); });
on('#b-start', () => begin(true)); on('#b-log', () => log('#title')); on('#b-set', () => { $('#title').hidden = true; $('#pause').hidden = false; $('#p-go').textContent = 'Back'; $('#pause h2').textContent = 'Settings'; }); on('#b-log2', () => log('#cert')); on('#l-back', () => { $('#log').hidden = true; $(back).hidden = false; }); on('#b-again', () => begin(false)); on('#b-wake', () => begin(true)); on('#b-menu', title); on('#e-again', () => begin(true)); on('#e-menu', title); on('#p-go', () => { if (mode === 'title') { $('#pause').hidden = true; $('#title').hidden = false; } else resume(); }); on('#p-restart', () => begin(true)); on('#p-menu', title);
$('#sens').value = save.sens; $('#vol').value = save.vol; setVol(save.vol); $('#sens').oninput = e => { save.sens = +e.target.value; store(); }; $('#vol').oninput = e => { save.vol = +e.target.value; setVol(save.vol); store(); };
if (/[?&]dev\b/.test(location.search)) window.RL = { G, p, keys, step, draw, begin, load, use, aim, save, DEATHS, title, get mode() { return mode; }, set mode(m) { mode = m; }, get zone() { return zone; }, look: (y, q) => { yaw = y; pitch = q || 0; }, get dead() { return dead; }, get target() { return target; }, nowake() { wake = 0; }, view, cam, get fading() { return fading; } };
Promise.all(['900 20px Overpass', '700 20px Overpass', '400 20px "Reenie Beanie"'].map(f => document.fonts.load(f))).catch(() => {}).then(() => { title(); requestAnimationFrame(frame); $('#boot').remove(); });
