// Bundles src/ into index.html (fonts and three.js included). Models and sounds stay in assets/.
import { build } from 'esbuild'; import { readFileSync as r, writeFileSync as w } from 'fs';
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false, legalComments: 'none' })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const f = (n, p, wt) => `@font-face{font-family:'${n}';font-weight:${wt};src:url(data:font/woff2;base64,${r('node_modules/@fontsource/' + p).toString('base64')}) format('woff2')}`;
const css = [[400], [700], [900]].map(([k]) => f('Overpass', `overpass/files/overpass-latin-${k}-normal.woff2`, k)).join('') + [400, 700].map(k => f('Courier Prime', `courier-prime/files/courier-prime-latin-${k}-normal.woff2`, k)).join('') + f('Reenie Beanie', 'reenie-beanie/files/reenie-beanie-latin-400-normal.woff2', 400) + r('src/style.css', 'utf8');
const out = r('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js); w('index.html', out); console.log('index.html', (out.length / 1024 | 0) + ' KB');
