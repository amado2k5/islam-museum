// A learner's whole first lesson: found from the home page, done with the keyboard alone, with
// useful feedback on a wrong answer, and with nothing saved or sent unless they ask.
import { test, expect } from "@playwright/test";
import { open, LESSON1, COURSE, intoCourse, choose, currentStep, goStep, storageOf, watchNetwork } from "./support.mjs";

/** Press Tab until `target` has focus: proves the control is in the tab order, in a sensible place. */
async function tabTo(page, target, max = 150) {
  for (let i = 0; i < max; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Tab never reached ${target}`);
}

/** Choose a radio option with Tab, arrows and Space only, then press the form's button with Enter. */
async function answerByKeyboard(page, form, value) {
  const radios = form.locator(':scope > fieldset input[type="radio"]');
  await tabTo(page, radios.first());
  const n = await radios.count();
  for (let i = 0; i < n + 1; i++) {
    if (await form.locator(`:scope > fieldset input[value="${value}"]`).isChecked()) break;
    await page.keyboard.press(i === 0 && (await radios.first().getAttribute("value")) === value ? "Space" : "ArrowDown");
  }
  await expect(form.locator(`:scope > fieldset input[value="${value}"]`)).toBeChecked();
  await tabTo(page, form.locator(':scope > .act-btns button[type="submit"]'));
  await page.keyboard.press("Enter");
  return form.locator(":scope > .act-out");
}

async function nextByKeyboard(page) {
  const next = currentStep(page).locator(".step-go .btn-main");
  await tabTo(page, next);
  await page.keyboard.press("Enter");
}

test("the home page leads to the first lesson in one action", async ({ page }) => {
  await open(page, "/en/");
  await expect(page.locator("h1")).toHaveCount(1);
  // With several courses the home page offers the courses first: one more action.
  await intoCourse(page);
  await page.getByRole("link", { name: /Start the first case/ }).click();
  await expect(page).toHaveURL(new RegExp(`${LESSON1}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The missing box");
  await expect(currentStep(page)).toHaveAttribute("id", "step-open");
});

test("the whole lesson can be done with the keyboard alone", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "the keyboard journey is checked on the desktop layout");
  test.setTimeout(90_000);
  await open(page, LESSON1);
  const step = (id) => page.locator(`#step-${id}`);
  const act = (id) => page.locator(`#is-g06-u1-l1-${id}`);

  // Step 1: look at the clues, then make a first guess. A first guess is never marked wrong.
  const clue = step("open").locator(".act-inspect details summary").first();
  await tabTo(page, clue);
  await page.keyboard.press("Enter");
  await expect(step("open").locator(".act-inspect details").first()).toHaveAttribute("open", "");
  let out = await answerByKeyboard(page, act("predict").locator(".act-form").first(), "gone");
  await expect(out).toContainText("That is what the photo shows");
  await nextByKeyboard(page);

  // Step 2 is reading. Focus has moved to the new step's heading, so a screen reader starts in the right place.
  await expect(currentStep(page)).toHaveAttribute("id", "step-read");
  await expect(step("read").locator("h2")).toBeFocused();
  await expect(step("read").locator(".ar.quran").first()).toHaveAttribute("lang", "ar");
  await nextByKeyboard(page);

  // Step 3: a case with branches. Opening one shows what happens next.
  await expect(currentStep(page)).toHaveAttribute("id", "step-choose");
  const ask = act("case").locator('.branch[data-branch="ask"] summary').first();
  await tabTo(page, ask);
  await page.keyboard.press("Enter");
  await expect(act("case").locator('.branch[data-branch="ask"] .outcome')).toBeVisible();
  await nextByKeyboard(page);

  // Step 4: two guided questions.
  await expect(currentStep(page)).toHaveAttribute("id", "step-repair");
  out = await answerByKeyboard(page, act("why-correct").locator(".act-form").first(), "stops");
  await expect(out).toHaveAttribute("data-state", "right");
  out = await answerByKeyboard(page, act("limit").locator(".act-form").first(), "no");
  await expect(out).toHaveAttribute("data-state", "right");
  await nextByKeyboard(page);

  // Step 5: the independent task, its reason, and the same idea in a changed situation.
  await expect(currentStep(page)).toHaveAttribute("id", "step-transfer");
  out = await answerByKeyboard(page, act("transfer").locator('.act-form[data-stage="main"]'), "official");
  await expect(out).toHaveAttribute("data-state", "right");
  out = await answerByKeyboard(page, act("transfer").locator('.act-form[data-stage="reason"]'), "date");
  await expect(out).toHaveAttribute("data-state", "right");
  // Right first time, so the changed version is offered, not pushed. Open it and do it too.
  await expect(act("transfer").locator(".act-retry")).not.toHaveAttribute("open", "");
  await tabTo(page, act("transfer").locator(".act-retry > summary"));
  await page.keyboard.press("Enter");
  out = await answerByKeyboard(page, act("transfer").locator('.act-form[data-stage="retry"]'), "letter");
  await expect(out).toHaveAttribute("data-state", "right");
  await nextByKeyboard(page);

  // The end: an honest note about how the last task went, and a question, not an assumption, about saving.
  await expect(currentStep(page)).toHaveAttribute("id", "finish");
  await expect(page.locator("[data-evidence-note]")).toContainText("on your own");
  await expect(page.locator("[data-memory-ask]")).toContainText("remember your place");
  expect(await storageOf(page)).toEqual({ local: {}, session: {}, cookie: "" });
});

test("a wrong answer gets a reason and another go, never a red cross", async ({ page }) => {
  await open(page, LESSON1);
  const step = page.locator("#step-open");
  let out = await choose(step, "stolen");
  await expect(out).toHaveAttribute("data-state", "try");
  await expect(out.locator(".verdict")).toHaveText("Not yet.");
  await expect(out).toContainText("cannot show what happened before it was taken");
  await expect(out).toHaveAttribute("role", "status");
  // The same question is still open, and the right answer now gets its own explanation.
  out = await choose(step, "gone");
  await expect(out).toHaveAttribute("data-state", "right");
  await expect(out).toContainText("all the photo shows");
});

test("\"I am not sure yet\" is answered with help, not with a mark", async ({ page }) => {
  await open(page, LESSON1);
  const step = page.locator("#step-open");
  const out = await choose(step, "unsure");
  await expect(out).toHaveAttribute("data-state", "note");
  await expect(step.locator(".act-form").first().locator("details.hint")).toHaveAttribute("open", "");
});

test("help is always there: a hint and the worked answer", async ({ page }) => {
  await open(page, LESSON1);
  const form = page.locator("#is-g06-u1-l1-predict .act-form").first();
  await form.locator("details.hint summary").click();
  await expect(form.locator("details.hint p")).toBeVisible();
  await form.locator("details.answer summary").click();
  await expect(form.locator("details.answer .model")).toContainText("The box isn’t on the table.");
});

test("a link can open a lesson at any step, and nothing is locked", async ({ page }) => {
  await open(page, `${LESSON1}#step-transfer`);
  await expect(currentStep(page)).toHaveAttribute("id", "step-transfer");
  await goStep(page, "step-open");
  await expect(currentStep(page)).toHaveAttribute("id", "step-open");
  // A later lesson opens without the earlier ones having been done.
  await open(page, `${COURSE}the-lost-afternoon/`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The lost afternoon");
});

test("using the school sends nothing anywhere and saves nothing unasked", async ({ page, baseURL }) => {
  const seen = watchNetwork(page);
  await open(page, "/en/");
  await open(page, LESSON1);
  await choose(page.locator("#step-open"), "stolen");
  await choose(page.locator("#step-open"), "gone");
  await goStep(page, "finish");
  await expect(currentStep(page)).toHaveAttribute("id", "finish");
  await open(page, "/en/my-work/");
  await open(page, "/en/practice/");
  for (const r of seen) {
    expect(r.url.startsWith(baseURL), `request left the school: ${r.url}`).toBe(true);
    expect(r.method, `${r.method} ${r.url}`).toBe("GET");
    expect(r.body).toBeNull();
    expect(new URL(r.url).search, `query string on ${r.url}`).toBe("");
  }
  expect(await storageOf(page)).toEqual({ local: {}, session: {}, cookie: "" });
  expect(await page.context().cookies()).toEqual([]);
});

test("\"use without saving\" keeps the place for this tab only", async ({ page }) => {
  await open(page, `${LESSON1}#step-transfer`);
  const act = page.locator("#is-g06-u1-l1-transfer");
  await act.locator('.act-form[data-stage="main"] .opt[data-opt="official"] input').check();
  await act.locator('.act-form[data-stage="main"] button[type="submit"]').click();
  // The goal counts as met only when the reason is right too: a lucky guess is not evidence.
  await act.locator('.act-form[data-stage="reason"] .opt[data-opt="date"] input').check();
  await act.locator('.act-form[data-stage="reason"] button[type="submit"]').click();
  await goStep(page, "finish");
  await page.locator("[data-memory-ask]").getByRole("button", { name: "Use without saving" }).click();
  await expect(page.locator("[data-memory-ask]")).toContainText("only while this tab is open");
  const s = await storageOf(page);
  expect(s.local).toEqual({});
  expect(s.cookie).toBe("");
  const kept = JSON.parse(s.session["school.v1"]);
  expect(kept.v).toBe(1);
  // What is kept is small and holds no answers: only that the goal was met unaided, and where.
  expect(JSON.stringify(kept)).not.toMatch(/official|notice|teacher/);
  expect(kept.out["is-g06.u1.o1"].c[0][0]).toBe("is-g06.u1.l1.transfer");
});

test("\"remember on this browser\" is a choice, shown again in My work, and can be cleared", async ({ page }) => {
  await open(page, `${LESSON1}#finish`);
  await page.locator("[data-memory-ask]").getByRole("button", { name: "Remember on this browser" }).click();
  await expect(page.locator("[data-memory-ask]")).toContainText("Other people who use this browser may see it");
  let s = await storageOf(page);
  expect(JSON.parse(s.local["school.v1"]).keep).toBe(true);
  await open(page, "/en/my-work/");
  await expect(page.locator("[data-memory-state]")).toContainText("remembering your place");
  await expect(page.locator('[data-memory-set="local"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("[data-memory-clear]").click();
  await page.getByRole("button", { name: "Yes, clear everything" }).click();
  await expect(page.locator("[data-memory-state]")).toContainText("remembers nothing");
  s = await storageOf(page);
  expect(s).toEqual({ local: {}, session: {}, cookie: "" });
});

test.describe("without scripts", () => {
  test.use({ javaScriptEnabled: false });

  test("every step, every answer and every explanation can still be read", async ({ page }) => {
    await page.goto(LESSON1);
    for (const id of ["open", "read", "choose", "repair", "transfer"]) await expect(page.locator(`#step-${id}`)).toBeVisible();
    // Buttons that need a script are not shown; the feedback for each option can be opened instead.
    await expect(page.locator(".act-btns").first()).toBeHidden();
    const option = page.locator('#is-g06-u1-l1-predict .opt[data-opt="stolen"]');
    await option.locator("details.fb summary").click();
    await expect(option.locator(".fb-t")).toContainText("cannot show what happened before it was taken");
    await page.locator("#is-g06-u1-l1-predict details.answer summary").first().click();
    await expect(page.locator("#is-g06-u1-l1-predict details.answer .model").first()).toBeVisible();
    await expect(page.locator("#step-read .ar.quran").first()).toBeVisible();
  });

  test("the course can be walked from page to page", async ({ page }) => {
    await page.goto("/en/");
    const all = page.getByRole("link", { name: /See all \d+ units?/ });
    if (await all.count()) await all.click(); else await intoCourse(page);
    await expect(page).toHaveURL(new RegExp(`${COURSE}$`));
    await page.getByRole("link", { name: /What makes words helpful\?/ }).first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("The nickname");
    await page.goto("/en/my-work/");
    // Playwright's own text matching skips <noscript>, so the element's text is read directly.
    expect(await page.locator("main noscript").first().evaluate((el) => el.textContent)).toContain("Without scripts nothing is ever saved");
  });
});
