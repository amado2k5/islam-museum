// R2 old-version cleanup. Deletes ONLY objects that are (a) not referenced by
// the current live sync manifest (_r2-sync/manifest.json) and (b) older than
// RETENTION_DAYS. All prefixes/folders are scanned. Aborts if the manifest
// is missing, unparseable, empty, or stale. Dry-run by default.
import { appendFileSync } from 'node:fs';

const BUCKET = process.env.R2_BUCKET;
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID;
const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const DRY_RUN = (process.env.DRY_RUN ?? 'true') !== 'false';
const RETENTION_DAYS = Number(process.env.RETENTION_DAYS ?? 30);
const CONFIRM = process.env.CONFIRM ?? '';
const MANIFEST_KEY = '_r2-sync/manifest.json';
const MAX_MANIFEST_AGE_DAYS = 14;
// Folders of publishers that do not register their files in the museum manifest: never deleted here.
// A new application or sister museum adds its folder before its first deploy.
const SEPARATE = new Set(['_r2-sync', '_asset-retention', 'games', 'dive', 'university', 'school', 'ask',
  'egypt', 'morocco', 'turkey', 'iraq', 'syria', 'indonesia', 'pakistan', 'yemen', 'sudan', 'algeria',
  'lebanon', 'bahrain', 'afghanistan']);
// This museum's own folders (OWNED in r2_inventory.py). A folder with a file in the live manifest is its own too.
const LANGS = ['ar', 'en', 'ur', 'fr', 'es', 'tr', 'id'];
const OWN = [...LANGS, ...LANGS.map(l => `pagefind-${l}`), 'api', 'media', 'edu', 'timeline-data', 'gift-shop',
  'brand', 'openapi', 'podcast', '_staging'];
const API = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects`;

if (!BUCKET || !ACCOUNT || !TOKEN) { console.error('Missing R2_BUCKET / CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN'); process.exit(1); }
if (!Number.isFinite(RETENTION_DAYS) || RETENTION_DAYS < 7) { console.error('RETENTION_DAYS must be >= 7'); process.exit(1); }
if (!DRY_RUN && CONFIRM !== `DELETE-${BUCKET}`) { console.error(`Refusing: confirm must be exactly DELETE-${BUCKET}`); process.exit(1); }

const headers = { Authorization: `Bearer ${TOKEN}` };
const encKey = (k) => k.split('/').map(encodeURIComponent).join('/');

// List and DELETE share Cloudflare's API quota. A throttle pauses all workers.
let nextStart = 0;
let stopped = false;
async function request(url, method = 'GET', extra = {}) {
  for (let attempt = 0; ; attempt++) {
    while (nextStart > Date.now()) await new Promise(resolve => setTimeout(resolve, nextStart - Date.now()));
    if (stopped) {
      if (attempt) throw new Error('retry interrupted after another failure');
      return null;
    }
    nextStart = Date.now() + 350;
    let r;
    try {
      r = await fetch(url, { method, headers: { ...headers, ...extra } });
    } catch (error) {
      if (attempt >= 5) throw error;
    }
    if (r && (attempt >= 5 || ![408, 429, 500, 502, 503, 504].includes(r.status))) return r;
    const hint = r?.headers.get('retry-after');
    const delay = hint && (/^\d+$/.test(hint) ? Number(hint) * 1000 : Date.parse(hint) - Date.now());
    const base = r?.status === 429 ? 60000 : 1000;
    const pause = Math.max(1000, delay || Math.min(300000, base * 2 ** attempt)) + Math.random() * 500;
    nextStart = Math.max(nextStart, Date.now() + pause);
    console.warn(`${method} ${r?.status ?? 'network error'}: waiting ${Math.ceil(pause / 1000)}s before retry ${attempt + 1}/5`);
    await r?.body?.cancel();
  }
}

async function getObject(key) {
  const r = await request(`${API}/${encKey(key)}`);
  if (!r.ok) throw new Error(`GET ${key} -> HTTP ${r.status}`);
  return r;
}

// 1. Load + validate manifest. Abort on any doubt.
const mRes = await getObject(MANIFEST_KEY).catch((e) => { console.error(`ABORT: manifest missing/unreadable: ${e.message}`); process.exit(1); });
const lastMod = mRes.headers.get('last-modified');
if (lastMod && Date.now() - Date.parse(lastMod) > MAX_MANIFEST_AGE_DAYS * 864e5) {
  console.error(`ABORT: manifest stale (last-modified ${lastMod}, > ${MAX_MANIFEST_AGE_DAYS}d). Deploy first, then clean.`); process.exit(1);
}
let manifest;
try { manifest = await mRes.json(); } catch { console.error('ABORT: manifest is not valid JSON'); process.exit(1); }

// Manifest shapes seen in publish.mjs-style sync: {files:{key:hash}}, {key:hash},
// [{key|path|name}], {entries:[...]}. Extract every string that looks like a key.
if (manifest?.partial) throw new Error('ABORT: publish still in progress');
const referenced = new Set([MANIFEST_KEY]);
for (const key of Object.keys(manifest?.files ?? {})) referenced.add(key.replace(/^\//, ''));
(function collect(v) {
  if (Array.isArray(v)) return v.forEach(collect);
  if (v && typeof v === 'object') {
    for (const [k, val] of Object.entries(v)) {
      if (k.includes('/') || k.includes('.')) referenced.add(k.replace(/^\//, ''));
      if (typeof val === 'string' && (val.includes('/') && val.includes('.'))) referenced.add(val.replace(/^\//, ''));
      else collect(val);
    }
  }
})(manifest);
if (referenced.size < 1000) { console.error(`ABORT: manifest yielded only ${referenced.size} referenced keys (<1000) — shape not recognised, refusing to delete.`); process.exit(1); }
console.log(`Manifest OK: ${referenced.size} referenced keys protected. Bucket=${BUCKET} dry_run=${DRY_RUN} retention=${RETENTION_DAYS}d`);

const topFolder = (key) => (key.includes('/') ? key.slice(0, key.indexOf('/')) : null);
const own = new Set([...OWN, ...[...referenced].map(topFolder)]);

// 2. List ALL objects (all prefixes), paginated.
const cutoff = Date.now() - RETENTION_DAYS * 864e5;
let cursor, total = 0, candidates = [], candBytes = 0, keptRef = 0, keptYoung = 0;
const unknown = new Map();
do {
  const url = new URL(API);
  url.searchParams.set('per_page', '1000');
  if (cursor) url.searchParams.set('cursor', cursor);
  const r = await request(url);
  if (!r.ok) { console.error(`ABORT: list failed HTTP ${r.status}`); process.exit(1); }
  const j = await r.json();
  if (j.success === false || !Array.isArray(j.result)) throw new Error('ABORT: invalid list response');
  const objs = j.result;
  for (const o of objs) {
    total++;
    const key = o.key;
    const folder = topFolder(key);
    if (SEPARATE.has(folder) || referenced.has(key)) { keptRef++; continue; }
    // Young files count too: a forgotten publisher is noticed before its files are old enough to delete.
    if (folder !== null && !own.has(folder)) { unknown.set(folder, (unknown.get(folder) ?? 0) + 1); continue; }
    const uploaded = Date.parse(o.last_modified ?? o.uploaded ?? o.lastModified ?? '');
    if (!Number.isFinite(uploaded) || uploaded > cutoff) { keptYoung++; continue; }
    if (!key || key.split('/').some(part => part === '.' || part === '..')) throw new Error('ABORT: unsafe object path');
    const size = Number(o.size ?? 0);
    candidates.push({ key, size }); candBytes += size;
  }
  const previous = cursor;
  cursor = j.result_info?.cursor ?? j.cursor;
  if (!j.result_info?.is_truncated && !j.is_truncated) cursor = undefined;
  else if (!cursor || cursor === previous) throw new Error('ABORT: invalid list cursor');
} while (cursor);

if (unknown.size) {
  console.error('ABORT: unknown top-level folders, nothing deleted: '
    + [...unknown].map(([folder, count]) => `${folder}/ (${count} objects)`).join(', ')
    + '. Add each to SEPARATE (another publisher) or OWN (this museum) in scripts/r2-cleanup.mjs.');
  process.exit(1);
}

const gb = (candBytes / 1e9).toFixed(2);
console.log(`Scanned ${total} objects. Protected(manifest/reserved)=${keptRef} kept(young/unknown-age)=${keptYoung} candidates=${candidates.length} (${gb} GB)`);
console.log('Sample candidates:', candidates.slice(0, 20));

let deleted = 0, failed = 0, deletedBytes = 0, index = 0;
if (!DRY_RUN && candidates.length) {
  // A scan can take many minutes. Check for an intervening publish before deleting.
  const etag = mRes.headers.get('etag');
  const check = await request(`${API}/${encKey(MANIFEST_KEY)}`, 'GET', etag ? { 'If-None-Match': etag } : {});
  if (!etag || check.status !== 304) {
    if (!check.ok || (etag ? check.headers.get('etag') !== etag : (!lastMod || check.headers.get('last-modified') !== lastMod))) {
      throw new Error('ABORT: manifest changed or unreadable during scan');
    }
    await check.body?.cancel();
  }
  async function worker() {
    while (!stopped && index < candidates.length) {
      const { key, size } = candidates[index++];
      try {
        const r = await request(`${API}/${encKey(key)}`, 'DELETE');
        if (!r) return;
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        deleted++;
        deletedBytes += size;
        console.log('Deleted', JSON.stringify({ key, size }));
      } catch (error) {
        stopped = true;
        failed++;
        console.error('DELETE failed', JSON.stringify(key), error.message);
      }
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker));
}
const confirmedGB = (deletedBytes / 1e9).toFixed(2);
const summary = `## R2 cleanup — ${BUCKET}\n\n- Mode: ${DRY_RUN ? 'DRY RUN (nothing deleted)' : 'DELETE'}\n- Retention: ${RETENTION_DAYS} days\n- Scanned: ${total} objects (all prefixes)\n- Protected by manifest or reserved prefix: ${keptRef}\n- Kept (young or unknown age): ${keptYoung}\n- ${DRY_RUN ? 'Would delete' : 'Deleted'}: ${DRY_RUN ? candidates.length : deleted} objects (${DRY_RUN ? gb : confirmedGB} GB, ${DRY_RUN ? candBytes : deletedBytes} bytes)${failed ? `\n- Failed: ${failed}\n- Unattempted: ${candidates.length - deleted - failed}` : ''}\n`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
if (failed) process.exit(1);
