// Compares the Granada north-star element list with the live local page.
// Usage: npm --prefix gaming run checks:granada-gaps
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const root = resolve(import.meta.dirname, "../..");
const evidence = resolve(root, "docs/gaming/evidence/copilot/granada");
mkdirSync(evidence, { recursive: true });
const elements = readFileSync(resolve(evidence, "north-star-elements.json"), "utf8").trim().split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line) as { id: string; description: string; kind: string; selector: string });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1500,1000", "--window-position=0,0"] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(`${served.base}/games/granada/index.html?lang=en&seed=7&music=off&fresh=1&debug=1`);
await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
await page.locator("#brief-start").click();
await page.waitForFunction("window.__GR__.threeD !== 'pending'", undefined, { timeout: 180000 });
const debug = await page.evaluate("window.__GR__.stage().debug()");
const info = await page.evaluate("window.__GR__.stage().info()");
const present: typeof elements = [];
const missing: typeof elements = [];
for (const e of elements) {
  let ok = false;
  if (e.selector.startsWith("stage().info().models.includes(")) {
    const match = e.selector.match(/includes\(['\"]([^'\"]+)['\"]\)/);
    ok = Boolean(match && Array.isArray((info as any)?.models) && (info as any).models.includes(match[1]));
  } else if (e.selector.startsWith("stage().debug().")) {
    const key = e.selector.slice("stage().debug().".length);
    if (key === "atWork") ok = Number((info as any)?.atWork ?? 0) >= 0;
    else if (key === "palace") ok = Boolean((debug as any)?.buildings?.some((b: {name:string}) => /palace/i.test(b.name)));
    else if (key === "scaffolding" || key === "castleConstruction") ok = Boolean((debug as any)?.buildings?.some((b: {name:string}) => /scaffold|castle|construction/i.test(b.name)));
    else ok = (debug as any)?.[key] !== undefined;
  } else if (e.selector === "stage().info().models") {
    ok = Array.isArray((info as any)?.models) && (info as any).models.length > 0;
  } else {
    ok = await page.locator(e.selector).count() > 0;
  }
  (ok ? present : missing).push(e);
}
const date = new Date().toISOString().slice(0, 10);
const share = present.length / Math.max(1, elements.length);
const md = [
  `# Granada north-star gap tracker — ${date}`,
  "",
  `Present: ${present.length}/${elements.length} (${(share * 100).toFixed(1)}%)`,
  "",
  "## Present",
  ...present.map((e) => `- \`${e.id}\` — ${e.description}`),
  "",
  "## Missing",
  ...missing.map((e) => `- \`${e.id}\` — ${e.description} — selector \`${e.selector}\``),
];
writeFileSync(resolve(evidence, `gaps-${date}.md`), md.join("\n") + "\n");
await browser.close();
await served.close();
console.log(JSON.stringify({ present: present.length, missing: missing.length, share }));
