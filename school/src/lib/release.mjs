// The release gate (decision D10). A record may be published only when a named person has
// approved exactly the text that is being built, for every role the policy requires.
// An approval is bound to the SHA-256 of the record, so any edit after the review reopens it.
// Nothing in this repository writes an approval: people add them to reviews/approvals.yaml.
import { join } from "node:path";
import { contentHash } from "./load.mjs";
import { sha256, stableJson, readText, exists } from "./util.mjs";

/** Every reviewable record of the public courses, with the hash an approval must name. */
export function reviewables(site) {
  const out = [];
  const add = (kind, id, rec, title) => rec && out.push({ kind, id, title: title ?? rec.title ?? id, hash: contentHash(rec) });
  for (const c of site.courses.filter((x) => !x.fixture)) {
    const { unitRecords, lessonRecords, bridges, exhibition, podcast, adults, dir, fixture, ...courseOnly } = c;
    add("course", c.id, courseOnly, c.title);
    for (const u of unitRecords) add("unit", u.id, u);
    for (const l of lessonRecords) add("lesson", l.id, l);
    add("bridges", `${c.id}.bridges`, bridges, "Refresher cards");
    add("exhibition", `${c.id}.exhibition`, exhibition);
    add("podcast", `${c.id}.podcast`, podcast);
    add("adults", `${c.id}.adults`, adults);
  }
  for (const [key, pg] of Object.entries(site.pages ?? {})) add("page", `page.${key}`, pg);
  add("sources", "sources.hadith", site.hadith, "Hadith register");
  add("sources", "sources.works", site.register, "Works register");
  add("sources", "sources.quran", { verses: Object.fromEntries(Object.entries(site.quran.verses ?? {}).map(([k, v]) => [k, v.text_sha256])) }, "Qur'an snapshot");
  for (const a of site.assets.assets ?? []) {
    const file = a.file ? join(site.root, "assets", "art", a.file) : null;
    add("asset", `asset.${a.id}`, { ...a, file_sha256: file && exists(file) ? sha256(readText(file)) : null });
  }
  for (const [loc, dict] of Object.entries(site.i18n ?? {})) add("interface", `interface.${loc}`, dict, `Interface text (${loc})`);
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

/** One hash for the whole edition: site-wide roles approve this. */
export const releaseDigest = (records) => sha256(stableJson(records.map((r) => [r.id, r.hash])));

/**
 * @returns {{ ok: boolean, missing: string[], digest: string, records: object[], approvalsDigest: string }}
 */
export function checkRelease(site) {
  const records = reviewables(site);
  const digest = releaseDigest(records);
  const roles = site.policy?.roles ?? [];
  const approvals = site.approvals?.approvals ?? [];
  const missing = [];
  if (!roles.length) missing.push("reviews/policy.yaml names no reviewer roles");
  const valid = (a) => typeof a?.name === "string" && a.name.trim().length > 2 && /^\d{4}-\d{2}-\d{2}$/.test(String(a?.date)) && typeof a?.statement === "string" && a.statement.trim().length > 10;
  const has = (role, target, hash) => approvals.some((a) => a.role === role && a.target === target && a.hash === hash && valid(a));
  for (const role of roles) {
    if (role.scope === "release") { if (!has(role.id, "release", digest)) missing.push(`release: no "${role.id}" approval for edition digest ${digest.slice(0, 12)}`); continue; }
    for (const r of records.filter((x) => (role.kinds ?? []).includes(x.kind))) {
      // Interface text is approved per language; a language without approval is reported, never silently shipped.
      if (!has(role.id, r.id, r.hash)) missing.push(`${r.id}: no "${role.id}" approval for ${r.hash.slice(0, 12)}`);
    }
  }
  // Records that say they are drafts cannot ship even if someone approved the hash.
  for (const c of site.courses.filter((x) => !x.fixture)) for (const rec of [c, ...c.unitRecords, ...c.lessonRecords, c.exhibition, c.podcast].filter(Boolean)) if (rec.review?.status !== "approved") missing.push(`${rec.id}: review.status is "${rec.review?.status}", not "approved"`);
  for (const a of site.assets.assets ?? []) if (a.status !== "original" && (a.used_in ?? []).length) missing.push(`asset.${a.id}: status "${a.status}" (rights or production still pending)`);
  for (const c of site.courses.filter((x) => !x.fixture)) if (c.podcast && c.podcast.audio?.status !== "approved") missing.push(`${c.podcast.id}: the episode has no approved recording`);
  for (const r of site.hadith.reports ?? []) if (r.open_question) missing.push(`sources.hadith ${r.id}: an open question is recorded`);
  for (const w of site.register.works ?? []) if (w.open_question) missing.push(`sources.works ${w.id}: an open question is recorded`);
  return { ok: missing.length === 0, missing, digest, records, approvalsDigest: sha256(stableJson(approvals)) };
}

/** Menu languages a native reviewer has approved at their current text. English is the source. */
export function reviewedLocales(site) {
  const approvals = site.approvals?.approvals ?? [];
  const records = reviewables(site).filter((r) => r.kind === "interface");
  return records.filter((r) => r.id === "interface.en" || approvals.some((a) => a.role === "language-reviewer" && a.target === r.id && a.hash === r.hash && typeof a.name === "string" && a.name.trim().length > 2)).map((r) => r.id.slice("interface.".length));
}
