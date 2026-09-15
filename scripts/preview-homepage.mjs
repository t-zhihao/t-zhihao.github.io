import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT ?? 4321);
const routes = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/cv.html', ['cv.html', 'text/html; charset=utf-8']],
  ['/assets/homepage/site.css', ['assets/homepage/site.css', 'text/css; charset=utf-8']],
  ['/assets/homepage/site.js', ['assets/homepage/site.js', 'text/javascript; charset=utf-8']],
  ['/assets/homepage/portrait.jpg', ['assets/homepage/portrait.jpg', 'image/jpeg']],
  ['/assets/homepage/favicon.svg', ['assets/homepage/favicon.svg', 'image/svg+xml']]
]);
const redirects = new Map([['/about/', '/'], ['/about.html', '/'], ['/publications/', '/#publications'], ['/cv/', '/cv.html'], ['/resume', '/cv.html'], ['/cv-json/', '/cv.html'], ['/resume-json', '/cv.html']]);
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (redirects.has(url.pathname)) { res.writeHead(302, {Location: redirects.get(url.pathname)}); res.end(); return; }
  const route = routes.get(url.pathname);
  if (!route || !['GET', 'HEAD'].includes(req.method)) { res.writeHead(404); res.end('Not found'); return; }
  try {
    const content = await readFile(path.join(root, route[0]));
    res.writeHead(200, {'Content-Type': route[1], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'});
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch { res.writeHead(500); res.end('Build the homepage first: npm run build:homepage'); }
}).listen(port, '127.0.0.1', () => console.log(`Homepage preview: http://127.0.0.1:${port}`));
