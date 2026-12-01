// Times a Golden Age page load to its first painted frame and to the game hook's ready, on a local host.
// The first-frame mark is taken from an init script, so it is the page's own first animation frame, not the
// first one after the load event. Usage: npx tsx tools/golden-age-first-frame.ts <base url> [runs=3]
import { chromium } from "playwright-core";

const [base, runsArg = "3"] = process.argv.slice(2);
if (!base) throw new Error("usage: golden-age-first-frame.ts <base url> [runs]");
const READY = "new Promise((res) => { const tick = () => (window.__GA__ && window.__GA__.ready ? res(performance.now()) : requestAnimationFrame(tick)); tick(); })";
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-position=0,0", "--force-device-scale-factor=1"] });
const out: unknown[] = [];
for (let i = 0; i < Number(runsArg); i++) {
  const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
  await page.addInitScript("window.__firstFrame = new Promise((res) => requestAnimationFrame((t) => res(t)))");
  await page.goto(base);
  const first = (await page.evaluate("window.__firstFrame")) as number;
  const ready = (await page.evaluate(READY)) as number;
  out.push({ run: i, firstFrameMs: Math.round(first), readyMs: Math.round(ready) });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(out));
