import { THREE } from './engine.js';
import { actor, poseBones, actors } from './assets.js';
import { sfx } from './audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), tv = V(0, 0, 0), KEYS = ['H', 'sL', 'sR', 'pL', 'pR', 'eL', 'eR', 'hL', 'hR', 'kL', 'kR', 'fL', 'fR'], RAD = { H: 0.13, sL: 0.1, sR: 0.1, pL: 0.11, pR: 0.11, eL: 0.055, eR: 0.055, hL: 0.045, hR: 0.045, kL: 0.07, kR: 0.07, fL: 0.06, fR: 0.06 };
const basis = (u, r) => { const y = u.clone().normalize(), z = V(0, 0, 0).crossVectors(r, y).normalize(), x = V(0, 0, 0).crossVectors(y, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
export function makeBody({ p, v, yaw, low, style, imp, dressed }) {
  const burnt = style === 'burn' || style === 'shock', a = actor(dressed ? 'suit' : 'casual', { clip: null, all: burnt ? '#232326' : null }), g = new THREE.Group(), R = n => a.rest[n].p.clone(); g.add(a);
  const S = { H: R('Head').add(V(0, 0.12, 0)), sL: R('UpperArmL'), sR: R('UpperArmR'), pL: R('UpperLegL'), pR: R('UpperLegR'), kL: R('LowerLegL'), kR: R('LowerLegR'), fL: R('FootL').add(V(0, 0.05, 0)), fR: R('FootR').add(V(0, 0.05, 0)) }, la = R('UpperArmL').distanceTo(R('LowerArmL')), lb = R('LowerArmL').distanceTo(R('PalmL'));
  for (const k of ['L', 'R']) { const o = Math.sign(S['s' + k].x); S['e' + k] = S['s' + k].clone().add(V(o * la * 0.35, -la * 0.92, 0.04)); S['h' + k] = S['e' + k].clone().add(V(o * lb * 0.1, -lb * 0.9, -lb * 0.4)); }
  const cy = Math.cos(yaw), sy = Math.sin(yaw), P = {}; for (const k of KEYS) { const s = S[k], q = V(p.x + s.x * cy + s.z * sy, p.y + s.y * low, p.z - s.x * sy + s.z * cy), top = k === 'H' || k[0] === 's' ? 1.15 : k[0] === 'f' ? 0.6 : 1; q.o = q.clone().addScaledVector(V(imp.x * top + Math.random() - 0.5, imp.y * (0.9 + Math.random() * 0.2), imp.z * top + Math.random() - 0.5), -1 / 60); q.r = RAD[k]; q.k = k; P[k] = q; }
  const st = [], L = (x, y, w = 1, min = 0) => st.push({ a: P[x], b: P[y], w, min, l: min || S[x].distanceTo(S[y]) }); const T = ['sL', 'sR', 'pL', 'pR']; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) L(T[i], T[j]); for (const t of T) L('H', t, t[0] === 's' ? 1 : 0.35);
  for (const k of ['L', 'R']) { L('s' + k, 'e' + k); L('e' + k, 'h' + k); L('p' + k, 'k' + k); L('k' + k, 'f' + k); L('p' + k, 'f' + k, 0.6, 0.42); L('s' + k, 'h' + k, 0.5, 0.24); L('e' + k, 'p' + k, 0.4, 0.2); L('s' + k, 'k' + k, 0.5, 0.45); } L('kL', 'kR', 0.6, 0.15); L('fL', 'fR', 0.4, 0.14); L('sL', 'eR', 0.4, 0.3); L('sR', 'eL', 0.4, 0.3);
  return { g, a, P, st, S, list: KEYS.map(k => P[k]), pts: { hip: V(0, 0, 0), chest: V(0, 0, 0), head: P.H }, style, last: -9, hits: 0 };
}
export function physics(d, h, zone) {
  const list = d.list;
  for (const q of list) { const vx = q.x - q.o.x, vy = q.y - q.o.y, vz = q.z - q.o.z; q.o.copy(q); q.x += vx * 0.996; q.y += vy * 0.996 - 9.8 * h * h; q.z += vz * 0.996; if (d.style === 'shock' && d.t < 0.8) { q.x += (Math.random() - 0.5) * 0.035; q.z += (Math.random() - 0.5) * 0.035; } }
  for (let i = 0; i < 8; i++) {
    for (const s of d.st) { tv.subVectors(s.b, s.a); const l = tv.length() || 0.001; if (s.min && l > s.min) continue; const k = (l - s.l) / l * 0.5 * s.w; s.a.addScaledVector(tv, k); s.b.addScaledVector(tv, -k); }
    for (const q of list) {
      const f = zone.floorAt(q.x, q.z, q.y, 0.12) + q.r; if (q.y < f) { const hit = q.o.y - q.y; if (hit > 0.045 && i === 0 && d.last < d.t - 0.22 && q.k !== 'hL' && q.k !== 'hR') { d.last = d.t; sfx.thud(q, Math.min(1, hit * 9)); } q.y = f; q.o.x += (q.x - q.o.x) * 0.2; q.o.z += (q.z - q.o.z) * 0.2; }
      for (const c of zone.cols) if (q.o.y < c.y0 && q.y > c.y0 - q.r && q.y < c.y1 + 0.6 && q.x > c.x0 && q.x < c.x1 && q.z > c.z0 && q.z < c.z1) { q.y = c.y0 - q.r; q.o.y = q.y + 0.01; }
      for (const c of zone.cols) if (q.y > c.y0 && q.y < c.y1 - 0.2 && q.x > c.x0 - 0.07 && q.x < c.x1 + 0.07 && q.z > c.z0 - 0.07 && q.z < c.z1 + 0.07) { const a = [q.x - c.x0 + 0.07, c.x1 + 0.07 - q.x, q.z - c.z0 + 0.07, c.z1 + 0.07 - q.z], m = Math.min(...a), j = a.indexOf(m); if (j === 0) q.x -= m; else if (j === 1) q.x += m; else if (j === 2) q.z -= m; else q.z += m; }
    }
  }
  if (d.pin) for (const k of ['sL', 'sR', 'pL', 'pR']) { const q = d.P[k], f = zone.floorAt(q.x, q.z, q.y, 0.3) + q.r; q.y += (f - q.y) * 0.2; }
  mid(d);
}
export function mid(d) { d.pts.hip.addVectors(d.P.pL, d.P.pR).multiplyScalar(0.5); d.pts.chest.addVectors(d.P.sL, d.P.sR).multiplyScalar(0.5); }
export function poseBody(d, zone) {
  mid(d); const { P, S, a } = d, R = a.rest, hs = S.pL.clone().add(S.pR).multiplyScalar(0.5), cs = S.sL.clone().add(S.sR).multiplyScalar(0.5), side = V(0, 0, 0).subVectors(P.sR, P.sL).add(tv.subVectors(P.pR, P.pL)), Q = basis(d.pts.chest.clone().sub(d.pts.hip), side).multiply(basis(cs.clone().sub(hs), S.sR.clone().sub(S.sL).add(S.pR).sub(S.pL)).invert());
  const B = R.Body.p; a.position.copy(d.pts.hip).sub(B).sub(hs.sub(B).applyQuaternion(Q)); const aim = (from, to, x, y) => { const r = R[to].p.clone().sub(R[from].p).normalize().applyQuaternion(Q); return new THREE.Quaternion().setFromUnitVectors(r, tv.subVectors(P[y], P[x]).normalize()).multiply(Q); };
  const D = { Body: Q, Head: new THREE.Quaternion().setFromUnitVectors(UP.clone().applyQuaternion(Q), tv.subVectors(P.H, d.pts.chest).normalize()).multiply(Q) }; for (const k of ['L', 'R']) { D['UpperArm' + k] = aim('UpperArm' + k, 'LowerArm' + k, 's' + k, 'e' + k); D['LowerArm' + k] = aim('LowerArm' + k, 'Palm' + k, 'e' + k, 'h' + k); D['UpperLeg' + k] = aim('UpperLeg' + k, 'LowerLeg' + k, 'p' + k, 'k' + k); D['LowerLeg' + k] = D['Foot' + k] = aim('LowerLeg' + k, 'Foot' + k, 'k' + k, 'f' + k); }
  d.g.scale.y = 1; d.g.position.y = 0; d.g.updateMatrixWorld(true); poseBones(a, D); for (const k of ['L', 'R']) { const f = a.bones['Foot' + k]; tv.copy(P['f' + k]).add(V(0, -0.05, 0).applyQuaternion(D['Foot' + k])); f.position.copy(f.parent.worldToLocal(tv)); }
  if (d.style === 'flat') { const f = Math.max(d.pts.hip.y - 0.13, zone.floorAt(d.pts.hip.x, d.pts.hip.z, d.pts.hip.y, 0.12)); d.g.scale.y = 0.1; d.g.position.y = f * 0.9 + 0.045; }
}
