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
(function(){var S=["ar","en","ur","fr","es","tr","id"],get=function(){try{return localStorage.getItem("lang")}catch(e){return null}};
try{var sw=document.querySelector(".lang-switch");if(sw)sw.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a[hreflang]"):null;if(a&&S.indexOf(a.getAttribute("hreflang"))>=0){var code=a.getAttribute("hreflang");try{localStorage.setItem("lang",code)}catch(e){}try{document.cookie="im-lang="+code+"; Domain=.islam.museum; Path=/; Max-Age=31536000; SameSite=Lax"}catch(e){}}})}catch(e){}
if(location.pathname!=="/")return;try{if(/bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent||""))return;var c=get(),l=S.indexOf(c)>=0?c:String(navigator.language||(navigator.languages||[])[0]||"").toLowerCase().split("-")[0];if(l!=="ar"&&S.indexOf(l)>=0)location.replace("/"+l+"/"+location.search+location.hash)}catch(e){}})();
(function(){var mb=document.getElementById("menu-btn"),nav=document.getElementById("site-nav");if(mb&&nav){var setOpen=function(o,b){nav.classList.toggle("open",o);if(o){var w=window.visualViewport?window.visualViewport.height:window.innerHeight;nav.style.maxHeight=Math.max(160,Math.floor(w-nav.getBoundingClientRect().top-8))+"px"}else nav.style.maxHeight="";mb.setAttribute("aria-expanded",String(o));if(o){var f=nav.querySelector("summary,a");if(f)f.focus()}else if(b)mb.focus()};mb.addEventListener("click",function(){setOpen(!nav.classList.contains("open"),false)});document.addEventListener("keydown",function(e){if(e.key!=="Escape"||e.defaultPrevented)return;if(nav.classList.contains("open"))setOpen(false,true);nav.querySelectorAll("details[open]").forEach(function(d){d.removeAttribute("open");var s=d.querySelector("summary");if(s&&d.contains(document.activeElement))s.focus()})});nav.querySelectorAll("details[data-dd]").forEach(function(d){d.addEventListener("toggle",function(){if(d.open)nav.querySelectorAll("details[data-dd]").forEach(function(o){if(o!==d)o.removeAttribute("open")});var m=d.querySelector(".dd-menu");if(d.open&&m&&getComputedStyle(m).position==="absolute"){var v=window.visualViewport?window.visualViewport.height:window.innerHeight;m.style.maxHeight=Math.max(160,Math.floor(v-d.querySelector("summary").getBoundingClientRect().bottom-8-12))+"px"}})});document.addEventListener("click",function(e){if(!nav.contains(e.target))nav.querySelectorAll("details[data-dd][open]").forEach(function(d){d.removeAttribute("open")})});var slots=nav.querySelectorAll("[data-wing-count]"),wdd=slots.length?slots[0].closest("details"):null;if(wdd){var fill=function(){if(!wdd.open)return;wdd.removeEventListener("toggle",fill);var lang=document.documentElement.lang,nf=new Intl.NumberFormat(lang==="ar"?"ar-EG-u-nu-latn":"en-GB");fetch("/api/v1/meta/counts.json").then(function(r){return r.ok?r.json():null}).then(function(c){if(!c||!c.wings)return;slots.forEach(function(s){var n=c.wings[s.dataset.wingCount];if(typeof n==="number")s.textContent=s.dataset.tpl.replace("{n}",nf.format(n))+" — "})}).catch(function(){})};wdd.addEventListener("toggle",fill)}}})();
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
(function(){var fb=document.getElementById("font-toggle"),root=document.documentElement;if(fb){var sy=function(){fb.setAttribute("aria-pressed",String(root.getAttribute("data-font")==="sans"))};sy();fb.addEventListener("click",function(){var nx=root.getAttribute("data-font")==="sans"?null:"sans";if(nx)root.setAttribute("data-font",nx);else root.removeAttribute("data-font");try{if(nx)localStorage.setItem("font",nx);else localStorage.removeItem("font")}catch(e){}sy()})}})();
(function(){var el=document.documentElement,b=document.getElementById("theme");if(!b)return;var dk=function(){return el.getAttribute("data-theme")?el.getAttribute("data-theme")==="dark":matchMedia("(prefers-color-scheme: dark)").matches},sy=function(){b.setAttribute("aria-label",dk()?b.dataset.toLight:b.dataset.toDark)};sy();b.addEventListener("click",function(){var nx=dk()?"light":"dark";el.setAttribute("data-theme",nx);try{localStorage.setItem("theme",nx)}catch(e){}sy()})})();
(function(){var d=document.getElementById("a11y-prefs"),r=document.documentElement;if(!d)return;var g=function(k){try{return localStorage.getItem("a11y:"+k)}catch(e){return null}},st=function(k,v){try{if(v==null)localStorage.removeItem("a11y:"+k);else localStorage.setItem("a11y:"+k,v)}catch(e){}};var S=[100,110,125,150],z=parseInt(g("textsize")||"100",10);if(S.indexOf(z)<0)z=100;var o=d.querySelector("[data-ts-out]"),A=function(v){r.style.fontSize=v>100?v+"%":"";if(o)o.textContent=v+"%";st("textsize",v>100?String(v):null)};A(z);d.querySelectorAll("[data-ts]").forEach(function(b){b.addEventListener("click",function(){var i=S.indexOf(z)+(b.dataset.ts=="+"?1:-1);z=S[Math.max(0,Math.min(S.length-1,i))];A(z)})});var M={leading:"roomy",contrast:"high",motion:"reduce",links:"underline"};d.querySelectorAll("[data-pref]").forEach(function(c){var k=c.dataset.pref,v=M[k],n="data-"+k,a=function(f){if(f)r.setAttribute(n,v);else r.removeAttribute(n);st(k,f?v:null)},f=g(k)===v;c.checked=f;a(f);c.addEventListener("change",function(){a(c.checked)})});d.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();d.open=false;var m=d.querySelector("summary");if(m)m.focus()}});document.addEventListener("click",function(e){if(d.open&&!d.contains(e.target))d.open=false})})();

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
  const compact = matchMedia("(max-width: 720px), (max-height: 500px)");
  if (nav && tools && button) {
    const row = tools.parentElement;
    function arrange() {
      nav.classList.remove("open");
      nav.style.maxHeight = "";
      button.setAttribute("aria-expanded", "false");
      (compact.matches ? nav : row).append(tools);
    }
    arrange();
    compact.addEventListener("change", arrange);
    document.addEventListener("click", event => {
      if (!nav.classList.contains("open") || button.contains(event.target)) return;
      if (!nav.contains(event.target) || event.target.closest("a[href]")) button.click();
    });
  }
  const measure = () => {
    if (nav?.classList.contains("open")) {
      nav.style.maxHeight = Math.max(0, innerHeight - nav.getBoundingClientRect().top - 8) + "px";
    }
  };
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(header);
  window.addEventListener("resize", measure);
})();
