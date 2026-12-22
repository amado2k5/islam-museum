// After a release: is the host up, does it serve this release, does its MCP server answer?
//   node workers/ask/tools/smoke.mjs --site https://ask.islam.museum --release <id> [--wait-seconds 600]
import assert from "node:assert/strict";
import { TONGUES } from "../src/route.js";
const opt = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const site = opt("site"), release = opt("release"), until = Date.now() + 1000 * Number(opt("wait-seconds", 600));
const get = (p, init) => fetch(site + p, { redirect: "manual", ...init });
// a new host's DNS record and certificate take some minutes, and a running Worker trusts its pointer for thirty seconds
for (;;) { try { if ((await (await get("/_channel")).json()).current === release) break; } catch { /* not yet */ } if (Date.now() > until) { console.error(`::error::${site} does not serve release ${release}`); process.exit(1); } await new Promise((r) => setTimeout(r, 10_000)); }
const home = await get("/"); assert.equal(home.status, 200); assert.ok((await home.text()).includes(`/r/${release}/app.js`), "the page names this release"); assert.match(home.headers.get("content-security-policy") ?? "", /default-src 'none'/);
assert.match(home.headers.get("x-robots-tag") ?? "", /^index, follow/, "open to crawlers"); assert.doesNotMatch(await (await get("/robots.txt")).text(), /Disallow/); assert.equal((await get("/sitemap.xml")).status, 200); assert.equal((await get("/llms.txt")).status, 200);
for (const p of ["app.js", "engine/engine.js", "style.css", "i/index.json", "i/centres.bin"]) assert.equal((await get(`/r/${release}/${p}`)).status, 200, p);
for (const l of TONGUES) { const page = await get(`/${l}/`); assert.equal(page.status, 200, l); assert.ok((await page.text()).includes(`<html lang="${l}"`), l); assert.equal((await get(`/r/${release}/i/${l}/index.json`)).status, 200, `the ${l} index`); }
assert.equal((await get("/no-such-page")).status, 404);
const t = Date.now(), put = async (question) => (await (await get("/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "ask_islam_museum", arguments: { question } } }) })).json()).result.structuredContent;
for (const [l, q] of Object.entries({ en: "When did Saladin die?", ar: "متى توفي صلاح الدين الأيوبي؟", ur: "صلاح الدین ایوبی کی وفات کب ہوئی؟", fr: "Quand est mort Saladin ?", es: "¿Cuándo murió Saladino?", tr: "Selahaddin Eyyubi ne zaman öldü?", id: "Kapan Salahuddin al-Ayyubi wafat?" })) { const r = await put(q); assert.equal(r.language, l); assert.match(JSON.stringify(r.facts), /1193/, `the MCP server answers from the record in ${l}`); }
console.log(`${site} serves release ${release}; its MCP server answered in seven languages in ${Date.now() - t} ms`);
