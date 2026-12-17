// Server uji lokal: node devserver.js
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import handler from './api/main.js';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
http.createServer(async (req, res) => {
  if (req.url.startsWith('/api/main')) return handler(req, res);
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  try {
    const data = await fs.readFile(path.join('public', p));
    res.setHeader('Content-Type', types[path.extname(p)] || 'application/octet-stream');
    res.end(data);
  } catch { res.statusCode = 404; res.end('not found'); }
}).listen(3000, () => console.log('http://localhost:3000'));
