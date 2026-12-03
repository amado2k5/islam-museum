// Records the scenes of script/<lang>.json from a running copy of the museum site into footage/.
//
//   node marketing/graph-launch/scripts/record.mjs [--site https://islam.museum] [--api <graph service>] [--lang en]
//                                                  [--source "the live site"] [--date "3 December 2026"]
//
// Run from the repository root (it uses the repository's own Playwright). `--site` is where the pages are; `--api` is
// only for a site served from this machine (the pages accept it from localhost alone) and names a local graph
// service. Nothing is drawn that the page or the service did not return: the agent scene makes a real tool call and
// prints what came back, the end card reads its counts from the service's health report, and the recorder stops if
// either fails. `--source` and `--date` are printed on the end card, so the film says where it was recorded.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/");
const { chromium } = require("playwright");

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const SITE = arg("site", "https://islam.museum").replace(/\/+$/, ""), LANG = arg("lang", "en");
const API = (arg("api", "") || `${SITE.replace("://", "://api.").replace("://api.uat.", "://uat-api.")}/v1/graph`).replace(/\/+$/, "");
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(SITE);
const SOURCE = arg("source", LOCAL ? "a local build of the site" : `the live site`), DATE = arg("date", new Date().toISOString().slice(0, 10));
const script = JSON.parse(readFileSync(join(HERE, "script", `${LANG}.json`), "utf8"));
const OUT = join(HERE, "footage"); mkdirSync(OUT, { recursive: true });
const VIEW = { width: 1600, height: 900 }, SCALE = 1.2; // 1920 x 1080 on film

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pageUrl = (path) => `${SITE}${path}${LOCAL && arg("api", "") ? `${path.includes("?") ? "&" : "?"}api=${encodeURIComponent(API)}` : ""}`;
const BASE_CSS = `html,body{margin:0;height:100%}body{display:grid;place-items:center;background:linear-gradient(160deg,#0a2533 0%,#113f4e 100%);color:#f9f8f6;font-family:Georgia,"Times New Roman",serif}
.box{width:1320px}.rule{width:120px;height:5px;background:#c5a059;margin:0 0 34px}h1{font-size:74px;line-height:1.14;font-weight:600;margin:0 0 10px}h1.dim{color:#c9d3d6}
p.small{font:400 30px/1.45 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#c9d3d6;margin:34px 0 0}p.note{font:400 21px/1.5 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#9fb3ba;margin:26px 0 0}
.term{font:500 23px/1.55 ui-monospace,Menlo,monospace;background:#071a24;border:1px solid #2a4652;border-radius:14px;padding:30px 34px;white-space:pre-wrap;color:#dfe9ec}
.term .src{font-family:"Geeza Pro","Noto Naskh Arabic",-apple-system,"Helvetica Neue",Arial,sans-serif;font-size:25px;unicode-bidi:isolate}.term .k{color:#c5a059}.term .m{color:#8fb3bf}.term .ok{color:#9fd3d9}h2{font:600 40px/1.25 Georgia,serif;margin:0 0 26px}.count{font:600 44px/1.2 Georgia,serif;color:#c5a059;margin:26px 0 0}`;
const card = (inner) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body><div class="box">${inner}</div></body></html>`;
const num = (n) => Number(n).toLocaleString("en");

async function getJson(url, init) { const r = await fetch(url, init); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.json(); }

async function cardHtml(scene) {
  const c = scene.card;
  if (c.style === "title") return card(`<div class="rule"></div><h1>${esc(c.lines[0])}</h1><h1 class="dim">${esc(c.lines[1] ?? "")}</h1><p class="small">${esc(c.small ?? "")}</p>`);
  if (c.style === "terminal") {
    // A real call to the service's MCP endpoint; what is printed is what came back.
    const args = { from: "person/al-shafii", to: "person/ahmad-ibn-hanbal", lang: "en" };
    const res = await getJson(`${API}/mcp`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-06-18" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "find_historical_connection", arguments: args } }) });
    const body = res.result?.structuredContent;
    const step = body?.paths?.[0]?.steps?.[0];
    if (!body?.found || !step) throw new Error("the agent scene needs a connection the service returns; it returned none");
    const name = (id) => body.nodes.find((n) => n.id === id)?.label ?? id;
    const sources = (step.sources ?? []).map((s) => body.citations?.[s]?.reference ?? s);
    return card(`<h2>${esc(scene.show)}</h2><div class="term"><span class="m">POST</span> /v1/graph/mcp   <span class="m">tools/call</span>
<span class="k">find_historical_connection</span>({ from: "${args.from}", to: "${args.to}" })

<span class="ok">found</span>: ${body.found}   <span class="ok">hops</span>: ${body.paths[0].hops}   <span class="ok">strength</span>: ${esc(body.strength ?? "")}
<span class="ok">step 1</span>: ${esc(name(step.from))}  —  ${esc(step.label)}  →  ${esc(name(step.to))}
<span class="ok">sources</span>: <span class="src" dir="auto">${esc(sources.join("; ").slice(0, 150))}</span>
<span class="ok">graph</span>: commit ${esc(String(body.graph?.commit ?? "").slice(0, 12))}</div><p class="note">The request and the answer of the service's MCP endpoint, as recorded.</p>`);
  }
  if (c.style === "end") {
    const health = await getJson(`${API}/health`);
    if (health.status !== "ok") throw new Error("the graph service does not report ok");
    return card(`<div class="rule"></div><h1>${esc(c.lines[0])}</h1><p class="count">${num(health.counts.nodes)} nodes · ${num(health.counts.relationships)} relationships</p><p class="small">${esc(c.small)}</p>
<p class="note">Recorded from ${esc(SOURCE)}, ${esc(DATE)}. The records were drafted by AI agents from sources each record names; most are drafts no human editor has read yet. Music: the museum's own “Fourteen Centuries”.</p>`);
  }
  throw new Error(`unknown card style ${c.style}`);
}

const ready = (page) => page.waitForFunction(() => {
  const wb = document.querySelector("[data-workbench]"), gv = document.querySelector("[data-graph-view]"), root = wb ?? gv;
  const status = document.querySelector(wb ? "[data-wb-status]" : "[data-gv-status]")?.textContent ?? "";
  return root && !root.hidden && !root.classList.contains("is-busy") && /\d/.test(status);
}, null, { timeout: 90000 });
const caption = (page, text) => page.evaluate((t) => {
  const bar = document.createElement("div"); bar.textContent = t; bar.dir = "ltr"; bar.lang = "en";
  bar.style.cssText = "position:fixed;left:50%;bottom:34px;transform:translateX(-50%);max-width:1380px;width:max-content;padding:15px 30px;background:rgba(10,37,51,.94);color:#f9f8f6;font:600 29px/1.3 Georgia,'Times New Roman',serif;border-bottom:4px solid #c5a059;border-radius:10px;z-index:2147483000;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4)";
  document.body.appendChild(bar);
}, text);
const frame = (page, focus) => page.evaluate((sel) => { const el = document.querySelector(sel); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 96); }, focus);

const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const made = [];
for (const scene of script.scenes) {
  const t0 = Date.now();
  if (scene.kind === "card") {
    const page = await (await browser.newContext({ viewport: VIEW, deviceScaleFactor: SCALE })).newPage();
    await page.setContent(await cardHtml(scene)); await page.waitForTimeout(200);
    await page.screenshot({ path: join(OUT, `${scene.id}.png`) }); await page.close();
  } else if (scene.kind === "still") {
    const page = await (await browser.newContext({ viewport: VIEW, deviceScaleFactor: SCALE })).newPage();
    await page.goto(pageUrl(scene.path), { waitUntil: "load" }); await ready(page);
    await page.waitForTimeout(2500); // layouts settle
    await frame(page, scene.focus); await caption(page, scene.show); await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT, `${scene.id}.png`) }); await page.close();
  } else if (scene.kind === "motion") {
    const dir = join(OUT, `${scene.id}-raw`); rmSync(dir, { recursive: true, force: true });
    const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, recordVideo: { dir, size: VIEW } });
    const began = Date.now(), page = await context.newPage();
    await page.goto(pageUrl(scene.path), { waitUntil: "load" }); await ready(page);
    await page.waitForTimeout(scene.action === "spin" ? 7000 : 1500); // the cloud settles and frames itself before it is turned
    await frame(page, scene.focus); await caption(page, scene.show); await page.waitForTimeout(500);
    const start = (Date.now() - began) / 1000;
    if (scene.action === "spin") await page.click("[data-gv-spin]");
    else if (scene.action?.startsWith("find:")) { await page.waitForTimeout(1800); await page.fill("[data-gv-find]", scene.action.slice(5)); await page.click('[data-gv-form] button[type="submit"]'); }
    await page.waitForTimeout(scene.seconds * 1000 + 600);
    const video = page.video(); await context.close();
    renameSync(await video.path(), join(OUT, `${scene.id}.webm`)); rmSync(dir, { recursive: true, force: true });
    writeFileSync(join(OUT, `${scene.id}.json`), JSON.stringify({ start }));
  }
  made.push(scene.id);
  console.log(`${scene.id.padEnd(12)} ${scene.kind.padEnd(7)} ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
await browser.close();
writeFileSync(join(OUT, "recorded.json"), JSON.stringify({ site: SITE, api: API, source: SOURCE, date: DATE, lang: LANG, scenes: made }, null, 2));
console.log(`recorded ${made.length} scenes from ${SITE} into ${OUT}`);
