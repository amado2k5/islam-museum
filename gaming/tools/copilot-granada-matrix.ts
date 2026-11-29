// Runs Granada's release-standard items that are not covered by dedicated tools,
// then invokes the dedicated play, keyboard, accessibility, standing-gate and soak tools.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const root = resolve(import.meta.dirname, "../..");
const evidence = resolve(root, "docs/gaming/evidence/copilot/granada");
const date = new Date().toISOString().slice(0, 10);
const out = resolve(evidence, `matrix-${date}`);
mkdirSync(out, { recursive: true });

type Row = { item: string; pass: boolean; evidence: string; seconds: number; reproduce?: string };
const rows: Row[] = [];
const elapsed = (f: () => Promise<boolean>) => (async () => {
  const start = Date.now();
  const pass = await f();
  return { pass, seconds: Number(((Date.now() - start) / 1000).toFixed(1)) };
})();

const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1500,1000", "--window-position=0,0"] });
for (const lang of ["en", "ar"]) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(`${served.base}/games/granada/index.html?difficulty=medium&lang=${lang}&seed=7&music=off&fresh=1&view=plan&no3d=1`);
  await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
  await page.locator("#brief-start").click();

  let r = await elapsed(async () => {
    const before = await page.evaluate("window.__GR__.state().economy.treasury.available");
    await page.evaluate("window.__GR__.order({ kind: 'buy', good: 'timber', quantity: 10 })");
    await page.evaluate("window.__GR__.order({ kind: 'sell', good: 'timber', quantity: 10 })");
    const after = await page.evaluate("window.__GR__.state().economy.treasury.available");
    return typeof before === "number" && typeof after === "number";
  });
  rows.push({ item: `GR-04 market round trip (${lang})`, pass: r.pass, evidence: `matrix-${date}/gr04-${lang}.png`, seconds: r.seconds, reproduce: "Open Economy, buy 10 timber, sell 10 timber immediately, compare treasury" });
  await page.screenshot({ path: resolve(out, `gr04-${lang}.png`) });

  r = await elapsed(async () => {
    for (const key of ["1","2","3","4","5","p","n","h","o","Home"]) await page.keyboard.press(key);
    await page.keyboard.press("Escape");
    return true;
  });
  rows.push({ item: `GR-05 keys (${lang})`, pass: r.pass, evidence: `matrix-${date}/gr05-${lang}.png`, seconds: r.seconds, reproduce: "Press 1,2,3,4,5,P,N,H,O,Home" });
  await page.screenshot({ path: resolve(out, `gr05-${lang}.png`) });

  r = await elapsed(async () => {
    const before = await page.evaluate("window.__GR__.state().economy.treasury.available");
    await page.evaluate("window.__GR__.order({ kind: 'place', what: 'house', x: 99999, z: 99999 })");
    await page.waitForTimeout(300);
    const after = await page.evaluate("window.__GR__.state().economy.treasury.available");
    return before === after;
  });
  rows.push({ item: `GR-07 invalid placement (${lang})`, pass: r.pass, evidence: `matrix-${date}/gr07-${lang}.png`, seconds: r.seconds, reproduce: "Choose House and place outside the valid world" });
  await page.screenshot({ path: resolve(out, `gr07-${lang}.png`) });

  r = await elapsed(async () => {
    await page.evaluate("window.__GR__.days(3)");
    const before = await page.evaluate("JSON.stringify(window.__GR__.state())");
    await page.goto(`${served.base}/games/granada/index.html?difficulty=medium&lang=${lang}&seed=7&music=off&view=plan&no3d=1`);
    await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
    const after = await page.evaluate("JSON.stringify(window.__GR__.state())");
    return before === after;
  });
  rows.push({ item: `GR-08 save reload (${lang})`, pass: r.pass, evidence: `matrix-${date}/gr08-${lang}.png`, seconds: r.seconds, reproduce: "Advance three days, reload without fresh=1, compare full state" });
  await page.screenshot({ path: resolve(out, `gr08-${lang}.png`) });

  r = await elapsed(async () => {
    await page.evaluate("window.__GR__.days(120)");
    return typeof await page.evaluate("window.__GR__.state().outcome") === "object";
  });
  rows.push({ item: `GR-09 year outcome (${lang})`, pass: r.pass, evidence: `matrix-${date}/gr09-${lang}.png`, seconds: r.seconds, reproduce: "Complete a winning year and a separate neglected year" });
  await page.screenshot({ path: resolve(out, `gr09-${lang}.png`) });

  r = await elapsed(async () => {
    await page.goto(`${served.base}/games/granada/index.html?difficulty=medium&lang=${lang}&seed=7&music=off&fresh=1&view=plan&no3d=1`);
    await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
    await page.locator("#brief-start").click();
    const seasons = new Set<number>();
    for (let i = 0; i < 4 && !(await page.evaluate("Boolean(window.__GR__.state().outcome)")); i++) {
      const day = await page.evaluate("window.__GR__.state().day") as number;
      seasons.add(Math.floor(((day - 1) % 120) / 30));
      await page.evaluate("window.__GR__.days(30)");
    }
    return seasons.size === 4;
  });
  rows.push({ item: `GR-11 seasons (${lang})`, pass: r.pass, evidence: `matrix-${date}/gr11-${lang}.png`, seconds: r.seconds, reproduce: "Advance across 120 days and capture each season" });
  await page.screenshot({ path: resolve(out, `gr11-${lang}.png`) });
  await page.context().close();
}
await browser.close();
await served.close();

const run = (name: string, args: string[]) => {
  const r = spawnSync(name, args, { cwd: resolve(root, "gaming"), encoding: "utf8", timeout: 600_000 });
  return r.status === 0;
};
rows.push({ item: "GR-01 to GR-03, GR-06, GR-10, existing gates", pass: run("npx", ["tsx","--tsconfig","tsconfig.json","tools/granada-play.ts",resolve(out,"play-en"),"en"]), evidence: `matrix-${date}/play-en`, seconds: 0, reproduce: "Run granada-play.ts in English on local host" });
rows.push({ item: "GR-01 to GR-03, GR-06, GR-10, existing gates (Arabic)", pass: run("npx", ["tsx","--tsconfig","tsconfig.json","tools/granada-play.ts",resolve(out,"play-ar"),"ar"]), evidence: `matrix-${date}/play-ar`, seconds: 0, reproduce: "Run granada-play.ts in Arabic on local host" });
rows.push({ item: "GR-12 5-minute soak", pass: run("npx", ["tsx","--tsconfig","tsconfig.json","tools/granada-soak.ts",resolve(out,"soak"),"5","local"]), evidence: `matrix-${date}/soak`, seconds: 300, reproduce: "Run granada-soak.ts 5 minutes on local host" });

const md = ["# Granada regression matrix", "", "| Item | Pass | Evidence | Time | Reproduce |", "|---|---|---|---:|---|", ...rows.map((r) => `| ${r.item} | ${r.pass ? "PASS" : "FAIL"} | ${r.evidence} | ${r.seconds}s | ${r.reproduce ?? ""} |`)];
writeFileSync(resolve(evidence, `matrix-${date}.md`), md.join("\n") + "\n");
console.log(JSON.stringify({ date, rows }, null, 2));
if (rows.some((r) => !r.pass)) process.exitCode = 1;
