import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env.local
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env.local'), 'utf8').split('\n')) {
    const m = line.match(/^([^#=\s][^=]*)=(.*)$/);
    if (m) process.env[m[1].trim()] = m[2].trim();
  }
} catch {}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript',
  '.css':  'text/css',
  '.json': 'application/json',
  '.ico':  'image/x-icon',
  '.png':  'image/png',
};

function mockRes(nodeRes) {
  let code = 200;
  const hdrs = {};
  const api = {
    setHeader(k, v) { hdrs[k] = v; return api; },
    status(c)       { code = c; return api; },
    json(data) {
      nodeRes.writeHead(code, { 'Content-Type': 'application/json', ...hdrs });
      nodeRes.end(JSON.stringify(data));
    },
    end() { nodeRes.writeHead(code, hdrs); nodeRes.end(); },
  };
  return api;
}

// Cache handlers after first import
const cache = {};
async function getHandler(name) {
  if (!cache[name]) {
    const mod = await import(path.join(__dirname, 'api', name + '.js'));
    cache[name] = mod.default;
  }
  return cache[name];
}

http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x');

  // API routes
  if (pathname.startsWith('/api/')) {
    const name = pathname.slice(5); // strip /api/
    let body = '';
    for await (const chunk of req) body += chunk;
    req.body = body ? JSON.parse(body) : {};
    try {
      const handler = await getHandler(name);
      await handler(req, mockRes(res));
    } catch (e) {
      console.error(e);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  // Static files — fall back to index.html for SPA
  const rel  = pathname === '/' ? 'index.html' : pathname.slice(1);
  const full = path.join(__dirname, rel);
  const target = fs.existsSync(full) ? full : path.join(__dirname, 'index.html');
  const ext  = path.extname(target);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
  res.end(fs.readFileSync(target));

}).listen(3000, () => {
  console.log('JobAI running → http://localhost:3000');
});
