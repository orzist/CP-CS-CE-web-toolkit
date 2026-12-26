// Ultra-fast static server: async I/O, in-memory gzip cache, Brotli/gzip passthrough,
// ETag/304, immutable caching, keep-alive, and COOP/COEP for Z3 & Ripes WASM.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.argv[2] || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.ico':  'image/x-icon',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.map':  'application/json; charset=utf-8',
  '.txt':  'text/plain; charset=utf-8',
  '.md':   'text/markdown; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const IMMUTABLE = new Set(['.wasm', '.woff', '.woff2', '.ttf', '.png', '.jpg', '.jpeg', '.ico', '.webp', '.js', '.mjs', '.css', '.svg']);
const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.md', '.webmanifest']);

// In-memory cache (up to 64 MB total, files <= 4 MB)
const memCache = new Map();
let memBytes = 0;
const MAX_CACHE_BYTES = 64 * 1024 * 1024;
const MAX_FILE_BYTES = 4 * 1024 * 1024;

function cacheSet(key, entry) {
  if (entry.size > MAX_FILE_BYTES) return;
  while (memBytes + entry.size > MAX_CACHE_BYTES && memCache.size > 0) {
    const oldest = memCache.keys().next().value;
    memBytes -= memCache.get(oldest).size;
    memCache.delete(oldest);
  }
  memCache.set(key, entry);
  memBytes += entry.size;
}

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  let filePath = path.join(ROOT, clean);
  if (!filePath.startsWith(ROOT)) return null;
  try {
    const st = fs.statSync(filePath);
    if (st.isDirectory()) {
      const idx = path.join(filePath, 'index.html');
      if (fs.existsSync(idx)) return idx;
      return null;
    }
    return filePath;
  } catch {
    return null;
  }
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end();
    return;
  }

  const filePath = resolveFile(req.url || '/');
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const ctype = MIME[ext] || 'application/octet-stream';
  const cacheCtrl = IMMUTABLE.has(ext)
    ? 'public, max-age=31536000, immutable'
    : 'public, max-age=60, must-revalidate';

  let st;
  try {
    st = fs.statSync(filePath);
  } catch {
    res.writeHead(404).end('Not Found');
    return;
  }

  const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const baseHeaders = {
    'Content-Type': ctype,
    'ETag': etag,
    'Cache-Control': cacheCtrl,
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Vary': 'Accept-Encoding',
  };

  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, baseHeaders).end();
    return;
  }

  const ae = req.headers['accept-encoding'] || '';
  const wantBr = /\bbr\b/.test(ae);
  const wantGz = /\bgzip\b/.test(ae);

  // Serve precompressed .br / .gz if present (e.g., CyberChef)
  if (wantBr && fs.existsSync(filePath + '.br')) {
    const bst = fs.statSync(filePath + '.br');
    baseHeaders['Content-Encoding'] = 'br';
    baseHeaders['Content-Length'] = bst.size;
    res.writeHead(200, baseHeaders);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath + '.br', { highWaterMark: 262144 }).pipe(res);
    return;
  }
  if (wantGz && fs.existsSync(filePath + '.gz')) {
    const gst = fs.statSync(filePath + '.gz');
    baseHeaders['Content-Encoding'] = 'gzip';
    baseHeaders['Content-Length'] = gst.size;
    res.writeHead(200, baseHeaders);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath + '.gz', { highWaterMark: 262144 }).pipe(res);
    return;
  }

  // Hot in-memory cache with gzip for small/medium files
  if (COMPRESSIBLE.has(ext) && st.size <= MAX_FILE_BYTES) {
    const enc = wantGz ? 'gzip' : 'raw';
    const key = `${filePath}|${st.mtimeMs}|${enc}`;
    let entry = memCache.get(key);
    if (!entry) {
      try {
        const raw = fs.readFileSync(filePath);
        const buf = wantGz && raw.length >= 512 ? zlib.gzipSync(raw, { level: 5 }) : raw;
        entry = { buf, gzip: wantGz && raw.length >= 512, size: buf.length };
        cacheSet(key, entry);
      } catch {
        res.writeHead(500).end();
        return;
      }
    }
    if (entry.gzip) baseHeaders['Content-Encoding'] = 'gzip';
    baseHeaders['Content-Length'] = entry.size;
    res.writeHead(200, baseHeaders);
    if (req.method === 'HEAD') return res.end();
    res.end(entry.buf);
    return;
  }

  // Fast async streaming for large binaries (.wasm, etc.)
  baseHeaders['Content-Length'] = st.size;
  res.writeHead(200, baseHeaders);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(filePath, { highWaterMark: 524288 }).pipe(res);
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`orzist turbo server: http://127.0.0.1:${PORT}/ (Node.js async + RAM gzip cache + COOP/COEP + immutable)`);
});
