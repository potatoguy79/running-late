import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PROPS, actor, hero } from './assets.js';
export { THREE };

// Surfaces are drawn, not textured: ink patterns in the shader, flat light, hatching in the shade.
export const PAT = { plain: 0, brick: 1, plank: 2, tile: 3, spot: 4, paper: 5, carpet: 6, wood: 7, siding: 8, panel: 9, seat: 10 };
export const drawn = m => { m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float pat;varying float vPat;varying vec3 vP;varying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPat=pat;vP=position;vN2=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vPat;varying vec3 vP;varying vec3 vN2;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ln(float d,float w,float a){return 1.-smoothstep(w,w+a,d);}
float ink(vec2 u,float P,float dist){float a=max(length(fwidth(u)),1e-4);float r=0.;
 if(P<1.5){float row=floor(u.y/.105);vec2 q=vec2(u.x/.31+mod(row,2.)*.5,u.y/.105);vec2 c=floor(q),f=fract(q);float patch_=smoothstep(.52,.66,ns(u*.75+3.)+.25*h2(c));vec2 e=min(f,1.-f)*vec2(.31,.105);r=ln(min(e.x,e.y),.005,a)*patch_*.5+step(.9,h2(c+7.))*patch_*.22;}
 else if(P<2.5){float c=floor(u.x/.19);float f=fract(u.x/.19);float y=u.y+h2(vec2(c,1.))*2.4;float e=min(min(f,1.-f)*.19,min(fract(y/1.9),1.-fract(y/1.9))*1.9);r=ln(e,.004,a)*.55+h2(vec2(c,floor(y/1.9)))*.16+smoothstep(.72,.8,ns(vec2(u.x*38.,u.y*1.7)))*.13;}
 else if(P<3.5){vec2 f=fract(u/.42);vec2 e=min(f,1.-f)*.42;r=ln(min(e.x,e.y),.006,a)*.45+step(.86,h2(floor(u/.42)))*.12;}
 else if(P<4.5){vec2 c=floor(u*9.);vec2 o=vec2(h2(c),h2(c+9.));float d=length(fract(u*9.)-.2-.6*o);r=step(.62,h2(c+3.))*ln(d,.055,a*9.)*.3;float n=ns(u*.9)+.5*ns(u*2.7);r+=smoothstep(.62,.7,ns(u*.35+20.))*.07;}
 else if(P<5.5){vec2 q=u/vec2(.34,.4);float s=mod(floor(q.y),2.)*.5;vec2 f=fract(q+vec2(s,0))-.5;float d=abs(f.x)*1.3+abs(f.y);r=ln(abs(d-.24),.018,a*3.5)*.22+ln(length(f-vec2(0,.0)),.035,a*3.)*.25;}
 else if(P<6.5){r=(h2(floor(u*46.))-.5)*.16+ln(min(fract(u.x),fract(u.y)),.008,a)*.1;}
 else if(P<7.5){r=smoothstep(.6,.72,ns(vec2(u.x*4.,u.y*34.)+3.*ns(u*3.)))*.2;}
 else if(P<8.5){float f=fract(u.y/.19);r=ln(f*.19,.007,a)*.5;}
 else if(P<9.5){vec2 f=fract(u/vec2(.62,.62));vec2 e=min(f,1.-f)*.62;r=ln(min(e.x,e.y),.005,a)*.35+step(.78,h2(floor(u*22.)))*.07;}
 else{vec2 c=floor(u/.11);vec2 f=fract(u/.11)-.5;float k=h2(c);r=ln(k<.5?abs(f.x+f.y):length(f)-.12,.09,a*9.)*.35*step(.35,k);}
 return r*(1.-smoothstep(.02,.11,a))*(1.-smoothstep(28.,60.,dist));}`)
  .replace('#include <color_fragment>', `#include <color_fragment>
vec3 an=abs(vN2);vec2 su=an.y>.6?vP.xz:(an.x>an.z?vec2(vP.z,vP.y):vec2(vP.x,vP.y));if(vPat>1.5&&vPat<2.5&&an.y>.6)su=su.yx;
float ik=vPat>.5?ink(su,vPat,vViewPosition.z):0.;vec3 base0=diffuseColor.rgb;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.30,.26,.36),clamp(ik,0.,1.));`)
  .replace('#include <opaque_fragment>', `
float lum=dot(reflectedLight.directDiffuse,vec3(.35))/max(dot(diffuseColor.rgb,vec3(.35)),.01);
float lit=smoothstep(.17,.23,lum);float face=an.y>.6?1.:(an.x>an.z?.90:.96);
outgoingLight=diffuseColor.rgb*mix(mix(vec3(.40,.47,.78),vec3(.70,.73,.86),SHK)*face,vec3(1.06,1.04,1.0)*mix(face,1.,.5),lit)+totalEmissiveRadiance;
#include <opaque_fragment>`);
  s.uniforms.SHK = SHK; s.fragmentShader = 'uniform float SHK;\n' + s.fragmentShader;
}; return m; };
export const SHK = { value: 1 };
export const MAT = drawn(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const tmpC = new THREE.Color();

// The palette. Left side is what the level code asks for, right side is what gets printed.
const INKS = {
  '#c4bba8': '#d3d8de', '#cbc2af': '#d3d8de', '#ded5c1': '#f2f4f6', '#a89f8c': '#aab2bb', '#b0a793': '#aab2bb', '#59616b': '#6c7683', '#4d545e': '#5f6874', '#8b8577': '#a7afb8',
  '#dfcfae': '#ffdf70', '#c3d0c6': '#f7a9b6', '#c9b899': '#eef1ee', '#7a8f8a': '#3fa67a', '#4f625e': '#1c1c22', '#efe8d8': '#ffffff', '#a9774f': '#c9783c', '#9fc0c4': '#9fd8ee', '#dbe6e4': '#ffffff', '#7fa8ad': '#2f86c9', '#8fa58f': '#3fa67a', '#a3b8a2': '#5cc096',
  '#e8dcc3': '#ffffff', '#d6cdb8': '#f4f5f7', '#c8b795': '#ffe9a8', '#e9e2d0': '#ffffff', '#f4efe2': '#ffffff', '#fbf7ec': '#ffffff', '#f7f1e1': '#ffffff', '#fbf4e2': '#ffffff', '#f4ead2': '#ffffff', '#e9dfc8': '#f3f4f6', '#d8d4c8': '#e3e8ee', '#f0e6cf': '#ffffff', '#d8e0dc': '#eef4fa',
  '#b5654a': '#d8493a', '#a8574c': '#c93f3f', '#c98f5a': '#f0a63a', '#8f9d8a': '#8fd0b0', '#c9b18a': '#f6f1e4', '#7d8b99': '#7db4e6', '#d0a56c': '#f7c94b', '#b98a78': '#f2a0a8',
  '#4f6b7a': '#3d6ea8', '#46606e': '#33609a', '#5b7682': '#4a7fbb', '#54707e': '#3d6ea8', '#3c5360': '#2c4f7c', '#33505c': '#2f5f9e', '#7d98a3': '#a9d3f2',
  '#2f5d62': '#0e7c5a', '#3f7480': '#2563b8', '#376671': '#1f54a0', '#4b8592': '#3a78cf', '#2f7a78': '#ffcf1f', '#a8473a': '#d8342c', '#7a2e2a': '#b3202c', '#33415c': '#24356e', '#b8493d': '#e23b30', '#c94f3d': '#ee4136', '#e2b13c': '#ffcb1f', '#f0c02e': '#ffd21f', '#e8692c': '#ff6a1a', '#5a6e8c': '#3f62b5', '#6f8f5e': '#35a35a', '#5f8a4e': '#2f9a4c', '#4d7340': '#23803d',
  '#7c9a55': '#4bb04f', '#8aa04f': '#7cc243', '#6d8b4b': '#35984a', '#6b4e3a': '#8a4f2c', '#5d4030': '#7a3f22', '#4b3222': '#5e2f1a', '#8a5f3e': '#a8632f', '#4b2d22': '#5a2417',
  '#6f8288': '#4567b0', '#8d9c92': '#ffc93a', '#d9c7a0': '#d8975a', '#a9b3b5': '#c9d3de', '#cfd3c4': '#eef4fa', '#2f4a4f': '#0f6b50', '#d9cdb4': '#d5f0e2', '#b7ab94': '#f3f4f6', '#a3967d': '#23262c', '#6e8790': '#5f9fe0', '#8f9493': '#9aa3ad', '#c9a24a': '#ffc21f', '#7fb2bd': '#5cc6f2', '#8fc0cc': '#5cc6f2', '#c6dde0': '#a5e2fa', '#8fc6d8': '#5cc6f2', '#8fb0b8': '#bfe4f7', '#6e747c': '#5f6874', '#b39a78': '#e0c79a', '#a58a69': '#cbab77', '#c2a985': '#eed9ae',
};
export const inkOf = c => { const [a, b] = c.split('|'); return (INKS[a] || a) + (b ? '|' + b : ''); };
function paint(g, color) { color = inkOf(color);
  const sm = g.smooth; if (g.index) g = g.toNonIndexed(); g.smooth = sm;
  g.deleteAttribute('uv'); let P = 0; const bar = color.indexOf('|'); if (bar > 0) { P = PAT[color.slice(bar + 1)] || 0; color = color.slice(0, bar); }
  if (!g.smooth) g.computeVertexNormals();
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  tmpC.set(color);
  for (let i = 0; i < n; i++) a.set([tmpC.r, tmpC.g, tmpC.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('pat', new THREE.BufferAttribute(new Float32Array(n).fill(P), 1));
  return g;
}

export const shadeOf = (c, k) => { const [a, b] = c.split('|'); return '#' + tmpC.set(INKS[a] || a).multiplyScalar(k).getHexString() + (b ? '|' + b : ''); };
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
  egg(x, y, z, r, c, sx = 1, sy = 1, sz = 1) { const g = new THREE.SphereGeometry(r, 16, 12); g.scale(sx, sy, sz); g.smooth = true; return this.put(g, x, y, z, c); }
  leaf(x, y, z, r, c) { for (let i = 0; i < 7; i++) { const a = i * 2.4, k = r * (0.45 + rnd() * 0.3), g = new THREE.SphereGeometry(k, 9, 7); g.smooth = true; g.scale(1, 0.8, 1); this.put(g, x + Math.cos(a) * r * 0.5 * (i ? 1 : 0), y + (rnd() - 0.35) * r * 0.7, z + Math.sin(a) * r * 0.5 * (i ? 1 : 0), i % 2 ? c : shadeOf(c, 0.86)); } return this; }
  taper(x, y, z, w, h, d, k, c, rot) { const g = new THREE.BoxGeometry(w, h, d), q = g.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) > 0) { q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } return this.put(g, x, y + h / 2, z, c, rot); }
  prop(name, x, y, z, ry = 0, { s = 1, sx = s, sy = s, sz = s, re = null, rx = 0, rz = 0 } = {}) {
    const P = PROPS[name]; if (!P) { console.warn('no prop', name); return this; } const N = P.i.length, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3), seen = {};
    for (let k = 0; k < N; k++) { const j = P.i[k] * 3, h = P.c[j] << 16 | P.c[j + 1] << 8 | P.c[j + 2]; let c = seen[h]; if (!c) { const w = '#' + h.toString(16).padStart(6, '0'); tmpC.set(re && (re[w] || re['*']) || w); c = seen[h] = [tmpC.r, tmpC.g, tmpC.b]; } for (let a = 0; a < 3; a++) { pos[k * 3 + a] = P.p[j + a] * P.m; nor[k * 3 + a] = P.n[j + a] / 127; col[k * 3 + a] = c[a]; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('pat', new THREE.BufferAttribute(new Float32Array(N), 1));
    g.scale(sx, sy, sz); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); this.list.push(g); return this;
  }
  disc(x, y, z, r, c, sx = 1, sz = 1) { const g = new THREE.CylinderGeometry(r, r, 0.012, 22); g.scale(sx, 1, sz); return this.put(g, x, y, z, c); }
  mesh(mat = MAT, shadow = true) {
    if (!this.list.length) return new THREE.Group();
    const m = new THREE.Mesh(mergeGeometries(this.list), mat);
    m.castShadow = m.receiveShadow = shadow; this.list = []; return m;
  }
}

export function sign(text, w, h, { bg = '#f4efe2', fg = '#1d2430', font = '900', size = 0.6, border = null, lines = null, glow = true, face = 'Overpass' } = {}) {
  bg = INKS[bg] || bg; fg = INKS[fg] || fg; const c = document.createElement('canvas'), k = 256 / Math.max(w, h);
  c.width = Math.max(8, w * k * 1.5 | 0); c.height = Math.max(8, h * k * 1.5 | 0);
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  if (border) { x.strokeStyle = border; x.lineWidth = c.height * 0.06; x.strokeRect(x.lineWidth, x.lineWidth, c.width - 2 * x.lineWidth, c.height - 2 * x.lineWidth); }
  const L = lines || [text]; x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  let s = c.height * size / L.length; x.font = `${font} ${s}px "${face}", sans-serif`;
  const mw = Math.max(...L.map(l => x.measureText(l).width)); if (mw > c.width * 0.86) { s *= c.width * 0.86 / mw; x.font = `${font} ${s}px "${face}", sans-serif`; }
  L.forEach((l, i) => x.fillText(l, c.width / 2, c.height / 2 + (i - (L.length - 1) / 2) * s * 1.15 + s * 0.06));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const M = glow ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new M({ map: t }));
}

const KINDS = ['sleeve', 'shirt', 'alt', 'fcasual', 'dress', 'tank', 'casual', 'suit'], SHIRTS = ['#ee4136', '#2563b8', '#ffcb1f', '#35a35a', '#7b4fa3', '#f0f0ec', '#e8772e'];
let kindN = 0;
export function person({ kind = null, top = null, legs = null, hat = null, skin = null, sit = false, walk = false, clip = null, rate = 1 } = {}) {
  const k = kind || KINDS[kindN++ % 7], colors = {}; if (top) colors.Shirt = inkOf(top); else if (!kind) colors.Shirt = pick(SHIRTS); if (legs) colors.Pants = inkOf(legs); if (skin) colors.Skin = skin;
  const g = actor(k, { colors, clip: clip || (sit ? 'Sitting' : walk ? 'Walk' : 'Idle'), rate }); g.scale.setScalar(k === 'dress' || k === 'alt' || k === 'tank' || k === 'fcasual' ? 0.94 : 0.99);
  if (hat) g.wear(new Geo().egg(0, 1.74, -0.02, 0.135, hat, 1, 0.75, 1.12).box(0, 1.735, -0.165, 0.2, 0.02, 0.13, shadeOf(hat, 0.8)).mesh(), 'Head');
  g.armL = new THREE.Object3D(); g.armR = new THREE.Object3D(); g.legL = new THREE.Object3D(); g.legR = new THREE.Object3D(); return g;
}

export class Zone {
  constructor(name) { this.name = name; this.group = new THREE.Group(); this.s = new Geo(); this.cols = []; this.ints = []; this.ups = []; this.fall = 'gravity'; this.t = 0; this.outdoor = true; }
  col(x, y, z, w, h, d) { const c = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2 }; this.cols.push(c); return c; }
  box(x, y, z, w, h, d, c) { this.s.box(x, y, z, w, h, d, c); return this.col(x, y, z, w, h, d); }
  // wall along an axis; gaps are [from, to, bottom, top] measured from y
  wall(axis, at, a, b, y, h, c, gaps = [], th = 0.16) {
    const seg = (p, q, yy, hh) => { if (q - p < 0.01 || hh < 0.01) return; if (c.includes('|paper') && yy === y && hh > 1.5) { axis === 'x' ? this.s.box((p + q) / 2, y, at, q - p, 0.14, th + 0.05, '#e8dcc3').box((p + q) / 2, y + hh - 0.09, at, q - p, 0.07, th + 0.06, '#e8dcc3') : this.s.box(at, y, (p + q) / 2, th + 0.05, 0.14, q - p, '#e8dcc3').box(at, y + hh - 0.09, (p + q) / 2, th + 0.06, 0.07, q - p, '#e8dcc3'); } axis === 'x' ? this.box((p + q) / 2, yy, at, q - p, hh, th, c) : this.box(at, yy, (p + q) / 2, th, hh, q - p, c); };
    let cur = a;
    for (const [g0, g1, lo = 0, hi = 2.1] of [...gaps].sort((m, n) => m[0] - n[0])) { seg(cur, g0, y, h); if (c.includes('|paper')) for (const e of [g0 + 0.03, g1 - 0.03]) axis === 'x' ? this.s.box(e, y + lo, at, 0.09, hi - lo + 0.06, th + 0.07, '#e8dcc3') : this.s.box(at, y + lo, e, th + 0.07, hi - lo + 0.06, 0.09, '#e8dcc3'); seg(g0, g1, y, lo); seg(g0, g1, y + hi, h - hi); cur = g1; }
    seg(cur, b, y, h);
  }
  // a prop with a collider the size of its footprint
  put(name, x, y, z, ry = 0, o = {}) { this.s.prop(name, x, y, z, ry, o); if (o.solid !== false) { const S = PROPS[name].size, k = o.s || 1, turn = Math.abs(Math.sin(ry)) > 0.7, w = S[0] * (o.sx || k), d = S[2] * (o.sz || k); this.col(x, y, z, (turn ? d : w) * (o.fit || 0.96), S[1] * (o.sy || k), (turn ? w : d) * (o.fit || 0.96)); } return this; }
  add(o, x, y, z, ry) { if (x !== undefined) o.position.set(x, y, z); if (ry) o.rotation.y = ry; this.group.add(o); return o; }
  int(x, y, z, label, act, r = 2) { const i = { p: new THREE.Vector3(x, y, z), label: typeof label === 'string' ? () => label : label, act, r }; this.ints.push(i); return i; }
  up(f) { this.ups.push(f); }
  done() { // one mesh per stretch of street, so what is behind you costs nothing
    const bins = new Map(); for (const g of this.s.list) { g.computeBoundingBox(); const b = g.boundingBox, w = b.max.x - b.min.x, k = w > 30 ? 'wide' : Math.round((b.min.x + b.max.x) / 28); (bins.get(k) || bins.set(k, []).get(k)).push(g); }
    for (const l of bins.values()) { this.s.list = l; this.group.add(this.s.mesh()); } this.s.list = []; return this; }
  floorAt(x, z, y, step = 0.4, r = 0) {
    let best = -99; for (const c of this.cols) if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r && c.y1 <= y + step && c.y1 > best) best = c.y1; return best;
  }
  blocked(a, b) { const N = Math.ceil(a.distanceTo(b) / 0.1), all = (this.dyn ? this.cols.concat(this.dyn()) : this.cols).filter(c => !(a.x > c.x0 && a.x < c.x1 && a.y > c.y0 && a.y < c.y1 && a.z > c.z0 && a.z < c.z1)); for (let i = 1; i <= N; i++) { const t = i / N, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t; const m = i === N ? .16 : .02; for (const c of all) if (x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m && z > c.z0 - m && z < c.z1 + m) return true; } return false; }
}

let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; export const reseed = s => { seed = s; };
export const pick = a => a[rnd() * a.length | 0];
const WALLS = ['#b5654a|brick', '#c98f5a|brick', '#8f9d8a|siding', '#c9b18a|brick', '#7d8b99|siding', '#a8574c|brick', '#d0a56c|spot', '#b98a78|spot'], DOORS = ['#2f5d62', '#7a2e2a', '#33415c', '#6b4e3a', '#c08a2e'], CLOTH = ['#c94f3d', '#e9e2d0', '#5a6e8c', '#e2b13c', '#6f8f5e'];
const pickW = c => c.includes('|') ? c : c + '|brick';
// face: +1 looks toward +z, -1 looks toward -z
// What a shop puts in its window. Everything sits on the sill and faces the street.
function goods(s, name, x, zf, face, w) {
  const y = 0.57, z = zf + face * 0.24, ry = face > 0 ? 0 : Math.PI, row = (n, f) => { for (let i = 0; i < n; i++) f(x - w / 2 + (i + 0.5) * w / n, i); }, fit = (k, h, i, ry2 = 0) => { const S = PROPS[k].size, q = h / S[1]; return { s: q, sz: Math.min(q, 0.22 / S[2]) }; }, put = (k, u, h) => s.prop(k, u, y, z, ry, fit(k, h));
  const plinth = (u, h, c = '#f3f3ee') => s.box(u, y, z, 0.26, h, 0.2, c), k = name.split(' ')[0];
  if (/LAUNDER|SOUP/.test(k)) row(5, u => put(k === 'SOUP' ? 'pot_A' : 'Bathroom_WashingMachine', u, k === 'SOUP' ? 0.4 : 0.85));
  else if (/MATTRESS/.test(k)) row(3, (u, i) => { for (let q = 0; q <= i; q++) s.box(u, y + q * 0.3, z, 1.5, 0.27, 0.2, ['#f3f3ee', '#bcd9f2', '#f3f3ee'][q] + '|siding'); s.prop('pillow_A', u, y + (i + 1) * 0.3, z, ry, { s: 1.1, sz: 0.55 }); });
  else if (/DISCOUNT/.test(k)) row(7, (u, i) => { plinth(u, 0.2 + (i % 3) * 0.28); s.egg(u, y + 0.33 + (i % 3) * 0.28, z, 0.15, ['#d8342c', '#f1f3f5', '#2563b8', '#ffcb1f', '#35a35a'][i % 5], 0.85, 0.8, 0.8).box(u, y + 0.26 + (i % 3) * 0.28, z + face * 0.09, 0.2, 0.06, 0.05, '#23262c'); });
  else if (/HALF/.test(k)) row(16, (u, i) => { for (let r = 0; r < 3; r++) { const yy = 1.95 - r * 0.42, c = r % 2 ? '#c9ccd2' : '#c9a24a'; s.cyl(u, yy, zf + face * 0.15, 0.055, 0.02, c, [Math.PI / 2, 0, 0], 0.055, 10).box(u, yy - 0.24, zf + face * 0.15, 0.03, 0.2, 0.02, c).box(u + 0.03, yy - 0.22, zf + face * 0.15, 0.05, 0.03, 0.02, c); } });
  else if (/LUNDY/.test(k)) row(5, (u, i) => { if (i === 2) { s.egg(u, y + 0.62, z, 0.36, '#4f8a42', 1, 1, 0.3).egg(u, y + 0.62, z + face * 0.02, 0.2, '#f6e7b4', 1, 1, 0.52); for (let q = 0; q < 9; q++) s.egg(u + Math.cos(q * 0.7) * 0.29, y + 0.62 + Math.sin(q * 0.7) * 0.29, z + face * 0.1, 0.07, q % 2 ? '#f1f3f5' : '#d8342c', 1, 1, 0.5); } else put(i % 2 ? 'Houseplant_4' : 'Houseplant_3', u, 0.85); });
  else if (/GOOD|USED/.test(k)) row(4, (u, i) => { for (let q = 0; q < 1 + (i * 2) % 3; q++) s.cyl(u, y + q * 0.2, z, 0.28, 0.18, '#2a2d33', null, 0.28, 18).cyl(u, y + q * 0.2 + 0.005, z, 0.15, 0.18, '#8a9099', null, 0.15, 12); });
  else if (/PIANOS/.test(k)) row(3, u => s.box(u, y, z, 1.2, 0.95, 0.12, '#4b2d22|wood').box(u, y + 0.45, z + face * 0.08, 1.15, 0.05, 0.12, '#f3f3ee').box(u, y + 0.5, z + face * 0.05, 1.1, 0.02, 0.06, '#23262c').box(u, y, z + face * 0.06, 0.06, 0.45, 0.1, '#4b2d22'));
  else if (/FRUIT|LAST/.test(k)) row(5, (u, i) => { const c = ['crate_tomatoes', 'crate_lettuce', 'crate_carrots', 'crate_potatoes'][i % 4]; s.box(u, y, z, 0.8, 0.1 + (i % 2) * 0.35, 0.2, '#b98a55|wood'); s.prop(c, u, y + 0.1 + (i % 2) * 0.35, z, ry, { s: 0.85, sz: 0.26 }); });
  else if (/COFFEE/.test(k)) row(4, (u, i) => { put(i % 2 ? 'Table_RoundSmall' : 'Chair_1', u, i % 2 ? 0.6 : 0.95); if (i % 2) s.cyl(u, y + 0.6, z, 0.05, 0.1, '#f3f3ee', null, 0.06, 12); });
  else if (/BANK|CITY|INSUR|TAXES|NOTARY/.test(k)) row(4, (u, i) => i % 2 ? put('Houseplant_4', u, 0.9) : s.box(u, y + 0.15, zf + face * 0.14, 0.9, 1.1, 0.02, ['#2563b8', '#d8342c'][i / 2 | 0]).box(u, y + 0.75, zf + face * 0.155, 0.7, 0.3, 0.01, '#f3f3ee').box(u, y + 0.5, zf + face * 0.155, 0.7, 0.06, 0.01, '#f3f3ee').box(u, y + 0.36, zf + face * 0.155, 0.5, 0.06, 0.01, '#f3f3ee'));
  else row(6, (u, i) => { const n = ['Light_Floor3', 'Drawer_5', 'Chair_1', 'NightStand_2', 'Bathroom_Mirror2', 'Light_Desk'][i]; if (i % 2) put(n, u, 0.55); else { plinth(u, 0.22); s.prop(n, u, y + 0.22, z, ry, fit(n, 0.6)); } });
}
// closes off the far end of a street
export function endcap(s, x, dir, z0, z1) { let z = z0; while (z < z1 - 1) { const w = Math.min(7 + rnd() * 5, z1 - z), H = 10 + (rnd() * 4 | 0) * 3.2, c = pickW(pick(WALLS)), zc = z + w / 2, tr = '#e8dcc3', n = Math.round(w / 2.2); s.box(x + dir * 4, 0, zc, 8, H, w, c).box(x - dir * 0.1, H, zc, 0.6, 0.4, w + 0.1, tr); for (let y = 0.9; y < H - 2; y += 3.2) for (let i = 0; i < n; i++) s.box(x - dir * 0.04, y - 0.1, z + (i + 0.5) * w / n, 0.1, 1.75, 1.2, tr).box(x - dir * 0.07, y, z + (i + 0.5) * w / n, 0.1, 1.5, 1.0, '#4f6b7a'); z += w; } }
export function building(z, x, zf, w, floors, face, { color = pick(WALLS), shop = null, skipGround = false, solid = true, depth = 8, from = 0 } = {}) {
  color = pickW(color); const fh = 3.2, H = floors * fh + 0.6, s = z.s, zc = zf - face * depth / 2, tr = pick(['#e8dcc3', '#e8dcc3', '#d6cdb8', '#c8b795']), cap = rnd() * 3 | 0, wstyle = rnd() * 3 | 0;
  const y0 = from * fh; solid ? z.box(x, y0, zc, w, H - y0, depth, color) : s.box(x, y0, zc, w, H - y0, depth, color);
  const f = d => zf + face * d;
  // cornice
  if (cap === 0) { s.box(x, H, zc, w + 0.3, 0.35, depth + 0.5, tr); for (let i = 0; i < w / 0.8; i++) s.box(x - w / 2 + 0.4 + i * 0.8, H - 0.3, f(0.14), 0.18, 0.3, 0.26, tr); }
  else if (cap === 1) s.box(x, H, zc, w, 0.5, depth, color).box(x, H + 0.5, zc, w + 0.16, 0.12, depth + 0.16, tr).box(x, H - 0.25, f(0.05), w, 0.12, 0.12, tr);
  else { s.box(x, H, zc, w + 0.1, 0.2, depth + 0.2, tr).box(x, H + 0.1, zf - face * 0.2, w * 0.4, 0.9, 0.35, color).box(x, H + 1, zf - face * 0.2, w * 0.44, 0.12, 0.45, tr); }
  // rooftops
  if (rnd() < 0.4) { const tx = x + (rnd() - 0.5) * w * 0.5; for (const a of [-0.6, 0.6]) for (const b of [-0.6, 0.6]) s.box(tx + a, H + 0.2, zc + b, 0.1, 1.3, 0.1, '#4b3a30'); s.cyl(tx, H + 1.4, zc, 0.95, 1.7, '#8a5f3e|siding', null, 0.95, 14).cyl(tx, H + 3.1, zc, 1.05, 0.7, '#5d4030', null, 0.05, 14); }
  else if (rnd() < 0.6) { const tx = x + (rnd() - 0.5) * w * 0.6; s.box(tx, H + 0.2, zc + face * 1.5, 0.7, 1.4, 0.7, '#a8574c|brick').cyl(tx, H + 1.6, zc + face * 1.5, 0.13, 0.4, '#6b4e3a'); s.cyl(tx + 1.2, H + 0.2, zc + face * 2, 0.02, 1.9, '#39424e').box(tx + 1.2, H + 1.9, zc + face * 2, 1.0, 0.03, 0.03, '#39424e').box(tx + 1.2, H + 1.6, zc + face * 2, 0.7, 0.03, 0.03, '#39424e'); }
  if (!skipGround || from) s.box(x, Math.max(fh - 0.05, y0), f(0.06), w, 0.18, 0.14, tr);
  const n = Math.max(2, Math.round(w / 2.4)), esc = !from && floors > 3 && rnd() < 0.5 ? (rnd() * (n - 1) | 0) : -1;
  for (let fl = Math.max(1, from); fl < floors; fl++) for (let i = 0; i < n; i++) {
    const wx = x - w / 2 + (i + 0.5) * w / n, y = fl * fh + 0.9, lit = rnd() < 0.14, glass = lit ? '#f2c968' : pick(['#4f6b7a', '#46606e', '#5b7682']), nar = wstyle === 1 ? 0.82 : 1;
    s.box(wx, y - 0.1, f(0.05), 1.25 * nar, 1.75, 0.1, tr).box(wx, y, f(0.08), 1.05 * nar, 1.5, 0.08, glass).box(wx, y + 0.72, f(0.13), 1.05 * nar, 0.06, 0.03, tr).box(wx, y - 0.16, f(0.14), 1.4 * nar, 0.1, 0.22, tr);
    if (wstyle === 2) s.box(wx, y + 1.64, f(0.1), 1.5, 0.22, 0.16, tr); if (wstyle === 1) s.box(wx, y, f(0.13), 0.05, 1.5, 0.03, tr);
    const r = rnd(); // blinds, curtains, flower boxes, air conditioners, washing, a cat
    if (r < 0.2) { const h = 0.3 + rnd() * 0.8; s.box(wx, y + 1.5 - h, f(0.125), 1.0 * nar, h, 0.01, '#e9dfc8|siding'); } else if (r < 0.38) s.box(wx - 0.4 * nar, y, f(0.125), 0.22, 1.48, 0.01, pick(CLOTH)).box(wx + 0.4 * nar, y, f(0.125), 0.22, 1.48, 0.01, pick(CLOTH));
    else if (r < 0.5) { s.box(wx, y - 0.02, f(0.26), 1.1, 0.18, 0.24, '#8a4b36'); for (let k = 0; k < 5; k++) s.egg(wx - 0.42 + k * 0.21, y + 0.24, f(0.26), 0.12, k % 2 ? '#5f8a4e' : pick(['#d8584a', '#e2b13c', '#c46a8a', '#5f8a4e'])); }
    else if (r < 0.58) s.box(wx, y - 0.02, f(0.3), 0.72, 0.46, 0.5, '#d8d4c8|siding').box(wx, y + 0.03, f(0.56), 0.6, 0.34, 0.02, '#8b9a96|siding');
    else if (r < 0.62) s.egg(wx + 0.2, y + 0.12, f(0.16), 0.13, '#2b2722', 1, 1.1, 0.8).egg(wx + 0.2, y + 0.3, f(0.18), 0.075, '#2b2722').box(wx + 0.16, y + 0.35, f(0.18), 0.03, 0.05, 0.02, '#2b2722').box(wx + 0.24, y + 0.35, f(0.18), 0.03, 0.05, 0.02, '#2b2722');
    else if (r < 0.67 && i < n - 1) { s.box(wx + w / n / 2, y + 0.35, f(0.75), w / n, 0.02, 0.02, '#23262c'); for (let k = 0; k < 4; k++) s.box(wx + 0.3 + k * 0.45, y - 0.2 - rnd() * 0.15, f(0.75), 0.32, 0.5 + rnd() * 0.1, 0.02, pick(CLOTH)); }
  }
  if (esc >= 0) for (let fl = 1; fl < floors; fl++) { const ex = x - w / 2 + (esc + 1) * w / n, y = fl * fh + 0.62, c = '#2f3339'; s.box(ex, y, f(0.6), 3.4, 0.06, 1.0, c).box(ex, y + 0.9, f(1.08), 3.4, 0.05, 0.04, c).box(ex, y + 0.5, f(1.08), 3.4, 0.03, 0.03, c); for (let k = 0; k < 9; k++) s.box(ex - 1.68 + k * 0.42, y, f(1.08), 0.03, 0.92, 0.03, c); if (fl < floors - 1) for (const e of [-0.2, 0.2]) s.box(ex, y + fh / 2, f(0.75 + e), 3.9, 0.06, 0.05, c, [0, 0, fl % 2 ? 0.8 : -0.8]); }
  if (skipGround) return H;
  // ground floor
  s.cyl(x + w / 2 - 0.25, 0.1, f(0.12), 0.05, H - 0.5, '#6b727b', null, 0.05, 6);
  if (shop) {
    const [name, bg] = shop, dk = shadeOf(bg, 0.7), left = rnd() < 0.5 ? -1 : 1, dx = x + left * (w / 2 - 1.3);
    const bw = w - 3.3, bx = x - left * 0.9, D = 0.36; s.box(x, 0, f(0.05), w - 0.5, 2.9, 0.1, bg);
    s.box(bx, 0, f(D / 2), bw, 0.5, D, bg).box(bx, 0.5, f(D / 2 + 0.03), bw + 0.1, 0.07, D + 0.1, dk).box(bx, 2.3, f(D / 2), bw, 0.28, D, bg).box(bx, 0.57, f(0.115), bw - 0.1, 1.73, 0.03, '#f6e7b4'); for (let k = 0; k <= 3; k++) s.box(bx - bw / 2 + 0.04 + k * (bw - 0.08) / 3, 0.57, k % 3 ? f(D - 0.03) : f(D / 2), 0.08, 1.73, k % 3 ? 0.06 : D, dk);
    if (solid) z.col(bx, 0, f(D / 2), bw, 2.9, D); goods(s, name, bx, zf, face, bw - 0.4);
    s.box(dx, 0.05, f(0.12), 1.0, 2.2, 0.08, dk).box(dx, 0.75, f(0.17), 0.7, 1.3, 0.03, '#7d98a3').box(dx + 0.38, 1.0, f(0.2), 0.04, 0.22, 0.05, '#c9a24a').box(dx + 0.05, 1.45, f(0.19), 0.3, 0.2, 0.01, '#fbf4e2');
    if (rnd() < 0.75) { const N = Math.round((w - 0.6) / 0.45); for (let k = 0; k < N; k++) s.box(x - (w - 0.6) / 2 + (k + 0.5) * (w - 0.6) / N, 2.42, f(0.62), (w - 0.6) / N, 0.05, 1.2, k % 2 ? '#f4ead2' : bg, [face * 0.24, 0, 0]).box(x - (w - 0.6) / 2 + (k + 0.5) * (w - 0.6) / N, 2.1, f(1.2), (w - 0.6) / N, 0.2, 0.03, k % 2 ? '#f4ead2' : bg); if (solid) z.col(x, 2.3, f(0.6), w - 0.6, 0.5, 1.3); }
    const m = sign(name, Math.min(w - 1, 5.4), 0.55, { bg: dk, fg: '#fbf4e2', size: 0.68 }); z.add(m, x, 2.88, f(0.2)); if (face < 0) m.rotation.y = Math.PI;
  } else {
    const dc = pick(DOORS), a = tr; s.box(x, 0, f(0.08), 1.4, 2.7, 0.16, a).box(x, 0, f(0.12), 1.0, 2.2, 0.16, dc).box(x, 2.24, f(0.12), 1.0, 0.32, 0.16, '#54707e'); for (const [u, v] of [[-0.24, 0.3], [0.24, 0.3], [-0.24, 1.2], [0.24, 1.2]]) s.box(x + u, v, f(0.21), 0.34, 0.72, 0.02, shadeOf(dc, 1.25)); s.egg(x + 0.4, 1.08, f(0.23), 0.04, '#c9a24a').box(x + 0.95, 1.3, f(0.06), 0.18, 0.34, 0.06, '#8b8577');
    s.box(x, 0, f(0.4), 1.7, 0.26, 0.7, '#b9b2a3|spot').box(x, 0, f(0.75), 1.7, 0.13, 0.5, '#a9a293|spot');
    for (const o of [-w / 3, w / 3]) if (w > 5) { s.box(x + o, 0.9, f(0.06), 1.35, 1.7, 0.1, a).box(x + o, 1.0, f(0.09), 1.1, 1.5, 0.1, '#4f6b7a').box(x + o, 1.0, f(0.15), 0.05, 1.5, 0.03, a).box(x + o, 1.72, f(0.15), 1.1, 0.05, 0.03, a); for (let k = -2; k <= 2; k++) if (floors > 3) s.box(x + o + k * 0.24, 1.0, f(0.2), 0.03, 1.5, 0.03, '#2f3339'); s.box(x + o, 0.05, f(0.03), 0.9, 0.4, 0.08, '#4b545e|siding'); }
    s.box(x, 0, f(0.03), w, 0.55, 0.08, shadeOf(color, 0.78));
  }
  return H;
}

const PAINT = ['#d8342c', '#f1f3f5', '#2563b8', '#2f8f5b', '#e8a12c', '#3a3f48', '#8fb8dc', '#7a2433'], CARS = [['QNormalCar1', '#1c49a0'], ['QNormalCar2', '#5f8fb7'], ['QSUV', '#a5a5a5'], ['QSportsCar', '#cc3a06'], ['QNormalCar2', ''], ['QSUV', '']];
export function carGeo(i, geo = new Geo(), x = 0, y = 0, z = 0, ry = 0) {
  if (i % 5 === 3) return geo.prop('QTaxi', x, y, z, ry - Math.PI / 2, { re: { '#090909': '#33506f', '#000000': '#22252c', '#030303': '#22252c', '#333333': '#6b727b', '#cc940e': '#ffc81f' } });
  const [n] = CARS[i % CARS.length], P = PROPS[n], cnt = {}; for (let k = 0; k < P.c.length; k += 3) { const h = '#' + (P.c[k] << 16 | P.c[k + 1] << 8 | P.c[k + 2]).toString(16).padStart(6, '0'); cnt[h] = (cnt[h] || 0) + 1; }
  const body = Object.entries(cnt).filter(([h]) => { const v = parseInt(h.slice(1), 16), r = v >> 16, g = v >> 8 & 255, b = v & 255; return Math.max(r, g, b) > 90 && !(r > 150 && g < 60 && b < 60); }).sort((a, b) => b[1] - a[1])[0][0], c = PAINT[(i * 3 + 1) % PAINT.length];
  return geo.prop(n, x, y, z, ry - Math.PI / 2, { re: { [body]: c, '#090909': '#33506f', '#000000': '#22252c', '#030303': '#22252c', '#333333': '#6b727b' } });
}
let carN = 0; export function car() { return carGeo(carN++).mesh(); }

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
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(72, 1, 0.07, 260);
    this.hemi = new THREE.HemisphereLight('#dfeaf0', '#a58f78', 1.9); this.sun = new THREE.DirectionalLight('#ffe2b0', 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(3072, 3072); const c = this.sun.shadow.camera; c.left = c.bottom = -23; c.right = c.top = 23; c.near = 1; c.far = 90; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    { const g = new Geo(); reseed(99); for (let i = 0; i < 15; i++) { const a = i * 0.419 + rnd() * 0.2, r = 150 + rnd() * 30, x = Math.cos(a) * r, zz = Math.sin(a) * r, y = 34 + rnd() * 46, k = 5 + rnd() * 5; for (let j = 0; j < 5; j++) g.egg(x - Math.sin(a) * (j - 2) * k * 1.1, y + (j % 2) * k * 0.35, zz + Math.cos(a) * (j - 2) * k * 1.1, k * (1.1 - Math.abs(j - 2) * 0.24), '#ffffff', 1.1, 0.62, 1.1); } this.clouds = g.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false); this.scene.add(this.clouds); }
    this.rt = new THREE.WebGLRenderTarget(8, 8, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(8, 8, THREE.FloatType) });
    this.u = { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, px: { value: new THREE.Vector2() }, flash: { value: new THREE.Vector4(1, 1, 1, 0) }, look: { value: 0 }, indoor: { value: 0 }, tick: { value: 0 }, rad: { value: 200 }, asp: { value: 1 } };
    this.post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D tC,tD;uniform vec2 px;uniform vec4 flash;uniform float look,indoor,tick,rad;
      float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      vec2 W;float D(vec2 o){return 1.-texture2D(tD,v+W+o*px).x;}
      void main(){W=vec2(0);vec4 T=texture2D(tC,v);vec3 c=T.rgb;float d=D(vec2(0));float z=.07/max(d,1e-5);
        float w1=D(vec2(1,0)),w2=D(vec2(-1,0)),w3=D(vec2(0,1)),w4=D(vec2(0,-1));
        float e=(abs(w1+w2-2.*d)+abs(w3+w4-2.*d))/max(d,1e-5);
        float l=smoothstep(.009+z*.0011,.024+z*.0021,e)*(1.-smoothstep(16.,60.,z)*.75);
        float bend=max(2.*d-D(vec2(1.9,0))-D(vec2(-1.9,0)),2.*d-D(vec2(0,1.9))-D(vec2(0,-1.9)));float dz=.07/max(d-max(bend,0.),1e-5)-z;
        float sil=smoothstep(.16+z*.035,.24+z*.05,dz)*(1.-smoothstep(45.,140.,z)*.6);
        float ao=0.;float rp=clamp(rad/z,3.,70.);float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        for(int i=0;i<12;i++){float an=(float(i)+jt)*.2618;float k=.22+.78*fract(float(i)*.618+jt);vec2 o=vec2(cos(an),sin(an))*rp*k;float p=D(o),q=D(-o);float R=.34*k;float zp=.07/max(p,1e-5),zq=.07/max(q,1e-5);float ok=step(abs(zp-z),R*2.6)*step(abs(zq-z),R*2.6);ao+=ok*clamp(((p+q)*.5/max(d,1e-5)-1.)*z/R*2.1,0.,1.);}
        ao=smoothstep(.06,.62,ao/12.)*(1.-smoothstep(12.,34.,z));
        vec3 sky=mix(vec3(.62,.86,.98),vec3(.10,.42,.86),smoothstep(-.1,.8,(v.y-.5)*.9+look));
        bool isSky=texture2D(tD,v).x>=.999999;
        if(isSky){c=sky;l=0.;sil=0.;}else{c*=mix(vec3(1.),vec3(.52,.56,.76),ao*T.a*.62);c=mix(c,vec3(.62,.86,.98),smoothstep(40.,190.,z)*.5*(1.-indoor));}
        float ra=min(T.a,min(min(texture2D(tC,v+vec2(px.x,0)).a,texture2D(tC,v-vec2(px.x,0)).a),min(texture2D(tC,v+vec2(0,px.y)).a,texture2D(tC,v-vec2(0,px.y)).a)));c=mix(c,vec3(.006,.006,.012),clamp(max(l,sil),0.,1.)*smoothstep(.0,.9,ra));
        c=mix(c,flash.rgb,flash.a);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
    this.ps = new THREE.Scene(); this.ps.add(this.post); this.pc = new THREE.Camera(); this.scale = 1; this.size();
  }
  size() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, 1.75) * this.scale; this.r.setPixelRatio(pr); this.r.setClearColor(0, 1); this.r.setSize(w, h, false); const W = Math.max(2, w * pr | 0), H = Math.max(2, h * pr | 0); this.rt.setSize(W, H); this.u.rad.value = 0.34 * H * 0.5 / Math.tan(this.cam.fov * Math.PI / 360) / Math.max(1, H / 900); this.u.px.value.set(1 / W, 1 / H).multiplyScalar(Math.max(1, H / 900)); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  render(focus, indoor, lowSun) {
    { this.low = (this.low || 0) + ((lowSun ? 1 : 0) - (this.low || 0)) * 0.12; const k = this.low; this.sun.position.set(focus.x - 22 + 8 * k, focus.y + 30 - 13 * k, focus.z - 16 - 12 * k); } this.sun.target.position.copy(focus);
    this.u.indoor.value = indoor ? 1 : 0; this.hemi.groundColor.set(indoor ? '#d8cbb8' : '#a58f78'); this.hemi.intensity = indoor ? 2.9 : 1.9; this.u.look.value = this.cam.getWorldDirection(new THREE.Vector3()).y * 1.1;
    this.clouds.visible = !indoor || true; this.clouds.position.set(focus.x * 0.9, 0, 0); SHK.value = indoor ? 1 : 0;
    this.r.setRenderTarget(this.rt); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); this.r.render(this.ps, this.pc);
  }
}
