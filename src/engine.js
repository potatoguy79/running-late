import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };

export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const tmpC = new THREE.Color();

function paint(g, color) {
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  tmpC.set(color);
  for (let i = 0; i < n; i++) a.set([tmpC.r, tmpC.g, tmpC.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

// Collects coloured shapes and bakes them into one mesh. x/z are centres, y is the bottom.
export class Geo {
  constructor() { this.list = []; }
  put(g, x, y, z, c, rot) {
    g = paint(g, c);
    if (rot) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rot[0] || 0, rot[1] || 0, rot[2] || 0)));
    g.translate(x, y, z); this.list.push(g); return this;
  }
  box(x, y, z, w, h, d, c, rot) { return this.put(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, c, rot); }
  cyl(x, y, z, r, h, c, rot, r2 = r, seg = 10) { return this.put(new THREE.CylinderGeometry(r2, r, h, seg), x, y + h / 2, z, c, rot); }
  ball(x, y, z, r, c, sx = 1, sy = 1, sz = 1) { const g = new THREE.IcosahedronGeometry(r, 1); g.scale(sx, sy, sz); return this.put(g, x, y, z, c); }
  disc(x, y, z, r, c, sx = 1, sz = 1) { const g = new THREE.CylinderGeometry(r, r, 0.012, 22); g.scale(sx, 1, sz); return this.put(g, x, y, z, c); }
  mesh(mat = MAT, shadow = true) {
    if (!this.list.length) return new THREE.Group();
    const m = new THREE.Mesh(mergeGeometries(this.list), mat);
    m.castShadow = m.receiveShadow = shadow; this.list = []; return m;
  }
}

export function sign(text, w, h, { bg = '#f4efe2', fg = '#1d2430', font = '900', size = 0.6, border = null, lines = null, glow = true } = {}) {
  const c = document.createElement('canvas'), k = 256 / Math.max(w, h);
  c.width = Math.max(8, w * k * 1.5 | 0); c.height = Math.max(8, h * k * 1.5 | 0);
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  if (border) { x.strokeStyle = border; x.lineWidth = c.height * 0.06; x.strokeRect(x.lineWidth, x.lineWidth, c.width - 2 * x.lineWidth, c.height - 2 * x.lineWidth); }
  const L = lines || [text]; x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  let s = c.height * size / L.length; x.font = `${font} ${s}px Overpass, sans-serif`;
  const mw = Math.max(...L.map(l => x.measureText(l).width)); if (mw > c.width * 0.86) { s *= c.width * 0.86 / mw; x.font = `${font} ${s}px Overpass, sans-serif`; }
  L.forEach((l, i) => x.fillText(l, c.width / 2, c.height / 2 + (i - (L.length - 1) / 2) * s * 1.15 + s * 0.06));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const M = glow ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new M({ map: t }));
}

export function person({ skin = '#d9a47c', top = '#5b7f95', legs = '#39424e', hat = null, hair = '#3a2c25', sit = false } = {}) {
  const g = new THREE.Group();
  const b = new Geo().box(0, 0.82, 0, 0.42, 0.6, 0.24, top).box(0, 1.42, 0, 0.12, 0.08, 0.12, skin).ball(0, 1.62, 0, 0.16, skin, 1, 1.15, 1).box(0, 1.71, 0.04, 0.3, 0.12, 0.27, hair).box(0, 1.55, 0.13, 0.28, 0.2, 0.08, hair).box(-0.055, 1.62, -0.165, 0.03, 0.045, 0.02, '#1d2430').box(0.055, 1.62, -0.165, 0.03, 0.045, 0.02, '#1d2430');
  if (hat) b.cyl(0, 1.73, 0, 0.2, 0.13, hat, null, 0.14).box(0, 1.73, -0.17, 0.26, 0.03, 0.16, hat);
  g.add(b.mesh());
  const limb = (x, y, len, w, c, end) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(new Geo().box(0, -len, 0, w, len, w, c).box(0, -len - 0.08, end === 'foot' ? -0.05 : 0, w, 0.09, end === 'foot' ? 0.27 : w, end === 'foot' ? '#23262c' : skin).mesh()); g.add(p); return p; };
  g.armL = limb(-0.28, 1.38, 0.5, 0.12, top); g.armR = limb(0.28, 1.38, 0.5, 0.12, top);
  g.legL = limb(-0.11, 0.84, 0.75, 0.16, legs, 'foot'); g.legR = limb(0.11, 0.84, 0.75, 0.16, legs, 'foot');
  if (sit) { g.legL.rotation.x = g.legR.rotation.x = 1.45; }
  return g;
}

export class Zone {
  constructor(name) { this.name = name; this.group = new THREE.Group(); this.s = new Geo(); this.cols = []; this.ints = []; this.ups = []; this.fall = 'gravity'; this.t = 0; this.outdoor = true; }
  col(x, y, z, w, h, d) { const c = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2 }; this.cols.push(c); return c; }
  box(x, y, z, w, h, d, c) { this.s.box(x, y, z, w, h, d, c); return this.col(x, y, z, w, h, d); }
  // wall along an axis; gaps are [from, to, bottom, top] measured from y
  wall(axis, at, a, b, y, h, c, gaps = [], th = 0.16) {
    const seg = (p, q, yy, hh) => { if (q - p < 0.01 || hh < 0.01) return; axis === 'x' ? this.box((p + q) / 2, yy, at, q - p, hh, th, c) : this.box(at, yy, (p + q) / 2, th, hh, q - p, c); };
    let cur = a;
    for (const [g0, g1, lo = 0, hi = 2.1] of [...gaps].sort((m, n) => m[0] - n[0])) { seg(cur, g0, y, h); seg(g0, g1, y, lo); seg(g0, g1, y + hi, h - hi); cur = g1; }
    seg(cur, b, y, h);
  }
  add(o, x, y, z, ry) { if (x !== undefined) o.position.set(x, y, z); if (ry) o.rotation.y = ry; this.group.add(o); return o; }
  int(x, y, z, label, act, r = 2) { const i = { p: new THREE.Vector3(x, y, z), label: typeof label === 'string' ? () => label : label, act, r }; this.ints.push(i); return i; }
  up(f) { this.ups.push(f); }
  done() { this.group.add(this.s.mesh()); return this; }
  floorAt(x, z, y, step = 0.4, r = 0) {
    let best = -99; for (const c of this.cols) if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r && c.y1 <= y + step && c.y1 > best) best = c.y1; return best;
  }
  blocked(a, b) { const N = Math.ceil(a.distanceTo(b) / 0.1), all = (this.dyn ? this.cols.concat(this.dyn()) : this.cols).filter(c => !(a.x > c.x0 && a.x < c.x1 && a.y > c.y0 && a.y < c.y1 && a.z > c.z0 && a.z < c.z1)); for (let i = 1; i <= N; i++) { const t = i / N, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t; const m = i === N ? .16 : .02; for (const c of all) if (x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m && z > c.z0 - m && z < c.z1 + m) return true; } return false; }
}

let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; export const reseed = s => { seed = s; };
export const pick = a => a[rnd() * a.length | 0];
const WALLS = ['#b5654a', '#c98f5a', '#8f9d8a', '#c9b18a', '#7d8b99', '#a8574c', '#d0a56c'];
// face: +1 looks toward +z, -1 looks toward -z
export function building(z, x, zf, w, floors, face, { color = pick(WALLS), shop = null, skipGround = false, solid = true, depth = 8, from = 0 } = {}) {
  const fh = 3.2, H = floors * fh + 0.6, s = z.s, zc = zf - face * depth / 2;
  const y0 = from * fh; solid ? z.box(x, y0, zc, w, H - y0, depth, color) : s.box(x, y0, zc, w, H - y0, depth, color);
  s.box(x, H, zc, w + 0.3, 0.35, depth + 0.5, '#e8dcc3'); if (!from) s.box(x, fh - 0.05, zf + face * 0.06, w, 0.18, 0.14, '#e8dcc3');
  const n = Math.max(2, Math.round(w / 2.4));
  for (let f = Math.max(1, from); f < floors; f++) for (let i = 0; i < n; i++) {
    const wx = x - w / 2 + (i + 0.5) * w / n, y = f * fh + 0.9, lit = rnd() < 0.16;
    s.box(wx, y - 0.1, zf + face * 0.05, 1.25, 1.75, 0.1, '#e8dcc3').box(wx, y, zf + face * 0.08, 1.05, 1.5, 0.08, lit ? '#f2c968' : '#4f6b7a').box(wx, y + 0.72, zf + face * 0.13, 1.05, 0.06, 0.03, '#e8dcc3').box(wx, y - 0.16, zf + face * 0.14, 1.4, 0.1, 0.22, '#d6c8aa');
    if (rnd() < 0.18) s.box(wx, y - 0.02, zf + face * 0.24, 1.1, 0.18, 0.22, '#8a4b36').ball(wx - .25, y + .25, zf + face * .24, .16, '#5f8a4e').ball(wx + .2, y + .23, zf + face * .24, .15, '#d8584a');
  }
  if (skipGround) return H;
  if (shop) {
    const [name, bg] = shop;
    s.box(x, 0.5, zf + face * 0.05, w - 1.0, 1.75, 0.1, '#54707e').box(x, 0.25, zf + face * 0.07, w - 0.8, 0.28, 0.16, bg);
    s.box(x + w / 2 - 1.1, 0.05, zf + face * 0.09, 1.0, 2.15, 0.1, bg).box(x + w / 2 - 1.1, 0.9, zf + face * 0.13, 0.65, 1.1, 0.06, '#7d98a3');
    s.box(x, 2.45, zf + face * 0.6, w - 0.6, 0.08, 1.2, bg, [face * 0.22, 0, 0]); if (solid) z.col(x, 2.3, zf + face * 0.6, w - 0.6, 0.5, 1.3);
    const m = sign(name, Math.min(w - 1, 4.6), 0.55, { bg, fg: '#fbf4e2' }); z.add(m, x, 2.88, zf + face * 0.17); if (face < 0) m.rotation.y = Math.PI;
  } else {
    s.box(x, 0, zf + face * 0.08, 1.3, 2.4, 0.16, '#e8dcc3').box(x, 0, zf + face * 0.12, 1.0, 2.2, 0.16, pick(['#2f5d62', '#7a2e2a', '#33415c'])).box(x, 0, zf + face * 0.4, 1.6, 0.14, 0.7, '#b9b2a3');
    for (const o of [-w / 3, w / 3]) if (w > 5) s.box(x + o, 0.9, zf + face * 0.06, 1.15, 1.6, 0.1, '#e8dcc3').box(x + o, 1.0, zf + face * 0.09, 0.95, 1.4, 0.1, '#4f6b7a');
  }
  return H;
}

export function car(color) {
  const g = new Geo().box(0, 0.35, 0, 4, 0.6, 1.7, color).box(-0.15, 0.95, 0, 2.1, 0.55, 1.5, '#3c5360').box(-0.15, 1.48, 0, 1.9, 0.08, 1.45, color)
    .box(1.98, 0.6, 0.55, 0.08, 0.18, 0.35, '#fff3c4').box(1.98, 0.6, -0.55, 0.08, 0.18, 0.35, '#fff3c4').box(-1.98, 0.6, 0.55, 0.08, 0.18, 0.3, '#c33').box(-1.98, 0.6, -0.55, 0.08, 0.18, 0.3, '#c33').box(1.97, 0.36, 0, 0.12, 0.16, 1.6, '#d8d4c8');
  for (const x of [-1.25, 1.25]) for (const z of [-0.8, 0.8]) g.cyl(x, 0.22, z, 0.33, 0.22, '#23262c', [Math.PI / 2, 0, 0]).cyl(x, 0.22, z, 0.15, 0.25, '#c9c4b6', [Math.PI / 2, 0, 0]);
  return g.mesh();
}

export function busMesh(num, dest, color) {
  const g = new THREE.Group(), b = new Geo(); // front faces -x, doors on -z side
  b.box(0, 0.4, 0, 10, 0.95, 2.5, color).box(0, 1.35, 0, 9.9, 1.05, 2.42, '#3c5360').box(0, 2.4, 0, 10, 0.55, 2.5, color).box(0, 2.95, 0, 9, 0.15, 2, '#e8dcc3').box(0, 0.75, 0, 10.05, 0.14, 2.55, '#f4efe2');
  for (let i = -4; i <= 4; i++) b.box(i * 1.1, 1.35, 0, 0.1, 1.05, 2.48, color);
  for (const x of [-3, 3]) for (const z of [-1.05, 1.05]) b.cyl(x, 0.12, z, 0.45, 0.35, '#23262c', [Math.PI / 2, 0, 0]).cyl(x, 0.12, z, 0.2, 0.42, '#c9c4b6', [Math.PI / 2, 0, 0]);
  b.box(-5, 0.7, 0.8, 0.1, 0.22, 0.4, '#fff3c4').box(-5, 0.7, -0.8, 0.1, 0.22, 0.4, '#fff3c4');
  for (const x of [-4.0, 1.2]) b.box(x, 0.45, -1.24, 1.05, 2.0, 0.08, '#e8dcc3').box(x - 0.24, 0.6, -1.28, 0.4, 1.7, 0.05, '#54707e').box(x + 0.24, 0.6, -1.28, 0.4, 1.7, 0.05, '#54707e');
  g.add(b.mesh());
  const o = { bg: '#15181d', fg: '#ffb52e', size: 0.75 };
  const f = sign(`${num}  ${dest}`, 2.2, 0.42, o); f.position.set(-5.03, 2.67, 0); f.rotation.y = -Math.PI / 2; g.add(f);
  const s = sign(`${num}  ${dest}`, 2.6, 0.42, o); s.position.set(-2, 2.67, -1.27); s.rotation.y = Math.PI; g.add(s);
  return g;
}

export class Traffic {
  constructor(z, lanes, x0, x1, per, light) { this.z = z; this.x0 = x0; this.x1 = x1; this.light = light; this.cars = [];
    const C = ['#c94f3d', '#e2b13c', '#3f7480', '#e9e2d0', '#5a6e8c', '#6f8f5e'];
    for (const [lz, dir] of lanes) for (let i = 0; i < per; i++) { const m = car(pick(C)); m.rotation.y = dir > 0 ? 0 : Math.PI; z.add(m); this.cars.push({ m, x: x0 + (i + rnd() * 0.5) * (x1 - x0) / per, z: lz, dir, v: 8, len: 2.1, max: 7.5 + rnd() * 2 }); } }
  update(dt, extra = []) {
    for (const c of this.cars) {
      let gap = 99;
      for (const o of this.cars.concat(extra)) if (o !== c && Math.abs(o.z - c.z) < 1.8) { const d = (o.x - c.x) * c.dir; if (d > 0) gap = Math.min(gap, d - o.len - c.len); }
      if (this.light && this.light.red()) { const stop = this.light.x - c.dir * 2.6, d = (stop - c.x) * c.dir - c.len; if (d > -0.4) gap = Math.min(gap, d + 1); }
      const want = Math.min(c.max, Math.max(0, (gap - 1.2) * 1.6)); c.v += Math.max(-14 * dt, Math.min(4 * dt, want - c.v)); if (gap < 0.8) c.v = 0;
      c.x += c.v * c.dir * dt; if (c.dir > 0 && c.x > this.x1) c.x = this.x0; if (c.dir < 0 && c.x < this.x0) c.x = this.x1;
      c.m.position.set(c.x, 0, c.z);
    }
  }
  boxes() { return this.cars.map(c => ({ x0: c.x - 2.5, x1: c.x + 2.5, y0: 0, y1: 2.3, z0: c.z - 1.2, z1: c.z + 1.2 })); }
  hit(p) { return this.cars.find(c => c.v > 1.2 && Math.abs(p.x - c.x) < c.len + 0.25 && Math.abs(p.z - c.z) < 1.1 && p.y < 1.2); }
}

// ---- rendering: flat colour plus ink lines found from curvature of the depth buffer ----
export class View {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(72, 1, 0.07, 220);
    this.hemi = new THREE.HemisphereLight('#dfeaf0', '#a58f78', 1.9); this.sun = new THREE.DirectionalLight('#ffe2b0', 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const c = this.sun.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 90; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.rt = new THREE.WebGLRenderTarget(8, 8, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(8, 8, THREE.FloatType) });
    this.u = { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, px: { value: new THREE.Vector2() }, flash: { value: new THREE.Vector4(1, 1, 1, 0) }, look: { value: 0 }, indoor: { value: 0 }, asp: { value: 1 } };
    this.post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D tC,tD;uniform vec2 px;uniform vec4 flash;uniform float look,indoor;
      float D(vec2 o){return 1.-texture2D(tD,v+o*px).x;}
      void main(){vec3 c=texture2D(tC,v).rgb;float d=D(vec2(0));
        float a=abs(D(vec2(1,0))+D(vec2(-1,0))-2.*d),b=abs(D(vec2(0,1))+D(vec2(0,-1))-2.*d);
        float e=(a+b)/max(d,1e-5);float z=.07/max(d,1e-5);
        float l=smoothstep(.010+z*.0011,.030+z*.0022,e)*(1.-smoothstep(25.,95.,z)*.75);
        vec3 sky=mix(vec3(.96,.80,.58),vec3(.50,.72,.78),smoothstep(-.05,.75,(v.y-.5)*.9+look));
        if(d<=1e-6){c=sky;l=min(l,.0);}else{c=mix(c,sky,smoothstep(45.,190.,z)*.8*(1.-indoor));}
        c=mix(c,vec3(.035,.045,.075),l*.86);
        c=mix(c,flash.rgb,flash.a);
        vec2 q=v-.5;c*=1.-dot(q,q)*.38;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
    this.ps = new THREE.Scene(); this.ps.add(this.post); this.pc = new THREE.Camera(); this.scale = 1; this.size();
  }
  size() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, 1.75) * this.scale; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); const W = Math.max(2, w * pr | 0), H = Math.max(2, h * pr | 0); this.rt.setSize(W, H); this.u.px.value.set(1 / W, 1 / H).multiplyScalar(Math.max(1, H / 900)); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  render(focus, indoor) {
    this.sun.position.set(focus.x - 22, focus.y + 30, focus.z - 16 * (this.sunSide || 1)); this.sun.target.position.copy(focus);
    this.u.indoor.value = indoor ? 1 : 0; this.hemi.groundColor.set(indoor ? '#d8cbb8' : '#a58f78'); this.hemi.intensity = indoor ? 2.9 : 1.9; this.u.look.value = this.cam.getWorldDirection(new THREE.Vector3()).y * 1.1;
    this.r.setRenderTarget(this.rt); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); this.r.render(this.ps, this.pc);
  }
}
