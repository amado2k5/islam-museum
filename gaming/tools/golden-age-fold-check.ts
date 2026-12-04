// The Golden Age's side-panel fold (#9310): hide, show, the choice kept on the device, and where the keyboard
// lands after each — in English and in Arabic, where the panel is on the right and the arrow flips.
// Local release host only. Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-fold-check.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { localBase } from "./local-host";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-fold-check.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const { base, close: closeHost } = await localBase(undefined);
const GAME = `${base}/golden-age/`;

async function waitReady(page: Page): Promise<string | null> {
  for (const end = Date.now() + 90000; Date.now() < end; ) {
    const err = await page.evaluate(() => (window as unknown as { __GA__?: { error?: string } }).__GA__?.error);
    if (err) return String(err);
    if (await page.evaluate(() => Boolean((window as unknown as { __GA__?: { ready?: boolean } }).__GA__?.ready))) return null;
    await page.waitForTimeout(250);
  }
  return "timeout";
}
async function begin(page: Page): Promise<void> {
  const b = page.locator("#brief-begin");
  if (await b.count()) await b.click();
  await page.waitForTimeout(400);
}
const vis = (page: Page, sel: string) => page.locator(sel).evaluate((e) => !(e as HTMLElement).hidden && (e as HTMLElement).offsetParent !== null);
const focused = (page: Page) => page.evaluate(() => { const a = document.activeElement as HTMLElement | null; return a ? `${a.tagName.toLowerCase()}#${a.id || ""}.${String(a.className).split(" ")[0] || ""}` : "none"; });
const tabSeq = async (page: Page, n = 8) => {
  const seq: string[] = [];
  for (let i = 0; i < n; i++) {
    await page.keyboard.press("Tab");
    seq.push(await focused(page));
  }
  return seq;
};

const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1360,890", "--force-device-scale-factor=1"] });
const report: Record<string, unknown> = {};
try {
  for (const lang of ["en", "ar"]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const r: Record<string, unknown> = {};
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && !m.text().includes("favicon") && errors.push(m.text()));

    await page.goto(`${GAME}?lang=${lang}&music=off&seed=3`);
    const err = await waitReady(page);
    if (err) { r.failed = err; report[lang] = r; await context.close(); continue; }
    await begin(page);
    r.dir = await page.evaluate(() => document.documentElement.dir);
    const sideBox = await page.locator("#side").boundingBox();
    r.panelOnRight = sideBox ? sideBox.x > 640 : null;
    r.initial = {
      sideShown: await vis(page, "#side"),
      hideShown: await vis(page, "#side-hide"),
      showShown: await vis(page, "#side-show"),
    };

    // Hide with the keyboard: focus the fold button, press Enter.
    await page.locator("#side-hide").focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    r.afterHide = {
      sideShown: await vis(page, "#side"),
      hideShown: await vis(page, "#side-hide"),
      showShown: await vis(page, "#side-show"),
      focus: await focused(page),
      focusIsShow: (await focused(page)).includes("side-show"),
      tabsFromShow: await tabSeq(page, 8),
    };
    await page.screenshot({ path: resolve(out, `${lang}-hidden.png`) });

    // Show again: the show button has focus, Enter brings the panel back.
    await page.locator("#side-show").focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    r.afterShow = {
      sideShown: await vis(page, "#side"),
      hideShown: await vis(page, "#side-hide"),
      showShown: await vis(page, "#side-show"),
      focus: await focused(page),
      focusIsHide: (await focused(page)).includes("side-hide"),
      tabsFromHide: await tabSeq(page, 8),
    };

    // Hide once more and reload: the choice is kept on the device.
    await page.locator("#side-hide").click();
    await page.waitForTimeout(200);
    await page.goto(`${GAME}?lang=${lang}&music=off&seed=3`);
    const err2 = await waitReady(page);
    if (err2) { r.reloadFailed = err2; report[lang] = r; await context.close(); continue; }
    await begin(page);
    r.afterReload = {
      sideShown: await vis(page, "#side"),
      showShown: await vis(page, "#side-show"),
      focus: await focused(page),
    };
    // And it can be brought back after the reload.
    await page.locator("#side-show").click();
    await page.waitForTimeout(300);
    r.afterReloadShow = { sideShown: await vis(page, "#side"), focus: await focused(page) };
    r.consoleErrors = errors;
    report[lang] = r;
    await context.close();
  }
} finally {
  await browser.close();
  await closeHost();
}
writeFileSync(resolve(out, "fold.json"), `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify(report, null, 1));
