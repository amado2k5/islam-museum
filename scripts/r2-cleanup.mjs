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
const API = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects`;

if (!BUCKET || !ACCOUNT || !TOKEN) { console.error('Missing R2_BUCKET / CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN'); process.exit(1); }
if (!Number.isFinite(RETENTION_DAYS) || RETENTION_DAYS < 7) { console.error('RETENTION_DAYS must be >= 7'); process.exit(1); }
if (!DRY_RUN && CONFIRM !== `DELETE-${BUCKET}`) { console.error(`Refusing: confirm must be exactly DELETE-${BUCKET}`); process.exit(1); }

const headers = { Authorization: `Bearer ${TOKEN}` };
const encKey = (k) => k.split('/').map(encodeURIComponent).join('/');

async function getObject(key) {
  const r = await fetch(`${API}/${encKey(key)}`, { headers });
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
const referenced = new Set([MANIFEST_KEY]);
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

// 2. List ALL objects (all prefixes), paginated.
const cutoff = Date.now() - RETENTION_DAYS * 864e5;
let cursor, total = 0, candidates = [], candBytes = 0, keptRef = 0, keptYoung = 0;
do {
  const url = new URL(API);
  url.searchParams.set('per_page', '1000');
  if (cursor) url.searchParams.set('cursor', cursor);
  const r = await fetch(url, { headers });
  if (!r.ok) { console.error(`ABORT: list failed HTTP ${r.status}`); process.exit(1); }
  const j = await r.json();
  const objs = j.result ?? [];
  for (const o of objs) {
    total++;
    const key = o.key;
    if (key.startsWith('_r2-sync/') || referenced.has(key)) { keptRef++; continue; }
    const uploaded = Date.parse(o.last_modified ?? o.uploaded ?? o.lastModified ?? '');
    if (!Number.isFinite(uploaded) || uploaded > cutoff) { keptYoung++; continue; }
    candidates.push(key); candBytes += Number(o.size ?? 0);
  }
  cursor = j.result_info?.cursor ?? j.cursor;
  if (!j.result_info?.is_truncated && !j.is_truncated) cursor = undefined;
} while (cursor);

const gb = (candBytes / 1e9).toFixed(2);
console.log(`Scanned ${total} objects. Protected(referenced/_r2-sync)=${keptRef} kept(young/unknown-age)=${keptYoung} candidates=${candidates.length} (${gb} GB)`);
console.log('Sample candidates:', candidates.slice(0, 20));

let deleted = 0, failed = 0;
if (!DRY_RUN) {
  // Batch deletes with bounded concurrency; DELETE is a free R2 operation.
  const CONC = 20;
  for (let i = 0; i < candidates.length; i += CONC) {
    await Promise.all(candidates.slice(i, i + CONC).map(async (key) => {
      const r = await fetch(`${API}/${encKey(key)}`, { method: 'DELETE', headers });
      if (r.ok) deleted++; else { failed++; console.error(`DELETE ${key} -> HTTP ${r.status}`); }
    }));
    if (i % 10000 === 0) console.log(`...${deleted} deleted, ${failed} failed`);
  }
}
const summary = `## R2 cleanup — ${BUCKET}\n\n- Mode: ${DRY_RUN ? 'DRY RUN (nothing deleted)' : 'DELETE'}\n- Retention: ${RETENTION_DAYS} days\n- Scanned: ${total} objects (all prefixes)\n- Protected by manifest: ${keptRef}\n- Kept (younger than retention): ${keptYoung}\n- ${DRY_RUN ? 'Would delete' : 'Deleted'}: ${DRY_RUN ? candidates.length : deleted} objects (${gb} GB)${failed ? `\n- Failed: ${failed}` : ''}\n`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
if (failed) process.exit(1);
