import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };

// Surfaces are drawn, not textured: ink patterns in the shader, flat light, hatching in the shade.
export const PAT = { plain: 0, brick: 1, plank: 2, tile: 3, spot: 4, paper: 5, carpet: 6, wood: 7, siding: 8, panel: 9, seat: 10 };
const drawn = m => { m.onBeforeCompile = s => {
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
outgoingLight=diffuseColor.rgb*mix(mix(vec3(.40,.47,.78),vec3(.90,.92,.98),SHK)*face,vec3(1.06,1.04,1.0)*mix(face,1.,.5),lit)+totalEmissiveRadiance;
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

export function person({ skin = '#d9a47c', top = '#5b7f95', legs = '#39424e', hat = null, hair = '#3a2c25', sit = false, style = null, coat = null, bag = null, glasses = null } = {}) {
  const g = new THREE.Group(), st = style ?? (rnd() * 4 | 0); coat = coat ?? rnd() < 0.35; const S = 0.95 + rnd() * 0.1; g.scale.set(1, S, 1); if (sit) g.scale.setScalar(1);
  const dk = shadeOf(top, 0.72);
  const b = new Geo().taper(0, 0.86, 0, 0.36, 0.56, 0.22, 1.18, top).box(0, 1.4, 0, 0.11, 0.1, 0.11, shadeOf(skin, 0.88)).egg(0, 1.61, 0, 0.155, skin, 0.92, 1.16, 1)
    .box(0, 1.585, -0.165, 0.045, 0.06, 0.05, shadeOf(skin, 0.9)).box(-0.15, 1.58, 0, 0.03, 0.07, 0.05, shadeOf(skin, 0.9)).box(0.15, 1.58, 0, 0.03, 0.07, 0.05, shadeOf(skin, 0.9))
    .egg(-0.055, 1.635, -0.145, 0.017, '#1d2430').egg(0.055, 1.635, -0.145, 0.017, '#1d2430').box(-0.055, 1.67, -0.15, 0.055, 0.014, 0.02, shadeOf(hair, 0.8)).box(0.055, 1.67, -0.15, 0.055, 0.014, 0.02, shadeOf(hair, 0.8)).box(0, 1.52, -0.14, 0.06, 0.012, 0.02, '#8a4b3e');
  if (coat && !sit) b.taper(0, 0.58, 0, 0.46, 0.32, 0.3, 0.86, top).box(0, 0.6, -0.14, 0.02, 0.78, 0.02, dk); else b.box(0, 0.84, 0, 0.35, 0.06, 0.225, '#4b3222');
  b.box(-0.09, 1.3, -0.125, 0.1, 0.1, 0.02, dk, [0, 0, 0.5]).box(0.09, 1.3, -0.125, 0.1, 0.1, 0.02, dk, [0, 0, -0.5]);
  if (st === 0) b.egg(0, 1.68, 0.025, 0.165, hair, 0.98, 0.75, 1.0); else if (st === 1) b.egg(0, 1.67, 0.03, 0.17, hair, 1, 0.85, 1).taper(0, 1.36, 0.09, 0.33, 0.32, 0.17, 0.85, hair); else if (st === 2) b.egg(0, 1.67, 0.03, 0.165, hair, 0.98, 0.82, 1).egg(0, 1.83, 0.07, 0.08, hair); else b.egg(0, 1.62, 0.045, 0.158, hair, 1, 0.8, 0.96);
  if (glasses ?? rnd() < 0.25) b.box(-0.06, 1.61, -0.165, 0.085, 0.05, 0.01, '#23262c').box(0.06, 1.61, -0.165, 0.085, 0.05, 0.01, '#23262c').box(-0.06, 1.617, -0.17, 0.063, 0.034, 0.01, '#dfe9ea').box(0.06, 1.617, -0.17, 0.063, 0.034, 0.01, '#dfe9ea');
  if (hat) b.egg(0, 1.72, 0.01, 0.175, hat, 1, 0.8, 1.05).box(0, 1.71, -0.19, 0.24, 0.025, 0.15, shadeOf(hat, 0.8));
  if ((bag ?? rnd() < 0.4) && !sit) b.box(0.3, 0.72, 0.02, 0.1, 0.3, 0.34, '#8a5f3e').box(0.14, 1.02, -0.13, 0.03, 0.5, 0.02, '#6b4e3a', [0, 0, 0.55]);
  g.add(b.mesh());
  const limb = (x, y, len, w, c, end) => { const p = new THREE.Group(); p.position.set(x, y, 0); const q = new Geo().taper(0, -len, 0, w * 0.82, len, w * 0.82, 1.22, c); if (end === 'foot') q.box(0, -len - 0.08, -0.05, w * 0.85, 0.09, 0.27, '#23262c').box(0, -len - 0.095, -0.05, w * 0.9, 0.025, 0.29, '#d8d0bd'); else q.egg(0, -len - 0.04, 0, 0.055, skin, 0.9, 1.2, 1).box(0, -len, 0, w * 0.86, 0.03, w * 0.86, dk); p.add(q.mesh()); g.add(p); return p; };
  g.armL = limb(-0.265, 1.38, 0.5, 0.115, top); g.armR = limb(0.265, 1.38, 0.5, 0.115, top);
  g.legL = limb(-0.1, 0.86, 0.77, 0.155, legs, 'foot'); g.legR = limb(0.1, 0.86, 0.77, 0.155, legs, 'foot');
  if (sit) { g.legL.rotation.x = g.legR.rotation.x = 1.45; g.armL.rotation.x = g.armR.rotation.x = 0.55; }
  return g;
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
const WALLS = ['#b5654a|brick', '#c98f5a|brick', '#8f9d8a|siding', '#c9b18a|brick', '#7d8b99|siding', '#a8574c|brick', '#d0a56c|spot', '#b98a78|spot'], DOORS = ['#2f5d62', '#7a2e2a', '#33415c', '#6b4e3a', '#c08a2e'], CLOTH = ['#c94f3d', '#e9e2d0', '#5a6e8c', '#e2b13c', '#6f8f5e'];
const pickW = c => c.includes('|') ? c : c + '|brick';
// face: +1 looks toward +z, -1 looks toward -z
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
    s.box(x, 0, f(0.05), w - 0.5, 2.9, 0.1, bg).box(x - left * 0.9, 0.55, f(0.11), w - 3.4, 1.75, 0.06, '#54707e').box(x - left * 0.9, 0.42, f(0.16), w - 3.2, 0.12, 0.2, dk);
    for (let k = 1; k < 3; k++) s.box(x - left * 0.9 - (w - 3.4) / 2 + k * (w - 3.4) / 3, 0.55, f(0.15), 0.07, 1.75, 0.05, dk);
    for (let k = 0; k < 6; k++) { const px = x - left * 0.9 - (w - 3.9) / 2 + k * (w - 3.9) / 5, c = pick(CLOTH); rnd() < 0.5 ? s.box(px, 0.58, f(0.145), 0.3 + rnd() * 0.3, 0.2 + rnd() * 0.6, 0.01, c) : s.cyl(px, 0.58, f(0.13), 0.12, 0.3 + rnd() * 0.4, c, null, 0.07); }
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

export function car(color) {
  const kind = color === '#e2b13c' ? 'taxi' : pick(['sedan', 'sedan', 'hatch', 'van']), dk = shadeOf(color, 0.75), gl = '#3c5360', g = new Geo(), van = kind === 'van', cab = (x, y, w, h, k, c) => { const q = new THREE.BoxGeometry(w, h, 1.5), P = q.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) { P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * 0.86); } g.put(q, x, y + h / 2, 0, c); };
  g.box(0, 0.33, 0, 4.0, 0.32, 1.72, color).box(0, 0.64, 0, 3.9, van ? 0.36 : 0.26, 1.64, color).box(0, 0.28, 0, 4.08, 0.12, 1.6, '#39424e');
  if (van) { g.box(-0.45, 0.98, 0, 2.95, 0.85, 1.6, color).box(1.15, 0.98, 0, 0.5, 0.6, 1.5, gl, [0, 0, 0.35]).box(0.62, 1.12, 0, 0.62, 0.5, 1.64, gl); g.box(-0.9, 1.05, 0.81, 1.5, 0.5, 0.01, '#f4ead2').box(-0.9, 1.05, -0.81, 1.5, 0.5, 0.01, '#f4ead2'); }
  else { const x = kind === 'hatch' ? -0.45 : -0.2; cab(x, 0.9, kind === 'hatch' ? 2.5 : 2.3, 0.52, kind === 'hatch' ? 0.78 : 0.66, gl); g.box(x, 1.41, 0, kind === 'hatch' ? 1.95 : 1.52, 0.06, 1.3, color).box(x + 0.02, 0.9, 0.69, 0.07, 0.5, 0.06, color, [-0.2, 0, 0]).box(x + 0.02, 0.9, -0.69, 0.07, 0.5, 0.06, color, [0.2, 0, 0]); }
  if (kind === 'taxi') { g.box(-0.2, 1.47, 0, 0.3, 0.16, 0.6, '#f4efe2').box(-0.2, 1.51, 0, 0.32, 0.08, 0.5, '#23262c'); for (let i = 0; i < 12; i++) for (const s of [1, -1]) g.box(-1.5 + i * 0.26, 0.55 + (i % 2) * 0.08, s * 0.865, 0.13, 0.08, 0.01, '#23262c'); }
  for (const s of [1, -1]) { g.box(0.45, 0.42, s * 0.863, 0.02, 0.46, 0.01, dk).box(-0.65, 0.42, s * 0.863, 0.02, 0.46, 0.01, dk).box(0.25, 0.76, s * 0.87, 0.16, 0.03, 0.03, '#d8d4c8').box(0.85, 0.94, s * 0.92, 0.12, 0.12, 0.18, dk); g.cyl(2.0, 0.55, s * 0.6, 0.12, 0.05, '#fff3c4', [0, 0, Math.PI / 2], 0.12, 12).box(-2.0, 0.56, s * 0.62, 0.05, 0.16, 0.26, '#c33').box(2.0, 0.42, s * 0.7, 0.05, 0.06, 0.16, '#e8692c'); }
  g.box(2.01, 0.47, 0, 0.05, 0.2, 0.8, '#23262c|siding').box(2.04, 0.3, 0, 0.1, 0.13, 1.68, '#c9c4b6').box(-2.04, 0.3, 0, 0.1, 0.13, 1.68, '#c9c4b6').box(-2.09, 0.46, 0, 0.02, 0.12, 0.4, '#f4efe2').box(2.09, 0.32, 0, 0.02, 0.1, 0.36, '#f4efe2');
  for (const x of [-1.22, 1.25]) for (const z of [-0.79, 0.79]) g.cyl(x, 0.21, z, 0.39, 0.1, '#1d2026', [Math.PI / 2, 0, 0], 0.39, 18).cyl(x, 0.2, z, 0.32, 0.22, '#23262c', [Math.PI / 2, 0, 0], 0.32, 18).cyl(x, 0.2, z, 0.17, 0.25, '#c9c4b6', [Math.PI / 2, 0, 0], 0.17, 12).cyl(x, 0.2, z, 0.06, 0.27, '#6b727b', [Math.PI / 2, 0, 0], 0.06, 8);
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
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(72, 1, 0.07, 260);
    this.hemi = new THREE.HemisphereLight('#dfeaf0', '#a58f78', 1.9); this.sun = new THREE.DirectionalLight('#ffe2b0', 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const c = this.sun.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 90; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    { const g = new Geo(); reseed(99); for (let i = 0; i < 15; i++) { const a = i * 0.419 + rnd() * 0.2, r = 150 + rnd() * 30, x = Math.cos(a) * r, zz = Math.sin(a) * r, y = 34 + rnd() * 46, k = 5 + rnd() * 5; for (let j = 0; j < 5; j++) g.egg(x - Math.sin(a) * (j - 2) * k * 1.1, y + (j % 2) * k * 0.35, zz + Math.cos(a) * (j - 2) * k * 1.1, k * (1.1 - Math.abs(j - 2) * 0.24), '#ffffff', 1.1, 0.62, 1.1); } this.clouds = g.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false); this.scene.add(this.clouds); }
    this.rt = new THREE.WebGLRenderTarget(8, 8, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(8, 8, THREE.FloatType) });
    this.u = { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, px: { value: new THREE.Vector2() }, flash: { value: new THREE.Vector4(1, 1, 1, 0) }, look: { value: 0 }, indoor: { value: 0 }, tick: { value: 0 }, asp: { value: 1 } };
    this.post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D tC,tD;uniform vec2 px;uniform vec4 flash;uniform float look,indoor,tick;
      float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      vec2 W;float D(vec2 o){return 1.-texture2D(tD,v+W+o*px).x;}
      void main(){W=vec2(0);vec3 c=texture2D(tC,v).rgb;float d=D(vec2(0));
        float a=abs(D(vec2(1,0))+D(vec2(-1,0))-2.*d),b=abs(D(vec2(0,1))+D(vec2(0,-1))-2.*d);
        float e=(a+b)/max(d,1e-5);float z=.07/max(d,1e-5);
        float l=smoothstep(.008+z*.0010,.022+z*.0019,e)*(1.-smoothstep(30.,120.,z)*.7);
        vec3 sky=mix(vec3(.62,.86,.98),vec3(.10,.42,.86),smoothstep(-.1,.8,(v.y-.5)*.9+look));
        if(texture2D(tD,v).x>=.999999){c=sky;l=0.;}else c=mix(c,vec3(.62,.86,.98),smoothstep(40.,190.,z)*.5*(1.-indoor));
        c=mix(c,vec3(.006,.006,.012),clamp(l,0.,1.));
        c=mix(c,flash.rgb,flash.a);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
    this.ps = new THREE.Scene(); this.ps.add(this.post); this.pc = new THREE.Camera(); this.scale = 1; this.size();
  }
  size() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, 1.75) * this.scale; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); const W = Math.max(2, w * pr | 0), H = Math.max(2, h * pr | 0); this.rt.setSize(W, H); this.u.px.value.set(1 / W, 1 / H).multiplyScalar(Math.max(1, H / 900)); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  render(focus, indoor) {
    this.sun.position.set(focus.x - 22, focus.y + 30, focus.z - 16 * (this.sunSide || 1)); this.sun.target.position.copy(focus);
    this.u.indoor.value = indoor ? 1 : 0; this.hemi.groundColor.set(indoor ? '#d8cbb8' : '#a58f78'); this.hemi.intensity = indoor ? 2.9 : 1.9; this.u.look.value = this.cam.getWorldDirection(new THREE.Vector3()).y * 1.1;
    this.clouds.visible = !indoor || true; this.clouds.position.set(focus.x * 0.9, 0, 0); SHK.value = indoor ? 1 : 0;
    this.r.setRenderTarget(this.rt); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); this.r.render(this.ps, this.pc);
  }
}
