// Checks the north-star selectors against a built local release with its models and UI art.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { startLocalHost } from "./local-host";

const root = resolve(import.meta.dirname, "../..");
const evidence = resolve(root, "docs/gaming/evidence/copilot/granada");
mkdirSync(evidence, { recursive: true });
type Element = { id: string; description: string; kind: string; selector: string; activate?: string };
const elements = readFileSync(resolve(evidence, "north-star-elements.json"), "utf8").trim().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line) as Element);
const served = await startLocalHost(resolve(root, "gaming/dist/release"));
if (!served.withModels) { served.close(); throw new Error("Build with build:release:media and provide local models and ns-ui art before checking gaps."); }
const browser = await chromium.launch({ channel: "chrome", headless: false,
  args: ["--mute-audio", "--window-size=1540,1000", "--window-position=0,0", "--force-device-scale-factor=1"] });
const results: Array<Element & { present: boolean; count?: number; visible?: boolean; detail?: string }> = [];
let runtime: unknown;
try {
  const page = await (await browser.newContext({ viewport: { width: 1500, height: 860 }, deviceScaleFactor: 1 })).newPage();
  await page.goto(`${served.base}/granada/?difficulty=medium&lang=en&seed=7&music=off&fresh=1&debug=1`);
  await page.waitForFunction(() => Boolean((window as any).__GR__?.ready));
  await page.locator("#brief-start").click();
  await page.waitForFunction(() => (window as any).__GR__.threeD !== "pending", undefined, { timeout: 180_000 });
  const threeD = await page.evaluate(() => (window as any).__GR__.threeD);
  if (threeD !== "on") throw new Error(`3D did not start: ${threeD}`);
  await page.waitForFunction(() => (window as any).__GR__.stage().info().models.includes("granada/town"), undefined, { timeout: 60_000 });
  await page.waitForFunction(() => document.querySelector(".bar .stats .gr-icon") !== null, undefined, { timeout: 15_000 });
  const debug = await page.evaluate(() => (window as any).__GR__.stage().debug()) as { buildings?: { name: string }[] };
  const info = await page.evaluate(() => (window as any).__GR__.stage().info()) as { models?: string[]; atWork?: number };
  runtime = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, view: (window as any).__GR__.view(), info: (window as any).__GR__.stage().info() }));
  for (const element of elements) {
    if (element.activate) await page.locator(element.activate).click();
    const result: (typeof results)[number] = { ...element, present: false };
    if (element.selector.startsWith("stage().info().models.includes(")) {
      const match = element.selector.match(/includes\(['\"]([^'\"]+)['\"]\)/);
      result.present = Boolean(match && info.models?.includes(match[1]));
    } else if (element.selector === "stage().info().atWork") {
      result.present = typeof info.atWork === "number" && info.atWork > 0;
      result.detail = `workers active: ${info.atWork ?? "unavailable"}`;
    } else if (element.selector.startsWith("stage().debug().")) {
      const key = element.selector.slice("stage().debug().".length);
      result.present = Boolean(debug?.buildings?.some(b => key === "palace" ? /palace/i.test(b.name) : /scaffold|construction/i.test(b.name)));
    } else {
      const matches = page.locator(element.selector);
      result.count = await matches.count();
      result.visible = false;
      for (let i = 0; i < result.count; i++) if (await matches.nth(i).isVisible()) { result.visible = true; break; }
      result.present = result.count > 0;
    }
    results.push(result);
  }
} finally { await browser.close(); served.close(); }
const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const present = results.filter(r => r.present), missing = results.filter(r => !r.present);
const share = present.length / elements.length;
const lines = [`# Granada north-star gap tracker — ${date}`, "", `Present: ${present.length}/${elements.length} (${(share * 100).toFixed(1)}%)`,
  `Release commit: ${served.manifest.commit}. Viewport: 1500×860, device scale 1, 3D required. Local release host with copied model and UI media.`,
  "Presence means a matching DOM element or a positive model/worker check. Visibility is recorded separately; conditional panels are opened where specified. This is a structural inventory, not visual approval.", "",
  "| Element | Present | Visible | Matches | Selector / evidence |", "|---|---|---|---:|---|"];
for (const r of results) lines.push(`| ${r.id} | ${r.present ? "yes" : "no"} | ${r.visible === undefined ? "model" : r.visible ? "yes" : "no"} | ${r.count ?? "—"} | ${r.selector}${r.activate ? ` (after ${r.activate})` : ""}${r.detail ? `; ${r.detail}` : ""} |`);
writeFileSync(resolve(evidence, `gaps-${date}.md`), lines.join("\n") + "\n");
writeFileSync(resolve(evidence, `gaps-${date}.json`), JSON.stringify({ present: present.length, missing: missing.length, share, runtime, results }, null, 2) + "\n");
console.log(JSON.stringify({ present: present.length, missing: missing.length, share, runtime }));
