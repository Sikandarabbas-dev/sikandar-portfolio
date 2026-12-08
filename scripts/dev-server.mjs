// Local preview server for the redesign.
// - Serves the repository as static files (mirrors Vercel "cleanUrls").
// - Proxies read-only GET /api/* requests to the live site so the preview shows real admin content.
// - Blocks every non-GET API call, so nothing local can ever write to the production admin/database.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 5173);
const LIVE = process.env.CONTENT_ORIGIN || 'https://sikandarabbas.me';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2'
};

async function tryFile(p) {
  try { const s = await stat(p); return s.isFile() ? p : null; } catch { return null; }
}

async function resolveStatic(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const abs = path.join(ROOT, clean);
  if (!abs.startsWith(ROOT) || /[\\/](node_modules|\.git)([\\/]|$)/.test(abs)) return null;
  if (clean.endsWith('/')) return tryFile(path.join(abs, 'index.html'));
  return (await tryFile(abs)) || (await tryFile(abs + '.html')) || (await tryFile(path.join(abs, 'index.html')));
}

http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith('/api/')) {
      if (req.method !== 'GET') {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Write actions are disabled on the local preview.' }));
      }
      try {
        const r = await fetch(LIVE + req.url, { headers: { accept: 'application/json' } });
        res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' });
        return res.end(Buffer.from(await r.arrayBuffer()));
      } catch {
        // offline fallback: a snapshot in .preview-cache/ (git-ignored), e.g. api-content.json, api-work.json, api-project--<slug>.json
        const u = new URL(req.url, 'http://x'), slug = u.searchParams.get('slug');
        const name = u.pathname.replace(/^\/|\/$/g, '').replace(/\//g, '-') + (slug ? '--' + slug : '') + '.json';
        const file = await tryFile(path.join(ROOT, '.preview-cache', name));
        res.writeHead(file ? 200 : 404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        return res.end(file ? await readFile(file) : JSON.stringify({ error: 'Not found' }));
      }
    }
    const file = await resolveStatic(req.url === '/' ? '/index.html' : req.url);
    if (!file) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(await readFile(file));
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'text/plain' }); res.end(String(e && e.message || e));
  }
}).listen(PORT, () => console.log(`Preview: http://localhost:${PORT}  (content from ${LIVE})`));
