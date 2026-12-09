// Photographs DIVE's test room: every kind of coral, every piece of the court and every animal alone, in the
// conditions an asset is judged in before it is trusted in the sea (docs/gaming/dive/review-2026-12-08-chatgpt.md,
// section 4; src/room.ts).
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/room.ts <out dir> [--only coral:fan,court:capital,animal:turtle] [--q high] [--w 1600] [--h 900] [--t 12]
//
// For each kind it writes <out dir>/<kind>/<picture>.png for the six pictures (plain studio light with no water;
// the light of the shallows; the diver's lamp alone, from an arm's length; very close in the shallows; very close
// in plain light; and from above in the shallows, which for a piece of the court is taken aslant and filed as
// aslant.png, and for an animal from ahead of it and filed as ahead.png), and one report.json for the run, in
// which the sixth picture stands under the name of its view, "above", whatever it was filed as. Nothing is drawn
// by this tool: it only photographs the page.
import { mkdirSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";
import { PICTURES } from "../src/room";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: room.ts <out dir> [--only kind,kind] [--q tier] [--w px] [--h px] [--t seconds]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const w = Number(opt("w", "1600"));
const h = Number(opt("h", "900"));
const only = opt("only", "").split(",").filter(Boolean);

const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: [`--window-size=${w},${h + 90}`, "--window-position=0,0", "--force-device-scale-factor=1", "--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`);
});
await page.goto(`${served.base}/games/dive/index.html?room=1&q=${opt("q", "high")}&t=${opt("t", "12")}`);
let failed = "";
try {
  await page.waitForFunction("window.__DV__ && (window.__DV__.ready || window.__DV__.error)", undefined, { timeout: 120000 });
  failed = ((await page.evaluate("window.__DV__.error")) as string | undefined) ?? "";
} catch (e) {
  failed = String(e);
}
if (failed) {
  await page.screenshot({ path: resolve(out, "failure.png") });
  console.log(JSON.stringify({ failed, errors }, null, 1));
  await browser.close();
  await served.close();
  process.exit(1);
}
const kinds = (await page.evaluate("window.__DV__.room.list()")) as string[];
const missing = only.filter((k) => !kinds.includes(k));
if (missing.length) throw new Error(`no kind named ${missing.join(", ")}; the room has ${kinds.join(", ")}`);
const report: Record<string, unknown> = {};
for (const kind of only.length ? only : kinds) {
  // (a folder name that every system can hold: the reef's `coral:` is left off)
  const folder = resolve(out, kind.replace(/^coral:/, "").replace(":", "-"));
  mkdirSync(folder, { recursive: true });
  const pictures: Record<string, unknown> = {};
  for (const picture of PICTURES) {
    // (given as text: a function with a name in it is rewritten by the tool that runs this file)
    const shown = await page.evaluate(`window.__DV__.room.show(${JSON.stringify(kind)}, ${JSON.stringify(picture)})`);
    // (the eye opens to the lamp over a moment, and a scan's finest shape may arrive a frame late)
    await page.waitForTimeout(picture === "lamp" ? 1300 : 800);
    // (a piece of the court is not seen from above: its sixth picture is named for what it is)
    await page.locator("#sea").screenshot({ path: resolve(folder, `${(shown as { as?: string } | null)?.as ?? picture}.png`) });
    pictures[picture] = { ...(shown as object), ...((await page.evaluate("(() => { const i = window.__DV__.info(); return { triangles: i.triangles, drawCalls: i.drawCalls, exposure: i.exposure, drawn: i.room.drawn }; })()")) as object) };
  }
  report[kind] = pictures;
}
writeFileSync(resolve(out, "report.json"), `${JSON.stringify({ taken: new Date().toISOString(), size: [w, h], tier: opt("q", "high"), load: loadavg().map((n) => Number(n.toFixed(1))), kinds, pictures: PICTURES, shown: report, errors: [...new Set(errors)].slice(0, 40) }, null, 1)}\n`);
await browser.close();
await served.close();
console.log(JSON.stringify({ out, kinds: Object.keys(report).length, errors: [...new Set(errors)].slice(0, 12) }, null, 1));
