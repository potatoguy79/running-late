import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as skClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { drawn } from './engine.js';
import { loadSounds } from './audio.js';
export const PROPS = {}, GLB = {}, ART = {};
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), url = f => 'assets/' + f;
async function props() {
  const res = await fetch(url('props.bin')), raw = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(raw).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n)));
  for (const k in M) { let [off, nv, ni, m, sx, sy, sz] = M[k]; off += 4 + n; const p = new Int16Array(raw, off, nv * 3); off += nv * 6; const no = new Int8Array(raw, off, nv * 3); off += nv * 3; const c = new Uint8Array(raw, off, nv * 3); off += nv * 3; off += (4 - (nv * 12) % 4) % 4; PROPS[k] = { p, n: no, c, m: m / 32767, i: nv > 65535 ? new Uint32Array(raw, off, ni) : new Uint16Array(raw, off, ni), size: [sx, sy, sz] }; }
}
const glb = (k, f) => loader.loadAsync(url(f)).then(g => { GLB[k] = g; });
export async function loadAssets(tick) {
  const P = ['suit', 'casual', 'sleeve', 'shirt', 'alt', 'fcasual', 'dress', 'tank'], T = ['cooler', 'piano', 'skateboard', 'toaster', 'vending', 'clock', 'suit', 'hanger', 'denim', 'bus'], jobs = [props(), loadSounds(), glb('goose', 'goose.glb'), ...P.map(k => glb(k, `p_${k}.glb`)), ...T.map(k => glb('t_' + k, `t_${k}.glb`)), ...['wave'].map(k => new THREE.TextureLoader().loadAsync(url(`art_${k}.webp`)).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ART[k] = t; }).catch(() => {}))];
  let n = 0; jobs.forEach(j => j.then(() => tick(++n / jobs.length))); await Promise.all(jobs);
  glb('potato', 'potato.glb').catch(() => {}); // the big one arrives when it arrives
}

// ---- textured hero props, scaled to a real size and standing on the floor
const texMats = new Map();
export function hero(k, { h, l, ry = 0 }) {
  const src = GLB['t_' + k].scene.clone(true), inner = new THREE.Group(); inner.add(src); inner.rotation.y = ry; const g = new THREE.Group(); g.add(inner); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g, true), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), q = h ? h / s.y : l / Math.max(s.x, s.z);
  inner.scale.setScalar(q); inner.position.set(-c.x * q, -b.min.y * q, -c.z * q); g.size = s.multiplyScalar(q);
  src.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material; if (m.opacity < 0.5 && k !== 'bus') { o.visible = false; return; } if (!texMats.has(m)) texMats.set(m, drawn(new THREE.MeshLambertMaterial({ map: m.map, color: m.map ? '#ffffff' : m.color, side: k === 'suit' || k === 'denim' ? THREE.DoubleSide : m.side }))); o.material = texMats.get(m); o.material.name = m.name; o.userData.keep = true; }); g.hero = k; return g;
}

// ---- skinned people
const BASE = { Eyes: '#1b1c22', Socks: '#e9e6dc', Shoes: '#2a2422', Details: '#ffffff', HairBase: '#2b2320', TieTexture: '#d8342c' };
const LOOK = { suit: { Skin: '#d9a47c', Hair: '#4a3222', Shirt: '#2f3f63', Pants: '#2f3f63' }, casual: { Skin: '#d9a47c', Hair: '#4a3222', Shirt: '#8fb8dc', Pants: '#7aa6cf' }, sleeve: { Skin: '#8a5a3b', Hair: '#241a18', Shirt: '#35a35a', Pants: '#2f3f63' }, shirt: { Skin: '#e8b98f', Hair: '#c58a3a', Shirt: '#c23a4a', Pants: '#4a4f3a' }, alt: { Skin: '#edc3a0', Hair: '#d8447a', Shirt: '#2b2d38', Pants: '#33507c' }, fcasual: { Skin: '#7d5236', Hair: '#231817', Shirt: '#f0b52c', Pants: '#3a3f4c' }, dress: { Skin: '#e6b48c', Hair: '#c9973f', Shirt: '#d8342c' }, tank: { Skin: '#a8704a', Hair: '#1f1817', Shirt: '#3a86b8', Pants: '#454a55' } };
const flat = new Map(), flatMat = c => { if (!flat.has(c)) flat.set(c, drawn(new THREE.MeshLambertMaterial({ color: c }))); return flat.get(c); };
export const actors = [];
export function actor(kind, { colors = {}, clip = 'Idle', rate = 1, all = null } = {}) {
  const g = new THREE.Group(), src = GLB[kind], m = skClone(src.scene); g.add(m); m.rotation.y = Math.PI; g.model = m; g.updateMatrixWorld(true);
  g.bones = {}; g.rest = {}; m.traverse(o => { if (o.isBone) { g.bones[o.name] = o; g.rest[o.name] = { q: o.getWorldQuaternion(new THREE.Quaternion()), p: o.getWorldPosition(new THREE.Vector3()) }; } if (o.isMesh) { const n = o.material.name.replace(/\.\d+$/, ''); o.material = flatMat(all || colors[n] || (LOOK[kind] || {})[n] || BASE[n] || '#' + o.material.color.getHexString()); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.keep = true; } });
  if (clip) { g.mixer = new THREE.AnimationMixer(m); g.play = (n, r = 1, fade = 0.2) => { const c = src.animations.find(a => a.name === n); if (!c || g.now === n) return g; const a = g.mixer.clipAction(c); a.timeScale = r; a.reset().fadeIn(fade).play(); if (g.act) g.act.fadeOut(fade); g.act = a; g.now = n; return g; }; g.play(clip, rate, 0); g.mixer.update(Math.random() * 3 + 0.01); actors.push(g); }
  g.wear = (mesh, bone) => { g.updateMatrixWorld(true); const keep = g.position.clone(); g.bones[bone].updateWorldMatrix(true, false); g.add(mesh); const R = g.rest[bone], B = g.bones[bone], now = B.matrixWorld.clone(), restM = new THREE.Matrix4().compose(R.p, R.q, B.getWorldScale(new THREE.Vector3())); mesh.updateMatrix(); mesh.matrix.premultiply(restM.invert()); mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale); B.add(mesh); g.position.copy(keep); return g; };
  return g;
}
export function tickActors(dt) { for (const a of actors) { a.mixer.update(dt); if (a.after) a.after(dt); } }
// Set bones by how far each has turned from its rest pose, in the actor's own space. Bones not named follow their parent.
const pq = new THREE.Quaternion(), wq = new THREE.Quaternion(), iq = new THREE.Quaternion();
export function poseBones(g, delta) {
  const world = {}, walk = (o, d) => { for (const c of o.children) { if (!c.isBone) { walk(c, d); continue; } const R = g.rest[c.name], own = delta[c.name] || d; world[c.name] = own; const P = c.parent.isBone ? c.parent : null; wq.copy(R.q); if (own) wq.premultiply(own); if (P) { pq.copy(g.rest[P.name].q); if (world[P.name]) pq.premultiply(world[P.name]); } else { c.parent.getWorldQuaternion(pq); g.getWorldQuaternion(iq).invert(); pq.premultiply(iq); } c.quaternion.copy(pq.invert().multiply(wq)); walk(c, own); } };
  walk(g.model, null);
}

// Hold just the arms somewhere while the rest keeps animating. Each entry is [elbow direction, hand direction] in the actor's own space.
const va = new THREE.Vector3(), vb = new THREE.Vector3(), gq = new THREE.Quaternion();
export function holdArms(g, arms) {
  g.arms = arms; g.after = () => { if (!g.arms) return; g.getWorldQuaternion(gq); for (const k in g.arms) { const A = g.arms[k]; for (const [n, to, d] of [['UpperArm' + k, 'LowerArm' + k, A[0]], ['LowerArm' + k, 'Palm' + k, A[1]]]) { const o = g.bones[n]; va.copy(g.rest[to].p).sub(g.rest[n].p).normalize(); vb.set(...d).normalize(); wq.setFromUnitVectors(va, vb).multiply(g.rest[n].q).premultiply(gq); o.parent.getWorldQuaternion(pq); o.quaternion.copy(pq.invert().multiply(wq)); o.updateMatrixWorld(true); } } }; return g;
}
