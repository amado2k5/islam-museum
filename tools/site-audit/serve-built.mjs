#!/usr/bin/env node
// Read-only loopback preview of emitted bytes with the production header parser.
// CDN/R2 routing, deployment redirects and remote APIs remain separate contracts.
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { parseHeaders, headersFor } from '../../workers/site/src/route.js';

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.wasm': 'application/wasm',
  '.pdf': 'application/pdf', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.vtt': 'text/vtt; charset=utf-8', '.csv': 'text/csv; charset=utf-8',
};
const inside = (root, file) => file === root || file.startsWith(root + path.sep);

export async function startBuiltPreview({ dist, port, host = '127.0.0.1', key, cert, readyFile }) {
  if (!dist || !Number.isInteger(port) || port < 0 || port > 65535) throw Error('Explicit --dist and integer --port (0–65535) required');
  if (!['127.0.0.1', '::1'].includes(host)) throw Error('Preview must bind an explicit loopback address');
  if (Boolean(key) !== Boolean(cert)) throw Error('TLS requires both --key and --cert');
  const root = await fs.realpath(path.resolve(dist));
  if (!(await fs.stat(root)).isDirectory()) throw Error('Built output must be a directory');
  const headerBytes = await fs.readFile(path.join(root, '_headers'));
  const rules = parseHeaders(headerBytes.toString('utf8'));
  const handle = async (req, res) => {
    let url;
    try { url = new URL(req.url, 'http://127.0.0.1'); } catch { res.writeHead(400); res.end('Bad URL'); return; }
    const send = (status, body, headers = {}) => {
      res.writeHead(status, { ...headersFor(rules, url.pathname), ...headers });
      res.end(req.method === 'HEAD' ? undefined : body);
    };
    if (!['GET', 'HEAD'].includes(req.method)) return send(405, 'Method not allowed', { allow: 'GET, HEAD' });
    try {
      const decoded = decodeURIComponent(url.pathname);
      let file = path.resolve(root, '.' + decoded);
      if (!inside(root, file)) return send(400, 'Bad path');
      file = await fs.realpath(file);
      if (!inside(root, file)) return send(400, 'Bad path');
      let stat = await fs.stat(file);
      if (stat.isDirectory()) {
        if (!url.pathname.endsWith('/')) return send(301, '', { location: url.pathname + '/' + url.search });
        file = await fs.realpath(path.join(file, 'index.html'));
        if (!inside(root, file)) return send(400, 'Bad path');
        stat = await fs.stat(file);
      }
      if (!stat.isFile()) return send(404, 'Not found');
      const body = await fs.readFile(file), type = types[path.extname(file)] || 'application/octet-stream';
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (range && (range[1] || range[2])) {
        const from = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
        const to = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
        if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from > to || from >= body.length) return send(416, '', { 'content-range': `bytes */${body.length}` });
        return send(206, body.subarray(from, to + 1), { 'content-type': type, 'content-length': to - from + 1,
          'accept-ranges': 'bytes', 'content-range': `bytes ${from}-${to}/${body.length}` });
      }
      send(200, body, { 'content-type': type, 'content-length': body.length, 'accept-ranges': 'bytes' });
    } catch (error) {
      if (error instanceof URIError) return send(400, 'Bad path');
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
        const locale = /^\/(ar|en|ur|fr|es|tr|id)(?:\/|$)/.exec(url.pathname)?.[1];
        const fallback = locale ? path.join(root, locale, '404/index.html') : path.join(root, '404.html');
        const actual = await fs.realpath(fallback).catch(() => null);
        const body = actual && inside(root, actual) ? await fs.readFile(actual).catch(() => Buffer.from('Not found')) : Buffer.from('Not found');
        return send(404, body, { 'content-type': types['.html'], 'cache-control': 'no-store' });
      }
      console.error(error); send(500, 'Preview error');
    }
  };
  const secure = Boolean(key), server = secure
    ? https.createServer({ key: await fs.readFile(key), cert: await fs.readFile(cert) }, handle)
    : http.createServer(handle);
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, host, () => { server.off('error', reject); resolve(); }); });
  const address = server.address();
  const metadata = { preview: `${secure ? 'https' : 'http'}://${host === '::1' ? '[::1]' : host}:${address.port}`, dist: root,
    headers: 'production parser and built _headers', headersSha256: createHash('sha256').update(headerBytes).digest('hex'),
    deploymentRedirects: 'separate Worker verification; local API files remain local', pid: process.pid };
  if (readyFile) {
    const file = path.resolve(readyFile), temporary = file + '.tmp-' + process.pid;
    try {
      await fs.writeFile(temporary, JSON.stringify(metadata) + '\n', { flag: 'wx', mode: 0o600 });
      await fs.link(temporary, file); // Atomic create; do not overwrite prior evidence.
    } catch (error) { await new Promise(resolve => server.close(resolve)); throw error; }
    finally { await fs.unlink(temporary).catch(() => {}); }
  }
  return { server, metadata };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const usage = 'node tools/site-audit/serve-built.mjs --dist dist --port 0 [--host 127.0.0.1] [--key key.pem --cert cert.pem] [--ready-file /tmp/preview.json]';
  if (process.argv.includes('--help')) { console.log(usage); process.exit(0); }
  const args = {}, allowed = new Set(['dist', 'port', 'host', 'key', 'cert', 'ready-file']);
  for (let i = 2; i < process.argv.length; i += 2) {
    const name = process.argv[i].slice(2);
    if (!process.argv[i].startsWith('--') || !allowed.has(name) || process.argv[i + 1] == null || name in args) throw Error(usage);
    args[name] = process.argv[i + 1];
  }
  if (!/^\d+$/.test(args.port || '')) throw Error(usage);
  const { metadata } = await startBuiltPreview({ ...args, port: Number(args.port), readyFile: args['ready-file'] });
  console.log(JSON.stringify(metadata));
}
