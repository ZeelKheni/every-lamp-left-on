// Makes docs/index.html: one file with everything inside, which runs when double-clicked.
// How: each module becomes a data: address in an import map, so no bundler is needed.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, HOMES, beatFiles, homesModule, wovenRaw } from './serve.mjs';

const read = rel => readFile(path.join(ROOT, rel), 'utf8');
const IMPORT = /((?:^|[\n;}])\s*(?:import|export)\s*(?:[\w$*\s{},]+?\s*from\s*)?)(['"])(\.{1,2}\/[^'"]+)\2/g;
const modules = new Map();

async function add(rel) {
  if (modules.has(rel)) return;
  modules.set(rel, '');
  const found = [];
  const code = (rel === HOMES ? await homesModule() : await read(rel)).replace(IMPORT, (_, head, q, spec) => {
    const to = path.posix.join(path.posix.dirname(rel), spec);
    found.push(to);
    return `${head}${q}app/${to}${q}`;
  });
  if (/\bimport\s*\(/.test(code) && !rel.startsWith('vendor/')) throw new Error(`${rel}: dynamic import() cannot be built into one file`);
  for (const f of found) await add(f);
  modules.set(rel, code);
}
await add('src/core/main.js');

const beats = [];
for (const file of await beatFiles()) for (const beat of JSON.parse(await read('content/beats/' + file))) beats.push({ file, beat });
const content = { tuning: JSON.parse(await read('content/tuning.json')), beats, woven: await wovenRaw() };
const safe = s => s.replace(/</g, '\\u003c');
const imports = Object.fromEntries([...modules].map(([k, v]) => ['app/' + k, 'data:text/javascript;base64,' + Buffer.from(v).toString('base64')]));

let html = await read('index.html');
const swap = (from, to) => { if (!html.includes(from)) throw new Error(`index.html no longer contains: ${from}`); html = html.replace(from, () => to); };
swap('<link rel="stylesheet" href="src/ui/style.css">', `<style>\n${await read('src/ui/style.css')}</style>`);
swap('<script type="module" src="src/core/main.js"></script>',
  `<script>window.__CONTENT__ = ${safe(JSON.stringify(content))};</script>\n<script type="importmap">${JSON.stringify({ imports })}</script>\n<script type="module">import 'app/src/core/main.js';</script>`);
await mkdir(path.join(ROOT, 'docs'), { recursive: true });
await writeFile(path.join(ROOT, 'docs/index.html'), html);
const mb = Buffer.byteLength(html) / 1048576;
console.log(`docs/index.html  ${mb.toFixed(2)} MB, ${modules.size} modules, ${beats.length} beats, ${content.woven.files.length} card and kit files`);
if (mb > 6) { console.log('FAILED: over the 6 MB budget'); process.exit(1); }
