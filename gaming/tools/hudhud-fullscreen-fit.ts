// Checks that in full screen Hudhud fits the screen of a Mac, in English and Arabic: on the Atlas page the numbered
// world buttons under the book, and in a quest the picture and its touch pad, all above the screen's bottom edge.
// The Mac's screen is emulated, so full screen fills exactly that size. Local host only; a visible Chrome.
// Usage: npx tsx --tsconfig tsconfig.json tools/hudhud-fullscreen-fit.ts   (OUT=<folder> keeps the screenshots)
import { chromium } from "playwright-core";
import { leaveOpening } from "./hudhud-opening";
import { forChecks, serveHudhud } from "./hudhud-serve";

const sizes: [number, number][] = [[1280, 800], [1440, 900], [1470, 956], [1512, 982]];
const FULL = { en: "Full screen", ar: "ملء الشاشة" } as const;
// Strings, not functions: tsx names inner functions with a helper the page does not have.
const MEASURE_HUB = `(() => {
  const b = [...document.querySelectorAll(".book-world")].map((e) => e.getBoundingClientRect().bottom);
  return { vh: innerHeight, bottom: Math.max(0, ...b), count: b.length };
})()`;
const MEASURE_SCENE = `(() => {
  const pads = [...document.querySelectorAll(".pad button")].map((b) => b.getBoundingClientRect()).filter((b) => b.width > 0);
  return { vh: innerHeight, bottom: Math.max(document.querySelector(".stage").getBoundingClientRect().bottom, ...pads.map((b) => b.bottom)), count: pads.length };
})()`;
type M = { vh: number; bottom: number; count: number };

const served = await serveHudhud();
const fails: string[] = [];
try {
  for (const [w, h] of sizes) {
    for (const lang of ["en", "ar"] as const) {
      const browser = forChecks(await chromium.launch({ channel: "chrome", headless: false, args: ["--force-device-scale-factor=1"] }));
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, screen: { width: w, height: h } });
      const page = await ctx.newPage();
      const check = async (where: string, js: string): Promise<void> => {
        await page.waitForTimeout(600);
        const m = (await page.evaluate(js)) as M;
        const ok = m.count > 0 && m.bottom <= m.vh + 0.5;
        console.log(`${w}x${h} ${lang} ${where}: ${ok ? "OK" : "CUT"} ${JSON.stringify(m)}`);
        if (!ok) fails.push(`${w}x${h} ${lang} ${where}`);
        if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/hudhud-full-${w}x${h}-${lang}-${where}.png` });
      };
      await page.goto(served.url(`lang=${lang}&fresh=1&music=off`));
      await page.waitForFunction("window.__HH__ && (window.__HH__.ready || window.__HH__.error)", undefined, { timeout: 60000 });
      await leaveOpening(page);
      // Full screen needs the page in front and a real click on the bar's button.
      await page.bringToFront();
      await page.locator("header > button", { hasText: FULL[lang] }).click();
      await page.waitForFunction("!!document.fullscreenElement", undefined, { timeout: 5000 });
      await check("atlas", MEASURE_HUB);
      await page.locator(".hub button.primary").click();
      await page.waitForFunction("window.__HH__.where() !== null", undefined, { timeout: 30000 });
      await page.evaluate("window.__HH__.command({ type: 'skip' })");
      await check("quest", MEASURE_SCENE);
      await browser.close();
    }
  }
} finally {
  await served.close();
}
if (fails.length) { console.error(`Cut off at: ${fails.join(", ")}`); process.exit(1); }
console.log("Full screen fits at every size.");
