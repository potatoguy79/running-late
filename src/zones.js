import { THREE, Zone, Geo, sign, person, building, Traffic, busMesh, reseed, rnd, pick } from './engine.js';
import { sfx, loop } from './audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const within = (p, x, z, r) => (p.x - x) ** 2 + (p.z - z) ** 2 < r * r;
const inR = (p, x0, x1, z0, z1) => p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1;

function lamp(s, x, z, dir) { s.cyl(x, 0, z, 0.09, 4.6, '#2f3a3f', null, 0.06).box(x, 4.5, z + dir * 0.6, 0.1, 0.1, 1.3, '#2f3a3f').box(x, 4.38, z + dir * 1.15, 0.25, 0.12, 0.5, '#fff0c0').cyl(x, 0, z, 0.17, 0.5, '#2f3a3f'); }
function tree(s, x, z) { s.box(x, 0.01, z, 1.1, 0.05, 1.1, '#6b5442').cyl(x, 0, z, 0.13, 2.2, '#6b4e3a', null, 0.09, 7).ball(x, 3, z, 1.15, '#7c9a55').ball(x + 0.6, 2.6, z + 0.3, 0.75, '#6d8b4b').ball(x - 0.55, 2.7, z - 0.3, 0.8, '#8aa860'); }
function cone(s, x, z) { s.box(x, 0, z, 0.42, 0.05, 0.42, '#23262c').cyl(x, 0.05, z, 0.16, 0.6, '#e8692c', null, 0.03, 9).cyl(x, 0.28, z, 0.118, 0.12, '#f8f1e0', null, 0.092, 9); }
function barrier(z, x, zz, w, alongZ) { for (let i = 0; i < w / 0.5; i++) { const o = -w / 2 + 0.25 + i * 0.5; for (const y of [0.45, 0.85]) alongZ ? z.s.box(x, y, zz + o, 0.06, 0.24, 0.5, i % 2 ? '#e8692c' : '#f8f1e0') : z.s.box(x + o, y, zz, 0.5, 0.24, 0.06, i % 2 ? '#e8692c' : '#f8f1e0'); } alongZ ? z.col(x, 0, zz, 0.3, 4, w) : z.col(x, 0, zz, w, 4, 0.3); }
function bin(s, x, z) { s.cyl(x, 0, z, 0.27, 0.85, '#3c5b50', null, 0.3).cyl(x, 0.85, z, 0.33, 0.08, '#2a4139'); }

// ------------------------------------------------------------------ HOME + ALDER STREET
export function home(G) {
  reseed(11); const z = new Zone('home'), s = z.s, F = 3.2, p = G.p;
  z.indoor = q => q.x > -1.1 && q.x < 9.2 && q.z > 8;
  // ground
  z.box(20, -0.5, 0, 120, 0.4, 8, '#59616b'); z.box(20, -0.5, -7, 120, 0.62, 6, '#c4bba8');
  // north sidewalk is split so the manhole is a real hole
  const v2 = G.variant('manhole'), hx = 9, hz = 5.4, hr = 0.55;
  z.box(-15.8, -0.5, 6, 48.5, 0.62, 4, '#c4bba8'); z.box(44.8, -0.5, 6, 70.5, 0.62, 4, '#c4bba8');
  z.box(hx, -0.5, (4 + hz - hr) / 2, 1.1, 0.62, hz - hr - 4, '#c4bba8'); z.box(hx, -0.5, (8 + hz + hr) / 2, 1.1, 0.62, 8 - hz - hr, '#c4bba8');
  s.cyl(hx, -4, hz, 0.8, 0.1, '#1b1e24'); z.box(hx, -4, hz - 0.65, 1.3, 4, 0.16, '#4a505a'); z.box(hx, -4, hz + 0.65, 1.3, 4, 0.16, '#4a505a'); z.box(hx - 0.65, -4, hz, 0.16, 4, 1.3, '#565d68'); z.box(hx + 0.65, -4, hz, 0.16, 4, 1.3, '#565d68'); z.col(hx, -4.4, hz, 1.2, 0.5, 1.2);
  const lid = z.add(new Geo().cyl(0, 0, 0, 0.6, 0.06, '#454b53', null, 0.6, 18).box(0, 0.06, 0, 0.8, 0.02, 0.07, '#6b727b').box(0, 0.06, 0.2, 0.6, 0.02, 0.06, '#6b727b').box(0, 0.06, -0.2, 0.6, 0.02, 0.06, '#6b727b').mesh());
  let lidCol = null;
  if (v2) { lid.position.set(hx + 0.05, 0.11, hz); lid.rotation.z = 0.05; lidCol = z.col(hx, 0, hz, 1.2, 0.13, 1.2); }
  else { lid.position.set(hx + 1.05, 0.13, hz + 0.75); cone(s, hx - 0.75, hz - 0.75); s.list.slice(-3).forEach(g => g.translate(0, 0.12, 0)); }
  for (let x = -38; x < 80; x += 2) s.box(x, 0.121, 6, 0.03, 0.004, 4, '#a89f8c').box(x, 0.121, -6, 0.03, 0.004, 4, '#a89f8c');
  for (const c of [3.98, -3.98]) s.box(20, -0.1, c, 120, 0.23, 0.16, '#ded5c1');
  for (let x = -38; x < 80; x += 4) if (x < 18 || x > 25) s.box(x, -0.1, 0, 1.8, 0.012, 0.14, '#e8c860');
  for (let i = 0; i < 9; i++) s.box(22, -0.1, -3.55 + i * 0.89, 3, 0.013, 0.45, '#f1eadb');
  for (const c of [19.2, 24.8]) s.box(c, -0.1, c < 22 ? 2 : -2, 0.3, 0.013, 3.6, '#f1eadb');

  // your building
  const W = '#dfcfae', W2 = '#b9c4b4', W3 = '#cfd9da', EXT = '#b5654a';
  z.wall('x', 8, -1.08, 9.1, 0, F, EXT, [[-0.6, 0.6, 0, 2.3]], 0.22);
  z.wall('x', 8, -1.08, 9.1, F, 3.3, EXT, [[2.2, 3.6, 0.95, 2.45], [6.2, 7.6, 0.85, 2.45]], 0.22);
  z.wall('z', -1, 8, 17, 0, 6.5, '#c9b899'); z.wall('z', 1, 8, 17, 0, F, '#c9b899'); z.wall('x', 17, -1, 9.1, 0, 6.5, W); z.wall('z', 9.1, 8, 17, F, 3.3, W3);
  z.box(5.05, F - 0.2, 12.5, 8.1, 0.2, 9, '#a9774f'); z.box(0, F - 0.2, 15.9, 2, 0.2, 2.2, '#8b8577'); s.box(5.05, 0.1, 16.2, 8, 3, 0.1, EXT);
  z.box(4, 6.3, 12.5, 10.3, 0.3, 9.2, '#efe8d8'); building(z, 4.05, 8, 10.3, 4, -1, { color: EXT, skipGround: true, solid: false, from: 2 });
  z.box(0, -0.5, 12.5, 2, 0.62, 9, '#8b8577');
  for (let i = 0; i < 14; i++) { const y = F - (i + 1) * F / 14 + 0.12 * (i + 1) / 14; z.box(0, y - 0.24, 14.6 - i * 0.4, 1.84, 0.24, 0.42, i % 2 ? '#a39c8c' : '#979081'); }
  s.box(-0.88, 0.9, 11.9, 0.06, 0.07, 6.3, '#5d4030', [0.52, 0, 0]).box(0, 2.35, 7.85, 1.7, 0.1, 0.5, '#e8dcc3');
  z.add(sign('212', 0.5, 0.26, { bg: '#1d2430', fg: '#f4efe2', size: 0.8 }), 0, 2.62, 7.87, PI);
  // interior walls. bedroom x5-9 z8-13, bathroom x5-9 z13-17, kitchen/living x1-5
  z.wall('z', 5, 8, 17, F, 3.1, W, [[11.2, 12.2], [14.2, 15.2]]); z.wall('x', 13, 5, 9.1, F, 3.1, W3); z.wall('z', 1, 8, 17, F, 3.1, W, [[15.4, 16.4]]);
  s.box(7.05, F + 0.001, 15, 4, 0.02, 3.85, '#9fc0c4'); for (let i = 0; i < 8; i++) s.box(5.1 + i * 0.5, F + 0.02, 15, 0.02, 0.004, 3.8, '#6d9298').box(7.05, F + 0.02, 13.2 + i * 0.5, 3.9, 0.004, 0.02, '#6d9298');
  for (let i = 0; i < 9; i++) s.box(3, F + 0.001, 8.5 + i, 3.9, 0.004, 0.03, '#855a39').box(7, F + 0.001, 8.3 + i * 0.6, 3.9, 0.004, 0.03, '#855a39');
  // window glass (living room is shut, bedroom is wide open)
  z.col(2.9, F + 0.95, 8, 1.4, 1.5, 0.1); s.box(2.9, F + 0.95, 8, 0.06, 1.5, 0.06, '#f4efe2').box(2.9, F + 1.65, 8, 1.4, 0.06, 0.06, '#f4efe2').box(6.9, F + 0.8, 8, 1.6, 0.06, 0.4, '#f4efe2');
  s.box(6.1, F + 0.6, 8.3, 0.28, 1.9, 0.08, '#b8493d').box(7.72, F + 0.6, 8.3, 0.28, 1.9, 0.08, '#b8493d').box(6.9, F + 2.5, 8.3, 2, 0.05, 0.05, '#5d4030');
  // bedroom
  z.box(7.7, F, 10.3, 1.5, 0.42, 2.2, '#5d4030'); s.box(7.7, F + 0.42, 10.3, 1.45, 0.16, 2.15, '#f4efe2').box(7.7, F + 0.5, 10.65, 1.52, 0.12, 1.5, '#3f7480', [0, 0.04, 0]).box(7.7, F + 0.56, 9.5, 0.7, 0.13, 0.4, '#fbf7ec', [0.1, 0.15, 0]).box(7.7, F + 0.4, 9.16, 1.6, 0.75, 0.1, '#5d4030');
  z.box(8.75, F, 9.4, 0.5, 0.55, 0.5, '#8a5f3e'); s.box(8.7, F + 0.55, 9.5, 0.09, 0.04, 0.2, '#1d2430').box(8.8, F + 0.55, 9.28, 0.3, 0.16, 0.13, '#1d2430');
  const clk = z.add(sign('7:00', 0.24, 0.11, { bg: '#2a0f0d', fg: '#ff5a3c', size: 0.95 }), 8.8, F + 0.63, 9.35); clk.rotation.y = 0;
  z.box(8.75, F, 12.3, 0.6, 1.9, 1.1, '#8a5f3e'); s.box(8.44, F + 0.05, 12.3, 0.03, 1.8, 0.02, '#4b3222').box(6.6, F + 0.005, 11.6, 1.6, 0.012, 1.0, '#c98f5a').box(5.6, F, 8.6, 0.5, 0.25, 0.34, '#e9e2d0', [0, 0.6, 0]).ball(5.7, F + 0.13, 12.6, 0.18, '#b8493d', 1.5, 0.6, 1.1);
  const fan = z.add(new THREE.Group(), 7.5, 6.25, 10.6), blades = new THREE.Group(); { const g = new Geo().cyl(0, -0.16, 0, 0.13, 0.1, '#c9a24a'); for (let i = 0; i < 4; i++) { const a = i * PI / 2; g.put(new THREE.BoxGeometry(0.85, 0.02, 0.17), Math.cos(a) * 0.52, -0.1, -Math.sin(a) * 0.52, '#6b4e3a', [0.15, a, 0]); } blades.add(g.mesh()); fan.add(blades, new Geo().cyl(0, -0.08, 0, 0.035, 0.12, '#c9a24a').mesh()); blades.position.y = -0.1; }
  let fanFall = 0;
  z.up(dt => { const w = Math.min(1, z.t / 26), a = fan.position; if (!fanFall) { fan.rotation.z = Math.sin(z.t * 7) * 0.05 * (1 + w * 5); fan.rotation.x = Math.cos(z.t * 6.1) * 0.04 * (1 + w * 5); blades.rotation.y += dt * (7 + w * 6); if (z.t > 14 && (z.t % 1.1) < dt && within(p, 7.5, 10.6, 4) && p.y > 3) sfx.creak(); if (z.t > 26) { fanFall = 0.01; sfx.snap(); } }
    else if (a.y > F + (within(p, 7.5, 10.6, 0.1) ? 1.4 : 0.75)) { fanFall += dt * 9.8; a.y -= fanFall * dt; blades.rotation.y += dt * 12; if (a.y < F + 1.7 && within(p, 7.5, 10.6, 0.95) && p.y > 3) G.die('fan', { imp: V(0, 1, 1) }); if (a.y <= F + 0.8) { a.y = F + 0.74; fan.rotation.z = 0.3; sfx.crash(); G.pass('fan'); if (p.y > 3) G.say('The fan came down. It has been meaning to.'); } } });
  z.int(8.7, F + 0.6, 9.5, 'Call in sick', () => { sfx.pick(); G.end('sick'); }, 1.9);
  // bathroom
  z.box(8.5, F, 15.2, 0.95, 0.6, 2.4, '#f4efe2'); s.box(8.5, F + 0.55, 15.2, 0.75, 0.06, 2.2, '#8fc0cc').box(6.4, F, 16.6, 0.7, 0.8, 0.5, '#f4efe2').box(6.4, F + 1.2, 16.87, 0.7, 0.9, 0.04, '#aecbd0').box(5.6, F, 16.5, 0.42, 0.42, 0.6, '#f4efe2').box(5.6, F + 0.42, 16.75, 0.45, 0.4, 0.2, '#f4efe2').disc(6.9, F + 0.024, 14.8, 0.9, '#7fb2bd', 1.2, 0.9).disc(6.0, F + 0.022, 14.1, 0.5, '#7fb2bd'); z.col(6.4, F, 16.6, 0.7, 0.8, 0.5); z.col(5.6, F, 16.6, 0.45, 0.8, 0.6);
  s.box(8.5, F + 2.05, 15.2, 0.04, 0.04, 3.7, '#8b8577');
  const uni = z.add(new Geo().box(0, 0, 0, 0.08, 0.7, 0.5, '#f4efe2').box(-0.05, 0.12, 0, 0.03, 0.5, 0.08, '#b8493d').box(0, 0, 0.55, 0.06, 0.95, 0.36, '#39424e', null).mesh(), 8.35, F + 1.2, 14.6);
  z.int(8.3, F + 1.5, 14.8, () => G.has('uniform') ? null : 'Put on your work clothes', () => { G.take('uniform', 'Dressed'); uni.visible = false; sfx.pick(); }, 2.6);
  let wet = 0; z.up(dt => { if (p.y > 3 && p.g && inR(p, 5.5, 8, 13.4, 15.8) && G.speed() > 4) { wet += dt; if (wet > 0.12) { sfx.slip(); G.die('slip', { imp: V(p.v.x * 0.9, 3.6, p.v.z * 0.9) }); } } else wet = 0; });
  // kitchen
  z.box(1.42, F, 9.6, 0.65, 0.88, 2.6, '#8fa58f'); s.box(1.42, F + 0.88, 9.6, 0.7, 0.05, 2.65, '#f0e6cf'); for (const q of [8.8, 9.6, 10.4]) s.box(1.76, F + 0.08, q, 0.02, 0.7, 0.72, '#a3b8a2').box(1.78, F + 0.65, q, 0.03, 0.04, 0.2, '#c9a24a');
  z.box(1.42, F, 11.4, 0.68, 0.93, 0.8, '#e9e2d0'); s.box(1.77, F + 0.15, 11.4, 0.03, 0.5, 0.65, '#2b2f36'); for (const a of [-0.18, 0.18]) for (const b of [-0.2, 0.2]) s.cyl(1.42 + a, F + 0.93, 11.4 + b, 0.13, 0.025, '#2b2f36');
  z.box(1.45, F, 12.35, 0.75, 1.95, 0.8, '#d8e0dc'); s.box(1.84, F + 0.7, 12.35, 0.02, 0.025, 0.78, '#8b9a96').box(1.86, F + 0.9, 12.05, 0.04, 0.5, 0.04, '#8b9a96');
  s.box(1.4, F + 0.93, 10, 0.24, 0.24, 0.36, '#c94f3d').box(1.4, F + 1.165, 10, 0.05, 0.02, 0.28, '#1d2430').box(1.09, F + 1.15, 10.62, 0.03, 0.14, 0.1, '#f4efe2').box(1.4, F + 0.93, 9.1, 0.22, 0.02, 0.3, '#8a5f3e'); s.box(1.38, F + 1.14, 10, 0.03, 0.11, 0.12, '#3f7480', [0, 0, 0.1]);
  const cord = z.add(new Geo().box(1.13, F + 1.0, 10.38, 0.03, 0.03, 0.55, '#1d2430', [0.35, 0, 0]).box(1.13, F + 1.16, 10.62, 0.07, 0.08, 0.07, '#1d2430').mesh());
  const toast = z.add(new Geo().box(0, 0, 0, 0.13, 0.04, 0.13, '#d9a45f').box(0, 0.04, 0.02, 0.13, 0.04, 0.13, '#c98f4d').mesh(), 1.4, F + 0.95, 9.1);
  let plugged = true, gas = true, dark = true; const st = V(1.8, F + 0.85, 11.4);
  const knob = z.add(new Geo().cyl(0, 0, 0, 0.045, 0.04, '#c94f3d', [0, 0, PI / 2]).box(0.03, -0.01, 0, 0.02, 0.03, 0.09, '#f4efe2', [1.2, 0, 0]).mesh(), 1.78, F + 0.82, 11.4);
  z.int(1.4, F + 1.05, 10, () => G.has('pass') ? null : 'Get your bus pass out of the toaster', () => { if (plugged) { sfx.zap(); G.die('toaster', { style: 'shock', imp: V(3.2, 2.6, 0) }); } else { G.take('pass', 'Bus pass, lightly toasted'); sfx.pick(); G.pass('toaster'); } });
  z.int(1.12, F + 1.2, 10.62, () => plugged ? 'Unplug the toaster' : null, () => { plugged = false; cord.rotation.z = 0; cord.visible = false; sfx.click(); });
  z.int(1.4, F + 1, 9.1, () => G.has('toast') || !toast.visible ? null : 'Take the toast', () => { G.take('toast', 'Toast'); toast.visible = false; sfx.pick(); });
  z.int(st.x, st.y, st.z, () => gas ? 'Turn the stove off' : null, () => { gas = false; knob.rotation.x = 1.5; sfx.click(); G.say('The hissing stops.'); });
  s.box(4.9, F + 1.15, 12.8, 0.03, 0.15, 0.1, '#f4efe2').box(4.88, F + 1.2, 12.8, 0.03, 0.05, 0.03, '#c9b18a').box(3, F + 2.95, 11, 0.35, 0.1, 0.35, '#c9b18a');
  const bulb = z.add(new THREE.PointLight('#ffd9a0', 0, 7, 1.4), 3, F + 2.6, 11);
  z.int(4.88, F + 1.22, 12.8, () => p.x < 4.95 ? 'Kitchen light' : null, () => { sfx.click(); if (gas && z.t > 4) { sfx.boom(); G.die('gas', { style: 'burn', imp: V(4, 6, 1), flash: '#ffd27a' }); } else { dark = !dark; bulb.intensity = dark ? 0 : 12; } });
  z.up(() => loop('gas', 'hiss', gas && p.y > 2.8 && z.indoor(p) ? Math.max(0, 0.09 - p.distanceTo(st) * 0.012) : 0));
  // living room bits
  z.box(4.4, F, 9.4, 0.85, 0.45, 2.1, '#3f7480'); s.box(4.75, F + 0.4, 9.4, 0.25, 0.5, 2.1, '#376671').box(4.3, F + 0.45, 9.0, 0.6, 0.12, 0.8, '#4b8592').box(4.3, F + 0.45, 9.85, 0.6, 0.12, 0.8, '#4b8592').box(3, F + 0.004, 10.5, 1.2, 0.012, 3, '#b8493d').box(3, F + 0.012, 10.5, 0.9, 0.012, 2.6, '#d9a45f').box(3.2, F + 0.01, 14.2, 0.35, 0.03, 0.26, '#f4efe2', [0, 0.4, 0]).box(1.3, F, 13.6, 0.3, 0.7, 0.8, '#8a5f3e').cyl(1.3, F + 0.7, 13.6, 0.1, 0.2, '#b8493d').ball(1.3, F + 1.05, 13.6, 0.22, '#5f8a4e'); z.col(1.3, F, 13.6, 0.4, 0.8, 0.8);
  z.add(sign('', 0.5, 0.62, { bg: '#fbf7ec', lines: ['SUN', '27'], size: 0.8, fg: '#b8493d' }), 1.1, F + 1.7, 14.4, PI / 2);
  // front door
  const door = z.add(new THREE.Group(), 1, F, 15.4); door.add(new Geo().box(0, 0, 0.5, 0.08, 2.1, 1, '#7a2e2a').box(0.06, 1, 0.88, 0.08, 0.06, 0.12, '#c9a24a').box(0.05, 1.5, 0.5, 0.02, 0.05, 0.05, '#c9a24a').mesh()); const dc = z.col(1, F, 15.9, 0.2, 2.1, 1); let open = false;
  z.int(1.05, F + 1.05, 16.2, () => open ? null : 'Leave for work', () => { const miss = [!G.has('uniform') && 'work clothes', !G.has('pass') && 'bus pass'].filter(Boolean); if (miss.length) { sfx.deny(); G.say(`Not without your ${miss.join(' or your ')}.`); return; } open = true; z.cols.splice(z.cols.indexOf(dc), 1); sfx.creak(); G.goal('Get to the stop on Alder Street. Take the 14.'); });
  z.up(dt => { if (open) door.rotation.y = Math.min(1.75, door.rotation.y + dt * 3.4); });
  // skateboard
  const sv = G.variant('skateboard') ? 0.42 : -0.42, sb = z.add(new Geo().box(0, 0.09, 0, 0.75, 0.03, 0.24, '#e2b13c').cyl(-0.27, 0, 0, 0.05, 0.2, '#f4efe2', [PI / 2, 0, 0]).cyl(0.27, 0, 0, 0.05, 0.2, '#f4efe2', [PI / 2, 0, 0]).mesh(), sv, 1.62, 11.95); sb.position.y = z.floorAt(sv, 11.95, 3) + 0.05;
  let sk = false; z.up(() => { if (!sk && p.g && p.z < 12.16 && p.z > 11.75 && Math.abs(p.x - sv) < 0.52 && p.y > 0.8 && p.y < 2.6) { sk = true; sfx.slip(); sb.position.z -= 1; G.die('skateboard', { imp: V(0, 3.4, -5.5) }); } if (p.z < 9 && p.y < 0.5 && !sk) G.pass('skateboard'); });

  // street dressing
  const shops = [['HALF-PRICE KEYS', '#2f5d62'], ['LUNDY & SONS FUNERALS', '#33415c'], ['LAUNDERETTE', '#3f7480'], ['GOOD ENOUGH AUTO', '#a8473a']];
  building(z, -7.2, 8, 12, 3, -1, { shop: shops[0], color: '#8f9d8a' }); building(z, -19, 8, 11.2, 4, -1, {}); building(z, 15.2, 8, 11.6, 3, -1, { shop: shops[1], color: '#c9b18a' }); building(z, 27, 8, 11.6, 4, -1, { shop: shops[2], color: '#a8574c' }); building(z, 39, 8, 12, 3, -1, {}); building(z, 51, 8, 11.6, 4, -1, { shop: shops[3] }); building(z, 64, 8, 14, 3, -1, {});
  for (const [x, w, f, sh] of [[-20, 12, 3], [-8, 11.6, 4, ['NOTARY / VAPES', '#7a2e2a']], [4, 12, 3], [16, 11.6, 4, ['MATTRESS KINGDOM', '#33415c']], [28, 12, 3], [40.2, 12, 4, ['LAST CHANCE DELI', '#2f5d62']], [52, 11.4, 3], [65, 14, 4]]) building(z, x, -8, w, f, 1, { shop: sh });
  for (const x of [-10, 6, 18, 30, 44, 56]) lamp(s, x, 4.5, -1); for (const x of [-4, 12, 26, 48]) lamp(s, x, -4.5, 1);
  for (const x of [-6, 26, 37, 50]) tree(s, x, 4.9); for (const x of [2, 15, 52]) tree(s, x, -5); bin(s, 17.6, 4.7); bin(s, 27.3, -4.7);
  barrier(z, -13, 6, 4, true); barrier(z, 58, 6, 4, true); barrier(z, 56, -6, 4, true); barrier(z, 0, -6, 4, true); barrier(z, -13, 0, 8, true); barrier(z, 58, 0, 8, true);
  // hydrant next to the goose
  s.cyl(16.4, 0.12, 4.8, 0.13, 0.55, '#c94f3d').ball(16.4, 0.72, 4.8, 0.14, '#c94f3d').box(16.4, 0.42, 4.8, 0.42, 0.12, 0.12, '#c94f3d');
  // AC unit
  const acs = [[4.3, 4.3]].concat(G.variant('ac') ? [[6.6, 6.6]] : []).map(([x]) => { const m = z.add(new Geo().box(0, 0, 0, 0.95, 0.6, 0.75, '#d8d4c8').box(0, 0.08, -0.38, 0.8, 0.42, 0.03, '#8b9a96').box(0, 0.18, -0.4, 0.8, 0.03, 0.03, '#d8d4c8').box(0, 0.32, -0.4, 0.8, 0.03, 0.03, '#d8d4c8').mesh(), x, 7.35, 7.55); return { m, x, t: 0, v: 0, down: false }; });
  for (const a of acs) s.disc(a.x, 0.125, 7.3, 0.35, '#8f8877');
  z.up(dt => { for (const a of acs) { if (a.down) continue; const near = p.y < 1 && Math.abs(p.x - a.x) < 5 && p.z < 8 && p.z > 3; if (near) { a.m.rotation.z = Math.sin(z.t * 40) * 0.03; if ((z.t % 0.7) < dt) sfx.rattle(); }
      if (!a.t && p.y < 1 && Math.abs(p.x - a.x) < 1.7 && p.z > 6.3 && p.z < 7.9) { a.t = 0.01; sfx.snap(); }
      if (a.t) { a.t += dt; if (a.t > 0.06) { a.v += 30 * dt; a.m.position.y -= a.v * dt; a.m.rotation.x += dt; if (a.m.position.y < 1.6 && Math.abs(p.x - a.x) < 0.75 && p.z > 6.7) { G.die('ac', { imp: V(0, 0.5, -1), pin: true }); } if (a.m.position.y < 0.16) { a.m.position.y = 0.16; a.down = true; sfx.crash(); G.shake(0.5); G.pass('ac'); } } } }
    if (p.x > 8 && p.y < 1 && !acs[0].t) G.pass('ac'); });
  // manhole
  let hs = false; z.up(dt => { if (v2 && lidCol && within(p, hx, hz, 0.62) && p.g && p.y < 0.5) { z.cols.splice(z.cols.indexOf(lidCol), 1); lidCol = null; hs = true; sfx.creak(); } if (hs) { lid.rotation.z = Math.min(1.45, lid.rotation.z + dt * 8); } if (p.y < -1.2) G.die(v2 ? 'cover' : 'manhole', { imp: V(0, -4, 0) }); if (p.x > 11 && p.y < 1) G.pass('manhole'); });
  // geese
  const geese = [[14.6, 6.4]].concat(G.variant('goose') ? [[17.2, 6.9]] : []).map(([x, zz]) => { const g = z.add(new THREE.Group(), x, 0.12, zz); const b = new Geo().ball(0, 0.42, 0, 0.25, '#8d8272', 0.85, 0.8, 1.45).ball(0, 0.4, -0.12, 0.2, '#d9cfba', 0.9, 0.85, 1.1).box(0, 0.42, 0.38, 0.18, 0.05, 0.2, '#2b2722', [0.4, 0, 0]).box(-0.08, 0, 0, 0.04, 0.25, 0.04, '#2b2722').box(0.08, 0, 0, 0.04, 0.25, 0.04, '#2b2722').box(-0.08, 0, -0.05, 0.1, 0.02, 0.16, '#2b2722').box(0.08, 0, -0.05, 0.1, 0.02, 0.16, '#2b2722'); g.add(b.mesh()); const n = new THREE.Group(); n.position.set(0, 0.5, -0.3); n.add(new Geo().cyl(0, 0, 0, 0.055, 0.5, '#1f1d1b', null, 0.045, 7).ball(0, 0.54, -0.03, 0.085, '#1f1d1b', 0.85, 0.9, 1.3).box(0, 0.5, -0.17, 0.05, 0.05, 0.13, '#1f1d1b').box(0, 0.47, -0.02, 0.16, 0.07, 0.09, '#f4efe2').mesh()); g.add(n);
    const wl = new Geo().box(-0.35, 0, 0, 0.7, 0.04, 0.4, '#75695a').mesh(), wr = new Geo().box(0.35, 0, 0, 0.7, 0.04, 0.4, '#75695a').mesh(); wl.position.set(-0.18, 0.5, 0); wr.position.set(0.18, 0.5, 0); g.add(wl, wr); s.cyl(x + 0.6, 0.12, zz + 0.5, 0.36, 0.14, '#9c8050', null, 0.42).ball(x + 0.55, 0.28, zz + 0.45, 0.09, '#f4efe2').ball(x + 0.7, 0.28, zz + 0.58, 0.09, '#f4efe2');
    return { g, n, wl, wr, h: V(x, 0.12, zz), st: 'idle', t: 0 }; });
  const bread = z.add(new Geo().box(0, 0, 0, 0.15, 0.04, 0.15, '#d9a45f').mesh(), 0, -5, 0);
  geese.forEach(q => z.up(dt => { const d = Math.hypot(p.x - q.g.position.x, p.z - q.g.position.z), low = p.y < 1.5 && p.z < 7.9; q.t += dt; let flap = 0, tx = null, sp = 0;
    if (q.st === 'eat') { tx = bread.position; sp = 2.4; if (Math.hypot(tx.x - q.g.position.x, tx.z - q.g.position.z) < 0.4) sp = 0; q.n.rotation.x = sp ? -0.5 : -1.7 + Math.sin(q.t * 9) * 0.3; }
    else if (q.st === 'chase') { tx = p; sp = 4.7; flap = 1; q.n.rotation.x = -1.2; if ((q.t % 0.7) < dt) sfx.honk(); if (d < 0.55) { sfx.honk(); G.die('goose', { imp: V((p.x - q.g.position.x) * 5, 3, -3.4) }); } if (Math.hypot(p.x - q.h.x, p.z - q.h.z) > 9.5 || !low) q.st = 'home'; }
    else if (q.st === 'home') { tx = q.h; sp = 2; q.n.rotation.x = 0; if (Math.hypot(q.h.x - q.g.position.x, q.h.z - q.g.position.z) < 0.3) q.st = 'idle'; }
    else { q.n.rotation.x = Math.sin(q.t * 1.3) * 0.12; const sneak = G.crouched(); if (low && d < 5.5 && !sneak) { q.g.rotation.y = Math.atan2(-(p.x - q.g.position.x), -(p.z - q.g.position.z)); q.n.rotation.x = -0.6; flap = 0.35; if ((q.t % 1.5) < dt) sfx.honk(); } if (low && d < (sneak ? 1.1 : 3.3)) { q.st = 'chase'; } }
    if (tx && sp) { const a = Math.atan2(tx.x - q.g.position.x, tx.z - q.g.position.z); q.g.position.x += Math.sin(a) * sp * dt; q.g.position.z += Math.cos(a) * sp * dt; q.g.rotation.y = a + PI; q.g.position.y = z.floorAt(q.g.position.x, q.g.position.z, 0.5) + Math.abs(Math.sin(q.t * 14)) * 0.05; }
    const f = flap ? 0.5 + Math.sin(q.t * 24) * 0.7 * flap : 1.35; q.wl.rotation.z = -f + 0.2 * (1 - flap); q.wr.rotation.z = f - 0.2 * (1 - flap); q.wl.rotation.z = flap ? -f * 0.8 : 1.35; q.wr.rotation.z = flap ? f * 0.8 : -1.35; }));
  z.up(() => { if (p.x > 20) G.pass('goose'); });
  { const i = z.int(14.6, 0.6, 6.4, () => G.has('toast') ? 'Throw the toast' : null, () => { G.drop('toast'); bread.position.set(12.6, 0.13, 7.6); geese.forEach(q => q.st = 'eat'); sfx.whoosh(); G.say('The goose has been bought.'); }, 6.5); i.p = geese[0].g.position; }
  // traffic, crossing and cyclist
  const light = { x: 22, t: 4, red: () => light.t % 19 > 10 }, walk = () => { const q = light.t % 19; return q > 11.4 && q < 18; };
  const tr = new Traffic(z, [[2, 1], [-2.2, -1]], -45, 95, 7, light);
  for (const [x, zz, r] of [[20, 4.5, 0], [24.2, -4.5, PI]]) { s.cyl(x, 0, zz, 0.07, 3, '#2f3a3f').box(x, 2.2, zz, 0.36, 0.75, 0.24, '#1d2430'); }
  const mk = (c, y) => { const g = new Geo(); for (const [x, zz, d] of [[20, 4.5, -1], [24.2, -4.5, 1]]) for (const e of [-1, 1]) g.ball(x, y + 0.2, zz + e * 0.13, 0.055, c).box(x, y + 0.02, zz + e * 0.13, 0.1, 0.13, 0.04, c).box(x - 0.03, y - 0.1, zz + e * 0.13, 0.035, 0.12, 0.04, c).box(x + 0.03, y - 0.1, zz + e * 0.13, 0.035, 0.12, 0.04, c); return z.add(g.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false)); };
  z.light = () => walk() ? 1 : 0;
  const redM = mk('#ff5a3c', 2.65), grnM = mk('#6fe08a', 2.33);
  const cyc = z.add(new THREE.Group(), 90, 0, -3.1); { const r = person({ top: '#e2b13c', legs: '#1d2430', hat: '#c94f3d' }); r.position.y = 0.25; r.rotation.x = -0.25; r.legL.rotation.x = 0.7; r.armL.rotation.x = r.armR.rotation.x = 1; const g = new Geo().cyl(0, 0.03, -0.55, 0.33, 0.05, '#1d2430', [0, 0, PI / 2], 0.33, 16).cyl(0, 0.03, 0.55, 0.33, 0.05, '#1d2430', [0, 0, PI / 2], 0.33, 16).box(0, 0.65, 0, 0.05, 0.06, 1.0, '#3f7480').box(0, 0.95, -0.45, 0.5, 0.05, 0.05, '#1d2430'); cyc.add(r, g.mesh()); cyc.r = r; cyc.rotation.y = PI / 2; } let cx = 90, cycled = false;
  const buses = []; z.up(dt => { light.t += dt; const w = walk(); redM.visible = !w; grnM.visible = w; tr.update(dt, buses.filter(b => b.on).map(b => ({ x: b.x, z: -2.5, len: 5.2 })));
    if (w && !cycled) { cycled = true; cx = 50; if (p.x > 5 && p.y < 1) sfx.bell(); } if (!w) cycled = false; if (cx > -60) { if (cx < 34 && cx > 33.8 && p.x > 8) sfx.bell(); cx -= 9.5 * dt; cyc.position.x = cx; cyc.r.legL.rotation.x = 0.6 + Math.sin(z.t * 11) * 0.5; cyc.r.legR.rotation.x = 0.6 - Math.sin(z.t * 11) * 0.5; if (Math.abs(p.x - cx) < 0.95 && Math.abs(p.z + 3.1) < 0.6 && p.y < 1) { sfx.crash(); G.die('cyclist', { imp: V(-7, 3.4, -1) }); } }
    const h = p.z > -4.1 && p.z < 4.1 && tr.hit(p); if (h) { sfx.horn(); sfx.crash(); G.die('car', { imp: V(h.dir * 11, 6.5, (p.z - h.z) * 2) }); }
    else if (p.y < 0.6 && Math.abs(p.z) < 3.6) { const c = tr.cars.find(c => (p.x - c.x) * c.dir > 0 && (p.x - c.x) * c.dir < 14 && Math.abs(p.z - c.z) < 1.2 && c.v > 3); if (c && !c.hn) { c.hn = 1; sfx.horn(); setTimeout(() => c.hn = 0, 3000); } } });
  // downed line and puddle
  s.cyl(31.4, 0, -7.6, 0.13, 5.6, '#6b4e3a', null, 0.1).box(31.4, 4.9, -7.6, 0.12, 0.12, 1.8, '#6b4e3a').disc(31, 0.123, -6.6, 1, '#7fb2bd', 1.95, 1.55).box(39, -0.099, -3.72, 18, 0.012, 0.42, '#7fb2bd');
  const wire = [V(31.4, 4.9, -6.8), V(31.6, 2.6, -6.4), V(31.2, 0.4, -6.2), V(30.8, 0.16, -6.5), V(30.2, 0.2, -6.9)]; z.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire), 24, 0.035, 5), new THREE.MeshLambertMaterial({ color: '#15181d' })));
  const spk = z.add(new Geo().box(0, 0, 0, 0.5, 0.03, 0.03, '#fff6c0', [0, 0.5, 0.5]).box(0, 0, 0, 0.4, 0.03, 0.03, '#ffe27a', [0, 1.9, -0.6]).box(0, 0, 0, 0.3, 0.03, 0.03, '#fff', [0, 2.7, 0.9]).mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false), 30.2, 0.25, -6.9);
  z.up(dt => { spk.visible = (z.t % 1.3) < 0.16 || (z.t % 1.3 > 0.24 && z.t % 1.3 < 0.3); spk.rotation.y = z.t * 20; if ((z.t % 1.3) < dt && within(p, 31, -6, 12) && p.y < 1) sfx.spark(); if (p.g && p.y < 0.5 && ((((p.x - 31) / 1.95) ** 2 + ((p.z + 6.6) / 1.55) ** 2) < 0.95 || (p.y < 0.05 && inR(p, 30, 48, -3.95, -3.5)))) { sfx.zap(); G.die('puddle', { style: 'shock', imp: V(-1, 3, 1) }); } });
  s.box(39, 0.121, -5.3, 18, 0.006, 0.14, '#f0c02e').cyl(37.6, 0.1, -4.8, 0.05, 2.9, '#2f3a3f');
  const sg = z.add(sign('', 0.62, 0.8, { lines: ['14', 'DOWNTOWN', '41', 'QUARRY'], bg: '#2f5d62', fg: '#fbf4e2', size: 0.85 }), 37.6, 2.6, -4.74); const sg2 = sg.clone(); sg2.rotation.y = PI; sg2.position.z = -4.86; z.add(sg2);
  z.box(42.2, 0.1, -7.6, 3.6, 2.4, 0.08, '#8fb0b8'); z.box(40.45, 0.1, -6.95, 0.08, 2.4, 1.3, '#8fb0b8'); s.box(42.2, 2.5, -6.9, 3.9, 0.1, 1.7, '#2f3a3f'); z.box(42.4, 0.1, -7.2, 2.4, 0.48, 0.45, '#8a5f3e');
  z.add(sign('', 1.1, 1.5, { lines: ['STAND', 'BEHIND', 'THE LINE'], bg: '#f0c02e', size: 0.55 }), 41.3, 1.5, -7.54);
  // vending machine
  const vm = z.add(new THREE.Group(), 46.4, 0.12, -7.95), vc = z.col(46.4, 0.1, -7.55, 1.05, 1.9, 0.8); { const g = new Geo().box(0, 0, 0.42, 1, 1.9, 0.78, '#b8493d').box(-0.13, 0.55, 0.82, 0.62, 1.2, 0.03, '#33415c').box(0.36, 0.9, 0.82, 0.16, 0.4, 0.03, '#1d2430').box(-0.13, 0.15, 0.82, 0.6, 0.2, 0.03, '#1d2430'); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) g.box(-0.36 + c * 0.15, 0.65 + r * 0.28, 0.85, 0.08, 0.15, 0.03, pick(['#e2b13c', '#6f8f5e', '#f4efe2', '#e8692c'])); vm.add(g.mesh()); }
  let vs = 0, vf = 0; z.int(46.6, 1.2, -7.05, () => vf ? null : ['Buy a snack ($1.75)', 'It’s stuck. Shake the machine', 'Shake it harder'][vs], () => { if (vs === 0) { vs = 1; sfx.click(); G.say('It took the money. The snack is leaning on the glass.'); } else if (vs === 1) { vs = 2; sfx.rattle(); vm.rotation.x = 0.07; G.say('It moved a little.'); } else { vf = 0.01; sfx.creak(); } });
  z.up(dt => { if (vf && vm.rotation.x < 1.5) { vf += dt * 5; vm.rotation.x = Math.min(1.5, vm.rotation.x + vf * dt * 1.6); if (vm.rotation.x > 0.75 && inR(p, 45.7, 47.1, -7.3, -5.4)) G.die('vending', { style: 'flat', imp: V(0, 0, 1) }); if (vm.rotation.x >= 1.5) { sfx.crash(); G.shake(0.6); } } });
  // buses
  const mb = (num, dest, col) => { const m = z.add(busMesh(num, dest, col), 200, 0, -2.6); const b = { m, x: 200, v: 0, on: false, num, st: 0, t: 0 }; buses.push(b); return b; };
  const b41 = mb('41', 'QUARRY', '#a8473a'), b14 = mb('14', 'DOWNTOWN', '#2f7a78'); let sch = -1, next = b41, cn = V(37, 1.2, -4);
  const run = (b, dt) => { if (!b.on) return; const px = b.x; b.t += dt; if (b.st === 0) { const d = b.x - 41; b.v = Math.min(11, Math.max(0.6, d * 0.9)); if (d < 0.08) { b.st = 1; b.t = 0; b.v = 0; sfx.air(); G.say(b.num === '14' ? 'The 14. Downtown. That’s you.' : 'The 41 pulls in.'); } } else if (b.st === 1) { if (b.t > 9) { b.st = 2; sfx.air(); } } else { b.v = Math.min(12, b.v + 4 * dt); if (b.x < -60) { b.on = false; b.x = 200; } } b.x -= b.v * dt; b.m.position.x = b.x;
    if (b.st === 0 && b.v > 1.2 && p.x > 29.5 && p.x < 48 && p.z > -5.25 && p.z < -4 && px - 5 > p.x - 1.5 && b.x - 5 < p.x + 1.5) { sfx.splash(); sfx.zap(); G.die('splash', { style: 'shock', imp: V(-2, 3.4, -3.4), flash: '#bfe8f0' }); }
    if (b.v > 0.8 && Math.abs(p.x - b.x) < 5.2 && p.z > -4.0 && p.z < -1.2 && p.y < 1.5) { sfx.crash(); G.die('bus', { imp: V(-10, 5, -2) }); } if (b.v < 0.8 && Math.abs(p.x - b.x) < 5.25 && p.z > -4.1 && p.z < -1.1) p.z = p.z < -2.6 ? -4.15 : -1.05; };
  z.up(dt => { if (sch < 0 && p.x > 27.5 && p.z < -4 && p.y < 1) { sch = 2.5; } if (sch > 0) { sch -= dt; if (sch <= 0) { next.on = true; next.st = 0; next.t = 0; next.x = 95; next = next === b41 ? b14 : b41; sch = 23; } } for (const b of buses) run(b, dt); const n = buses.filter(b => b.on).reduce((m, b) => Math.max(m, 1 - Math.abs(b.x - p.x) / 45), 0); loop('bus', 'engine', p.y < 2 ? Math.max(0, n) * 0.13 : 0); loop('road', 'low', z.indoor(p) ? 0.03 : 0.1); });
  z.int(cn.x, cn.y, cn.z, () => { const b = buses.find(b => b.st === 1 && b.on); return b ? `Board the ${b.num}` : null; }, () => { const b = buses.find(b => b.st === 1 && b.on); sfx.air(); G.go('ride', { wrong: b.num === '41' }); }, 2.7);
  z.dyn = () => tr.boxes().concat(buses.filter(b => b.on).map(b => ({ x0: b.x - 5, x1: b.x + 5, y0: 0.3, y1: 3.1, z0: -3.85, z1: -1.35 })));
  // pedestrians across the way
  for (const [x, zz, d, c] of [[10, -6.6, 1, '#c94f3d'], [-5, -5.6, 1, '#6f8f5e'], [40, 5.8, -1, '#e2b13c'], [30, 6.6, 1, '#5a6e8c']]) { const m = z.add(person({ top: c, skin: pick(['#d9a47c', '#8d5a3b', '#f0c9a4']) }), x, 0.12, zz); let xx = x; const [a, b] = zz < 0 ? [3, 24] : [25, 55]; let dir = d; z.up(dt => { xx += dir * 1.1 * dt; if (xx > b) dir = -1; if (xx < a) dir = 1; m.position.x = xx; m.rotation.y = dir > 0 ? -PI / 2 : PI / 2; const q = Math.sin(z.t * 6 + x) * 0.5; m.legL.rotation.x = q; m.legR.rotation.x = -q; m.armL.rotation.x = -q * 0.7; m.armR.rotation.x = q * 0.7; }); }
  z.up(() => { if (p.y < 1 && p.fell > 2.7) G.die('gravity', { imp: V(0, 1.5, -1) }); });
  z.spawn = { x: 6.2, y: F, z: 11.6, yaw: PI / 2 }; z.first = 'Find your work clothes and your bus pass.';
  return z.done();
}

// ------------------------------------------------------------------ THE BUS
export function ride(G, { wrong } = {}) {
  reseed(wrong ? 5 : 23); const z = new Zone('ride'), s = z.s, p = G.p, C = wrong ? '#a8473a' : '#2f7a78'; z.indoor = q => Math.abs(q.z) < 1.4 && Math.abs(q.x) < 5.3;
  z.box(0, -0.2, 0, 10.4, 0.2, 2.6, '#6e747c'); z.box(0, 2.3, 0, 10.4, 0.1, 2.6, '#e9e2d0'); s.box(0, 0.002, -0.1, 8, 0.006, 0.6, '#5b6168');
  const side = (zz, gaps) => { let c = -5.2; for (const [a, b] of [...gaps, [5.2, 5.2]]) { if (a > c) { s.box((a + c) / 2, 0, zz, a - c, 0.85, 0.08, C).box((a + c) / 2, 1.9, zz, a - c, 0.4, 0.08, '#e9e2d0'); for (let x = c; x < a; x += 1.3) s.box(x + 0.04, 0.85, zz, 0.08, 1.05, 0.08, '#e9e2d0'); } c = b; } z.col(0, 0, zz, 10.4, 2.4, 0.1); };
  side(1.3, []); side(-1.3, [[-4.45, -3.35], [0.7, 1.7]]); z.box(5.2, 0, 0, 0.1, 2.4, 2.6, C);
  z.box(-5.2, 0, 0, 0.1, 0.85, 2.6, C); s.box(-5.2, 1.95, 0, 0.1, 0.4, 2.6, '#e9e2d0'); // open windscreen
  const doors = z.add(new Geo().box(-4.18, 0.05, -1.3, 0.5, 2.1, 0.05, '#54707e').box(-3.62, 0.05, -1.3, 0.5, 2.1, 0.05, '#54707e').mesh());
  const rear = z.add(new THREE.Group(), 1.2, 0, -1.3); rear.add(new Geo().box(-0.25, 0.05, 0, 0.47, 2.1, 0.05, '#54707e').box(0.25, 0.05, 0, 0.47, 2.1, 0.05, '#54707e').mesh()); const st = sign('', 0.42, 0.3, { lines: ['DO NOT LEAN', 'ON DOOR'], bg: '#f0c02e', size: 0.6 }); st.position.set(0, 1.45, 0.04); rear.add(st);
  const seat = (x, zz) => { s.box(x, 0.28, zz, 0.5, 0.16, 0.85, '#c98f5a').box(x + 0.24, 0.4, zz, 0.08, 0.65, 0.85, '#c98f5a').box(x, 0, zz, 0.1, 0.3, 0.6, '#39424e'); z.col(x + 0.05, 0, zz, 0.55, 1, 0.85); };
  for (const x of [-2.8, -1.8, -0.8, 0.3, 1.4, 2.5, 3.6, 4.7]) seat(x, 0.84); for (const x of [-2.6, -1.6, -0.6, 3.4, 4.5]) seat(x, -0.84);
  const poles = [[-3, 0.38], [-1.2, -0.36], [0.4, -0.45], [2, 0.38], [3, -0.4]]; for (const [x, zz] of poles) { s.cyl(x, 0, zz, 0.028, 2.3, '#f0c02e', null, 0.028, 8); z.int(x, 1.15, zz, () => G.hold ? 'Let go' : 'Hold on', () => { G.hold = !G.hold; sfx.click(); }, 1.5); }
  s.box(0, 2.05, 0.38, 8, 0.04, 0.04, '#f0c02e');
  // driver
  z.box(-4.5, 0, 0.75, 0.1, 1.2, 0.9, '#39424e'); z.col(-4.7, 0, 0.75, 0.9, 1.5, 0.9); const dr = person({ top: '#33415c', hat: '#33415c', sit: true }); dr.rotation.y = PI / 2; z.add(dr, -4.35, -0.3, 0.8); dr.armL.rotation.x = dr.armR.rotation.x = 1.2; s.cyl(-4.92, 0.95, 0.8, 0.24, 0.04, '#1d2430', [0, 0, 1], 0.24, 14);
  const board = z.add(sign(wrong ? '41 HADLEY QUARRY' : '14 DOWNTOWN', 1.4, 0.2, { bg: '#15181d', fg: '#ffb52e', size: 0.75 }), -4.6, 2.12, 0, PI / 2);
  let v = 0, brake = 0, valve = true, lit = 0, pressed = false, arrived = false, lean = 0, done = false, over = false;
  const riders = wrong ? [] : [[-1.8, 0.84, '#b8493d'], [2.5, 0.84, '#8a5f3e'], [3.6, 0.84, '#6f8f5e'], [-0.6, -0.84, '#e2b13c'], [4.5, -0.84, '#5a6e8c']].map(([x, zz, c]) => { const m = z.add(person({ top: c, sit: true, skin: pick(['#d9a47c', '#8d5a3b', '#f0c9a4']), hair: pick(['#3a2c25', '#b8b0a0', '#7a4a2a']) }), x, -0.42, zz); m.rotation.y = PI / 2; return m; });
  const cig = z.add(new Geo().cyl(0, 0, 0, 0.012, 0.11, '#fff', [0, 0, PI / 2]).ball(-0.06, 0.055, 0, 0.016, '#ff5a3c').mesh(), 3.36, 1.02, 0.86), flame = z.add(new Geo().ball(0, 0, 0, 0.03, '#ffb52e', 1, 1.7, 1).mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false), 3.1, 1.02, 0.86); cig.visible = flame.visible = false;
  let tank; if (!wrong) { tank = z.add(new Geo().cyl(0, 0.03, 0, 0.19, 0.5, '#f4efe2', null, 0.19, 12).ball(0, 0.53, 0, 0.19, '#f4efe2', 1, 0.6, 1).cyl(0, 0.62, 0, 0.13, 0.09, '#c94f3d', null, 0.13).cyl(0, 0.7, 0, 0.07, 0.05, '#c9a24a').mesh(), 2.25, 0, -0.75); const lb = sign('PROPANE', 0.3, 0.12, { bg: '#c94f3d', fg: '#fff', size: 0.7 }); lb.position.set(0, 0.32, 0.195); tank.add(lb); z.col(2.25, 0, -0.75, 0.38, 0.75, 0.38);
    z.int(2.25, 0.72, -0.75, () => valve ? 'Close the valve' : null, () => { valve = false; sfx.click(); G.say('“Oh. Was that open?” says the man with the tank.'); }, 1.8);
    s.box(-1, 1.45, 0.36, 0.12, 0.2, 0.1, '#c94f3d').cyl(-1, 0, 0.38, 0.028, 2.3, '#f0c02e', null, 0.028, 8); const sb = z.add(sign('STOP', 0.11, 0.07, { bg: '#c94f3d', fg: '#fff', size: 0.8 }), -1, 1.55, 0.305); sb.rotation.y = PI; z.int(-1, 1.55, 0.36, () => pressed ? null : 'Press STOP', () => { if (z.t < 26) { sfx.ding(); G.say('“That’s for the hospital,” says the driver. “Wait for downtown.”'); return; } pressed = true; sfx.ding(); G.say('Stop requested.'); }, 1.6); }
  // scenery that scrolls past
  const scen = []; for (let i = 0; i < 12; i++) for (const f of [1, -1]) { const zz = new Zone('x'); if (wrong && i > 3) { const g = new Geo(); for (let k = 0; k < 4; k++) g.box((k - 1.5) * 3, 0, f * (13 + k % 2), 3.4, 4 + rnd() * 7, 5, pick(['#b39a78', '#a58a69', '#c2a985']), [0, rnd() * 0.3, 0]); zz.s = g; } else { building(zz, 0, f * 9, 11.4, 3 + (rnd() * 2 | 0), -f, { solid: false, shop: rnd() < 0.6 ? pick([['PAWN', '#7a2e2a'], ['SOUP', '#2f5d62'], ['USED TIRES', '#33415c'], ['TAXES ETC', '#a8473a'], ['BAIT & BRIDAL', '#3f7480']]) : null }); lamp(zz.s, 4, f * 5, -f); if (rnd() < 0.7) tree(zz.s, -3, f * 5.4); } zz.done(); zz.group.position.set((i - 4) * 12, -0.8, 0); z.group.add(zz.group); scen.push({ g: zz.group, i }); }
  s.box(0, -0.9, 0, 160, 0.1, 9, '#59616b').box(0, -0.9, 8, 160, 0.2, 7, wrong ? '#b39a78' : '#c4bba8').box(0, -0.9, -8, 160, 0.2, 7, wrong ? '#b39a78' : '#c4bba8');
  const dash = z.add(new THREE.Group()); { const g = new Geo(); for (let i = -12; i < 12; i++) g.box(i * 5, -0.79, 2.2, 2, 0.01, 0.14, '#e8c860'); dash.add(g.mesh()); } let dist = 0;
  const wash = z.add(new THREE.Group()); { const g = new Geo(); for (const zz of [-2.1, 2.1]) for (let i = 0; i < 12; i++) g.box(0, -0.5, zz, 1.5, 4, 0.06, i % 2 ? '#3f7fb0' : '#e8692c', [0, i * PI / 12, 0]); g.box(4, -0.8, 3.5, 14, 6, 0.3, '#d8d4c8').box(4, -0.8, -3.5, 14, 6, 0.3, '#d8d4c8'); wash.add(g.mesh()); wash.visible = false; }
  const doBrake = (warn, line) => { brake = warn; G.say(line, 2.2); sfx.horn(); };
  const once = {}, at = (t, k, f) => { if (z.t > t && !once[k]) { once[k] = 1; f(); } };
  z.up(dt => {
    if (over) return; const T = z.t; let want = arrived ? 0 : 10;
    if (wrong) { at(1, 'a', () => G.say('You are the only passenger.')); at(5, 'b', () => G.say('Driver: “Next and last stop, Hadley Quarry.”')); at(9.5, 'c', () => G.say('A sign goes by: BLASTING TODAY UNTIL NOON.')); at(12.5, 'd', () => { sfx.boom(); G.die('quarry', { style: 'burn', imp: V(4, 6, 1), flash: '#ffd27a' }); }); }
    else {
      at(1, 'a', () => G.say('A man boards with a propane tank. Nobody says anything.')); at(6.5, 'b1', () => doBrake(2, 'Driver: “HOLD ON!”')); at(13, 'c', () => { G.say('The man in green pats his pockets for a cigarette.'); cig.visible = true; }); at(19, 'l1', () => { if (riders[2]) riders[2].armR.rotation.x = 1.9; G.say('He has found the lighter.'); });
      at(23, 'l2', () => { flame.visible = true; sfx.click(); if (valve) { sfx.boom(); over = true; G.die('propane', { style: 'burn', imp: V(-7, 5, -1), flash: '#ffd27a' }); } else G.say('He lights it. Nothing happens. Remarkable.'); });
      at(27, 'n', () => { sfx.ding(); G.say('Next stop, Downtown. Press STOP if you want it.', 4); }); at(31, 'b2', () => doBrake(1.5, 'Driver: “Whoa whoa whoa—”'));
      at(40, 'e', () => { if (pressed) { arrived = true; } else G.say('Downtown goes by the window.'); }); if (T > 40 && !pressed) { at(44, 'w', () => { G.say('Driver: “Depot. Quick wash.”'); wash.visible = true; wash.position.x = -26; }); if (wash.visible) { wash.position.x += dt * 8; if (wash.position.x > p.x - 0.5) { sfx.brush(); over = true; G.die('wash', { style: 'wet', imp: V(4, 3, 0), flash: '#8fc6e8' }); } } }
      if (valve && (T % 0.5) < dt && Math.abs(p.x - 2.25) < 3) sfx.hiss();
    }
    if (brake > 0) { brake -= dt; if (brake <= 0) { v = 1; sfx.squeal(); G.shake(0.5); G.lurch(1); if (!G.hold) G.die('windshield', { imp: V(-13, 2.2, 0) }); else G.say('You keep your feet. Someone’s melon does not.'); } }
    v += Math.max(-7 * dt, Math.min(4 * dt, want - v)); dist += v * dt; for (const q of scen) { let x = ((q.i * 12 + dist) % 144); q.g.position.x = x - 72; } dash.position.x = dist % 5;
    z.group.position.y = Math.sin(z.t * 9) * 0.004 * v / 10; loop('bus', 'engine', 0.05 + v * 0.008);
    rear.rotation.x = Math.sin(z.t * 17) * 0.02 * v / 10; if (inR(p, 0.6, 1.8, -1.4, -0.72) && v > 3) { lean += dt; if (lean > 0.25 && lean - dt <= 0.25) { sfx.creak(); G.say('The door gives a little.'); } if (lean > 1.3) { rear.rotation.x = 1.4; for (let i = z.cols.length - 1; i >= 0; i--) if (z.cols[i].z1 < -1.2) z.cols.splice(i, 1); sfx.air(); G.die('reardoor', { imp: V(3, 2.4, -7) }); } } else lean = 0;
    if (arrived && v < 0.05 && !done) { done = true; doors.visible = false; sfx.air(); G.say('Downtown. Mind the everything.'); G.hold = false; }
  });
  z.int(-3.9, 1.2, -1.15, () => done ? 'Get off' : null, () => G.go('downtown'), 2.2);
  z.col(0, -0.9, 0, 160, 0.1, 40); z.spawn = { x: -3.7, y: 0, z: -0.1, yaw: -PI / 2 }; z.first = wrong ? 'Get off at… wait.' : 'Survive the 14. Get off downtown.';
  return z.done();
}

// ------------------------------------------------------------------ DOWNTOWN
export function downtown(G) {
  reseed(41); const z = new Zone('downtown'), s = z.s, p = G.p; z.indoor = () => false; z.flip = true;
  z.box(30, -0.5, -4, 140, 0.4, 8, '#59616b'); z.box(30, -0.5, 3, 140, 0.62, 6, '#cbc2af'); z.box(30, -0.5, -10, 140, 0.62, 4, '#cbc2af');
  for (let x = -38; x < 100; x += 2) if (x < 21 || x > 30) s.box(x, 0.121, 3, 0.03, 0.004, 6, '#b0a793'); for (let x = -38; x < 100; x += 4) s.box(x, -0.1, -4, 1.8, 0.012, 0.14, '#e8c860'); s.box(30, -0.1, 0.02, 140, 0.23, 0.16, '#ded5c1').box(30, -0.1, -8, 140, 0.23, 0.16, '#ded5c1');
  const B = [[-6, 12, 5, ['BANK OF SORTS', '#33415c']], [6, 11.6, 6], [18, 12, 4, ['DISCOUNT HELMETS', '#a8473a']], [30, 11.6, 6], [42, 12, 5, ['PIANOS & HOISTS', '#7a2e2a']], [54, 11.6, 6, ['FRUIT', '#3c7a4e']]]; for (const [x, w, f, sh] of B) building(z, x, 6, w, f, -1, { shop: sh });
  for (const [x, w, f, sh] of [[-10, 14, 5], [4, 13.6, 6, ['CITY RECORDS', '#33415c']], [18, 14, 4], [32, 13.6, 7, ['COFFEE', '#7a2e2a']], [46, 14, 5], [60, 13.6, 6, ['INSURANCE', '#2f5d62']], [74, 14, 5], [88, 13, 6]]) building(z, x, -12, w, f, 1, { shop: sh });
  // Meridian House
  const MC = '#6e8790'; z.wall('x', 6, 60, 78, 0, 3.3, MC, [[7.3 + 57.5, 67.2, 0, 2.7]], 0.4); z.box(69, 3.3, 9.8, 18, 20, 8, MC); for (let f = 1; f < 7; f++) for (let i = 0; i < 9; i++) s.box(61 + i * 2, f * 3.1 + 0.9, 5.85, 1.6, 2.1, 0.12, rnd() < 0.12 ? '#f2c968' : '#33505c'); s.box(66, 2.95, 5.2, 5, 0.18, 1.6, '#c9a24a'); z.box(66, -0.5, 9, 6, 0.62, 6, '#8d8778'); z.wall('z', 64, 6, 12, 0, 3.3, '#c9c4b6'); z.wall('z', 68, 6, 12, 0, 3.3, '#c9c4b6'); s.box(66, 0.1, 11.8, 4, 3.2, 0.1, '#e9d9a8');
  z.add(sign('MERIDIAN HOUSE', 4.6, 0.55, { bg: '#1d2c33', fg: '#e9d9a8', size: 0.7 }), 66, 3.5, 5.77, PI);
  for (const x of [-8, 14, 33, 56, 72]) lamp(s, x, 0.5, -1); for (const x of [2, 18.5, 58]) tree(s, x, 1); bin(s, 39.4, 5.2); barrier(z, -5, 3, 6, true); barrier(z, 77, 3, 6, true); barrier(z, -5, -4, 8, true); barrier(z, 77, -4, 8, true); barrier(z, 36, -8.2, 82);
  const tr = new Traffic(z, [[-2.1, 1], [-6, -1]], -45, 105, 8, null); z.dyn = () => tr.boxes(); z.up(dt => { tr.update(dt); const h = tr.hit(p); if (h) { sfx.horn(); sfx.crash(); G.die('car', { imp: V(h.dir * 11, 6.5, 2) }); } loop('road', 'low', 0.12); loop('bus', 'engine', 0); if (p.fell > 2.7) G.die('gravity', {}); });
  // Dave
  const dave = z.add(person({ top: '#e8692c', legs: '#33415c', hat: '#f0c02e' }), 11, 0.12, 3); dave.armL.rotation.x = 1.9; dave.armR.rotation.x = 1.9; const HL = 2.65; dave.add(new Geo().box(0, 1.45, -0.1, HL * 2, 0.07, 0.3, '#d9a45f').mesh());
  const dv = z.add(person({ top: '#e8692c', legs: '#39424e', hat: '#f0c02e', skin: '#8d5a3b' }), 13.4, 0.12, 5.4, PI * 0.35); s.box(12.9, 0.12, 5.5, 0.5, 0.5, 0.4, '#8a5f3e'); let dt0 = 0, ang = 0, sw = 0, from = 0; const phr = ['“Dave!”', '“Dave, over here!”', '“No, Dave, other way!”', '“DAVE!”'], n0 = { n: 0 };
  z.up(dt => { dt0 += dt; const near = Math.abs(p.x - 11) < 11; if (!sw && dt0 > 1.9) { sw = 1; dt0 = 0; from = ang; if (near) { G.say(phr[n0.n++ % 4], 1.2); sfx.whoosh(); } dv.armR.rotation.x = 2.6; } if (sw) { const t = Math.min(1, dt0 / 0.75), e = t * t * (3 - 2 * t); ang = from + PI * e; if (t >= 1) { sw = 0; dt0 = 0; dv.armR.rotation.x = 0; } }
    dave.rotation.y = ang + PI / 2; const ax = Math.cos(ang + PI / 2), az = -Math.sin(ang + PI / 2), rx = p.x - 11, rz = p.z - 3, al = rx * ax + rz * az, pe = Math.abs(rx * az - rz * ax); if (sw && dt0 > 0.12 && Math.abs(al) < HL + 0.1 && pe < 0.42 && !G.crouched() && p.y < 0.9) { sfx.thud(); const sg = Math.sign(al); G.die('plank', { imp: V(az * 6.5 * sg * -1, 3.4, ax * 6.5 * sg) }); } if (within(p, 11, 3, 0.55)) { const d = Math.hypot(rx, rz) || 1; p.x = 11 + rx / d * 0.56; p.z = 3 + rz / d * 0.56; } });
  // cement and roller
  s.box(26, 0.115, 2.5, 8, 0.012, 5, '#8f9493').box(26, 0.13, 5.42, 8.6, 0.09, 0.5, '#d9a45f'); z.col(26, 0.1, 5.42, 8.6, 0.12, 0.62); cone(s, 21.7, 0.6); cone(s, 21.7, 2.4); cone(s, 30.4, 0.5); for (const m of s.list.slice(-9)) m.translate(0, 0.12, 0); s.box(21.6, 0.12, 3.9, 0.06, 1.1, 0.06, '#8a5f3e'); z.add(sign('', 0.8, 0.5, { lines: ['WET', 'CEMENT'], bg: '#e8692c', fg: '#1d2430', size: 0.75 }), 21.56, 1.3, 3.9, -PI / 2); for (let i = 0; i < 5; i++) s.box(23 + i * 1.4, 0.128, 1 + rnd() * 3, 0.24, 0.004, 0.1, '#777c7b');
  const rol = z.add(new THREE.Group(), 35.4, 0.12, 2.6), drum = new THREE.Group(); { const g = new Geo().box(0.9, 0.55, 0, 2, 0.7, 1.7, '#f0c02e').box(1.2, 1.25, 0, 1.3, 0.08, 1.5, '#1d2430').cyl(0.65, 1.3, 0.65, 0.04, 1, '#1d2430').cyl(1.75, 1.3, 0.65, 0.04, 1, '#1d2430').cyl(0.65, 1.3, -0.65, 0.04, 1, '#1d2430').cyl(1.75, 1.3, -0.65, 0.04, 1, '#1d2430').box(1.2, 2.3, 0, 1.6, 0.1, 1.7, '#f0c02e'); for (const q of [-0.7, 0.7]) g.cyl(1.4, 0.2, q, 0.5, 0.35, '#23262c', [PI / 2, 0, 0], 0.5, 14); rol.add(g.mesh()); drum.position.set(-0.6, 0.62, 0); drum.add(new Geo().cyl(0, -0.9, 0, 0.62, 1.8, '#7d8792', [PI / 2, 0, 0], 0.62, 18).box(0, -0.62, 0, 0.1, 1.24, 1.82, '#6b747e').mesh()); drum.children[0].geometry.translate(0, 0, 0); rol.add(drum); const d = person({ top: '#5a6e8c', sit: true }); d.rotation.y = PI / 2; d.position.set(1.3, 0.6, 0); rol.add(d); const hp = new Geo().box(0, 1.6, 0, 0.1, 0.16, 0.42, '#c94f3d').box(0, 1.83, 0, 0.06, 0.04, 0.36, '#c94f3d').mesh(); hp.position.copy(d.position); rol.add(hp); d.armL.rotation.x = d.armR.rotation.x = 1.2; }
  let stuck = 0; const rc = z.col(36.2, 0, 2.6, 3.4, 2.4, 1.9); z.up(dt => { if (!stuck && p.g && p.y < 0.2 && inR(p, 22.1, 29.9, 0.1, 5.05)) { stuck = 0.01; G.stuck = true; p.v.set(0, 0, 0); sfx.splash(); G.say('You are standing in wet cement.', 2); z.cols.splice(z.cols.indexOf(rc), 1); } if (stuck) { const o = stuck; stuck += dt; p.y = Math.max(-0.05, p.y - dt * 0.05); if (o < 2 && stuck >= 2) G.say('The steamroller is moving. The driver is really into this song.', 3); if (stuck > 1.2) { rol.position.x -= dt * 2.6; rol.position.z += (p.z - rol.position.z) * dt * 0.8; drum.rotation.z += dt * 4.2; loop('rol', 'engine', 0.16); } if (rol.position.x - 1.1 < p.x) { sfx.creak(); loop('rol', 'engine', 0); G.die('roller', { style: 'flat', imp: V(0, 0, 0) }); stuck = 0; } } });
  // banana
  const bz = G.variant('banana') ? 4.3 : 2.9, bn = z.add(new Geo().box(0, 0.02, 0, 0.1, 0.05, 0.1, '#f0c02e').box(0.13, 0.0, 0, 0.24, 0.03, 0.08, '#f0c02e', [0, 0.3, 0]).box(-0.1, 0, 0.1, 0.22, 0.03, 0.08, '#f0c02e', [0, 0.9, 0]).box(-0.08, 0, -0.11, 0.22, 0.03, 0.08, '#e2b13c', [0, -0.9, 0]).cyl(0, 0.05, 0, 0.025, 0.09, '#8a6a2a').mesh(), 40.4, 0.13, bz);
  z.up(() => { if (p.g && within(p, 40.4, bz, 0.36)) { sfx.slip(); G.die('banana', { imp: V(p.v.x * 0.6 + 1, 5.4, p.v.z * 0.4) }); } if (p.x > 43) G.pass('banana'); });
  // piano
  s.box(48, 15.6, 5.2, 0.25, 0.25, 7, '#39424e').disc(48, 0.124, 3.4, 1.6, '#938b79', 1.1, 0.8); const pn = z.add(new Geo().box(0, 0, 0, 1.7, 1.35, 0.65, '#4b2d22').box(0, 0.65, -0.45, 1.6, 0.1, 0.35, '#4b2d22').box(0, 0.75, -0.46, 1.45, 0.03, 0.22, '#f4efe2').box(-0.7, 0, -0.55, 0.08, 0.65, 0.08, '#4b2d22').box(0.7, 0, -0.55, 0.08, 0.65, 0.08, '#4b2d22').mesh(), 48, 8, 3.4), rope = z.add(new Geo().cyl(0, 0, 0, 0.025, 6.3, '#d9a45f').mesh(), 48, 9.35, 3.4); let pt = 0, pf = 0, pv = 0; cone(s, 45.6, 4.9);
  z.up(dt => { if (pf === 2) return; if (!pf) { pn.rotation.y = Math.sin(z.t * 0.7) * 0.25; if (p.x > 42.3) { pt += dt; if ((pt % 1.0) < dt) sfx.creak(); pn.rotation.z = Math.sin(z.t * 11) * 0.02 * pt; if (pt > 5 || (Math.abs(p.x - 48) < 1.5 && p.z > 1.9 && p.z < 5)) { pf = 1; sfx.snap(); rope.position.y += 1.5; } } } else { pv += 24 * dt; pn.position.y -= pv * dt; if (pn.position.y < 1.7 && Math.abs(p.x - 48) < 1.15 && Math.abs(p.z - 3.4) < 0.75) G.die('piano', { style: 'flat', imp: V(0, 0, 0) }); if (pn.position.y < 0.12) { pn.position.y = 0.12; pn.rotation.z = 0.12; pf = 2; sfx.crash(); sfx.piano(); G.shake(0.9); z.col(48, 0, 3.4, 1.7, 1.2, 0.7); } } });
  // revolving door
  const rv = z.add(new THREE.Group(), 66, 0.12, 7); { const g = new Geo().cyl(0, 0, 0, 0.05, 2.4, '#c9a24a'); for (let i = 0; i < 4; i++) { const a = i * PI / 2; g.box(Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55, a % PI ? 0.05 : 1.05, 0.12, a % PI ? 1.05 : 0.05, '#c9a24a').box(Math.cos(a) * 0.55, 2.25, Math.sin(a) * 0.55, a % PI ? 0.05 : 1.05, 0.12, a % PI ? 1.05 : 0.05, '#c9a24a').box(Math.cos(a) * 1.06, 0.05, Math.sin(a) * 1.06, 0.05, 2.3, 0.05, '#c9a24a'); } rv.add(g.mesh()); }
  z.add(sign('', 0.7, 0.5, { lines: ['DOOR FAST', 'SOMETIMES'], bg: '#fbf7ec', fg: '#b8493d', size: 0.65 }), 64.2, 1.6, 5.76, PI); let w = 1.3; z.up(dt => { const c = z.t % 6.4, fast = c < 3.4; w += ((fast ? 13 : 1.2) - w) * dt * 3.2; rv.rotation.y += w * dt; const r = within(p, 66, 7, 1.15); if (Math.abs(p.x - 66) < 7 && fast && ((z.t % 0.35) < dt)) sfx.whoosh(); if (r && w > 4.5) { sfx.thud(); G.die('revolving', { imp: V(-4, 5.5, -10) }); } if (p.z > 8.2) G.go('office'); });
  for (const [x, zz, d, c] of [[20, -10, 1, '#c94f3d'], [44, -9.6, -1, '#3f7480'], [60, -10.4, 1, '#e2b13c'], [4, -9.8, -1, '#6f8f5e']]) { const m = z.add(person({ top: c, skin: pick(['#d9a47c', '#8d5a3b', '#f0c9a4']) }), x, 0.12, zz); m.rotation.y = d > 0 ? -PI / 2 : PI / 2; let xx = x; z.up(dt => { xx += d * 1.2 * dt; if (xx > 85) xx = -20; if (xx < -20) xx = 85; m.position.x = xx; const q = Math.sin(z.t * 6 + x) * 0.5; m.legL.rotation.x = q; m.legR.rotation.x = -q; m.armL.rotation.x = -q * 0.7; m.armR.rotation.x = q * 0.7; }); }
  z.spawn = { x: 0, y: 0.12, z: 2.6, yaw: -PI / 2 }; z.first = 'Walk to Meridian House, at the end of the block.'; return z.done();
}

// ------------------------------------------------------------------ THE OFFICE
export function office(G) {
  reseed(77); const z = new Zone('office'), s = z.s, p = G.p; z.indoor = () => true;
  const W = '#d9cdb4', D = '#2f4a4f'; z.box(0, -0.3, -8, 14, 0.3, 16, '#b7ab94'); z.box(0, 3.6, -8, 14, 0.2, 16.4, '#efe8d8'); z.wall('z', -7, -16, 0, 0, 3.6, W); z.wall('z', 7, -16, 0, 0, 3.6, W); z.wall('x', 0, -7, 7, 0, 3.6, '#8fb0b8'); z.wall('x', -16, -7, 7, 0, 3.6, D, [[-2.7, -1.3, 0, 2.3], [1.3, 2.7, 0, 2.3]]);
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) s.box(i * 2, 0.001, -1 - j * 2, 2, 0.006, 2, '#a3967d');
  z.box(4.6, 0, -6, 1, 1.1, 3, '#5d4030'); s.box(4.6, 1.1, -6, 1.2, 0.06, 3.2, '#e9d9a8').box(4.5, 1.16, -5.2, 0.4, 0.3, 0.05, '#1d2430', [0, 0.8, 0]); const gd = person({ top: '#33415c', hat: '#33415c', sit: true }); gd.rotation.y = PI / 2; gd.rotation.x = 0; z.add(gd, 5.5, -0.2, -6.4); gd.rotation.z = 0.12; z.box(5.9, 0, -6.4, 0.1, 1.3, 0.6, '#39424e');
  z.add(sign('MERIDIAN HOUSE', 3.4, 0.4, { bg: '#2f4a4f', fg: '#e9d9a8', size: 0.75 }), 0, 3.05, -15.9); for (const x of [-6.2, 6.2]) { s.cyl(x, 0, -14.8, 0.28, 0.5, '#b8493d', null, 0.34).ball(x, 1.1, -14.8, 0.5, '#5f8a4e').ball(x + 0.1, 1.6, -14.7, 0.35, '#6f9a58'); z.col(x, 0, -14.8, 0.7, 1.5, 0.7); }
  s.disc(0, 0.01, -8, 1, '#c6dde0', 6.6, 2).box(-0.6, 0, -8.1, 0.36, 0.02, 0.3, '#f0c02e').box(-0.6, 0, -7.98, 0.34, 0.66, 0.03, '#f0c02e', [0.22, 0, 0]).box(-0.6, 0, -8.22, 0.34, 0.66, 0.03, '#f0c02e', [-0.22, 0, 0]); const wf = sign('', 0.28, 0.3, { lines: ['WET', 'FLOOR'], bg: '#f0c02e', size: 0.7 }); z.add(wf, -0.6, 0.34, -7.9); wf.rotation.x = -0.22;
  z.up(() => { if (p.g && p.x < 20 && p.z < -6.3 && p.z > -9.7 && Math.abs(p.x) < 6 && G.speed() > 4) { sfx.slip(); G.die('wetfloor', { imp: V(p.v.x, 3.2, p.v.z * 1.2) }); } });
  // elevators
  const swap = G.variant('shaft'), gx = swap ? -2 : 2, bx = -gx; for (const x of [-2, 2]) { z.wall('z', x - 0.95, -18.2, -16, -8, 11.5, x === gx ? '#e9d9a8' : '#23292e'); z.wall('z', x + 0.95, -18.2, -16, -8, 11.5, x === gx ? '#e9d9a8' : '#23292e'); z.wall('x', -18.2, x - 1, x + 1, -8, 11.5, x === gx ? '#e9d9a8' : '#23292e'); s.box(x, 2.3, -15.88, 1.8, 0.16, 0.1, '#c9a24a').box(x - 0.8, 0, -15.88, 0.16, 2.3, 0.1, '#c9a24a').box(x + 0.8, 0, -15.88, 0.16, 2.3, 0.1, '#c9a24a'); }
  z.box(gx, -0.3, -17.1, 1.9, 0.3, 2.2, '#7a2e2a'); z.box(gx, 2.5, -17.1, 1.9, 0.1, 2.2, '#fff3cf'); z.col(bx, -8.3, -17.1, 2, 0.4, 2.2); s.box(bx, -7.95, -17.1, 1.9, 0.05, 2.2, '#15181d').box(bx + 0.3, -7.9, -17, 0.03, 11, 0.03, '#8b8577');
  const mkD = x => { const o = { x, k: 0, open: false, a: z.add(new Geo().box(0, 0, 0, 0.7, 2.3, 0.05, '#a9b3b5').mesh(), x - 0.35, 0, -16.02), b: z.add(new Geo().box(0, 0, 0, 0.7, 2.3, 0.05, '#a9b3b5').mesh(), x + 0.35, 0, -16.02), c: z.col(x, 0, -16, 1.4, 2.3, 0.15) }; z.up(dt => { o.k += ((o.open ? 1 : 0) - o.k) * Math.min(1, dt * 4); o.a.position.x = x - 0.35 - o.k * 0.66; o.b.position.x = x + 0.35 + o.k * 0.66; const has = z.cols.includes(o.c); if (o.k > 0.7 && has) z.cols.splice(z.cols.indexOf(o.c), 1); }); return o; }; const good = mkD(gx), bad = mkD(bx);
  s.box(0, 1.05, -15.9, 0.16, 0.26, 0.04, '#c9a24a').cyl(0, 1.1, -15.87, 0.035, 0.03, '#ff8a5c', [PI / 2, 0, 0]); z.add(sign('', 0.5, 0.36, { lines: ['LAST INSPECTED', '1987'], bg: '#fbf7ec', size: 0.6 }), 0, 1.65, -15.9);
  let call = 0, up = 0; z.int(0, 1.15, -15.85, () => call ? null : 'Call the elevator', () => { call = 0.01; sfx.click(); G.say('Something very large moves behind the wall.'); });
  const lamp2 = z.add(new THREE.PointLight('#ffe2a8', 0, 5, 1.3), gx, 2.1, -16.9);
  z.up(dt => { if (call) { const o = call; call += dt; if (o < 2.2 && call >= 2.2) { bad.open = true; sfx.ding(); } if (o < 9 && call >= 9) { good.open = true; sfx.ding(); lamp2.intensity = 8; } }
    if (p.y < -2.2 && p.x < 20) G.die('shaft', { imp: V(0, -6, 0) }); if (!up && good.open && p.z < -16.9 && Math.abs(p.x - gx) < 0.9 && p.y > -0.5) { up = 0.01; good.open = false; z.cols.push(good.c); G.stuck = true; sfx.click(); G.say('9th floor.'); } if (up) { up += dt; loop('lift', 'engine', 0.08); if (up > 2.6 && !z.top) { z.top = true; loop('lift', 'engine', 0); sfx.ding(); G.stuck = false; G.pass('shaft'); p.set(60, 0, -1.2); p.v.set(0, 0, 0); G.face(0); G.goal('Clock in. Back wall, middle.'); G.mark('office', { top: true }); up = 0; } } });
  // 9th floor
  const X = 60; z.box(X, -0.3, -9, 14, 0.3, 18, '#6f8288'); z.box(X, 2.9, -9, 14, 0.2, 18, '#efe8d8'); z.wall('z', X - 7, -18, 0, 0, 2.9, '#cfd3c4'); z.wall('z', X + 7, -18, 0, 0, 2.9, '#cfd3c4'); z.wall('x', 0, X - 7, X + 7, 0, 2.9, '#a9b3b5'); z.wall('x', -18, X - 7, X + 7, 0, 2.9, D);
  for (const cx of [X - 3, X + 3]) for (const cz of [-4.8, -8, -11.2]) { z.box(cx, 0, cz, 2.9, 1.3, 0.1, '#8d9c92'); z.box(cx, 0, cz + 1.5, 0.1, 1.3, 3, '#8d9c92'); for (const e of [-1, 1]) { z.box(cx + e * 0.95, 0, cz + 0.5, 0.95, 0.74, 0.75, '#d9c7a0'); s.box(cx + e * 0.95, 0.74, cz + 0.35, 0.5, 0.36, 0.06, '#1d2430').box(cx + e * 0.95, 0.74, cz + 0.65, 0.42, 0.03, 0.15, '#e9e2d0').box(cx + e * 0.55, 0.74, cz + 0.6, 0.2, 0.05, 0.28, '#fbf7ec', [0, 0.2, 0]).box(cx + e * 0.95, 0.42, cz + 1.4, 0.46, 0.08, 0.46, '#39424e').box(cx + e * 0.95, 0.5, cz + 1.65, 0.44, 0.55, 0.06, '#39424e').cyl(cx + e * 0.95, 0, cz + 1.4, 0.05, 0.42, '#1d2430'); z.col(cx + e * 0.95, 0, cz + 1.45, 0.5, 1, 0.5); } }
  for (const cx of [X - 3, X + 3]) z.box(cx, 0, -12.4, 2.9, 1.3, 0.1, '#8d9c92');
  for (let i = 0; i < 3; i++) for (const cx of [X - 3, X + 3]) s.box(cx, 2.84, -4 - i * 5, 1.6, 0.05, 0.5, '#fbf7ec');
  // left aisle: cooler
  z.box(X - 6.6, 0, -8, 0.4, 1, 0.4, '#e9e2d0'); s.cyl(X - 6.6, 1, -8, 0.16, 0.42, '#7fb2d0').disc(X - 5.7, 0.008, -8, 1, '#8fc6d8', 1.45, 1.3).box(X - 5.2, 0.01, -7.6, 0.5, 0.06, 0.1, '#f4efe2').box(X - 4.8, 0.01, -7.6, 0.5, 0.03, 0.03, '#1d2430'); z.up(dt => { if (p.x > 40 && p.g && Math.abs(p.x - (X - 5.7)) < 1.4 && Math.abs(p.z + 8) < 1.05) { sfx.zap(); G.die('cooler', { style: 'shock', imp: V(0, 3, 2.4) }); } if (p.x > 40 && (z.t % 1.7) < dt && Math.hypot(p.x - 54.5, p.z + 8) < 6) sfx.spark(); });
  // middle aisle: cable and shredder
  s.box(X, 0.004, -8, 3, 0.03, 0.05, '#e8692c').box(X, 0.004, -8.25, 3, 0.03, 0.04, '#1d2430', [0, 0.06, 0]); z.box(X + 0.75, 0, -9.6, 0.5, 0.7, 0.35, '#1d2430'); s.box(X + 0.75, 0.7, -9.6, 0.4, 0.02, 0.06, '#c94f3d').box(X + 0.75, 0.68, -9.6, 0.22, 0.2, 0.01, '#fbf7ec'); z.up(() => { if (p.x > 40 && p.g && Math.abs(p.x - X) < 1.5 && Math.abs(p.z + 8.1) < 0.3 && G.speed() > 4) { sfx.thud(); sfx.brush(); G.die('shredder', { imp: V(1.6, 2.2, -4.6) }); } });
  // right aisle: cabinet and cake
  const cab = z.add(new THREE.Group(), X + 7, 0, -9.5); { const g = new Geo().box(-0.35, 0, 0, 0.6, 1.6, 0.55, '#7d8a83'); for (let i = 0; i < 4; i++) g.box(-0.66, 0.08 + i * 0.38, 0, 0.03, 0.34, 0.48, '#93a099').box(-0.69, 0.24 + i * 0.38, 0, 0.03, 0.03, 0.14, '#1d2430'); cab.add(g.mesh()); } const cc = z.col(X + 6.7, 0, -9.5, 0.7, 1.6, 0.6); let ct = 0; z.up(dt => { if (p.x < 40) return; if (!ct && p.x > X + 4.9 && Math.abs(p.z + 9.5) < 1.1) { ct = 0.01; sfx.creak(); sfx.rattle(); } if (ct && ct < 9) { ct += dt; if (ct > 0.55) { cab.rotation.z = Math.min(1.5, cab.rotation.z + (ct - 0.5) * dt * 16); if (cab.rotation.z > 0.8 && p.x > X + 5.2 && Math.abs(p.z + 9.5) < 0.5) G.die('cabinet', { style: 'flat', imp: V(-1, 0, 0) }); if (cab.rotation.z >= 1.5) { ct = 9; sfx.crash(); G.shake(0.5); } } } });
  z.box(X + 6.3, 0, -4.5, 0.8, 0.75, 1.5, '#d9c7a0'); s.cyl(X + 6.2, 0.75, -4.5, 0.26, 0.16, '#fbf7ec', null, 0.26, 16).cyl(X + 6.2, 0.9, -4.5, 0.27, 0.03, '#e8a0a0', null, 0.27, 16); for (let i = 0; i < 5; i++) s.cyl(X + 6.2 + Math.cos(i * 1.25) * 0.15, 0.93, -4.5 + Math.sin(i * 1.25) * 0.15, 0.01, 0.1, '#3f7480', null, 0.01, 5); z.add(sign('HAPPY RETIREMENT LINDA', 2.4, 0.3, { bg: '#e2b13c', size: 0.6 }), X + 6.9, 2.1, -4.5, -PI / 2); z.int(X + 6.1, 0.9, -4.5, 'Have some cake', () => { sfx.thud(); G.die('cake', { imp: V(-1.5, 1.5, 0) }); });
  // time clock
  s.box(X, 1.0, -17.85, 0.5, 0.62, 0.18, '#39424e').box(X, 1.0, -17.74, 0.24, 0.04, 0.04, '#c9a24a').cyl(X, 1.28, -17.77, 0.15, 0.05, '#fbf7ec', [PI / 2, 0, 0], 0.15, 16).box(X + 0.6, 1.0, -17.88, 0.4, 0.7, 0.08, '#8a5f3e'); for (let i = 0; i < 5; i++) s.box(X + 0.6, 1.08 + i * 0.12, -17.82, 0.3, 0.08, 0.03, '#e9d9a8'); z.add(sign('CLOCK IN HERE', 1.6, 0.24, { bg: '#1d2c33', fg: '#e9d9a8', size: 0.7 }), X, 2.05, -17.88); z.int(X, 1.25, -17.75, 'Clock in', () => { sfx.stamp(); G.end(G.time < 540 ? 'ontime' : 'late'); });
  z.up(() => { loop('road', 'low', 0.04); loop('bus', 'engine', 0); });
  z.spawn = { x: 0, y: 0, z: -1.2, yaw: 0 }; z.spawnTop = { x: 60, y: 0, z: -1.2, yaw: 0 }; z.first = 'Take the elevator to the 9th floor.'; return z.done();
}
export const ZONES = { home, ride, downtown, office };
export const PLACE = { home: 'your bed', ride: 'the bus', downtown: 'downtown', office: 'the lobby' };
