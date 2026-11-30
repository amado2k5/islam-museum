// Checks Granada's opening card (founder, 29 November 2026): a new game asks for its graphics and its difficulty before
// it starts, High and Easy chosen at first; the choice changes the valley (Hard starts with less money than Easy);
// once started both are fixed, the top bar has no quality menu, and a reloaded game shows them as fixed.
// Local host only; a visible Chrome. Usage: npx tsx --tsconfig tsconfig.json tools/granada-setup.ts
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const served = await serveWorkspace();
const problems: string[] = [];
const browser = await chromium.launch({ channel: "chrome", headless: false });
try {
  const page = await browser.newContext({ viewport: { width: 1440, height: 900 } }).then((c) => c.newPage());
  const open = async (extra: string) => {
    await page.goto(`${served.base}/games/granada/index.html?lang=en&music=off&seed=7${extra}`);
    await page.waitForFunction("window.__GR__ && window.__GR__.ready", undefined, { timeout: 60_000 });
  };
  const treasury = () => page.evaluate("window.__GR__.state().economy.treasury.available") as Promise<number>;

  await open("&fresh=1");
  if (!(await page.locator("#setup").isVisible())) problems.push("a new game does not ask for its settings");
  if ((await page.locator("#setup-graphics input[value=high]").isChecked()) !== true) problems.push("High is not chosen at first");
  if ((await page.locator("#setup-difficulty input[value=easy]").isChecked()) !== true) problems.push("Easy is not chosen at first");
  if ((await page.locator("#quality").count()) !== 0) problems.push("the top bar still has a quality menu");
  await page.locator("#brief-start").click();
  const easyMoney = await treasury();
  if ((await page.evaluate("window.__GR__.difficulty()")) !== "easy") problems.push("the game did not start at easy");

  await open("&fresh=1");
  await page.locator("#setup-difficulty input[value=hard]").check();
  await page.locator("#brief-start").click();
  const hardMoney = await treasury();
  if ((await page.evaluate("window.__GR__.difficulty()")) !== "hard") problems.push("choosing Hard did not take");
  if (!(hardMoney < easyMoney)) problems.push(`Hard did not start with less money than Easy: ${hardMoney} against ${easyMoney}`);

  // A reload resumes the game: the card says what the settings are, and offers no choice.
  await open("");
  if ((await page.locator("#setup").count()) !== 0) problems.push("a game in progress offers its settings again");
  const fixed = (await page.locator("#setup-fixed").textContent()) ?? "";
  if (!/Hard/.test(fixed) || !/High/.test(fixed)) problems.push(`the card does not say the game's settings: "${fixed}"`);
  if ((await page.evaluate("window.__GR__.difficulty()")) !== "hard") problems.push("the difficulty did not stay with the game");
} finally {
  await browser.close();
  await served.close();
}
console.log(problems.length ? `Problems:\n${problems.join("\n")}` : "The opening card asks before the game, and the settings stay fixed.");
if (problems.length) process.exit(1);
