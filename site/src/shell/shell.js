// Failed writes retain the visitor's choice in this document, including BFCache.
// A storage event must not overwrite that choice with an older persisted value.
(() => {
  const unsavedPreferences = new Map();
  const readPreference = key => unsavedPreferences.has(key) ? unsavedPreferences.get(key) : localStorage.getItem(key);
  const writePreference = (key, value) => {
    unsavedPreferences.set(key, value);
    try {
      if (value == null) localStorage.removeItem(key); else localStorage.setItem(key, value);
      unsavedPreferences.delete(key);
    } catch { /* The live document remains the source of this unsaved choice. */ }
  };
  const removePreference = key => writePreference(key, null);
// Shell script of every museum page: header menu, font and theme toggles, accessibility preferences, the
// wing counts and the footer version. A plain file, not part of the Astro bundle, loaded by BaseLayout.astro
// from /shell/shell.js. It lives outside the pages on purpose: when it sat inline in each of the 160,000
// pages, every edit to it rewrote all of them on the next R2 publish (docs/engineering/16-deploy-churn-proposal.md).
// The first four blocks are the former inline script, unchanged.

// Language of the root address (founder, 19 November 2026). A visitor who arrives at the bare root "/" is taken to the
// museum in the language they last chose in the header, if they ever chose one, and otherwise in the browser's default
// language when the museum publishes it (Arabic, English, Urdu, French, Spanish, Turkish, Indonesian); any other language, and a browser
// without JavaScript, gets the Arabic page the root already serves. Only "/" does this: /ar/, /en/ … and every deeper
// address stay where the visitor asked to be. The one thing kept is the chosen language code, in this browser's own
// storage ("lang"). The same code is also kept in a cookie ("im-lang", on the museum's own domain) that the games
// host can read, so the games open in the language chosen here — and a language chosen in a game is kept in the
// same cookie. Nothing else is kept. Crawlers are left on the Arabic root.
(function(){var S=["ar","en","ur","fr","es","tr","id"],get=function(){try{return readPreference("lang")}catch(e){return null}};
try{var sw=document.querySelector(".lang-switch");if(sw)sw.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a[hreflang]"):null;if(a&&S.indexOf(a.getAttribute("hreflang"))>=0){var code=a.getAttribute("hreflang");try{writePreference("lang",code)}catch(e){}try{document.cookie="im-lang="+code+"; Domain=.islam.museum; Path=/; Max-Age=31536000; SameSite=Lax"}catch(e){}}})}catch(e){}
if(location.pathname!=="/")return;try{if(/bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent||""))return;var c=get(),l=S.indexOf(c)>=0?c:String(navigator.language||(navigator.languages||[])[0]||"").toLowerCase().split("-")[0];if(l!=="ar"&&S.indexOf(l)>=0)location.replace("/"+l+"/"+location.search+location.hash)}catch(e){}})();
(function(){var mb=document.getElementById("menu-btn"),nav=document.getElementById("site-nav");if(mb&&nav){var setOpen=function(o,b){nav.classList.toggle("open",o);if(o){var w=window.visualViewport?window.visualViewport.height:window.innerHeight;nav.style.maxHeight=Math.max(0,Math.floor(w-nav.getBoundingClientRect().top-8))+"px"}else nav.style.maxHeight="";mb.setAttribute("aria-expanded",String(o));if(o){var f=nav.querySelector("summary,a");if(f)f.focus()}else if(b)mb.focus()};mb.addEventListener("click",function(){setOpen(!nav.classList.contains("open"),false)});document.addEventListener("keydown",function(e){if(e.key!=="Escape"||e.defaultPrevented)return;if(nav.classList.contains("open"))setOpen(false,true);nav.querySelectorAll("details[open]").forEach(function(d){d.removeAttribute("open");var s=d.querySelector("summary");if(s&&d.contains(document.activeElement))s.focus()})});nav.querySelectorAll("details[data-dd]").forEach(function(d){d.addEventListener("toggle",function(){if(d.open)nav.querySelectorAll("details[data-dd]").forEach(function(o){if(o!==d)o.removeAttribute("open")});var m=d.querySelector(".dd-menu");if(d.open&&m&&getComputedStyle(m).position==="absolute"){var v=window.visualViewport?window.visualViewport.height:window.innerHeight;m.style.maxHeight=Math.max(160,Math.floor(v-d.querySelector("summary").getBoundingClientRect().bottom-8-12))+"px"}})});document.addEventListener("click",function(e){if(!nav.contains(e.target))nav.querySelectorAll("details[data-dd][open]").forEach(function(d){d.removeAttribute("open")})});var slots=nav.querySelectorAll("[data-wing-count]"),wdd=slots.length?slots[0].closest("details"):null;if(wdd){var fill=function(){if(!wdd.open)return;wdd.removeEventListener("toggle",fill);var lang=document.documentElement.lang,nf=new Intl.NumberFormat(lang==="ar"?"ar-EG-u-nu-latn":"en-GB");fetch("/api/v1/meta/counts.json").then(function(r){return r.ok?r.json():null}).then(function(c){if(!c||!c.wings)return;slots.forEach(function(s){var n=c.wings[s.dataset.wingCount];if(typeof n==="number")s.textContent=s.dataset.tpl.replace("{n}",nf.format(n))+" — "})}).catch(function(){})};wdd.addEventListener("toggle",fill)}}})();
// Sticky-header offset for in-page jumps. The top bar wraps onto two or three rows depending on the
// language and the viewport, so its height is measured instead of guessed; a secondary sticky bar on
// the page (the world's section index, a course lesson's steps) is measured too. Writing
// scroll-padding-top on the root keeps an anchor target, scrollIntoView() and keyboard focus below the
// bars rather than under them (WCAG 2.2 2.4.11, Focus Not Obscured). The two custom properties let
// those page-level bars stick at the measured top instead of their old hard-coded offsets. This lives
// here, not in the stylesheet, so the fix changes one cached plain file instead of every page's CSS.
(function(){var h=document.querySelector("header.site");if(!h)return;var r=document.documentElement,sub=document.querySelector(".wl-views,.cx-steps");
var set=function(){var top=parseFloat(getComputedStyle(h).top)||0,hb=h.getBoundingClientRect().height+top,sh=sub&&getComputedStyle(sub).position==="sticky"?sub.getBoundingClientRect().height:0;r.style.setProperty("--topbar-h",Math.round(hb)+"px");r.style.setProperty("--subnav-h",Math.round(sh)+"px");r.style.scrollPaddingTop="calc("+Math.round(hb+sh)+"px + 1rem)"};
set();if(window.ResizeObserver){new ResizeObserver(set).observe(h);if(sub)new ResizeObserver(set).observe(sub)}addEventListener("resize",set);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(set)})();
(function(){var fb=document.getElementById("font-toggle"),root=document.documentElement;if(fb){var sy=function(){fb.setAttribute("aria-pressed",String(root.getAttribute("data-font")==="sans"))};sy();document.addEventListener("museum:preferences",sy);fb.addEventListener("click",function(){var nx=root.getAttribute("data-font")==="sans"?null:"sans";if(nx)root.setAttribute("data-font",nx);else root.removeAttribute("data-font");try{if(nx)writePreference("font",nx);else removePreference("font")}catch(e){}sy()})}})();
(function(){var el=document.documentElement,b=document.getElementById("theme");if(!b)return;var scheme=matchMedia("(prefers-color-scheme: dark)"),dk=function(){return el.getAttribute("data-theme")?el.getAttribute("data-theme")==="dark":scheme.matches},sy=function(){b.setAttribute("aria-label",dk()?b.dataset.toLight:b.dataset.toDark)};sy();if(typeof scheme.addEventListener==="function")scheme.addEventListener("change",sy);else if(typeof scheme.addListener==="function")scheme.addListener(sy);b.addEventListener("click",function(){var nx=dk()?"light":"dark";el.setAttribute("data-theme",nx);el.removeAttribute("data-surface");try{writePreference("theme",nx);removePreference("a11y:surface")}catch(e){}sy();document.dispatchEvent(new Event("museum:appearance"))});document.addEventListener("museum:appearance",sy)})();
(function(){var d=document.getElementById("a11y-prefs"),r=document.documentElement;if(!d)return;var g=function(k){try{return readPreference("a11y:"+k)}catch(e){return null}},st=function(k,v){try{if(v==null)removePreference("a11y:"+k);else writePreference("a11y:"+k,v)}catch(e){}};var S=[100,110,125,150],z=parseInt(g("textsize")||"100",10);if(S.indexOf(z)<0)z=100;var o=d.querySelector("[data-ts-out]"),A=function(v){r.style.fontSize=v>100?v+"%":"";if(o)o.textContent=v+"%";st("textsize",v>100?String(v):null)};A(z);d.querySelectorAll("[data-ts]").forEach(function(b){b.addEventListener("click",function(){var i=S.indexOf(z)+(b.dataset.ts=="+"?1:-1);z=S[Math.max(0,Math.min(S.length-1,i))];A(z)})});var M={leading:"roomy",contrast:"high",motion:"reduce",links:"underline"};d.querySelectorAll("[data-pref]").forEach(function(c){var k=c.dataset.pref,v=M[k],n="data-"+k,a=function(f){if(f)r.setAttribute(n,v);else r.removeAttribute(n);st(k,f?v:null)},f=g(k)===v;c.checked=f;a(f);c.addEventListener("change",function(){a(c.checked)})});document.addEventListener("museum:preferences",function(){z=parseInt(g("textsize")||"100",10);if(S.indexOf(z)<0)z=100;A(z);d.querySelectorAll("[data-pref]").forEach(function(c){c.checked=g(c.dataset.pref)===M[c.dataset.pref];c.dispatchEvent(new Event("change"))})});d.addEventListener("keydown",function(e){if(e.key==="Escape"&&d.open){e.preventDefault();d.open=false;var m=d.querySelector("summary");if(m)m.focus()}});document.addEventListener("click",function(e){if(d.open&&!d.contains(e.target))d.open=false})})();

// Footer version. The page carries no version number, so a release changes one small file (api/v1/meta/deploy.json,
// written by the deploy) instead of every page. Without JavaScript, or where the file does not exist (a local
// preview, the GitHub Pages mirror), the footer simply shows the changelog link.
(function(){var el=document.querySelector("[data-site-version]");if(!el)return;var go=function(){fetch("/api/v1/meta/deploy.json").then(function(r){return r.ok?r.json():null}).then(function(d){if(!d||!d.version)return;el.textContent="v"+d.version+(d.version_date?" \u00b7 "+d.version_date:"")}).catch(function(){})};if(window.requestIdleCallback)requestIdleCallback(go);else setTimeout(go,1)})();

// Put the tools in the compact menu without duplicating controls or event listeners.
(function () {
  const header = document.querySelector("header.site.topbar");
  if (!header) return;
  const nav = header.querySelector("#site-nav");
  const tools = header.querySelector(".nav-tools");
  const button = header.querySelector("#menu-btn");
  // Old cached HTML may receive this plain script during a staged publication.
  // Its original stylesheet still uses 720px; the new shell marks its own layout.
  const compact = matchMedia(document.body.classList.contains("museum-shell")
    ? "(max-width: 1100px), (max-height: 500px)"
    : "(max-width: 720px), (max-height: 500px)");
  if (nav && tools && button) {
    const row = tools.parentElement;
    const originalFlexWrap = nav.style.flexWrap;
    const originalJustifyContent = nav.style.justifyContent;
    // CSS can hide a focused desktop link before the media-change callback.
    // The desktop tools are siblings of nav. Listen on their common owner so
    // a CSS-triggered blur is caught before relocation loses the focused node.
    header.addEventListener("focusout", event => {
      if (!nav.contains(event.target) && !tools.contains(event.target)) return;
      if (compact.matches && !event.relatedTarget && !nav.classList.contains("open") && getComputedStyle(nav).display === "none") button.focus({ preventScroll: true });
    });
    function arrange() {
      const focused = tools.contains(document.activeElement) || nav.contains(document.activeElement) ? document.activeElement : null;
      nav.classList.remove("open");
      nav.style.maxHeight = "";
      button.setAttribute("aria-expanded", "false");
      if (compact.matches) {
        // Old cached CSS also inherits desktop wrapping and alignment.
        nav.style.flexWrap = "nowrap";
        nav.style.justifyContent = "flex-start";
        if (tools.parentElement !== nav) nav.append(tools);
        if (focused) button.focus({ preventScroll: true });
      } else {
        nav.style.flexWrap = originalFlexWrap;
        nav.style.justifyContent = originalJustifyContent;
        if (tools.parentElement !== row || tools.nextElementSibling !== nav) row.insertBefore(tools, nav);
        focused?.focus({ preventScroll: true });
      }
    }
    // Native focus scrolling can leave a control partly clipped by this menu's
    // shorter scrollport. Adjust only that scrollport, never the document.
    nav.addEventListener("focusin", event => {
      const target = event.target;
      requestAnimationFrame(() => {
        if (!compact.matches || !nav.classList.contains("open") || document.activeElement !== target) return;
        const bounds = nav.getBoundingClientRect();
        const focused = target.getBoundingClientRect();
        const top = bounds.top + nav.clientTop + 4;
        const bottom = bounds.top + nav.clientTop + nav.clientHeight - 4;
        if (focused.top < top) nav.scrollTop += focused.top - top;
        else if (focused.bottom > bottom) nav.scrollTop += focused.bottom - bottom;
      });
    });
    // Leaving an open compact menu must expose the control just reached.
    // Keep the new focus; exclude Menu so its pointer toggle still runs once.
    document.addEventListener("focusin", event => {
      if (!compact.matches || !nav.classList.contains("open") || nav.contains(event.target) || button.contains(event.target)) return;
      nav.classList.remove("open");
      nav.style.maxHeight = "";
      button.setAttribute("aria-expanded", "false");
    });
    arrange();
    if (typeof compact.addEventListener === "function") compact.addEventListener("change", arrange);
    else compact.addListener?.(arrange);
    document.addEventListener("click", event => {
      if (!nav.classList.contains("open") || button.contains(event.target)) return;
      if (!nav.contains(event.target) || event.target.closest("a[href]")) button.click();
    });
  }
  // Close only the header disclosure whose focus has moved elsewhere.
  // Its summary and native controls remain inside; no focus is restored here.
  document.addEventListener("focusin", event => {
    header.querySelectorAll("details[data-dd][open], #a11y-prefs[open], .language-menu[open]").forEach(disclosure => {
      if (!disclosure.contains(event.target)) disclosure.open = false;
    });
  });
  const measure = () => {
    if (nav?.classList.contains("open")) {
      nav.style.maxHeight = Math.max(0, innerHeight - nav.getBoundingClientRect().top - 8) + "px";
    }
  };
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(header);
  window.addEventListener("resize", measure);
})();



(function () {
// Native keyboard focus can leave a partially visible horizontal control clipped.
// Observe input modality without changing keyboard, pointer, or camera behavior.
let horizontalKeyboardFocus = true;
let horizontalFocusTimer = 0;
document.addEventListener('keydown', () => { horizontalKeyboardFocus = true; }, true);
const horizontalPointerInput = () => { horizontalKeyboardFocus = false; clearTimeout(horizontalFocusTimer); };
if ('PointerEvent' in window) document.addEventListener('pointerdown', horizontalPointerInput, true);
else {
  document.addEventListener('mousedown', horizontalPointerInput, true);
  document.addEventListener('touchstart', horizontalPointerInput, { capture: true, passive: true });
}
function nearestFocusDelta(start, end, minimum, maximum) {
  if (maximum <= minimum) return 0;
  // A target larger than the available space cannot fit. Keep a spanning
  // target still; otherwise reveal its nearest edge without oscillating.
  if (end - start > maximum - minimum) {
    return start > minimum ? start - minimum : end < maximum ? end - maximum : 0;
  }
  return start < minimum ? start - minimum : end > maximum ? end - maximum : 0;
}
function revealHorizontalFocus(target) {
  if (!(target instanceof Element) || !target.closest('.museum-shell main')) return;
  const scrollers = [];
  for (let parent = target.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (parent.scrollWidth > parent.clientWidth + 1 && /^(auto|scroll)$/.test(getComputedStyle(parent).overflowX)) scrollers.push(parent);
  }
  if (!scrollers.length) return;
  // Keep the current page position while cancelling an older smooth focus
  // scroll; otherwise it can carry the newly focused control off-screen later.
  window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
  for (const parent of scrollers) parent.scrollTo({ left: parent.scrollLeft, top: parent.scrollTop, behavior: 'instant' });
  // Native focus can leave a partly visible SVG descendant clipped or keep a
  // previous focus scroll in flight. Nearest reveal is confined to this target.
  target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  for (const parent of scrollers) {
    const box = parent.getBoundingClientRect(), item = target.getBoundingClientRect();
    const left = box.left + parent.clientLeft, right = left + parent.clientWidth;
    const margin = item.width + 8 <= parent.clientWidth ? 4 : 0;
    const delta = nearestFocusDelta(item.left, item.right, left + margin, right - margin);
    const top = box.top + parent.clientTop, bottom = top + parent.clientHeight;
    const verticalMargin = item.height + 8 <= parent.clientHeight ? 4 : 0;
    const vertical = /^(auto|scroll)$/.test(getComputedStyle(parent).overflowY)
      ? nearestFocusDelta(item.top, item.bottom, top + verticalMargin, bottom - verticalMargin) : 0;
    if (Math.abs(delta) > .5 || Math.abs(vertical) > .5) parent.scrollBy({ left: delta, top: vertical, behavior: 'instant' });
  }
  // An explicitly marked readout belongs to this widget. Keep its live text
  // available while revealing the focused diagram control above the overlay.
  const overlay = target.closest('[data-focus-widget]')?.querySelector('[data-focus-overlay]');
  for (let pass = 0; pass < 2; pass++) {
    const item = target.getBoundingClientRect();
    const top = Math.max(0, document.querySelector('header.site')?.getBoundingClientRect().bottom || 0) + 4;
    let bottom = innerHeight - 4;
    if (overlay && !overlay.contains(target) && /^(fixed|sticky)$/.test(getComputedStyle(overlay).position)) {
      const panel = overlay.getBoundingClientRect();
      if (panel.width && panel.height && panel.right > item.left && panel.left < item.right) bottom = Math.min(bottom, panel.top - 4);
    }
    // For an oversized arc, reveal the portion inside its scrollports rather
    // than alternating between edges that cannot both fit in the viewport.
    let itemTop = item.top, itemBottom = item.bottom;
    for (const parent of scrollers) {
      if (!/^(auto|scroll|hidden|clip)$/.test(getComputedStyle(parent).overflowY)) continue;
      const box = parent.getBoundingClientRect(), edge = box.top + parent.clientTop;
      itemTop = Math.max(itemTop, edge); itemBottom = Math.min(itemBottom, edge + parent.clientHeight);
    }
    const delta = nearestFocusDelta(itemTop, itemBottom, top, bottom);
    if (Math.abs(delta) <= .5) break;
    window.scrollBy({ top: delta, behavior: 'instant' });
  }
}
document.addEventListener('focusin', event => {
  const target = event.target;
  clearTimeout(horizontalFocusTimer);
  if (!horizontalKeyboardFocus) return;
  horizontalFocusTimer = setTimeout(() => {
    if (horizontalKeyboardFocus && document.activeElement === target) revealHorizontalFocus(target);
  }, 0);
});
})();

// Museum Without Walls preferences. The light/dark key remains compatible with
// standalone galleries; white is an additional light surface, never a third theme.
(function () {
  const root = document.documentElement;
  const panel = document.getElementById("a11y-prefs");
  const get = key => { try { return readPreference(key); } catch { return null; } };
  const set = (key, value) => { try { value == null ? removePreference(key) : writePreference(key, value); } catch {} };
  const appearance = panel?.querySelector("[data-appearance]");
  const effects = panel?.querySelector("[data-effects-choice]");
  const view = panel?.querySelector("[data-view-choice]");
  const syncAppearance = () => {
    if (!appearance) return;
    appearance.value = root.dataset.theme === "light" && root.dataset.surface === "white" ? "white" : root.dataset.theme || "system";
  };
  syncAppearance();
  appearance?.addEventListener("change", () => {
    const value = appearance.value;
    if (value === "system") { delete root.dataset.theme; set("theme", null); }
    else { root.dataset.theme = value === "dark" ? "dark" : "light"; set("theme", root.dataset.theme); }
    if (value === "white") { root.dataset.surface = "white"; set("a11y:surface", "white"); }
    else { delete root.dataset.surface; set("a11y:surface", null); }
    document.dispatchEvent(new Event("museum:appearance"));
  });
  document.addEventListener("museum:appearance", syncAppearance);
  // Optional capability hints, not benchmarks or browser identification. They
  // change ornament only; routes, controls, text and data remain available.
  const connection = navigator.connection;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let effectsChoice = get("a11y:effects") || "auto";
  if (!["auto", "reduced", "full"].includes(effectsChoice)) effectsChoice = "auto";
  const applyEffects = () => {
    const constrained = Boolean(connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || "") || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2));
    const reduced = motion.matches || root.dataset.motion === "reduce" || effectsChoice === "reduced" || (effectsChoice === "auto" && constrained);
    if (reduced) root.dataset.effects = "reduced"; else delete root.dataset.effects;
    if (effects) effects.value = effectsChoice;
  };
  effects?.addEventListener("change", () => { effectsChoice = effects.value; set("a11y:effects", effectsChoice === "auto" ? null : effectsChoice); applyEffects(); });
  connection?.addEventListener?.("change", applyEffects);
  if (typeof motion.addEventListener === "function") motion.addEventListener("change", applyEffects);
  else motion.addListener?.(applyEffects);
  panel?.querySelector('[data-pref="motion"]')?.addEventListener("change", applyEffects);
  applyEffects();
  if (view) {
    view.value = root.dataset.view === "tv" ? "tv" : "standard";
    view.addEventListener("change", () => {
      if (view.value === "tv") { root.dataset.view = "tv"; set("a11y:view", "tv"); }
      else { delete root.dataset.view; set("a11y:view", null); }
    });
  }
  const restore = () => {
    // A cached document may return after a preference changed on another page.
    // Read all values first: blocked storage must not erase in-memory choices.
    let saved;
    try {
      saved = Object.fromEntries(["theme", "font", "a11y:surface", "a11y:effects", "a11y:view"].map(key => [key, readPreference(key)]));
    } catch { return; }
    if (["light", "dark"].includes(saved.theme)) root.dataset.theme = saved.theme;
    else delete root.dataset.theme;
    if (saved["a11y:surface"] === "white" && saved.theme !== "dark") { root.dataset.theme = "light"; root.dataset.surface = "white"; }
    else delete root.dataset.surface;
    if (saved.font === "sans") root.dataset.font = "sans"; else delete root.dataset.font;
    if (saved["a11y:view"] === "tv") root.dataset.view = "tv"; else delete root.dataset.view;
    if (view) view.value = root.dataset.view || "standard";
    effectsChoice = ["reduced", "full"].includes(saved["a11y:effects"]) ? saved["a11y:effects"] : "auto";
    document.dispatchEvent(new Event("museum:preferences"));
    document.dispatchEvent(new Event("museum:appearance"));
    applyEffects();
  };
  addEventListener("pageshow", event => { if (event.persisted) restore(); });
  addEventListener("storage", event => { if (event.key == null || event.key === "theme" || event.key === "font" || event.key.startsWith("a11y:")) restore(); });
  // Language and accessibility disclosures retain native semantics and Escape.
  document.querySelectorAll(".language-menu").forEach(menu => {
    menu.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !menu.open) return;
      event.preventDefault(); menu.open = false; menu.querySelector("summary").focus();
    });
    document.addEventListener("click", event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  });
  // Explicit TV mode: only marked navigation regions participate. Never capture
  // game, map, media, search, editor, form or native disclosure key handling.
  document.addEventListener("keydown", event => {
    if (root.dataset.view !== "tv" || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || active.closest('input,select,textarea,[contenteditable],video,audio,canvas,[role="application"]')) return;
    const region = active.closest("[data-tv-region]");
    if (!region) return;
    const arrows = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (!arrows.includes(event.key)) return;
    const controls = Array.from(region.querySelectorAll('a[href],button:not([disabled])')).filter(el => el.getClientRects().length && !el.closest("[hidden]"));
    const index = controls.indexOf(active);
    if (index < 0) return;
    const bounds = active.getBoundingClientRect(), origin = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
    const sign = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const candidates = controls.filter(control => control !== active).map(control => {
      const r = control.getBoundingClientRect(), dx = r.x + r.width / 2 - origin.x, dy = r.y + r.height / 2 - origin.y;
      return { control, along: (horizontal ? dx : dy) * sign, across: Math.abs(horizontal ? dy : dx) };
    }).filter(item => item.along > 1).sort((a, b) => (a.along + a.across * 3) - (b.along + b.across * 3));
    const target = candidates[0]?.control;
    if (target) { event.preventDefault(); target.focus(); }
  });
})();

// The School and the University are sites of their own, so a browser keeps their settings apart from the
// museum's: neither can read the appearance chosen here, and each opened in the device's own light or dark
// whatever the museum was showing. A link to either one therefore carries the museum's appearance in its
// fragment (#theme=system|light|dark|white), which is never sent to a server. Each site takes it only when
// it would otherwise open in the opposite of the museum (school/src/client/ui.js,
// university/src/client/appearance.ts) and removes it from the address. The fragment is added as the link
// is followed and taken off again at once, so a link that is copied or shared stays plain. The test copy of
// the museum (UAT) serves the same file and points its links at the two sites' own test hosts.
(function () {
  const HOSTS = ['school.islam.museum', 'university.islam.museum', 'uat-school.islam.museum', 'uat-university.islam.museum'];
  const carry = event => {
    if (event.type === 'auxclick' && event.button !== 1) return; // a middle click opens a tab; other buttons follow nothing
    const link = event.target?.closest?.('a[href]');
    if (!link || link.protocol !== 'https:' || !HOSTS.includes(link.hostname) || link.hash) return;
    const root = document.documentElement, theme = root.dataset.theme;
    const look = theme === 'light' && root.dataset.surface === 'white' ? 'white' : theme === 'light' || theme === 'dark' ? theme : 'system';
    const plain = link.getAttribute('href');
    link.hash = `theme=${look}`;
    setTimeout(() => link.setAttribute('href', plain), 0);
  };
  document.addEventListener('click', carry, true);
  document.addEventListener('auxclick', carry, true);
})();

// All legacy fragment destinations stay in the document. Reveal their containing
// disclosures for direct links, history traversal, keyboard links and print.
(function () {
  const restoreAtmosphere = () => {
    const scenes = ['arcade', 'vault', 'court', 'screen'];
    const saved = history.state?.museumAtmosphere;
    const scene = scenes.includes(saved) ? saved : document.documentElement.dataset.atmosphere;
    if (!scenes.includes(scene)) return;
    document.documentElement.dataset.atmosphere = scene;
    try { sessionStorage.setItem('museum:atmosphere', scene); } catch { /* Optional continuity. */ }
  };
  addEventListener('pageshow', event => { if (event.persisted) restoreAtmosphere(); });
  addEventListener('popstate', restoreAtmosphere);
  const reveal = () => {
    if (!location.hash) return;
    let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id) || document.getElementsByName(id)[0];
    if (!target) return;
    let parent = target.parentElement, opened = false;
    while (parent) { if (parent instanceof HTMLDetailsElement && !parent.open) { parent.open = true; opened = true; } parent = parent.parentElement; }
    if (opened) requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: "instant" }));
  };
  addEventListener("hashchange", reveal);
  addEventListener("pageshow", reveal);
  reveal();
  let printed = [];
  addEventListener("beforeprint", () => {
    // Some browsers emit beforeprint again when preview is rendered. Keep the
    // original closed state until afterprint rather than replacing it with [].
    document.querySelectorAll(".museum-directory:not([open])").forEach(detail => {
      if (!printed.includes(detail)) printed.push(detail);
      detail.open = true;
    });
  });
  addEventListener("afterprint", () => { printed.forEach(detail => { detail.open = false; }); printed = []; });
})();

})();
