#!/usr/bin/env node
// Supplemental checks against a built, loopback museum preview. Never a deploy.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { chromium, firefox, webkit } from 'playwright';

const usage = 'node tools/site-audit/browser-regressions.mjs --base http://127.0.0.1:4321 --out /absolute/audit/browser [--browser chromium|firefox|webkit] [--ignore-local-cert true]';
if (process.argv.includes('--help')) { console.log(usage); process.exit(0); }
const args = {};
for (let i = 2; i < process.argv.length; i += 2) {
  if (!process.argv[i].startsWith('--') || process.argv[i + 1] == null) throw Error(usage);
  args[process.argv[i].slice(2)] = process.argv[i + 1];
}
if (!args.base || !args.out) throw Error(usage);
const base = new URL(args.base), out = path.resolve(args.out), engine = args.browser || 'chromium';
if (!['http:', 'https:'].includes(base.protocol) || !['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname) || base.username || base.password || base.pathname !== '/' || base.search || base.hash) throw Error('An explicit loopback preview origin is required');
if (!['chromium', 'firefox', 'webkit'].includes(engine)) throw Error('Unknown browser');
await fs.mkdir(out, { recursive: true });
if ((await fs.readdir(out)).length) throw Error('Use a fresh empty --out directory; previous evidence is never overwritten');
const tmp = await fs.mkdtemp(path.join(out, 'tmp-'));
process.env.TMPDIR = tmp;
const browser = await ({ chromium, firefox, webkit }[engine]).launch(engine === 'chromium' ? { channel: 'chromium' } : {});
const results = [], sha = bytes => createHash('sha256').update(bytes).digest('hex');
const report = { base: base.href, engine, browserVersion: browser.version(), platform: process.platform, started: new Date().toISOString(), harnessSha256: sha(await fs.readFile(fileURLToPath(import.meta.url))), scope: 'Built preview; no CSS, DOM-content or application-listener replacement. Native controls and browser history. Print event listeners observe only. External HTTP requests are blocked and recorded; remote media is outside this audit.', print: engine === 'chromium' ? 'Native browser print lifecycle and printToPDF' : 'Not covered: printToPDF is Chromium-only', results };
async function save(row) {
  row.status = !row.error && row.checks.every(c => c.pass) ? 'PASS' : 'FAIL';
  results.push(row);
  await fs.appendFile(path.join(out, 'cases.ndjson'), JSON.stringify(row) + '\n');
  await fs.writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(row.status, row.name, row.checks.filter(c => !c.pass).map(c => c.name).join(', '));
}
async function test(name, options, run) {
  const row = { name, checks: [], pageErrors: [], badResponses: [], blockedExternal: [], evidence: [] }, pending = [];
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, colorScheme: 'light', reducedMotion: 'no-preference', ignoreHTTPSErrors: args['ignore-local-cert'] === 'true', ...options });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['http:', 'https:'].includes(url.protocol) || url.origin === base.origin) return route.continue();
    row.blockedExternal.push({ url: url.href, resource: route.request().resourceType() });
    return route.abort();
  });
  const page = await context.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', error => row.pageErrors.push(error.message));
  page.on('response', response => {
    if (new URL(response.url()).origin !== base.origin) return;
    const type = response.request().resourceType();
    if (!['document', 'script', 'stylesheet'].includes(type)) return;
    if (response.status() >= 400) row.badResponses.push({ url: response.url(), status: response.status() });
    pending.push(response.body().then(bytes => row.evidence.push({ url: response.url(), status: response.status(), bytes: bytes.length, sha256: sha(bytes), csp: response.headers()['content-security-policy'] || null })).catch(error => row.evidence.push({ url: response.url(), bodyUnavailable: error.message })));
  });
  const check = (name, pass, detail) => row.checks.push({ name, pass, detail });
  const shot = async label => { const file = name + '-' + label + '.png'; await page.screenshot({ path: path.join(out, file) }); (row.screenshots ||= []).push(file); };
  try { await run({ page, context, row, check, shot }); }
  catch (error) { row.error = error.stack; try { await shot('failure'); } catch {} }
  finally {
    await Promise.allSettled(pending);
    check('no_uncaught_page_errors', row.pageErrors.length === 0, row.pageErrors);
    check('required_documents_scripts_styles_available', row.badResponses.length === 0, row.badResponses);
    await context.close();
    await save(row);
  }
}
async function requireBuiltPage(page) {
  if (await page.locator('astro-dev-toolbar, script[src*="/@vite/client"]').count()) throw Error('Development server detected; use built output');
  if (/Not built in a sample build/i.test(await page.title())) throw Error('Sample-stub page reached by the real UI: ' + page.url());
  if (await page.locator('main#main').count() !== 1) throw Error('Missing compiled museum page structure: ' + page.url());
}
async function goto(page, route, enhanced = true) {
  const response = await page.goto(new URL(route, base).href, { waitUntil: 'load', timeout: 60000 });
  if (response.status() !== 200) throw Error('Expected compiled page 200: ' + route + ' got ' + response.status());
  await requireBuiltPage(page);
  await settleScroll(page);
  if (enhanced) await page.locator('[data-page-tools][data-ready="true"]').waitFor({ state: 'attached' });
}
async function settleScroll(page) {
  // Node-side polling also works with JavaScript disabled. Page timers/RAF may
  // be suspended there; do not replace them or assume a fixed scroll duration.
  const deadline = Date.now() + 15000;
  let previous, stable = 0;
  while (Date.now() < deadline) {
    const current = await page.evaluate(() => ({ x: scrollX, y: scrollY, height: document.documentElement.scrollHeight, fonts: document.fonts.status }));
    stable = previous && Math.abs(previous.x-current.x) <= .5 && Math.abs(previous.y-current.y) <= .5 && previous.height === current.height && current.fonts === 'loaded' ? stable+1 : 0;
    if (stable >= 3) return;
    previous = current;
    await page.waitForTimeout(100);
  }
  throw Error('Native scroll and font layout did not settle within 15 seconds');
}
async function openNavigation(page) {
  const button = page.locator('#menu-btn');
  if (await button.isVisible() && await button.getAttribute('aria-expanded') !== 'true') await button.click();
}
async function closeNavigation(page) {
  const button = page.locator('#menu-btn');
  if (await button.isVisible() && await button.getAttribute('aria-expanded') === 'true') await page.keyboard.press('Escape');
}
async function appearance(page, theme) {
  await openNavigation(page);
  const preferences = page.locator('#a11y-prefs');
  if (!await preferences.evaluate(e => e.open)) await preferences.locator('summary').click();
  await page.locator('[data-appearance]').selectOption(theme);
  await page.waitForFunction(theme => document.documentElement.dataset.theme === (theme === 'dark' ? 'dark' : 'light') && (theme !== 'white' || document.documentElement.dataset.surface === 'white'), theme);
  await page.keyboard.press('Escape'); await closeNavigation(page);
}
// Escape closes the active disclosure before the containing menu. No native
// select popup is opened: focus stays on the real closed select/control.
async function checkCompactDisclosureEscape(page, theme, check, openNavigation) {
  const menuButton = page.locator('#menu-btn');
  for (const { name, selector, control } of [
    { name: 'accessibility', selector: '#a11y-prefs', control: '[data-appearance]' },
    { name: 'language', selector: '.language-menu', control: 'a[hreflang]' },
  ]) {
    await openNavigation(page);
    const disclosure = page.locator(selector), summary = disclosure.locator('summary');
    if (await disclosure.evaluate(e => e.open)) throw Error(name + ' disclosure unexpectedly open before the keyboard contract');
    await summary.scrollIntoViewIfNeeded(); await summary.focus(); await page.keyboard.press('Enter');
    await page.waitForFunction(selector => document.querySelector(selector)?.open, selector);
    const childControl = disclosure.locator(control).first(); await childControl.focus();
    check(name + '_keyboard_focus_enters_child_control', await childControl.evaluate(e => e === document.activeElement));
    await page.keyboard.press('Escape');
    const first = { childOpen: await disclosure.evaluate(e => e.open), menuExpanded: await menuButton.getAttribute('aria-expanded'), summaryFocused: await summary.evaluate(e => e === document.activeElement) };
    check(name + '_first_escape_closes_child_and_returns_summary', !first.childOpen && first.menuExpanded === 'true' && first.summaryFocused, first);
    await page.keyboard.press('Escape');
    const second = { childOpen: await disclosure.evaluate(e => e.open), menuExpanded: await menuButton.getAttribute('aria-expanded'), menuButtonFocused: await menuButton.evaluate(e => e === document.activeElement) };
    check(name + '_second_escape_closes_compact_menu_and_returns_button', !second.childOpen && second.menuExpanded === 'false' && second.menuButtonFocused, second);
  }
  await openNavigation(page);
  const preferences = page.locator('#a11y-prefs'), summary = preferences.locator('summary');
  await summary.scrollIntoViewIfNeeded(); await summary.focus(); await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('#a11y-prefs')?.open);
  const select = preferences.locator('[data-appearance]'); await select.focus();
  const alternate = theme === 'dark' ? 'light' : 'dark'; await select.selectOption(alternate);
  const actual = () => page.locator('html').evaluate(e => e.dataset.theme === 'dark' ? 'dark' : e.dataset.surface === 'white' ? 'white' : 'light');
  check('reopened_preferences_change_appearance', await actual() === alternate, { expected: alternate, actual: await actual() });
  await select.selectOption(theme);
  check('reopened_preferences_restore_case_appearance', await actual() === theme, { expected: theme, actual: await actual() });
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  check('reopened_preferences_escape_returns_compact_menu_button', !await preferences.evaluate(e => e.open) && await menuButton.evaluate(e => e === document.activeElement && e.getAttribute('aria-expanded') === 'false'));
}

async function composition(page) {
  return page.evaluate(() => ({ atmosphere: document.documentElement.dataset.atmosphere, theme: document.documentElement.dataset.theme, surface: document.documentElement.dataset.surface || null, story: document.querySelector('[data-discovery-link]')?.getAttribute('href'), explorer: document.querySelector('[data-discovery-explorer]')?.getAttribute('href'), subject: document.querySelector('[data-arrival-subject][aria-pressed="true"]')?.getAttribute('data-arrival-subject') }));
}
async function visibleFocusedTool(page) {
  let fact;
  const deadline = Date.now()+5000;
  while (Date.now() < deadline) {
    fact = await page.evaluate(() => {
      const e = document.activeElement, r = e.getBoundingClientRect();
      const clip = { left: 0, right: innerWidth, top: 0, bottom: innerHeight };
      for (let parent = e.parentElement; parent; parent = parent.parentElement) {
        if (parent === document.documentElement || parent === document.scrollingElement) continue; // viewport already bounds root scrolling
        const s = getComputedStyle(parent), p = parent.getBoundingClientRect();
        if (/auto|scroll|hidden|clip/.test(s.overflowX)) { clip.left = Math.max(clip.left,p.left+parent.clientLeft); clip.right = Math.min(clip.right,p.left+parent.clientLeft+parent.clientWidth); }
        if (/auto|scroll|hidden|clip/.test(s.overflowY)) { clip.top = Math.max(clip.top,p.top+parent.clientTop); clip.bottom = Math.min(clip.bottom,p.top+parent.clientTop+parent.clientHeight); }
      }
      const hit = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return { tool: e.dataset.tool, text: e.textContent, height: r.height, rect: { left:r.left,right:r.right,top:r.top,bottom:r.bottom }, clip, visible: !!e.closest('[data-page-tools]') && r.left >= clip.left-.5 && r.right <= clip.right+.5 && r.top >= clip.top-.5 && r.bottom <= clip.bottom+.5 && (hit === e || e.contains(hit)) };
    });
    if (fact.visible) return fact;
    await page.waitForTimeout(50);
  }
  throw Error('Focused tool is clipped or obscured: ' + JSON.stringify(fact));
}

try {
  const languages = ['ar', 'en', 'ur', 'fr', 'es', 'tr', 'id'];
  for (const lang of languages) for (const theme of ['light', 'dark', 'white']) {
    await test(`home-${lang}-${theme}`, {}, async ({ page, check, shot }) => {
      await goto(page, `/${lang}/`); await appearance(page, theme); await settleScroll(page);
      check('one_main_and_heading', await page.locator('main#main').count() === 1 && await page.locator('h1').count() === 1);
      check('single_home_search', await page.locator('#museum-search:visible').count() === 1 && await page.locator('input[type="search"]:visible').count() === 1 && await page.locator('.header-search').count() === 0);
      check('preserved_directory_search_link', await page.locator(`#museum-directory a[href="/${lang}/search/"]`).count() >= 1);
      const nestedControls = await page.locator('#museum-directory > summary').evaluate(e => [...e.querySelectorAll('a[href], area[href], button, input, select, textarea, details, summary, [tabindex], [contenteditable="true"], audio[controls], video[controls], iframe, [role="button"], [role="link"]')].map(control => control.outerHTML));
      check('directory_summary_has_no_interactive_descendants', nestedControls.length === 0, nestedControls);
      check('four_distinct_localized_scene_credits_remain_outside_summary', await page.locator('#museum-directory .museum-directory-tools a.museum-art-credit').evaluateAll((es, lang) => es.length === 4 && new Set(es.map(e => e.getAttribute('href'))).size === 4 && es.every(e => e.getAttribute('href').startsWith(`/${lang}/art/`) && e.textContent.trim() && e.title), lang));
      check('six_real_entrance_doors', await page.locator('.arrival-doors a').evaluateAll(es => es.length === 6 && new Set(es.map(e => e.getAttribute('href'))).size === 6 && es.every(e => !!e.textContent.trim())));
      check('correct_page_direction', await page.locator('html').getAttribute('dir') === (['ar','ur'].includes(lang) ? 'rtl' : 'ltr'));
      check('programmes_keep_order_and_independent_school_origin', await page.locator('.nav-tools .programme-link').evaluateAll((es, lang) => es.length === 2 && es[0].getAttribute('href') === `https://university.islam.museum/${lang}/` && es[1].getAttribute('href') === 'https://school.islam.museum/' && es[0].nextElementSibling === es[1], lang));
      check('no_horizontal_or_standard_desktop_vertical_overflow', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1 && document.documentElement.scrollHeight <= innerHeight+1));
      check('art_is_decorative', await page.locator('.museum-atmosphere').getAttribute('aria-hidden') === 'true');
      check('one_selected_subject_and_visible_panel', await page.locator('[data-arrival-subject][aria-pressed="true"]').count() === 1 && await page.locator('[data-arrival-moments]:visible').count() === 1);
      const subjects = page.locator('[data-arrival-subject]'); await subjects.last().click();
      check('subject_button_state_updates', await subjects.last().getAttribute('aria-pressed') === 'true' && await page.locator('[data-arrival-moments]:visible').count() === 1);
      const first = await page.locator('[data-discovery-link]').getAttribute('href');
      await page.locator('[data-discovery-next]').click(); await page.locator('[data-discovery-previous]').click();
      check('previous_restores_story_and_focus', await page.locator('[data-discovery-link]').getAttribute('href') === first && await page.locator('[data-discovery-previous]').evaluate(e => document.activeElement === e && e.getAttribute('aria-disabled') === 'true'));
      await page.keyboard.press('Enter');
      check('unavailable_previous_is_inert', await page.locator('[data-discovery-link]').getAttribute('href') === first);
      await shot('arrival');
      if ((lang === 'en' && theme === 'dark') || (lang === 'ar' && theme === 'white') || (lang === 'fr' && theme === 'light')) {
        const before = await composition(page);
        await Promise.all([page.waitForURL(url => url.pathname !== `/${lang}/`), page.locator('[data-discovery-link]').click()]);
        await page.waitForLoadState('load');
        await requireBuiltPage(page);
        check('inner_search_shortcut_retained', await page.locator(`.header-search[href="/${lang}/search/"]`).count() === 1);
        await page.goBack({ waitUntil: 'load' }); await requireBuiltPage(page); await page.locator('[data-discovery-previous]').waitFor();
        await page.waitForFunction(expected => JSON.stringify({ atmosphere: document.documentElement.dataset.atmosphere, theme: document.documentElement.dataset.theme, surface: document.documentElement.dataset.surface || null, story: document.querySelector('[data-discovery-link]')?.getAttribute('href'), explorer: document.querySelector('[data-discovery-explorer]')?.getAttribute('href'), subject: document.querySelector('[data-arrival-subject][aria-pressed="true"]')?.getAttribute('data-arrival-subject') }) === JSON.stringify(expected), before);
        check('native_back_restores_visit_composition', JSON.stringify(await composition(page)) === JSON.stringify(before), { before, after: await composition(page) });
      }
    });
  }

  for (const lang of ['en','ar']) for (const theme of ['light','dark','white']) {
    await test(`compact-tools-${lang}-${theme}`, { viewport: { width: 320, height: 568 } }, async ({ page, check, shot }) => {
      await goto(page, `/${lang}/`); await appearance(page, theme); await openNavigation(page);
      check('compact_menu_is_open', await page.locator('#menu-btn').getAttribute('aria-expanded') === 'true');
      await page.keyboard.press('Escape');
      check('menu_escape_restores_button', await page.locator('#menu-btn').evaluate(e => e === document.activeElement && e.getAttribute('aria-expanded') === 'false'));
      await checkCompactDisclosureEscape(page, theme, check, openNavigation);
      await openNavigation(page);
      const menu = page.locator('[data-page-tools]'), summary = menu.locator('summary');
      await summary.scrollIntoViewIfNeeded(); await summary.focus(); await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('[data-page-tools]')?.open);
      const expected = await menu.locator('button:visible').evaluateAll(es => es.map(e => e.dataset.tool));
      const visits = [];
      for (let i = 0; i < expected.length; i++) {
        await page.keyboard.press('Tab');
        visits.push(await visibleFocusedTool(page));
      }
      check('native_tab_reaches_all_tools_visibly', expected.every(tool => visits.some(v => v.tool === tool)), { expected, visits });
      check('tool_targets_remain_44px', visits.every(v => v.height >= 44), visits);
      await page.keyboard.press('Escape');
      check('tools_escape_returns_summary', await summary.evaluate(e => e === document.activeElement) && !await menu.evaluate(e => e.open));
      await summary.focus(); await page.keyboard.press('Enter'); await menu.locator('[data-tool="close"]').click();
      check('tools_close_returns_summary', await summary.evaluate(e => e === document.activeElement) && !await menu.evaluate(e => e.open));
      check('no_horizontal_overflow', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1));
      await shot('closed');
    });
  }

  for (const lang of ['en','ar']) for (const javaScriptEnabled of [true,false]) for (const id of ['tour','wings','explore','widget-title']) {
    await test(`fragment-${lang}-${javaScriptEnabled ? 'js' : 'nojs'}-${id}`, { javaScriptEnabled }, async ({ page, check, shot }) => {
      await goto(page, `/${lang}/#${id}`, javaScriptEnabled); await settleScroll(page);
      const state = await page.evaluate(id => { const target = document.getElementById(id), directory = target?.closest('#museum-directory'), lead = target?.matches('h1,h2,h3,h4,h5,h6') ? target : target?.querySelector('h1,h2,h3,h4,h5,h6') || target, r = lead?.getBoundingClientRect(), header = document.querySelector('header.site'), h = header?.getBoundingClientRect(); return { hash: location.hash, open: directory?.open, target: !!target, top: r?.top, height: r?.height, headerBottom: getComputedStyle(header).position === 'static' ? 0 : h?.bottom, viewport: innerHeight, width: innerWidth, scrollWidth: document.documentElement.scrollWidth }; }, id);
      check('native_fragment_opens_original_directory', state.hash === '#'+id && state.target && state.open, state);
      check('target_heading_is_not_obscured', state.height > 0 && state.top >= state.headerBottom-2 && state.top < state.viewport, state);
      check('no_horizontal_overflow', state.scrollWidth <= state.width+1);
      await shot('target');
    });
  }

  if (engine === 'chromium') await test('native-print-directory-restoration', {}, async ({ page, check, row }) => {
    await goto(page, '/en/');
    await page.evaluate(() => { window.__museumAuditPrint = []; for (const name of ['beforeprint','afterprint']) addEventListener(name, () => window.__museumAuditPrint.push({ event: name, open: document.querySelector('#museum-directory').open })); });
    const directory = page.locator('#museum-directory');
    check('directory_initially_closed', !await directory.evaluate(e => e.open));
    await openNavigation(page); const tools = page.locator('[data-page-tools]'), summary = tools.locator('summary');
    await summary.scrollIntoViewIfNeeded(); await summary.focus(); await page.keyboard.press('Enter'); await tools.locator('[data-tool="print"]').click();
    await page.waitForFunction(() => window.__museumAuditPrint.some(e => e.event === 'beforeprint') && window.__museumAuditPrint.some(e => e.event === 'afterprint'));
    check('print_button_returns_visible_summary', await summary.evaluate(e => document.activeElement === e && e.getClientRects().length > 0) && !await tools.evaluate(e => e.open));
    check('closed_directory_restored_after_print', !await directory.evaluate(e => e.open));
    await closeNavigation(page); await directory.locator(':scope > summary').click();
    const pdf = path.join(out, 'native-directory-print.pdf');
    await page.pdf({ path: pdf, format: 'A4', printBackground: true });
    check('already_open_directory_stays_open', await directory.evaluate(e => e.open));
    row.printEvents = await page.evaluate(() => window.__museumAuditPrint);
    check('every_beforeprint_reveals_directory', row.printEvents.filter(e => e.event === 'beforeprint').length >= 2 && row.printEvents.filter(e => e.event === 'beforeprint').every(e => e.open), row.printEvents);
    const bytes = await fs.readFile(pdf); check('native_pdf_generated', bytes.subarray(0,5).toString() === '%PDF-' && bytes.length > 1000, { bytes: bytes.length });
  });
} finally {
  await browser.close();
  await fs.rm(tmp, { recursive: true, force: true });
}
report.completed = new Date().toISOString();
await fs.writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ cases: results.length, failed: results.filter(r => r.status !== 'PASS').length, report: path.join(out, 'report.json') }));
if (results.some(r => r.status !== 'PASS')) process.exitCode = 1;
