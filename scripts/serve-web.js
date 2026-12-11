// Builds the browser demo and serves it locally: npm run web [-- port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { buildWeb } from './build-web.js';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css' };
const dir = buildWeb();
const port = Number(process.argv[2]) || 5173;

createServer(async (req, res) => {
  try {
    // inside the try: a malformed URL (e.g. /%) is a 404, not a crash
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    const file = join(dir, path.endsWith('/') || path.endsWith(sep) ? join(path, 'index.html') : path);
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`web demo: http://localhost:${port}/`));
