// Bounded shards of the API's whole-collection files (docs/engineering/90-api-tightening-analysis.md, step 2).
// Every whole-class index (/api/v1/<class>/index.json) and every whole-feature file with an `items` list
// (/api/v1/<feature>.json) is also written as a manifest plus shards, so a client can read a bounded part:
//   /api/v1/shards/class/<class>/manifest.json     /api/v1/shards/class/<class>/<key>.json
//   /api/v1/shards/feature/<feature>/manifest.json /api/v1/shards/feature/<feature>/<key>.json
// The shard key is a stable criterion: the record's `section` (the corpus section the feature already computes), then,
// only when a group is over the cap, the first letters of the record's slug. A key therefore changes only when a record
// in it changes, so a deploy rewrites few shards. The old whole files are left exactly as they are (step 2 is additive).
// Pure functions only: export-api.ts does the writing.

/** The most a shard should weigh, in bytes of the JSON written (5 MB). A single record over the cap still gets a shard of its own. */
export const SHARD_CAP = 5 * 1024 * 1024;
/** The deepest slug prefix used to split a group: long enough for slugs that share a long start (wikipedia-…, fatwa-…). */
const MAX_PREFIX = 64;
/** Non-item fields (subjects, unconnected, filters …) stay in the manifest up to this size; larger ones get a file of their own. */
export const INLINE_EXTRA_CAP = 256 * 1024;

type Item = Record<string, unknown>;

/** A file-name-safe key part: lower-case ASCII letters and digits; anything else becomes "_". */
export const keyPart = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "_") || "_";

const slugOf = (it: Item) => {
  const id = typeof it.id === "string" ? it.id : typeof it.from === "string" ? it.from : typeof it.slug === "string" ? it.slug : "";
  return id.includes("/") ? id.slice(id.indexOf("/") + 1) : id;
};

const size = (items: Item[]) => items.reduce((a, it) => a + Buffer.byteLength(JSON.stringify(it)) + 2, 2);

export type Shard = { key: string; items: Item[] };

/**
 * Splits items into shards: first by `section` (when `bySection` and the item has one; otherwise "all"), then any group
 * over the cap by slug prefix of length 1, 2 … MAX_PREFIX. Order inside a shard is the order of the input; shards are
 * sorted by key. Every input item lands in exactly one shard.
 */
export function shardItems(items: Item[], opts: { bySection: boolean; groupBy?: (it: Item) => string | undefined; cap?: number }): Shard[] {
  const cap = opts.cap ?? SHARD_CAP;
  const groups = new Map<string, Item[]>();
  for (const it of items) {
    const named = opts.groupBy?.(it);
    const section = named ? keyPart(named) : opts.bySection && typeof it.section === "string" && it.section ? keyPart(it.section) : "all";
    const g = groups.get(section) ?? [];
    g.push(it);
    groups.set(section, g);
  }
  const out: Shard[] = [];
  // A group over the cap is split by slug prefix; each part is named "<section>.<prefix>" with the whole prefix, so
  // "all.ab" sits beside "all.ac", and a key never depends on how deep its neighbours had to go.
  const split = (section: string, key: string, group: Item[], depth: number) => {
    if (depth > MAX_PREFIX || size(group) <= cap) {
      out.push({ key, items: group });
      return;
    }
    const sub = new Map<string, Item[]>();
    for (const it of group) {
      const p = keyPart(slugOf(it).slice(0, depth).padEnd(depth, "_"));
      const g = sub.get(p) ?? [];
      g.push(it);
      sub.set(p, g);
    }
    for (const [p, g] of sub) split(section, `${section}.${p}`, g, depth + 1);
  };
  for (const [k, g] of groups) split(k, k, g, 1);
  return out.sort((a, b) => a.key.localeCompare(b.key));
}

export type ShardFiles = { manifest: Item; files: [string, Item][] };

/**
 * The manifest and shard files for one whole file. `kind` is "class" or "feature", `name` the class or feature name,
 * `source` the old whole file's API path, `body` its parsed content (an array, or an object with an `items` array).
 * Returns null when the body has no item list to shard.
 */
export function shardFile(kind: "class" | "feature" | "graph", name: string, source: string, body: unknown, cap = SHARD_CAP, extra: Item = {}): ShardFiles | null {
  const items = Array.isArray(body) ? body : body && typeof body === "object" && Array.isArray((body as Item).items) ? ((body as Item).items as Item[]) : null;
  if (!items) return null;
  const rest: Item = Array.isArray(body) ? {} : Object.fromEntries(Object.entries(body as Item).filter(([k]) => k !== "items"));
  const base = `shards/${kind}/${name}`;
  const generated = (rest.generated as string | undefined) ?? null;
  // The graph dumps are grouped by the class of the record (nodes) or of the edge's source record (edges).
  const classOf = (it: Item) => { const id = typeof it.id === "string" ? it.id : typeof it.from === "string" ? it.from : ""; return id.includes("/") ? id.split("/")[0] : undefined; };
  const shards = shardItems(items, { bySection: kind === "feature", groupBy: kind === "graph" ? classOf : undefined, cap });
  const files: [string, Item][] = [];
  for (const s of shards) files.push([`${base}/${s.key}.json`, { [kind]: name, shard: s.key, generated, count: s.items.length, items: s.items }]);
  const inline: Item = {};
  const parts: Record<string, string> = {};
  for (const [k, v] of Object.entries(rest)) {
    if (k === "generated" || k === "feature") continue;
    if (Buffer.byteLength(JSON.stringify(v)) <= INLINE_EXTRA_CAP) inline[k] = v;
    else {
      const rel = `${base}/_${keyPart(k)}.json`;
      files.push([rel, { [kind]: name, field: k, generated, value: v }]);
      parts[k] = `/api/v1/${rel}`;
    }
  }
  const manifest: Item = {
    [kind]: name, generated, source,
    total: items.length,
    shard_by: kind === "feature" ? "section, then slug prefix when a section is over the cap" : kind === "graph" ? "class, then slug prefix when a class is over the cap" : "slug prefix when the class is over the cap",
    cap_bytes: cap,
    shards: shards.map((s) => ({ key: s.key, href: `/api/v1/${base}/${s.key}.json`, count: s.items.length })),
    ...(Object.keys(parts).length ? { parts } : {}),
    ...inline,
    ...extra,
    license: { prose: "CC BY-SA 4.0", data: "CC0 1.0" },
  };
  return { manifest, files };
}
