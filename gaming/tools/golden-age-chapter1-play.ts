// Plays Golden Age chapter 1 (The Failing Canal) to its end through the page's own command path — the same
// dispatch the screen's buttons call — with the balanced policy, and reports whether every kind of upgrade was
// used at least once. Page errors and console warnings are recorded; there must be no errors.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-chapter1-play.ts <out dir> [base url]
// A base url (a local release host, tools/local-host.ts) plays the built game; without one the workspace is served.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { Rng } from "@im/kernel/prng";
import { makePolicies } from "../games/golden-age/src/policies";
import { preview, step, BUILDINGS, UPGRADABLE, type Command, type State } from "../games/golden-age/src/rules";
import { FAILING_CANAL } from "../games/golden-age/src/scenarios";
import { serveWorkspace } from "./serve";

const [outArg, baseArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-chapter1-play.ts <out dir> [base url]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const SEED = 3;

const served = baseArg ? null : await serveWorkspace();
const pageUrl = baseArg ? `${baseArg.replace(/\/$/, "")}/golden-age/` : `${served!.base}/games/golden-age/index.html`;
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
const warnings: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text());
  if (m.type() === "warning") warnings.push(m.text());
});
type Hook = { ready?: boolean; state(): State; dispatch(c: Command): void; stage?: { info(): unknown; setPose(p: unknown): void } };
const ga = <T>(fn: (h: Hook, arg: never) => T, arg?: unknown): Promise<T> => page.evaluate(([f, a]) => (0, eval)(`(${f})`)((window as unknown as { __GA__: Hook }).__GA__, a), [fn.toString(), arg] as const) as Promise<T>;

await page.goto(`${pageUrl}?lang=en&music=off&seed=${SEED}&q=high`);
await page.waitForFunction(() => (window as unknown as { __GA__?: { ready?: boolean; error?: string } }).__GA__?.ready || (window as unknown as { __GA__?: { error?: string } }).__GA__?.error, undefined, { timeout: 90000 });
const startErr = await page.evaluate(() => (window as unknown as { __GA__?: { error?: string } }).__GA__?.error);
if (startErr) throw new Error(`start: ${startErr}`);
const begin = page.locator("#brief-begin");
if (await begin.count()) await begin.click();
await page.waitForTimeout(1500);

const policy = makePolicies(step).find((p) => p.name === "balanced")!;
const rng = new Rng(`lab:chapter1:${SEED}`);
let cur = (await ga((h) => h.state())) as State;
let commands = 0;
const upgradedSeen = new Set<string>();
const recordUpgrades = (s: State) => {
  for (const p of s.upgraded ?? []) if (s.plots[p]) upgradedSeen.add(s.plots[p] as string);
};
recordUpgrades(cur);
const shots: string[] = [];
const refresh = async () => {
  cur = (await ga((h) => h.state())) as State;
  recordUpgrades(cur);
};
for (let guard = 0; cur.outcome === "playing" && guard < 60; guard++) {
  // First make sure every upgradeable kind exists and gets upgraded once, so the run exercises all seven.
  for (const kind of UPGRADABLE) {
    const upSet = new Set(cur.upgraded ?? []);
    if ([...upSet].some((p) => cur.plots[p] === kind)) continue;
    let p = cur.plots.findIndex((b, i) => b === kind && !upSet.has(i));
    if (p < 0 && cur.treasury >= BUILDINGS[kind].cost + 60) {
      for (let q = 0; q < cur.plots.length && p < 0; q++) {
        if (cur.plots[q]) continue;
        const cmd: Command = { type: "build", building: kind, plot: q };
        if (preview(cur, cmd).ok) {
          await ga((h, c: Command) => h.dispatch(c), cmd);
          commands++;
          await refresh();
          p = q;
        }
      }
    }
    if (p >= 0) {
      const cmd: Command = { type: "upgrade", plot: p };
      const pv = preview(cur, cmd);
      if (pv.ok && cur.treasury - pv.cost >= 45) {
        await ga((h, c: Command) => h.dispatch(c), cmd);
        commands++;
        await refresh();
      }
    }
  }
  for (const cmd of policy.plan(FAILING_CANAL, cur, rng)) {
    await ga((h, c: Command) => h.dispatch(c), cmd);
    commands++;
  }
  await page.waitForTimeout(350);
  cur = (await ga((h) => h.state())) as State;
  recordUpgrades(cur);
  if (cur.season === 8) { await page.screenshot({ path: resolve(out, "chapter1-year-3.png") }); shots.push("chapter1-year-3.png"); }
  if (cur.season === 16) { await page.screenshot({ path: resolve(out, "chapter1-year-5.png") }); shots.push("chapter1-year-5.png"); }
}
await page.waitForTimeout(800);
const outcomeShown = await page.locator("#outcome").evaluate((d) => (d as HTMLDialogElement).open).catch(() => false);
await page.screenshot({ path: resolve(out, "chapter1-outcome.png") });
const info = await ga((h) => h.stage?.info());
const upgradeKinds = [...upgradedSeen].sort();
const allKinds = ["house", "farm", "market", "school", "bath", "granary", "workshop"];
const report = {
  scenario: "chapter 1 — The Failing Canal",
  seed: SEED,
  policy: "balanced",
  commands,
  outcome: cur.outcome,
  seasons: cur.season,
  households: cur.households,
  welfare: cur.welfare,
  treasury: cur.treasury,
  outcomeDialogShown: outcomeShown,
  upgradedPlots: cur.upgraded ?? [],
  upgradedKinds: upgradeKinds,
  everyUpgradeKindUsed: allKinds.every((k) => upgradeKinds.includes(k)),
  missingUpgradeKinds: allKinds.filter((k) => !upgradeKinds.includes(k)),
  plots: cur.plots.map((t, i) => (t ? `${i}:${t}${(cur.upgraded ?? []).includes(i) ? "*" : ""}` : null)).filter(Boolean),
  info,
  shots,
  consoleErrors: errors,
  consoleWarnings: [...new Set(warnings)],
};
await browser.close();
await served?.close();
writeFileSync(resolve(out, "chapter1-play.json"), `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify(report, null, 1));
