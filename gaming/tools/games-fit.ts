// Checks that every game fits the browser, in a window and in full screen: no button, heading, text, field or menu
// lying under another panel where it cannot be seen or pressed, and none
// cut off by the edge of the screen or of a panel, and no text truncated. A part that a panel scrolls to, or that the
// page scrolls to downward, is reachable and passes; one hidden past a clipped edge, or past the right of the page,
// fails. It looks at each game's first screen, then opens its menus (settings, help, pause, journal...) one at a time.
// Local host only; a visible Chrome, since some games refuse a headless one.
// Usage: npx tsx --tsconfig tsconfig.json tools/games-fit.ts [game ...]   (OUT=<folder> keeps a screenshot of each fault)
import { chromium, type Page } from "playwright-core";
import { leaveOpening } from "./hudhud-opening";
import { serveWorkspace } from "./serve";

const ALL = ["atlas", "five-questions", "golden-age", "granada", "hudhud", "kalima", "lamp", "lantern", "thread"];
const games = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
// Screens of common laptops and desktops. In a window the browser's own bar takes about 110 px of the height.
const SCREENS: [number, number][] = process.env.SIZES ? JSON.parse(process.env.SIZES) : [[1280, 800], [1440, 900], [1512, 982], [1920, 1080]];
const CHROME = 110;
// The words on the buttons that open a game's menus and panels, in English.
const MENU = /^(settings|help|pause|menu|options|about|how to play|journal|ledger|the ledger|credits|keys|controls|music.*|the atlas.*)$/i;

/** Lists what is cut off on the page as it is now. A string, so that the page runs it as written. */
const FIND_CUT = `(() => {
  const out = [];
  const vw = document.documentElement.clientWidth, vh = innerHeight;
  const sel = "button, a[href], h1, h2, h3, h4, p, li, label, select, input, textarea, summary, th, td, [role=tab], [role=button], dialog";
  const shown = (e) => { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const name = (e) => (e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\\s+/).slice(0, 2).join(".") : "") + " \\"" + (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().replace(/\\s+/g, " ").slice(0, 40) + "\\"");
  const pageScrollsY = document.scrollingElement.scrollHeight > vh + 1 && getComputedStyle(document.scrollingElement).overflowY !== "hidden" && getComputedStyle(document.body).overflowY !== "hidden";
  const fs = document.fullscreenElement === document.documentElement ? null : document.fullscreenElement;
  // A sheet or modal dialog over the whole screen: only what is in it is on the screen; the page under it is put away.
  let over = document.querySelector("dialog:modal");
  if (!over) for (let a = document.elementFromPoint(vw / 2, vh / 2); a && a !== document.body; a = a.parentElement) {
    const s = getComputedStyle(a), r = a.getBoundingClientRect();
    if (s.position === "fixed" && r.width >= vw * 0.9 && r.height >= vh * 0.9) over = a;
  }
  for (const e of (over ?? document).querySelectorAll(sel)) {
    if (!shown(e) || e.closest("[hidden], [aria-hidden=true], [inert]")) continue;
    // A skip link and text for screen readers are off the screen on purpose until they are needed.
    if (e.closest(".skip, .visually-hidden, .sr-only")) continue;
    // What is inside a closed disclosure is not shown, whatever its computed style says.
    const det = e.parentElement && e.parentElement.closest("details"); if (det && !det.open && !e.closest("summary")) continue;
    // A dialog that is not open, and anything in one, is not on the screen.
    const dlg = e.closest("dialog"); if (dlg && !dlg.open) continue;
    const r = e.getBoundingClientRect();
    let reachable = false, cut = "";
    for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.display === "contents") continue;
      const clipX = s.overflowX !== "visible", clipY = s.overflowY !== "visible";
      if (!clipX && !clipY) continue;
      const ar = a.getBoundingClientRect();
      const outX = r.left < ar.left - 1 || r.right > ar.right + 1, outY = r.top < ar.top - 1 || r.bottom > ar.bottom + 1;
      const scrollsX = /auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1, scrollsY = /auto|scroll/.test(s.overflowY) && a.scrollHeight > a.clientHeight + 1;
      if ((outX && clipX && !scrollsX) || (outY && clipY && !scrollsY)) { if (a === document.body && pageScrollsY && !outX) { reachable = true; break; } cut = "clipped by " + name(a).split(" ")[0]; break; }
      if ((outX && scrollsX) || (outY && scrollsY)) { reachable = true; break; }
      if (a === fs) break;
    }
    if (!cut && !reachable) {
      if (r.right > vw + 1 || r.left < -1) cut = "past the side of the screen";
      else if (r.top < -1 && !pageScrollsY) cut = "above the screen";
      else if (r.bottom > vh + 1 && !(pageScrollsY && !fs)) cut = "below the screen";
      else if (r.bottom > vh + 1 && fs && fs.scrollHeight <= fs.clientHeight + 1) cut = "below the screen";
    }
    // Text cut short inside its own box.
    const s = getComputedStyle(e);
    if (!cut && e.children.length === 0 && s.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1) cut = "text truncated";
    if (!cut && s.webkitLineClamp && s.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 1) cut = "text truncated";
    // A control must be the topmost thing at its own middle, so it can be seen and pressed: not lying under a panel.
    // One whose middle is scrolled out of its panel is reached by scrolling, and is left alone here.
    if (!cut && e.matches("button, a[href], select, input, textarea, summary, [role=tab], [role=button]") && !e.disabled) {
      const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      let inView = cx >= 0 && cx < vw && cy >= 0 && cy < vh;
      for (let a = e.parentElement; inView && a && a !== document.documentElement; a = a.parentElement) {
        const s2 = getComputedStyle(a);
        if (s2.display === "contents" || (s2.overflowX === "visible" && s2.overflowY === "visible")) continue;
        const ar = a.getBoundingClientRect();
        if (cx < ar.left || cx > ar.right || cy < ar.top || cy > ar.bottom) inView = false;
      }
      const hit = inView ? document.elementFromPoint(cx, cy) : null;
      // A link that wraps onto two lines has its middle between the lines, on the paragraph around it: that is not a cover.
      if (hit && hit !== e && !e.contains(hit) && !hit.contains(e) && !hit.closest(".toast, .toasts")) cut = "covered by " + name(hit);
    }
    if (cut) out.push(name(e) + ": " + cut + " [" + [r.left, r.top, r.right, r.bottom].map(Math.round).join(",") + " in " + vw + "x" + vh + "]");
  }
  // The page itself must not run off to the side.
  if (document.scrollingElement.scrollWidth > vw + 1 && getComputedStyle(document.scrollingElement).overflowX !== "hidden") out.push("the page scrolls sideways: " + document.scrollingElement.scrollWidth + " wide in " + vw);
  return [...new Set(out)];
})()`;

const served = await serveWorkspace();
const faults: string[] = [];
let looked = 0;
try {
  for (const game of games) {
    for (const [w, h] of SCREENS) {
      for (const full of [false, true]) {
        const vh = full ? h : h - CHROME;
        const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--force-device-scale-factor=1"] });
        const page = await browser.newContext({ viewport: { width: w, height: vh }, screen: { width: w, height: h } }).then((c) => c.newPage());
        const where = `${game} ${w}x${h} ${full ? "full screen" : "window"}`;
        const look = async (what: string): Promise<void> => {
          await page.waitForTimeout(700);
          const cut = (await page.evaluate(FIND_CUT)) as string[];
          looked++;
          for (const c of cut) faults.push(`${where}, ${what}: ${c}`);
          if (cut.length && process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/${game}-${w}x${h}-${full ? "full" : "win"}-${what.replace(/\W+/g, "-")}.png` });
          console.log(`${where}, ${what}: ${cut.length ? `${cut.length} cut` : "fits"}`);
        };
        try {
          await page.goto(`${served.base}/games/${game}/index.html?lang=en&music=off&fresh=1`);
          await page.waitForLoadState("networkidle").catch(() => undefined);
          await page.waitForTimeout(2500);
          if (full) {
            // Full screen as a player enters it: a real click on a button that asks for it.
            await page.bringToFront();
            await page.evaluate(`(() => { const b = document.createElement("button"); b.id = "zz-fit-full"; b.textContent = "x"; b.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647"; b.onclick = () => { b.remove(); document.documentElement.requestFullscreen(); }; (document.querySelector("dialog:modal") ?? document.body).append(b); })()`);
            await page.click("#zz-fit-full");
            await page.waitForFunction("!!document.fullscreenElement", undefined, { timeout: 5000 }).catch(() => faults.push(`${where}: could not enter full screen`));
          }
          await look("first screen");
          // The screens behind the first one: a dialog that opens the game is closed as a player closes it, then each
          // part of the game's tabs is opened, and each game's own other views.
          if (await page.evaluate("!!document.querySelector('dialog:modal')")) {
            await page.keyboard.press("Escape");
            await page.waitForTimeout(400);
            await look("the game, its opening dialog closed");
          }
          const tabs = await page.locator("[role=tab]:visible").count();
          for (let i = 0; i < Math.min(tabs, 8); i++) {
            const tab = page.locator("[role=tab]:visible").nth(i);
            const label = ((await tab.textContent()) ?? "").trim().replace(/\s+/g, " ").slice(0, 30);
            await tab.click({ timeout: 3000 }).catch(() => undefined);
            await look(`tab "${label}"`);
          }
          if (game === "granada") {
            for (const [id, what] of [["#view-plan", "the plan"], ["#view-3d", "the 3D valley"]] as const) {
              if (await page.locator(`${id}:visible`).count()) { await page.locator(id).click().catch(() => undefined); await page.waitForTimeout(1500); await look(what); }
            }
            if (await page.locator("#view-photo:visible").count()) {
              await page.locator("#view-photo").click().catch(() => undefined);
              await look("Photo Mode");
              await page.keyboard.press("Escape");
              await page.waitForTimeout(400);
            }
          }
          if (game === "hudhud") {
            const starts: Array<[string, string | null]> = [
              ["workshop", null],
              ["jazari", "startJazari"],
              ["tusi", "startTusi"],
              ["khwarizmi", "startKhwarizmi"],
              ["kindi", "startKindi"],
              ["idrisi", "startIdrisi"],
              ["razi", "startRazi"],
              ["karima", "startKarima"],
              ["battuta", "startBattuta"],
              ["coffee", "startCoffeeRoom"],
              ["jahiz", "startSortRoom"],
              ["alhambra", "startAlhambra"],
              ["samarkand", "startSamarkand"],
            ];
            for (const [room, starter] of starts) {
              await page.goto(`${served.base}/games/hudhud/index.html?lang=en&music=off&fresh=1`);
              await page.waitForFunction("window.__HH__ && (window.__HH__.ready || window.__HH__.error || window.__HH__.unsupported)", undefined, { timeout: 30000 });
              // A window smaller than the game needs (1280 by 800 of page) gets the game's own "too small" page, as
              // designed: there is no room to open, and that page was looked at as the first screen.
              if (await page.evaluate("!!(window.__HH__ && window.__HH__.unsupported)")) {
                console.log(`${where}: the page is smaller than the game needs; it says so, and no room opens`);
                break;
              }
              await leaveOpening(page);
              if (starter) {
                await page.waitForFunction((name) => typeof (window as any).__HH__?.[name] === "function", starter, { timeout: 30000 });
                await page.evaluate((name) => (window as any).__HH__[name](), starter);
              }
              else await page.locator(".hub button.primary").click().catch(() => undefined);
              await page.waitForTimeout(1200);
              await look(`room "${room}"`);
              if (full) {
                if (!(await page.evaluate("!!document.fullscreenElement"))) {
                  await page.evaluate(`document.documentElement.requestFullscreen()`).catch(() => undefined);
                  await page.waitForTimeout(300);
                }
              }
            }
          }
          // Each menu in turn: open it, look, close it with Escape (and once more if it is still open).
          const names = await page.locator("button:visible").evaluateAll((bs) => bs.map((b) => (b.textContent ?? "").trim().replace(/\s+/g, " ")));
          for (const label of [...new Set(names)].filter((n) => MENU.test(n)).slice(0, 8)) {
            const btn = page.locator("button:visible", { hasText: label }).first();
            if (!(await btn.isEnabled().catch(() => false))) continue;
            await btn.click({ timeout: 3000 }).catch(() => undefined);
            await look(`menu "${label}"`);
            await page.keyboard.press("Escape");
            await page.waitForTimeout(250);
            if (full && !(await page.evaluate("!!document.fullscreenElement"))) {
              // Escape also leaves full screen in some browsers: go back in for the next menu.
              await page.evaluate(`(() => { const b = document.createElement("button"); b.id = "zz-fit-full"; b.textContent = "x"; b.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647"; b.onclick = () => { b.remove(); document.documentElement.requestFullscreen(); }; (document.querySelector("dialog:modal") ?? document.body).append(b); })()`);
              await page.click("#zz-fit-full").catch(() => undefined);
            }
          }
        } catch (e) {
          faults.push(`${where}: the check could not run: ${String(e).split("\n")[0]}`);
        }
        await browser.close();
      }
    }
  }
} finally {
  await served.close();
}
console.log(`\n${looked} screens looked at.`);
if (faults.length) {
  console.log(`${faults.length} things cut off or covered:\n${faults.join("\n")}`);
  process.exit(1);
}
console.log("Every game fits, in a window and in full screen, and nothing is covered.");
