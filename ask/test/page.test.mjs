// The page itself: the light or dark choice it shares with the museum, and the prompts for assistants.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { contentType, securityHeaders } from "../../workers/ask/src/route.js";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"), page = read("ask/src/ui/index.html"), theme = read("ask/src/ui/theme.js"), bridge = read("site/public/shell/theme/bridge.js");
test("the choice of light or dark is the museum's, and needs no cookie", () => {
  assert.ok(page.indexOf("theme.js") < page.indexOf("style.css"), "before the first paint"); assert.match(page, /<button id="theme"[^>]*aria-label/);
  assert.match(read("ask/src/ui/style.css"), /:root\[data-theme="dark"\]/); assert.match(read("ask/tools/site.mjs"), /"theme\.js"/);
  for (const code of [theme, bridge]) assert.doesNotMatch(code, /document\.cookie|fetch\(|, "\*"\)/);
  assert.match(securityHeaders(false)["content-security-policy"], /frame-src https:\/\/islam\.museum https:\/\/uat\.islam\.museum;/);
  const known = new RegExp(bridge.match(/\/(\^https:.+?\$)\/\.test\(ask\)/)[1]);
  for (const [origin, yes] of [["https://ask.islam.museum", true], ["https://uat-ask.islam.museum", true], ["https://ask.islam.museum.example.com", false], ["https://example.com", false], ["http://ask.islam.museum", false]]) assert.equal(known.test(origin), yes, origin);
});
test("each assistant has its steps and a prompt that names the tool and its limits", () => {
  for (const a of ["claude", "chatgpt", "gemini", "devin"]) {
    const p = page.match(new RegExp(`<blockquote id="p-${a}">([^<]+)</blockquote>`))?.[1]; assert.ok(p, a);
    for (const must of [/ask_islam_museum/, /answered/, /rulings/, /link/]) assert.match(p, must, a);
    assert.match(page, new RegExp(`data-copy="p-${a}"`)); assert.ok(p.length < 1400, `${a}: fits in custom instructions`);
  }
});

test("the models section links only to published models and says what they cannot do", () => {
  const part = page.slice(page.indexOf('id="models"'), page.indexOf("</main>"));
  for (const must of ["huggingface.co/amado2020/islam-museum-static-en", "github.com/amado2k5/islam-museum-models", "zenodo.org/records/25514855", "kaggle.com/models/amado2k5/islam-museum-static-en", "modelscope.ai/models/islam_museum/islam-museum-static-en", "79.4%", "do not write answers", "no Ollama version", 'data-copy="m-code"', 'data-copy="p-model"']) assert.ok(part.includes(must), must);
  for (const l of ["English", "Arabic", "Urdu", "French", "Spanish", "Turkish", "Indonesian"]) assert.ok(part.includes(l), l);
});

test("the emblem and the icons are the museum's own files", () => {
  const url = (p) => new URL(`../../${p}`, import.meta.url), used = [...page.matchAll(/\{\{base\}\}brand\/([a-z0-9-]+\.(?:webp|png))/g)].map((m) => m[1]);
  assert.deepEqual(used.sort(), ["apple-touch-icon.png", "favicon-32.png", "favicon-64.png", "mark-dark-128.webp"]); assert.match(read("ask/tools/site.mjs"), /"brand"/);
  for (const f of used) {
    const mine = readFileSync(url(`ask/src/ui/brand/${f}`)), theirs = url(`site/public/${f.startsWith("mark-") ? "brand/" : ""}${f}`);
    assert.match(contentType(f), /^image\//); assert.ok(existsSync(theirs), f); assert.ok(mine.equals(readFileSync(theirs)), `${f} differs from the museum's`);
  }
});
