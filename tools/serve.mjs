// npm start [port]. Serves the game to this computer and to phones on the same Wi-Fi.
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
const OPEN = ['index.html', 'src', 'content', 'vendor', 'docs']; // nothing else is reachable from the network

export const beatFiles = async () => (await readdir(path.join(ROOT, 'content/beats'))).filter(f => f.endsWith('.json')).sort();

// What the woven countries need besides plain files: one JSON with every card and kit, and the list of homes that have a room.
export async function wovenRaw() {
  const { gatherWoven } = await import('../src/core/content.js'), at = f => path.join(ROOT, 'content', f), none = v => e => { if (e.code === 'ENOENT') return v; throw e; };
  return gatherWoven({ list: dir => readdir(at(dir)).catch(none([])), read: async f => { const t = await readFile(at(f), 'utf8').catch(none(null)); return t && JSON.parse(t); } });
}
export const HOMES = 'src/engine/homes.js';
export async function homesModule() {
  const ids = [];
  for (const d of await readdir(path.join(ROOT, 'content/kits'))) if (/export (?:function|const) createRoom|export \{[^}]*createRoom/.test(await readFile(path.join(ROOT, 'content/kits', d, 'room.js'), 'utf8').catch(() => ''))) ids.push(d);
  return ids.map(id => `import * as ${id} from '../../content/kits/${id}/room.js';\n`).join('') + `export const homes = { ${ids.join(', ')} };\n`;
}

export function serve({ port = 8642, host = '0.0.0.0' } = {}) {
  const server = http.createServer(async (req, res) => {
    const send = (code, type, body) => { res.writeHead(code, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store' }); res.end(body); };
    try {
      const rel = path.posix.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html';
      if (rel === 'content/beats/manifest.json') return send(200, 'application/json', JSON.stringify(await beatFiles()));
      if (rel === 'content/woven.json') return send(200, 'application/json', JSON.stringify(await wovenRaw()));
      if (rel === HOMES) return send(200, 'text/javascript', await homesModule());
      const file = path.resolve(ROOT, rel);
      if (!file.startsWith(ROOT + path.sep) || !OPEN.includes(path.relative(ROOT, file).split(path.sep)[0])) return send(404, 'text/plain', 'not found');
      send(200, MIME[path.extname(file)] || 'application/octet-stream', await readFile(file));
    } catch { send(404, 'text/plain', 'not found'); }
  });
  return new Promise((done, fail) => {
    server.on('error', e => { if (e.code === 'EADDRINUSE' && port && port < 8700) server.listen(++port, host); else fail(e); });
    server.on('listening', () => done({ server, port: server.address().port }));
    server.listen(port, host);
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const { port } = await serve({ port: Number(process.argv[2]) || 8642 });
  console.log(`This computer:  http://127.0.0.1:${port}`);
  for (const list of Object.values(networkInterfaces())) for (const a of list) if (a.family === 'IPv4' && !a.internal) console.log(`Phone on Wi-Fi: http://${a.address}:${port}`);
  console.log('If the phone cannot connect, allow Node.js through the firewall for private networks. Ctrl+C stops.');
}
