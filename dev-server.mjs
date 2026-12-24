// Local stand-in for Vercel: static files plus /api/* handlers.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4173;
const API = { '/api/rsvp': './api/rsvp.js', '/api/host': './api/host.js' };
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
const { headers: rules } = JSON.parse(await readFile(path.join(ROOT, 'vercel.json'), 'utf8'));
const siteHeaders = Object.fromEntries(rules[0].headers.map(({ key, value }) => [key, value]));

async function runApi(file, req, url) {
  const handler = (await import(file))[req.method];
  if (!handler) return new Response(null, { status: 405 });
  const headers = { ...req.headers, 'x-real-ip': req.socket.remoteAddress };
  const body = req.method === 'POST' ? req : undefined;
  return handler(new Request(url, { method: req.method, headers, body, duplex: 'half' }));
}

async function serveFile(pathname) {
  const wanted = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  const file = path.join(ROOT, wanted);
  const type = TYPES[path.extname(file)];
  if (!type || !file.startsWith(ROOT + path.sep) || wanted.includes('/.')) return new Response(null, { status: 404 });
  try {
    return new Response(await readFile(file), { headers: { 'Content-Type': type } });
  } catch {
    return new Response(null, { status: 404 });
  }
}

http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://localhost:${PORT}`);
      const api = API[url.pathname];
      const reply = api ? await runApi(api, req, url) : await serveFile(url.pathname);
      res.writeHead(reply.status, { ...siteHeaders, ...Object.fromEntries(reply.headers) });
      res.end(Buffer.from(await reply.arrayBuffer()));
    } catch (error) {
      console.error(error);
      res.writeHead(500).end();
    }
  })
  .listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
