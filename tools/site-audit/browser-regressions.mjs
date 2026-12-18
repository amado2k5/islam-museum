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

// Native menu exit must expose the newly focused control without moving focus.
async function checkCompactMenuExit(page, check) {
  const nav = page.locator('#site-nav'), button = page.locator('#menu-btn');
  const links = () => page.locator('header.site a[href]').evaluateAll(es => es.map(e => [e.getAttribute('href'), e.textContent]));
  const before = await links();
  const controls = nav.locator('a[href],button,summary,input,select,textarea,[tabindex]');
  const endpoints = () => controls.evaluateAll(es => {
    const nav = document.getElementById('site-nav');
    const visible = es.map((e, index) => ({ e, index })).filter(({ e }) => {
      if (e.tabIndex < 0 || e.disabled || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden' || e.closest('[hidden],[inert]')) return false;
      for (let parent = e.parentElement; parent && parent !== nav; parent = parent.parentElement) {
        if (parent.tagName === 'DETAILS' && !parent.open && !parent.querySelector(':scope > summary')?.contains(e)) return false;
      }
      return true;
    });
    if (!visible.length) throw Error('Compact navigation has no genuinely visible controls');
    return { first: visible[0].index, last: visible.at(-1).index, lastText: visible.at(-1).e.textContent.trim() };
  });
  const state = () => page.evaluate(() => {
    const e = document.activeElement, r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { id: e.id, tag: e.tagName, text: e.textContent.trim().slice(0, 120), href: e.getAttribute('href'), navContains: document.getElementById('site-nav').contains(e), menuOpen: document.getElementById('menu-btn').getAttribute('aria-expanded'), visible: r.width > 0 && r.height > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1 && !!hit && (hit === e || e.contains(hit)) };
  });
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab';
  const reverse = engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab';
  await openNavigation(page);
  const end = await endpoints();
  await controls.nth(end.last).focus();
  check('menu_exit_setup_reaches_visible_last_control', await controls.nth(end.last).evaluate(e => e === document.activeElement), end);
  await page.keyboard.press(tab); await settleScroll(page);
  const forward = await state();
  check('forward_menu_exit_exposes_search_without_moving_focus', forward.id === 'museum-search' && !forward.navContains && forward.menuOpen === 'false' && forward.visible, forward);

  await openNavigation(page);
  const start = await endpoints(); await controls.nth(start.first).focus();
  const reverseStops = [];
  // Firefox may expose the native scrollable nav itself as a keyboard stop.
  // Accept only that exact owning scrollport before the expected Menu button.
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press(reverse); await settleScroll(page);
    reverseStops.push(await state());
    if (reverseStops.at(-1).id !== 'site-nav') break;
  }
  const menuButton = reverseStops.at(-1);
  check('reverse_exit_only_crosses_its_visible_native_scrollport', reverseStops.slice(0, -1).every(s => s.id === 'site-nav' && s.navContains && s.menuOpen === 'true' && s.visible), reverseStops);
  check('reverse_exit_keeps_menu_button_toggle_available', menuButton.id === 'menu-btn' && menuButton.menuOpen === 'true' && menuButton.visible, menuButton);
  await page.keyboard.press(reverse); await settleScroll(page);
  const backward = await state();
  check('reverse_menu_exit_exposes_brand_without_moving_focus', await page.locator('header.site .brand').evaluate(e => e === document.activeElement) && !backward.navContains && backward.menuOpen === 'false' && backward.visible, backward);

  const toggles = [];
  for (let i = 0; i < 4; i++) { await button.click(); toggles.push(await button.getAttribute('aria-expanded')); }
  check('pointer_menu_button_toggles_once_per_click', JSON.stringify(toggles) === JSON.stringify(['true', 'false', 'true', 'false']), toggles);
  check('menu_exit_retains_every_header_destination', JSON.stringify(await links()) === JSON.stringify(before));
}

// The next native target is known from the shipped header order. Requiring that
// exact target catches a close handler that steals focus instead of exposing it.
async function checkHeaderDisclosureExit(page, check) {
  const owners = [
    { name: 'wings', selector: '#site-nav details[data-dd]', nth: 0, next: '#site-nav details[data-dd] > summary', nextNth: 1 },
    { name: 'explore', selector: '#site-nav details[data-dd]', nth: 1, next: '#site-nav details[data-dd] > summary', nextNth: 2 },
    { name: 'accessibility', selector: '#a11y-prefs', nth: 0, next: '[data-page-tools] > summary', nextNth: 0 },
    { name: 'language', selector: '.language-menu', nth: 0, next: '#font-toggle', nextNth: 0 },
  ];
  for (const owner of owners) {
    await openNavigation(page);
    const disclosure = page.locator(owner.selector).nth(owner.nth), summary = disclosure.locator(':scope > summary');
    if (await disclosure.evaluate(e => e.open)) await summary.click();
    await summary.focus(); await page.keyboard.press('Enter');
    await page.waitForFunction(({ selector, nth }) => document.querySelectorAll(selector)[nth]?.open, owner);
    await disclosure.locator('a[href]:visible,button:visible,input:visible,select:visible').last().focus();
    await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await settleScroll(page);
    const next = page.locator(owner.next).nth(owner.nextNth);
    const fact = await next.evaluate(e => {
      const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { focused: e === document.activeElement, text: e.textContent.trim(), id: e.id, visible: r.width > 0 && r.height > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1 && !!hit && (hit === e || e.contains(hit)) };
    });
    check(owner.name + '_native_focus_exit_closes_its_own_disclosure', !await disclosure.evaluate(e => e.open) && fact.focused && fact.visible, fact);
    // Keep later assertions independent if this one exposed an actual failure.
    if (await disclosure.evaluate(e => e.open)) { await summary.focus(); await page.keyboard.press('Escape'); }
  }
}

// Read actual browser-resolved colors. A detached canvas converts CSS Color 4
// values, including Oklab; parsing their numeric tokens as RGB would be wrong.
async function contrastFacts(page, kind) {
  return page.evaluate(kind => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d'), colors = new Map();
    const color = value => {
      if (!CSS.supports('color', value)) throw Error('Unsupported computed color: ' + value);
      if (!colors.has(value)) {
        context.clearRect(0, 0, 1, 1); context.fillStyle = value; context.fillRect(0, 0, 1, 1);
        colors.set(value, [...context.getImageData(0, 0, 1, 1).data].map((v, i) => i === 3 ? v / 255 : v));
      }
      return colors.get(value);
    };
    const luminance = rgb => rgb.slice(0, 3).map(n => n / 255).map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4).reduce((sum, n, i) => sum + n * [.2126, .7152, .0722][i], 0);
    const ratio = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
    const mix = (foreground, background, opacity = 1) => background.slice(0, 3).map((v, i) => foreground[i] * foreground[3] * opacity + v * (1 - foreground[3] * opacity));
    const ordinaryPaint = element => {
      for (let e = element; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (Number(s.opacity) !== 1 || s.filter !== 'none' || s.mixBlendMode !== 'normal') return false;
      }
      return true;
    };
    const field = element => {
      const s = getComputedStyle(element), p = getComputedStyle(element, '::placeholder'), background = color(s.backgroundColor);
      const foreground = color(p.color), borders = ['Top', 'Right', 'Bottom', 'Left'].map(side => ({ width: parseFloat(s['border' + side + 'Width']), style: s['border' + side + 'Style'], color: s['border' + side + 'Color'], ratio: ratio(mix(color(s['border' + side + 'Color']), background), background) }));
      return { placeholder: element.placeholder, color: p.color, opacity: Number(p.opacity), background: s.backgroundColor, opaqueSurface: background[3] === 1 && s.backgroundImage === 'none' && ordinaryPaint(element), ratio: ratio(mix(foreground, background, Number(p.opacity)), background), borders };
    };
    if (kind === 'learn') return [...document.querySelectorAll('.edu-door .go')].map(e => {
      const s = getComputedStyle(e), background = color(s.backgroundColor);
      return { href: e.closest('a').getAttribute('href'), palette: e.closest('.edu-door').className, text: e.textContent, foreground: s.color, background: s.backgroundColor, ordinaryOpaqueSurface: ordinaryPaint(e) && background[3] === 1 && s.backgroundImage === 'none', ratio: ratio(mix(color(s.color), background), background) };
    });
    if (kind === 'search') return field(document.querySelector('.pagefind-ui__search-input'));

    const split = value => {
      const parts = []; let depth = 0, start = 0;
      for (let i = 0; i < value.length; i++) {
        if (value[i] === '(') depth++;
        else if (value[i] === ')') depth--;
        else if (value[i] === ',' && depth === 0) { parts.push(value.slice(start, i).trim()); start = i + 1; }
      }
      parts.push(value.slice(start).trim()); return parts;
    };
    const stopColor = stop => {
      if (CSS.supports('color', stop)) return color(stop);
      let depth = 0;
      for (let i = 0; i < stop.length; i++) {
        if (stop[i] === '(') depth++;
        if (stop[i] === ')' && --depth === 0) return color(stop.slice(0, i + 1));
      }
      return color(stop.split(/\s+/)[0]);
    };
    const cards = [...document.querySelectorAll('.tbs-card a.has-cover')].map(card => {
      const s = getComputedStyle(card), layers = split(s.backgroundImage), first = layers[0];
      if (layers.length !== 2 || !first.startsWith('linear-gradient(') || !layers[1].startsWith('url(')) throw Error('Timeline cover paint needs review: ' + s.backgroundImage);
      const stops = split(first.slice(first.indexOf('(') + 1, -1)).slice(1).map(stopColor);
      if (stops.length !== 2 || stops.some(c => c[3] <= 0 || c.slice(0, 3).some((n, i) => Math.abs(n - stops[0][i]) > 2))) throw Error('Timeline cover no longer uses one theme-ground color');
      // Include color conversion/8-bit rounding uncertainty. An arbitrary cover
      // channel is in [0,255]; the gradient's least alpha bounds the whole card.
      const alpha = Math.max(0, Math.min(...stops.map(c => c[3])) - 1 / 255);
      const low = [0, 1, 2].map(i => alpha * Math.max(0, Math.min(...stops.map(c => c[i])) - 1));
      const high = [0, 1, 2].map(i => alpha * Math.min(255, Math.max(...stops.map(c => c[i])) + 1) + (1 - alpha) * 255);
      const texts = [...card.querySelectorAll('strong, span')].map(e => {
        const t = getComputedStyle(e), foreground = color(t.color); let opacity = 1, ordinary = true;
        for (let n = e; n !== card; n = n.parentElement) { const style = getComputedStyle(n); opacity *= Number(style.opacity); ordinary &&= style.filter === 'none' && style.mixBlendMode === 'normal'; }
        const fLow = mix(foreground, low, opacity), fHigh = mix(foreground, high, opacity);
        const darker = fHigh.every((n, i) => n < low[i]), lighter = fLow.every((n, i) => n > high[i]);
        const bound = darker ? (luminance(low.map(Math.floor)) + .05) / (luminance(fHigh.map(Math.ceil)) + .05) : lighter ? (luminance(fLow.map(Math.floor)) + .05) / (luminance(high.map(Math.ceil)) + .05) : 1;
        return { text: e.textContent, className: e.className, foreground: t.color, opacity, ordinaryOpaqueForeground: ordinary && foreground[3] === 1, conservativeRatio: bound };
      });
      return { href: card.getAttribute('href'), background: s.backgroundImage, minimumAlphaBound: alpha, backgroundChannelBounds: { low, high }, ordinaryPaint: ordinaryPaint(card) && s.backgroundBlendMode.split(',').every(value => value.trim() === 'normal'), texts };
    });
    return { field: field(document.querySelector('#tbs-q')), cards };
  }, kind);
}

function checkReadableField(check, name, fact) {
  check(name + '_has_opaque_readable_placeholder', !!fact.placeholder && fact.opaqueSurface && fact.ratio >= 4.5, fact);
  check(name + '_has_visible_control_boundary', fact.borders.every(b => b.width >= 1 && !['none', 'hidden'].includes(b.style) && b.ratio >= 3), fact.borders);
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
  for (const lang of ['en', 'ar']) {
    await test(`system-theme-${lang}`, { viewport: { width: 1440, height: 900 } }, async ({ page, check, shot }) => {
      // Browser-native media emulation, not a replacement matchMedia or OS setting.
      const state = async () => {
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        return page.evaluate(() => {
          const root = document.documentElement, button = document.querySelector('#theme');
          return { theme: root.getAttribute('data-theme'), surface: root.getAttribute('data-surface'), systemDark: matchMedia('(prefers-color-scheme: dark)').matches, label: button.getAttribute('aria-label'), toDark: button.dataset.toDark, toLight: button.dataset.toLight, background: getComputedStyle(document.body).backgroundColor, foreground: getComputedStyle(document.body).color, choice: document.querySelector('[data-appearance]').value };
        });
      };
      const actionMatches = s => s.label === ((s.theme ? s.theme === 'dark' : s.systemDark) ? s.toLight : s.toDark);
      const choose = async value => {
        const disclosure = page.locator('#a11y-prefs');
        if (!await disclosure.evaluate(e => e.open)) await disclosure.locator(':scope > summary').click();
        await disclosure.locator('[data-appearance]').selectOption(value);
        await disclosure.locator(':scope > summary').click();
      };
      await goto(page, `/${lang}/accessibility/`);
      const initial = await state();
      check('fresh_system_mode_has_correct_action', initial.theme === null && initial.surface === null && initial.choice === 'system' && actionMatches(initial), initial);
      await page.emulateMedia({ colorScheme: 'dark' });
      const dark = await state();
      check('system_change_updates_colors_and_shortcut_action', dark.systemDark && dark.background !== initial.background && dark.foreground !== initial.foreground && actionMatches(dark), { initial, dark });
      await shot('system-dark');
      await page.locator('#theme').click();
      const clicked = await state();
      check('shortcut_delivers_its_advertised_light_action', dark.label === dark.toLight && clicked.theme === 'light' && clicked.background === initial.background && actionMatches(clicked), { dark, clicked });
      await choose('system'); await page.emulateMedia({ colorScheme: 'light' });
      const restored = await state();
      check('system_light_restores_colors_and_action', restored.theme === null && restored.background === initial.background && restored.foreground === initial.foreground && actionMatches(restored), restored);
      for (const explicit of ['light', 'dark', 'white']) {
        await choose(explicit);
        const fixed = await state();
        for (const scheme of ['dark', 'light']) {
          await page.emulateMedia({ colorScheme: scheme });
          const next = await state();
          check(`explicit_${explicit}_survives_system_${scheme}`, next.theme === fixed.theme && next.surface === fixed.surface && next.background === fixed.background && next.foreground === fixed.foreground && next.label === fixed.label && actionMatches(next), { fixed, next });
        }
      }
      await checkHeaderDisclosureExit(page, check);
    });
  }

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
      await checkCompactMenuExit(page, check);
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
      await checkHeaderDisclosureExit(page, check);
      check('no_horizontal_overflow', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1));
      await shot('closed');
    });
  }

  // These templates are emitted in SAMPLE; Ibn Sina is already pinned. The
  // six locale/appearance combinations add bounded native contrast/search checks.
  for (const lang of ['en', 'ar']) for (const theme of ['light', 'dark', 'white']) {
    await test(`learn-contrast-${lang}-${theme}`, {}, async ({ page, row, check, shot }) => {
      await goto(page, `/${lang}/learn/`); await appearance(page, theme);
      row.paint = await contrastFacts(page, 'learn');
      check('all_five_age_band_actions_remain_real_links', row.paint.length === 5 && new Set(row.paint.map(p => p.palette)).size === 5 && row.paint.every(p => p.text.trim() && p.href.startsWith(`/${lang}/`)), row.paint);
      check('every_enter_label_has_readable_paired_colors', row.paint.every(p => p.ordinaryOpaqueSurface && p.ratio >= 4.5), row.paint);
      await page.locator('.edu-doors').scrollIntoViewIfNeeded(); await shot('actions');
    });
    await test(`pagefind-contrast-${lang}-${theme}`, {}, async ({ page, row, check, shot }) => {
      await goto(page, `/${lang}/search/`); await appearance(page, theme);
      const input = page.locator('.pagefind-ui__search-input'); await input.waitFor();
      row.paint = await contrastFacts(page, 'search'); checkReadableField(check, 'pagefind', row.paint);
      await shot('empty-field');
      const query = lang === 'ar' ? 'ابن سينا' : 'Ibn Sina', expected = `/${lang}/person/ibn-sina/`;
      await input.fill(query);
      await page.waitForFunction(expected => [...document.querySelectorAll('.pagefind-ui__result-link')].some(a => new URL(a.href).pathname === expected), expected);
      check('native_query_finds_a_real_pinned_record', await page.locator('.pagefind-ui__result-link').evaluateAll((es, expected) => es.some(a => new URL(a.href).pathname === expected && !!a.textContent.trim()), expected));
      const absent = 'qzxwvjbrokensubject947531'; await input.fill(absent);
      await page.waitForFunction(absent => document.querySelector('.pagefind-ui__message')?.textContent.includes(absent) && ![...document.querySelectorAll('.pagefind-ui__result')].some(e => e.getClientRects().length), absent);
      check('native_no_match_replaces_old_results', await page.locator('.pagefind-ui__result:visible').count() === 0 && await page.locator('#hw-strip').isVisible());
      await page.locator('.pagefind-ui__search-clear').click();
      await page.waitForFunction(() => document.querySelector('.pagefind-ui__search-input').value === '' && document.querySelector('.search-wrap').dataset.empty === '1');
      check('native_clear_restores_empty_search', await input.inputValue() === '' && await page.locator('.search-hint').isVisible() && !await page.locator('#hw-strip').isVisible() && await page.locator('.pagefind-ui__result:visible').count() === 0);
    });
    await test(`timeline-contrast-${lang}-${theme}`, {}, async ({ page, row, check, shot }) => {
      await goto(page, `/${lang}/time-browser/`); await appearance(page, theme);
      row.paint = await contrastFacts(page, 'timeline'); checkReadableField(check, 'timeline', row.paint.field);
      check('real_cover_cards_and_ctas_present', row.paint.cards.length >= 10 && row.paint.cards.some(c => c.texts.some(t => t.className.includes('tbs-cta'))));
      check('every_cover_text_style_has_a_conservative_contrast_bound', row.paint.cards.every(c => c.ordinaryPaint && c.texts.length >= 3 && c.texts.every(t => t.ordinaryOpaqueForeground && t.conservativeRatio >= 4.5)), { cards: row.paint.cards.length, minimum: Math.min(...row.paint.cards.flatMap(c => c.texts.map(t => t.conservativeRatio))) });
      const snapshot = () => page.locator('.tbs-card a').evaluateAll(es => es.map(e => ({ href: e.getAttribute('href'), text: e.textContent, cover: e.style.getPropertyValue('--cover') })));
      const before = await snapshot(); row.cardContentSha256 = sha(JSON.stringify(before));
      const index = await page.locator('#tbs-index').textContent(), expected = JSON.parse(index).filter(s => s.keys.includes('abbasid')).slice(0, 8).map(s => ({ href: s.href, text: s.label }));
      const input = page.locator('#tbs-q'); await input.fill('abbasid');
      const actual = await page.locator('.tbs-results a').evaluateAll(es => es.map(e => ({ href: e.getAttribute('href'), text: e.textContent })));
      check('native_timeline_query_matches_existing_index', expected.length > 0 && JSON.stringify(actual) === JSON.stringify(expected), { expected, actual });
      await input.fill('qzxwvjbrokensubject947531');
      check('native_timeline_no_match_is_visible', await page.locator('[data-none]').isVisible() && await page.locator('.tbs-results a').count() === 0);
      await input.fill('');
      check('native_timeline_clear_removes_no_match', !await page.locator('[data-none]').isVisible() && await page.locator('.tbs-results a').count() === 0);
      check('queries_preserve_all_cards_and_the_inline_index', row.cardContentSha256 === sha(JSON.stringify(await snapshot())) && index === await page.locator('#tbs-index').textContent());
      await shot('field-and-cards');
    });
  }

  // Bounded 320px fixtures cover fixed grids, long URLs, a visually hidden
  // data table, an aligned matrix and an article table. Dark is sampled here;
  // the existing home and contrast cases retain the three-appearance coverage.
  const narrowFixtures = [
    { route: 'ansab', reveal: 'main ol[style*="grid-template-columns"]' },
    { route: 'decisions', reveal: '.decision-ledger' },
    { route: 'festivities/palestine-solidarity-day', reveal: '.fp-grid, .fp-news' },
    { route: 'jinn-devils', reveal: '[data-jinn-devils-section] > ol, .sg-j-chart' },
    { route: 'learn/teachers/librarians', reveal: '.lb-links' },
    { route: 'ritha', reveal: '[data-ritha-section] > ol' },
    { route: 'seerah', reveal: '.plist' },
    { route: 'world', reveal: '.wl-cards' },
    { route: 'miracles/al-ayat-al-kawniyya-wal-mujiza', reveal: 'main ol[style*="grid-template-columns"]' },
    { route: 'messengers/adam', reveal: 'main ol[style*="grid-template-columns"]' },
    { route: 'qurun/al-ashhur-al-hurum', reveal: 'main ol[style*="grid-template-columns"]' },
    { route: 'award/academy-awards', reveal: '.modern-winners-scroll' },
  ];
  for (const lang of ['en', 'ar']) for (const fixture of narrowFixtures) {
    await test(`narrow-${lang}-${fixture.route.replaceAll('/', '-')}`, { viewport: { width: 320, height: 568 } }, async ({ page, row, check, shot }) => {
      await goto(page, `/${lang}/${fixture.route}/`); await appearance(page, 'dark');
      const content = () => page.locator('main').evaluate(e => ({ links: [...e.querySelectorAll('a[href]')].map(a => [a.getAttribute('href'), a.textContent]), tables: [...e.querySelectorAll('table')].map(t => t.innerHTML) }));
      const original = await content(); row.contentSha256 = sha(JSON.stringify(original));
      const containers = page.locator(fixture.reveal), count = await containers.count();
      check('real_owning_containers_present', count > 0, { selector: fixture.reveal, count });
      row.reflow = [];
      for (let i = 0; i < count; i++) {
        // Native reveal accounts for content-visibility:auto. No layout CSS is
        // overridden and no off-screen controls are declared failures by fiat.
        await containers.nth(i).scrollIntoViewIfNeeded(); await settleScroll(page);
        row.reflow.push(await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth, scrollX })));
      }
      check('document_reflows_after_each_native_reveal', row.reflow.length > 0 && row.reflow.every(r => r.width <= r.viewport + 1), row.reflow);
      if (fixture.route === 'learn/teachers/librarians') {
        const fragments = await page.locator('.lb-links code').evaluateAll(es => es.map(e => { const range = document.createRange(); range.selectNodeContents(e); return { text: e.textContent, boxes: [...range.getClientRects()].map(r => ({ left: r.left, right: r.right })) }; }));
        check('complete_citation_urls_wrap_inside_viewport', fragments.length > 0 && fragments.every(e => e.text && e.boxes.length && e.boxes.every(r => r.left >= -1 && r.right <= 321)), fragments);
      }
      if (fixture.route === 'ritha') {
        const table = page.locator('.rd table');
        row.hiddenTable = await table.evaluate(e => { const wrapper = e.closest('.visually-hidden'), r = wrapper?.getBoundingClientRect(); return { wrapped: !!wrapper && wrapper !== e, width: r?.width, height: r?.height, caption: e.caption?.textContent, headers: e.querySelectorAll('th').length, rows: e.rows.length, excluded: !!e.closest('[hidden], [aria-hidden="true"], [inert]') }; });
        check('hidden_data_table_remains_named_and_available', row.hiddenTable.wrapped && row.hiddenTable.width <= 1 && row.hiddenTable.height <= 1 && row.hiddenTable.caption?.trim() && row.hiddenTable.headers > 1 && row.hiddenTable.rows > 1 && !row.hiddenTable.excluded && (await table.ariaSnapshot()).includes('table "'), row.hiddenTable);
      }
      if (fixture.route === 'jinn-devils' || fixture.route === 'award/academy-awards') {
        const region = page.locator(fixture.route === 'jinn-devils' ? '.sg-j-chart' : '.modern-winners-scroll');
        await region.focus();
        const initial = await region.evaluate(e => ({ role: e.getAttribute('role'), name: e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' '), tabIndex: e.tabIndex, focused: document.activeElement === e, left: e.scrollLeft, width: e.clientWidth, scrollWidth: e.scrollWidth }));
        check('wide_data_has_a_named_keyboard_scroll_region', ['region', 'group'].includes(initial.role) && initial.name.trim() && initial.tabIndex === 0 && initial.focused, initial);
        const positions = [initial.left];
        for (const key of (lang === 'ar' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'])) {
          for (let i = 0; i < 4; i++) await page.keyboard.press(key);
          // Observe the native scrolling animation, including WebKit. Never
          // inject frame/timer shims or replace scrolling with a CSS overlay.
          for (let i = 0; i < 6; i++) { await page.waitForTimeout(50); positions.push(await region.evaluate(e => e.scrollLeft)); }
        }
        row.nativeScroll = { initial, positions };
        check('keyboard_reveals_any_wide_data', initial.scrollWidth <= initial.width + 1 || Math.max(...positions) - Math.min(...positions) > 1, row.nativeScroll);
        check('scrolling_keeps_region_focus', await region.evaluate(e => e === document.activeElement));
        if (fixture.route === 'jinn-devils') {
          const button = region.locator('button.sg-j-col').last(); await button.focus();
          const focus = await button.evaluate(e => { const r = e.getBoundingClientRect(), p = e.closest('.sg-j-chart'), b = p.getBoundingClientRect(); return { focused: document.activeElement === e, left: r.left, right: r.right, frameLeft: b.left + p.clientLeft, frameRight: b.left + p.clientLeft + p.clientWidth, viewport: innerWidth }; });
          check('last_matrix_column_focus_is_revealed', focus.focused && focus.left >= Math.max(0, focus.frameLeft) - 1 && focus.right <= Math.min(focus.viewport, focus.frameRight) + 1, focus);
          const key = await button.getAttribute('data-k'); await page.keyboard.press('Enter');
          check('matrix_column_keyboard_activation', await button.getAttribute('aria-pressed') === 'true');
          const links = locator => locator.evaluateAll(es => es.map(e => [e.textContent, e.getAttribute('href')]));
          check('matrix_panel_uses_its_existing_outline_links', JSON.stringify(await links(page.locator('[data-sg-jbody] a'))) === JSON.stringify(await links(page.locator(`[data-sg-card="${key}"] a`))));
          await page.keyboard.press('Escape');
          check('matrix_escape_closes_and_returns_focus', await button.getAttribute('aria-pressed') === 'false' && await button.evaluate(e => e === document.activeElement));
        }
      }
      // Jinn adds a transient cloned panel only while selected; after Escape the
      // authored links and every table must still match the initial document.
      check('reflow_and_keyboard_keep_authored_links_and_tables', row.contentSha256 === sha(JSON.stringify(await content())));
      await containers.first().scrollIntoViewIfNeeded(); await settleScroll(page); await shot('reflow');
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
