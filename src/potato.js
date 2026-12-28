import { THREE, Geo, sign } from './engine.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLB } from './assets.js';
// The one thing in the game that is not drawn. It keeps its own film-like light, and the
// outline pass skips it (alpha 0 marks it as real).
let env = null, mat = null; export const setupReal = r => { env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture; };
const real = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `vec3 h=pow(gl_FragColor.rgb,vec3(1.18))*.36;gl_FragColor=vec4(clamp((h*(2.51*h+.03))/(h*(2.43*h+.59)+.14),0.,1.),0.);`); }; return m; };
export function potatoCase(z, x, y, zz, see = () => true) {
  const s = z.s, P = 0.86; z.col(x, y, zz, 0.5, 1.4, 0.5);
  s.box(x, y, zz, 0.56, 0.07, 0.56, '#ffffff').box(x, y + 0.07, zz, 0.48, P - 0.13, 0.48, '#ffffff').box(x, y + P - 0.06, zz, 0.54, 0.06, 0.54, '#ffffff').box(x, y + P, zz, 0.425, 0.012, 0.425, '#1f2a3d').cyl(x, y + P, zz, 0.15, 0.025, '#17181d', null, 0.15, 32);
  // brass plaque
  s.box(x, y + P - 0.34, zz - 0.247, 0.38, 0.135, 0.012, '#9a6f1c').box(x, y + P - 0.335, zz - 0.252, 0.365, 0.125, 0.008, '#e6b94a'); for (const a of [-0.17, 0.17]) s.egg(x + a, y + P - 0.272, zz - 0.257, 0.006, '#7a5614');
  const pl = sign('', 0.35, 0.115, { lines: ['Last bit of', 'reality left'], bg: '#e6b94a', fg: '#4a3208', size: 0.74, font: '700', face: 'Courier Prime' }); z.add(pl, x, y + P - 0.272, zz - 0.258, Math.PI);
  // glass
  const G = 0.44, H = 0.4, glass = new THREE.Mesh(new THREE.BoxGeometry(G, H, G), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, metalness: 0, envMap: env, envMapIntensity: 0.3, specularIntensity: 0.35, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));
  z.add(glass, x, y + P + H / 2, zz); for (const a of [-1, 1]) for (const b of [-1, 1]) s.box(x + a * G / 2, y + P, zz + b * G / 2, 0.008, H, 0.008, '#dff1fa'); for (const a of [-1, 1]) s.box(x + a * G / 2, y + P + H, zz, 0.01, 0.01, G + 0.01, '#dff1fa').box(x, y + P + H, zz + a * G / 2, G, 0.01, 0.01, '#dff1fa');
  // its own little spotlight on the ceiling
  s.cyl(x, y + 2.96, zz - 0.5, 0.05, 0.12, '#23262c', null, 0.05, 14).cyl(x, y + 2.84, zz - 0.47, 0.055, 0.15, '#23262c', [0.35, 0, 0], 0.045, 14); const spot = new THREE.SpotLight('#fff1d6', 26, 5, 0.17, 0.5, 1.5); spot.position.set(x, y + 2.85, zz - 0.45); spot.target.position.set(x, y + P + 0.1, zz); z.group.add(spot, spot.target);
  const seat = z.add(new THREE.Group(), x, y + P + 0.025, zz); let there = false;
  z.up(dt => { if (!there && GLB.potato) { there = true; const m = GLB.potato.scene.clone(true); m.rotation.set(0.15, 0.4, 1.25); const h = new THREE.Group(); h.add(m); h.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(h, true), q = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = 0.3 / Math.max(q.x, q.z); m.position.set(-c.x, -b.min.y, -c.z); h.scale.setScalar(k);
      m.traverse(o => { if (!o.isMesh) return; if (!mat) { const t = o.material.map; if (t) t.anisotropy = 16; mat = real(new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.62, metalness: 0, envMap: env, envMapIntensity: 0.9, bumpMap: t, bumpScale: 2, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color('#caa46a') })); } o.material = mat; o.castShadow = false; o.receiveShadow = false; o.userData.keep = true; }); seat.add(h); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.scale.set(q.x * k * 0.92, q.y * k * 0.92, q.z * k * 0.92); sh.position.y = q.y * k / 2; sh.castShadow = true; seat.add(sh); }  seat.visible = see(); seat.rotation.y += dt * 0.22; });
}
