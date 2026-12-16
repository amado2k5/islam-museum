// Shared pieces for the browser tests.
import { expect } from "@playwright/test";

export const COURSE = "/en/grades/6/islamic-studies/";
export const LESSON1 = `${COURSE}the-missing-box/`;

/** Open a page and wait until the school's script has finished setting it up. */
export async function open(page, path) {
  const res = await page.goto(path);
  await page.locator("html[data-ready]").waitFor({ state: "attached" });
  return res;
}

/**
 * From a school-wide page to the first course, however many courses there are: a school with several
 * shows a card for each, and a school with one has its own links on the page already.
 */
export async function intoCourse(page) {
  const card = page.locator(`main .course-list a[href="${COURSE}"]`);
  if (await card.count()) await card.click();
}

/** Everything the page asked the network for, so a test can prove nothing left this origin. */
export function watchNetwork(page) {
  const seen = [];
  page.on("request", (r) => seen.push({ url: r.url(), method: r.method(), body: r.postData() }));
  return seen;
}

export const storageOf = (page) => page.evaluate(() => ({
  local: Object.fromEntries(Object.entries(localStorage)),
  session: Object.fromEntries(Object.entries(sessionStorage)),
  cookie: document.cookie,
}));

/** The page fits its viewport: no sideways scrolling at any width the school supports. */
export async function expectNoSidewaysScroll(page) {
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll, `page is ${scroll}px wide in a ${client}px window`).toBeLessThanOrEqual(client + 1);
}

/** Answer the choice question in the current step by its option id, using the mouse. */
export async function choose(step, optionId) {
  const form = step.locator(".act-form").first();
  await form.locator(`.opt[data-opt="${optionId}"] input`).check();
  await form.getByRole("button", { name: "Check my answer" }).click();
  return form.locator(":scope > .act-out");
}

export const currentStep = (page) => page.locator(".step.is-current");

/** Jump to a step the way a link to it would, whatever the layout shows. */
export async function goStep(page, id) {
  await page.evaluate((h) => { location.hash = h; }, id);
  await expect(page.locator(".step.is-current")).toHaveAttribute("id", id);
}
