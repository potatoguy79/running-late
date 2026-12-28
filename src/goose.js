import { THREE } from './engine.js';
import { actor, poseBones } from './assets.js';
import { sfx } from './audio.js';
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), turn = (a, b) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return d; };
const N = ['Bone002_02_9', 'Bone003_03_10', 'Bone004_04_11'], T = ['Bone012_05_13'], L = ['Bone006_09_18', 'Bone011_010_19', 'Bone007_011_20'], R = ['Bone009_013_23', 'Bone015_014_24', 'Bone010_015_25'], B = 'Bone_00_7';
// neck angles from the shoulders up, all measured from the rest pose
const POSE = { rest: [0.05, 0, 0.05], look: [-0.12, -0.08, 0.02], charge: [1.25, 1.5, 0.35], eat: [1.7, 2.3, 1.9], walk: [0.15, 0.1, 0.1] };
export class Goose {
  constructor(z, G, x, zz, bread) {
    this.z = z; this.G = G; this.bread = bread; this.home = new THREE.Vector3(x, 0.12, zz); this.st = 'idle'; this.t = Math.random() * 9; this.say = 0; this.v = 0; this.head = Math.PI / 2; this.n = [0.05, 0, 0.05]; this.yaw = 0; this.step = 0; this.lean = 0;
    const g = this.g = actor('goose', { clip: null }), k = 0.178; g.model.rotation.y = 0; g.scale.setScalar(k); g.updateMatrixWorld(true); for (const b in g.bones) { g.bones[b].getWorldQuaternion(g.rest[b].q); g.bones[b].getWorldPosition(g.rest[b].p); } this.sc = k; z.add(g, x, 0.12, zz); this.aim = new THREE.Vector3(x, 0.7, zz); z.up(dt => this.tick(dt));
  }
  feed() { this.st = 'eat'; }
  tick(dt) {
    const p = this.G.p, q = this.g.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz), out = p.y < 1.5 && p.z < 7.9, sneak = this.G.crouched(); this.t += dt; this.say -= dt; let pose = 'rest', to = null, sp = 0, face = null;
    const honk = every => { if (this.say < 0) { this.say = every * (0.75 + Math.random() * 0.5); sfx.honk(q); } };
    if (this.st === 'eat') { to = this.bread.position; const e = Math.hypot(to.x - q.x, to.z - q.z); sp = e > 0.42 ? 2 : 0; pose = sp ? 'walk' : (this.t % 1.1 < 0.6 ? 'eat' : 'walk'); }
    else if (this.st === 'chase') { to = p; sp = 4.6; pose = 'charge'; honk(0.75); if (d < 0.72 && p.y < 1) { sfx.honk(q); this.G.die('goose', { imp: new THREE.Vector3(dx * 5, 3, -3.2) }); } if (!out || Math.hypot(p.x - this.home.x, p.z - this.home.z) > 9.5) this.st = 'home'; }
    else if (this.st === 'home') { to = this.home; sp = 1.5; pose = 'walk'; if (Math.hypot(to.x - q.x, to.z - q.z) < 0.15) this.st = 'idle'; if (out && d < 2.6 && !sneak) this.st = 'chase'; }
    else { if (out && d < 6 && !sneak) { pose = 'look'; face = Math.atan2(dx, dz); if (d < 4.8) honk(1.7); } else if (this.t % 9 > 6.5) pose = 'walk'; if (out && d < (sneak ? 1.1 : 3.2)) this.st = 'chase'; }
    if (to) face = Math.atan2(to.x - q.x, to.z - q.z); let off = 0; if (face !== null) { off = turn(this.head, face); this.head += Math.max(-7 * dt, Math.min(7 * dt, off)) * (sp || Math.abs(off) > 0.9 ? 1 : 0); }
    this.v += ((sp && Math.abs(off) < 1.2 ? sp : 0) - this.v) * Math.min(1, dt * 7); if (this.v > 0.02) { q.x += Math.sin(this.head) * this.v * dt; q.z += Math.cos(this.head) * this.v * dt; } const f = this.z.floorAt(q.x, q.z, q.y, 0.4); q.y += (f - q.y) * Math.min(1, dt * 14);
    const run = Math.min(1, this.v / 3), w = Math.min(1, this.v / 0.6); this.step += dt * (3.2 + this.v * 3.4) * w; const s = Math.sin(this.step), P = POSE[pose]; for (let i = 0; i < 3; i++) this.n[i] += (P[i] - this.n[i]) * Math.min(1, dt * (pose === 'eat' ? 11 : 6)); this.yaw += ((to ? 0 : Math.max(-1.1, Math.min(1.1, face === null ? Math.sin(this.t * 0.7) * 0.7 : off))) - this.yaw) * Math.min(1, dt * 6); this.lean += (run * 0.16 - this.lean) * Math.min(1, dt * 6);
    this.g.rotation.set(0, this.head, s * 0.09 * w); this.aim.set(q.x, q.y + 0.55, q.z);
    const Q = (x, y = 0) => new THREE.Quaternion().setFromAxisAngle(Y, y).multiply(new THREE.Quaternion().setFromAxisAngle(X, x)), breathe = Math.sin(this.t * 1.9) * 0.02, bob = Math.sin(this.step * 2) * 0.06 * w, D = {}; D[B] = Q(this.lean + breathe * 0.4); D[N[0]] = Q(this.n[0] + bob, this.yaw * 0.35); D[N[1]] = Q(this.n[1] + breathe - bob, this.yaw * 0.7); D[N[2]] = Q(this.n[2] - bob, this.yaw); D[T[0]] = Q(-this.lean * 1.2 + s * 0.04, Math.sin(this.t * 8) * (this.t % 7 < 0.7 ? 0.25 : 0) + s * 0.08 * w);
    for (const [leg, a] of [[L, this.step], [R, this.step + Math.PI]]) { const sw = Math.sin(a) * (0.35 + run * 0.35) * w, up = Math.max(0, Math.cos(a)) * (0.5 + run * 0.6) * w; D[leg[0]] = Q(-sw - up * 0.4); D[leg[1]] = Q(-sw + up * 0.9); D[leg[2]] = Q(up * 0.8); }
    poseBones(this.g, D);
  }
}
