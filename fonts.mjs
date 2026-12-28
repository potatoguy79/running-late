// Turns the letters the signs use into plain outlines (src/glyphs.json), so they can be cut out in 3D or painted. Run after changing the lists: node fonts.mjs
import * as ot from 'opentype.js'; import wawoff from 'wawoff2'; import { readFileSync, writeFileSync } from 'fs';
const opentype = ot.default || ot, AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', az = AZ.toLowerCase(), N = '0123456789', P = '&/.,!?$-%:()\'’';
const F = {
  script: ['yellowtail', 400, AZ + az + N + P], bubble: ['titan-one', 400, AZ + az + N + P], deli: ['shrikhand', 400, AZ + az + N + P], roman: ['cinzel', 700, AZ + N + P], race: ['racing-sans-one', 400, AZ + N + P], fat: ['abril-fatface', 400, AZ + az + N + P], deco: ['limelight', 400, AZ + N + P],
  brush: ['carter-one', 400, AZ + az + N + P], cafe: ['leckerli-one', 400, AZ + az + N + P], block: ['bungee', 400, AZ + N + P], slab: ['alfa-slab-one', 400, AZ + az + N + P], tall: ['oswald', 700, AZ + az + N + P], tube: ['monoton', 400, 'VAPES'], marker: ['permanent-marker', 400, AZ + az + N + P], round: ['righteous', 400, AZ + az + N + P],
};
const out = {}; for (const [k, [pkg, wt, set]] of Object.entries(F)) {
  const b = Buffer.from(await wawoff.decompress(readFileSync(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${wt}-normal.woff2`))), f = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), u = 1000 / f.unitsPerEm, g = {}, kern = {}, R = v => Math.round(v * u);
  for (const ch of new Set(set)) { const q = f.charToGlyph(ch); if (!q || q.index === 0) { console.log(k, 'has no', ch); continue; } const p = q.getPath(0, 0, f.unitsPerEm); g[ch] = [R(q.advanceWidth), p.commands.map(c => c.type === 'Z' ? 'Z' : c.type + [c.x1, c.y1, c.x2, c.y2, c.x, c.y].filter(v => v !== undefined).map(R).join(' ')).join('')]; }
  for (const a in g) for (const c in g) { let v = 0; try { v = R(f.getKerningValue(f.charToGlyph(a), f.charToGlyph(c))); } catch {} if (Math.abs(v) > 14) kern[a + c] = v; }
  const bb = f.charToGlyph('E').getBoundingBox(); out[k] = { cap: R(bb.y2), sp: R(f.charToGlyph(' ').advanceWidth) || 250, g, kern };
}
writeFileSync('src/glyphs.json', JSON.stringify(out)); for (const k in out) console.log(k, 'cap', out[k].cap, (JSON.stringify(out[k]).length / 1024 | 0) + 'KB', Object.keys(out[k].kern).length);
