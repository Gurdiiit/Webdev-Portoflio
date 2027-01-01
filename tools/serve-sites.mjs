// Serves dist-group the way Cloudflare does: the headers of _headers, the nearest 404.html, no Range
// requests, addresses with a folder's name ending in a slash.   node tools/serve-sites.mjs [port] [folder]
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const port = +process.argv[2] || 5400, dir = resolve(process.argv[3] || 'dist-group');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.json': 'application/json' };
const rules = []; for (const line of readFileSync(join(dir, '_headers'), 'utf8').split('\n')) { if (/^\//.test(line)) rules.push({ at: line.trim(), set: [] }); else if (/^\s+[\w-]+:/.test(line)) { const [, k, v] = line.match(/^\s+([\w-]+):\s*(.*)$/); rules.at(-1).set.push([k, v]); } }
const packed = new Map();
createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname); let file = join(dir, path), code = 200;
  if (existsSync(file) && statSync(file).isDirectory()) { if (!path.endsWith('/')) { r.writeHead(308, { location: `${path}/` }); return r.end(); } file = join(file, 'index.html'); }
  if (!existsSync(file)) { code = 404; let at = path.split('/'); do { at.pop(); file = join(dir, at.join('/'), '404.html'); } while (!existsSync(file) && at.length); if (!existsSync(file)) { r.writeHead(404); return r.end('not here'); } }
  const head = { 'content-type': TYPE[extname(file)] || 'application/octet-stream', etag: `"${statSync(file).size}-${statSync(file).mtimeMs | 0}"` };
  for (const { at, set } of rules) if (at.endsWith('*') ? path.startsWith(at.slice(0, -1)) : path === at) for (const [k, v] of set) head[k.toLowerCase()] = v;
  if (!head['cache-control']) head['cache-control'] = 'public, max-age=0, must-revalidate';
  if (code === 200 && q.headers['if-none-match'] === head.etag) { r.writeHead(304, head); return r.end(); }
  let body = readFileSync(file);
  if (/\.(html|js|css|svg|json)$/.test(file) && /gzip/.test(q.headers['accept-encoding'] || '')) { const k = file + head.etag; if (!packed.has(k)) packed.set(k, gzipSync(body)); body = packed.get(k); head['content-encoding'] = 'gzip'; }
  head['content-length'] = body.length; r.writeHead(code, head); r.end(q.method === 'HEAD' ? undefined : body);
}).listen(port, () => console.log(`http://127.0.0.1:${port}/`));
