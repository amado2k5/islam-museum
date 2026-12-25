// The page itself: the light or dark choice it shares with the museum, and the prompts for assistants.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { contentType, securityHeaders } from "../../workers/ask/src/route.js";
import { LANGS, RTL, languageOf } from "../src/engine/lang/list.js";
import { TEXT } from "../src/ui/text/index.js";
import { honour } from "../src/ui/honour.js";
import { pageOf } from "../tools/site.mjs";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"), template = read("ask/src/ui/index.html"), pages = Object.fromEntries(LANGS.map((l) => [l, pageOf(template, l, { release: "20260101-00000000000", figures: "FIGURES" })])), page = pages.en, theme = read("ask/src/ui/theme.js"), bridge = read("site/public/shell/theme/bridge.js");
test("the choice of light or dark is the museum's, and needs no cookie", () => {
  assert.ok(page.indexOf("theme.js") < page.indexOf("style.css"), "before the first paint"); assert.match(page, /<button id="theme"[^>]*aria-label/);
  assert.match(read("ask/src/ui/style.css"), /:root\[data-theme="dark"\]/); assert.match(read("ask/tools/site.mjs"), /"theme\.js"/);
  for (const code of [theme, bridge]) assert.doesNotMatch(code, /document\.cookie|fetch\(|, "\*"\)/);
  assert.match(securityHeaders(false)["content-security-policy"], /frame-src https:\/\/islam\.museum https:\/\/uat\.islam\.museum;/);
  const known = new RegExp(bridge.match(/\/(\^https:.+?\$)\/\.test\(ask\)/)[1]);
  for (const [origin, yes] of [["https://ask.islam.museum", true], ["https://uat-ask.islam.museum", true], ["https://ask.islam.museum.example.com", false], ["https://example.com", false], ["http://ask.islam.museum", false]]) assert.equal(known.test(origin), yes, origin);
});
test("each assistant has its steps and a prompt that names the tool and its limits", () => {
  const rulings = { en: /rulings/, ar: /أحكامًا شرعية/, ur: /شرعی حکم/, fr: /avis religieux/, es: /dictámenes religiosos/, tr: /Dinî hüküm/, id: /fatwa/ };
  for (const l of LANGS) for (const a of ["claude", "chatgpt", "gemini", "devin"]) {
    const p = pages[l].match(new RegExp(`<blockquote id="p-${a}">([^<]+)</blockquote>`))?.[1]; assert.ok(p, `${l} ${a}`);
    for (const must of [/ask_islam_museum/, /"answered": false/, rulings[l]]) assert.match(p, must, `${l} ${a}`);
    assert.match(pages[l], new RegExp(`data-copy="p-${a}"`)); assert.ok(p.length < 1400, `${l} ${a}: fits in custom instructions`);
  }
});

test("the models section links only to published models and says what they cannot do", () => {
  const part = page.slice(page.indexOf('id="models"'), page.indexOf("</main>"));
  for (const must of ["huggingface.co/amado2020/islam-museum-static-en", "huggingface.co/amado2020/islam-museum-embed-en-0.6b", "releases/tag/embed-en-0.6b-1.0.0", "zenodo.org/records/25607311", "kaggle.com/models/amado2k5/islam-museum-embed-en-0-6b", "modelscope.ai/models/islam_museum/islam-museum-embed-en-0.6b", "ollama.com/ahamdy/islam-museum-embed-en-0.6b", "dev.to/amado2k5/build-your-own-embedding-model", "ollama pull hf.co/amado2020/islam-museum-embed-en-0.6b:Q8_0", "83.2%", "had fewer right pages", "github.com/amado2k5/islam-museum-models", "zenodo.org/records/25514855", "kaggle.com/models/amado2k5/islam-museum-static-en", "modelscope.ai/models/islam_museum/islam-museum-static-en", "79.4%", "do not write answers", "no Ollama version", 'data-copy="m-code"', 'data-copy="m-ocode"', 'data-copy="p-model"']) assert.ok(part.includes(must), must);
  assert.doesNotMatch(part, /planned|in preparation|coming soon/i); // no model is promised before the founder asks for it (24 December 2026)
});

test("the emblem and the icons are the museum's own files", () => {
  const url = (p) => new URL(`../../${p}`, import.meta.url), used = [...template.matchAll(/\{\{base\}\}brand\/([a-z0-9-]+\.(?:webp|png))/g)].map((m) => m[1]);
  assert.deepEqual(used.sort(), ["apple-touch-icon.png", "favicon-32.png", "favicon-64.png", "mark-dark-128.webp"]); assert.match(read("ask/tools/site.mjs"), /"brand"/);
  for (const f of used) {
    const mine = readFileSync(url(`ask/src/ui/brand/${f}`)), theirs = url(`site/public/${f.startsWith("mark-") ? "brand/" : ""}${f}`);
    assert.match(contentType(f), /^image\//); assert.ok(existsSync(theirs), f); assert.ok(mine.equals(readFileSync(theirs)), `${f} differs from the museum's`);
  }
});

test("every language has every text, and no text is left in English", () => {
  const same = new Set(["museum"]); // "Museum" is also the Indonesian word
  for (const l of LANGS) {
    assert.deepEqual(Object.keys(TEXT[l]).sort(), Object.keys(TEXT.en).sort(), l); assert.equal(TEXT[l].examples.length, 24, l); assert.equal(TEXT[l].tries.length, 4, l); assert.equal(TEXT[l].m_tries.length, 4, l); assert.equal(TEXT[l].th.length, 5, l);
    for (const [k, v] of Object.entries(TEXT[l])) {
      if (typeof v === "string") assert.ok(v.trim(), `${l} ${k}`);
      if (l !== "en" && typeof v === "string" && !same.has(k) && !(l === "fr" && ["r_q", "r_page", "source", "sources", "partial"].includes(k)) && !(l === "id" && k === "copyprompt")) assert.notEqual(v, TEXT.en[k], `${l} ${k}`);
    }
    for (const k of ["name", "desc", "og", "dark", "light", "sites", "languages", "placeholder", "answer", "copyaddr", "copyfor", "copycmds", "copyagent"]) assert.doesNotMatch(TEXT[l][k], /["<>]/, `${l} ${k} is written into an attribute`);
    assert.match(TEXT[l].crisis2, /\{link\}.*988/, l); assert.match(TEXT[l].noscript, /\{browse\}/, l); assert.match(TEXT[l].copyfor, /\{x\}/, l);
  }
  // the page's rules hold here as in the museum: no honorific is typed, and an Arabic parenthesis is isolated
  for (const l of LANGS) assert.doesNotMatch(JSON.stringify(TEXT[l]), /ﷺ|صلى الله عليه|رضي الله عن|رضی اللہ عن|صلی اللہ علیہ/, l);
  for (const l of RTL) assert.doesNotMatch(JSON.stringify(TEXT[l]), /(?<!\u2066)\([^)]*[\u0600-\u06ff]/, l);
});
test("each page is in its language, points to the other six, and to the museum in that language", () => {
  for (const l of LANGS) {
    const p = pages[l]; assert.ok(p.includes(`<html lang="${l}" dir="${RTL.includes(l) ? "rtl" : "ltr"}">`), l); assert.doesNotMatch(p, /\{\{|undefined/, l);
    assert.ok(p.includes(`<link rel="canonical" href="https://ask.islam.museum/${l === "en" ? "" : `${l}/`}">`), l); assert.equal((p.match(/rel="alternate" hreflang=/g) ?? []).length, 8, l);
    const row = p.match(/<nav class="tongues"[^>]*>(.*?)<\/nav>/)[1]; assert.equal((row.match(/<a /g) ?? []).length, 7, l); assert.equal((row.match(/aria-current/g) ?? []).length, 1, l);
    assert.ok(p.includes(`href="https://islam.museum/${l}/"`), l); assert.match(p, /FIGURES/);
  }
});
test("an example is written so that its language is known from it", () => { for (const l of LANGS) for (const q of TEXT[l].examples) assert.equal(languageOf(q, l), l, q); });
test("the honorific follows Muhammad's title in every language, and no other prophet's", () => {
  const add = (l, t, state = {}, next = "") => honour(t, { done: false, ...state }, next, l);
  for (const [l, t] of Object.entries({ en: "In Medina the Prophet built a mosque.", ar: "بنى النبي مسجدًا في المدينة.", ur: "مدینہ میں رسول اللہ نے مسجد بنائی۔", fr: "À Médine, le Prophète construisit une mosquée.", es: "En Medina, el Profeta construyó una mezquita.", tr: "Medine'de Hz. Muhammed bir mescit yaptırdı.", id: "Di Madinah, Rasulullah membangun masjid." })) assert.match(add(l, t), /\ufdfa/, l);
  for (const [l, t] of Object.entries({ en: "The Prophet Daniel is buried there.", ar: "دُفن هناك النبي دانيال.", ur: "عیسیٰ رسول اللہ کا ذکر ہے۔", fr: "Le prophète Daniel y est enterré, dit le Prophète Daniel.", es: "Allí está enterrado el Profeta Daniel.", tr: "Peygamber Danyal orada gömülüdür.", id: "Nabi Daniel dimakamkan di sana." })) assert.doesNotMatch(add(l, t), /\ufdfa/, l);
  assert.doesNotMatch(add("ar", "النبي", {}, "محمد"), /\ufdfa/); assert.doesNotMatch(add("ar", "كان النبي صابرًا.", { other: true }), /\ufdfa/); assert.doesNotMatch(add("ar", "لا إله إلا الله محمد رسول الله"), /\ufdfa/);
});
