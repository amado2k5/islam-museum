// After a release: is the host up, does it serve this release, does its MCP server answer?
//   node workers/ask/tools/smoke.mjs --site https://ask.islam.museum --release <id> [--wait-seconds 600]
import assert from "node:assert/strict";
const opt = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const site = opt("site"), release = opt("release"), until = Date.now() + 1000 * Number(opt("wait-seconds", 600));
const get = (p, init) => fetch(site + p, { redirect: "manual", ...init });
// a new host's DNS record and certificate take some minutes, and a running Worker trusts its pointer for thirty seconds
for (;;) { try { if ((await (await get("/_channel")).json()).current === release) break; } catch { /* not yet */ } if (Date.now() > until) { console.error(`::error::${site} does not serve release ${release}`); process.exit(1); } await new Promise((r) => setTimeout(r, 10_000)); }
const home = await get("/"); assert.equal(home.status, 200); assert.ok((await home.text()).includes(`/r/${release}/app.js`), "the page names this release"); assert.match(home.headers.get("content-security-policy") ?? "", /default-src 'none'/);
assert.match(home.headers.get("x-robots-tag") ?? "", /^index, follow/, "open to crawlers"); assert.doesNotMatch(await (await get("/robots.txt")).text(), /Disallow/); assert.equal((await get("/sitemap.xml")).status, 200); assert.equal((await get("/llms.txt")).status, 200);
for (const p of ["app.js", "engine/engine.js", "style.css", "i/index.json", "i/centres.bin"]) assert.equal((await get(`/r/${release}/${p}`)).status, 200, p);
assert.equal((await get("/no-such-page")).status, 404);
const t = Date.now(), r = await get("/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "ask_islam_museum", arguments: { question: "When did Saladin die?" } } }) });
assert.match(JSON.stringify((await r.json()).result.structuredContent.facts), /1193/, "the MCP server answers from the record");
console.log(`${site} serves release ${release}; its MCP server answered in ${Date.now() - t} ms`);
