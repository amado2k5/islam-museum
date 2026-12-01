// The Golden Age's words in all seven languages and its accessibility in three: at 1280×800 every language's
// toolbar and panels (city, ledger, research, help) are screened for text that overflows or is cut off, and
// English, Arabic and Urdu get the machine accessibility scan hudhud-a11y.ts gives Hudhud — semantic roles and
// names, focus order, sheet focus containment, measured contrast and pointer targets under 44 px. A machine scan,
// not WCAG conformance and not a screen-reader test.
// Local release host only; UAT and production are refused.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-langs.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { localBase } from "./local-host";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-langs.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const { base, close: closeHost } = await localBase(undefined);
const GAME = `${base}/golden-age/`;
const LANGS = ["ar", "en", "es", "fr", "id", "tr", "ur"];
const A11Y_LANGS = ["en", "ar", "ur"];

/** Lists what is cut off on the page as it is now — the same check tools/games-fit.ts runs. */
const FIND_CUT = `(() => {
  const out = [];
  const vw = document.documentElement.clientWidth, vh = innerHeight;
  const sel = "button, a[href], h1, h2, h3, h4, p, li, label, select, input, textarea, summary, th, td, [role=tab], [role=button], dialog";
  const shown = (e) => { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const name = (e) => (e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\\s+/).slice(0, 2).join(".") : "") + " \\"" + (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().replace(/\\s+/g, " ").slice(0, 40) + "\\"");
  const pageScrollsY = document.scrollingElement.scrollHeight > vh + 1 && getComputedStyle(document.scrollingElement).overflowY !== "hidden" && getComputedStyle(document.body).overflowY !== "hidden";
  const fs = document.fullscreenElement === document.documentElement ? null : document.fullscreenElement;
  let over = document.querySelector("dialog:modal");
  if (!over) for (let a = document.elementFromPoint(vw / 2, vh / 2); a && a !== document.body; a = a.parentElement) {
    const s = getComputedStyle(a), r = a.getBoundingClientRect();
    if (s.position === "fixed" && r.width >= vw * 0.9 && r.height >= vh * 0.9) over = a;
  }
  for (const e of (over ?? document).querySelectorAll(sel)) {
    if (!shown(e) || e.closest("[hidden], [aria-hidden=true], [inert]")) continue;
    if (e.closest(".skip, .visually-hidden, .sr-only")) continue;
    const det = e.parentElement && e.parentElement.closest("details"); if (det && !det.open && !e.closest("summary")) continue;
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
    const s = getComputedStyle(e);
    if (!cut && e.children.length === 0 && s.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1) cut = "text truncated";
    if (!cut && s.webkitLineClamp && s.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 1) cut = "text truncated";
    if (!cut && s.webkitLineClamp && s.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 1) cut = "text truncated";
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
      if (hit && hit !== e && !e.contains(hit) && !hit.contains(e) && !hit.closest(".toast, .toasts")) cut = "covered by " + name(hit);
    }
    if (cut) out.push(name(e) + ": " + cut + " [" + [r.left, r.top, r.right, r.bottom].map(Math.round).join(",") + " in " + vw + "x" + vh + "]");
  }
  if (document.scrollingElement.scrollWidth > vw + 1 && getComputedStyle(document.scrollingElement).overflowX !== "hidden") out.push("the page scrolls sideways: " + document.scrollingElement.scrollWidth + " wide in " + vw);
  return [...new Set(out)];
})()`;

/** The accessibility scan hudhud-a11y.ts runs, unchanged: roles, names, focus order, contrast, small targets. */
const SCAN = `(() => {
  const norm=(s)=>String(s||'').replace(/\\s+/g,' ').trim();
  const visible=(el)=>{const r=el.getBoundingClientRect(),cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'};
  const roleOf=(el)=>el.getAttribute('role')||({BUTTON:'button',A:'link',INPUT:({checkbox:'checkbox',radio:'radio',range:'slider',number:'spinbutton'}[el.type]||'textbox'),SELECT:'combobox',TEXTAREA:'textbox',H1:'heading',H2:'heading',H3:'heading',H4:'heading',DIALOG:'dialog'}[el.tagName]||'generic');
  const nameOf=(el)=>norm(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.getAttribute('title')||('value' in el?el.value:'')||el.textContent).slice(0,120);
  const tabbables=[...document.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(visible);
  const focusOrder=tabbables.map((el,i)=>{const r=el.getBoundingClientRect();return {order:i+1,tag:el.tagName.toLowerCase(),role:roleOf(el),name:nameOf(el),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),tabIndex:el.tabIndex}});
  const small=focusOrder.filter(x=>x.w<44||x.h<44).map(x=>({role:x.role,name:x.name,w:x.w,h:x.h}));
  function rgb(s){const m=String(s).match(/rgba?\\(([^)]+)\\)/);if(!m)return null;const p=m[1].split(',').map(x=>parseFloat(x));return {r:p[0],g:p[1],b:p[2],a:p[3]===undefined?1:p[3]}}
  function over(f,b){const a=f.a+b.a*(1-f.a);return {r:(f.r*f.a+b.r*b.a*(1-f.a))/a,g:(f.g*f.a+b.g*b.a*(1-f.a))/a,b:(f.b*f.a+b.b*b.a*(1-f.a))/a,a}}
  function lum(c){const f=(x)=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)}
  function bg(el){let cur=el,base={r:255,g:255,b:255,a:1};const layers=[];while(cur){const c=rgb(getComputedStyle(cur).backgroundColor);if(c&&c.a>0)layers.push(c);cur=cur.parentElement}let col=base;for(let i=layers.length-1;i>=0;i--)col=over(layers[i],col);return col}
  const contrast=[];for(const el of [...document.querySelectorAll('body *')].filter(x=>visible(x)&&norm(x.childNodes.length?[...x.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(''):''))){const cs=getComputedStyle(el),fg=rgb(cs.color);if(!fg)continue;const b=bg(el),c=over(fg,b),l1=lum(c),l2=lum(b),ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);contrast.push({tag:el.tagName.toLowerCase(),role:roleOf(el),text:norm(el.textContent).slice(0,80),ratio:Math.round(ratio*100)/100,fontSize:parseFloat(cs.fontSize),fontWeight:cs.fontWeight,color:cs.color,background:getComputedStyle(el).backgroundColor})}
  const lowContrast=contrast.filter(x=>x.text&&x.ratio<(parseFloat(x.fontWeight)>=700||x.fontSize>=24?3:4.5)).slice(0,80);
  const ratios=contrast.filter(x=>x.text).map(x=>x.ratio);
  const contrastSummary={measured:ratios.length,minRatio:ratios.length?Math.min(...ratios):null,maxRatio:ratios.length?Math.max(...ratios):null,belowNormalText4_5:lowContrast.length,method:'computed foreground colour composited over ancestor CSS backgrounds; canvas, images and gradients behind text are not measured'};
  const semantic=[...document.querySelectorAll('h1,h2,h3,button,a,input,select,textarea,[role]')].filter(visible).slice(0,240).map(el=>({tag:el.tagName.toLowerCase(),role:roleOf(el),name:nameOf(el),ariaLabel:el.getAttribute('aria-label'),text:norm(el.textContent).slice(0,100)}));
  return {title:document.title,lang:document.documentElement.lang,dir:document.documentElement.dir,focusOrder,smallTargets:small,lowContrast,contrastSummary,semantic,counts:{tabbables:tabbables.length,buttons:document.querySelectorAll('button').length,links:document.querySelectorAll('a').length,sheets:document.querySelectorAll('.sheet').length}};
})()`;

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
const cut = async (page: Page) => (await page.evaluate(FIND_CUT)) as string[];
const scan = async (page: Page) => {
  const fn = new Function(`return ${SCAN.slice(0, -2)}`)() as () => Record<string, unknown>;
  return page.evaluate(fn);
};
async function focusTrap(page: Page) {
  const count = await page.locator("dialog.sheet[open], dialog:modal").count();
  if (!count) return { sheetOpen: false, trapped: null, sequence: [] as string[] };
  const sequence: string[] = [];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press("Tab");
    const item = await page.evaluate(() => {
      const a = document.activeElement as HTMLElement | null;
      const inSheet = !!a?.closest("dialog.sheet, dialog:modal");
      return { inside: inSheet, tag: a?.tagName?.toLowerCase() ?? "", text: (a?.textContent || a?.getAttribute("aria-label") || "").trim().slice(0, 60) };
    });
    sequence.push(`${item.inside ? "in" : "OUT"}:${item.tag}:${item.text}`);
  }
  return { sheetOpen: true, trapped: sequence.every((x) => x.startsWith("in:")), sequence };
}

const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1360,890", "--force-device-scale-factor=1"] });
const langReport: Record<string, unknown> = {};
const a11yReport: Record<string, unknown> = {};
try {
  for (const lang of LANGS) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const entry: Record<string, unknown> = {};
    await page.goto(`${GAME}?lang=${lang}&music=off&seed=3`);
    const err = await waitReady(page);
    if (err) { entry.failed = err; langReport[lang] = entry; await context.close(); continue; }
    await begin(page);
    const panels: Array<[string, () => Promise<void>]> = [
      ["toolbar-city", async () => undefined],
      ["ledger", async () => { await page.locator("#tab-ledger").click(); await page.waitForTimeout(300); }],
      ["research", async () => { await page.locator("#tab-research").click(); await page.waitForTimeout(300); }],
      ["help", async () => { await page.locator("#btn-help").click(); await page.waitForTimeout(400); }],
    ];
    for (const [name, open] of panels) {
      if (name !== "toolbar-city") await page.locator("#tab-city").click().catch(() => undefined);
      await open();
      await page.waitForTimeout(300);
      const file = `lang-${lang}-${name}.png`;
      await page.screenshot({ path: resolve(out, file) });
      (entry[name] as Record<string, unknown> | undefined) ?? (entry[name] = {});
      const faults = await cut(page);
      (entry[name] as Record<string, unknown>).cut = faults;
      (entry[name] as Record<string, unknown>).shot = file;
      if (name === "help") await page.keyboard.press("Escape").catch(() => undefined);
    }
    langReport[lang] = entry;
    await context.close();
  }
  for (const lang of A11Y_LANGS) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const states: Record<string, unknown>[] = [];
    await page.goto(`${GAME}?lang=${lang}&music=off&seed=3`);
    const err = await waitReady(page);
    if (err) { a11yReport[lang] = { failed: err }; await context.close(); continue; }
    await begin(page);
    for (const [state, fn] of [
      ["start", async () => undefined],
      ["ledger", async () => { await page.locator("#tab-ledger").click(); await page.waitForTimeout(300); }],
      ["help", async () => { await page.locator("#btn-help").click(); await page.waitForTimeout(400); }],
    ] as Array<[string, () => Promise<void>]>) {
      await fn();
      await page.waitForTimeout(250);
      const file = `a11y-${lang}-${state}.png`;
      await page.screenshot({ path: resolve(out, file) });
      states.push({ state, lang, capture: file, ...(await scan(page)), ...(state === "help" ? { focusTrap: await focusTrap(page) } : {}) });
      if (state === "help") await page.keyboard.press("Escape").catch(() => undefined);
    }
    a11yReport[lang] = states;
    await context.close();
  }
} finally {
  await browser.close();
  await closeHost();
}
writeFileSync(resolve(out, "langs.json"), `${JSON.stringify({ langs: langReport, a11y: a11yReport }, null, 1)}\n`);
const langCuts = Object.fromEntries(Object.entries(langReport).map(([k, v]) => [k, Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, d]) => typeof d === "object" && d !== null).map(([p, d]) => [p, ((d as { cut?: string[] }).cut ?? []).length]))]));
console.log(JSON.stringify({ langs: langCuts, a11y: Object.keys(a11yReport) }, null, 1));
