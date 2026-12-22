// The short film of ask.islam.museum in the museum's seven languages: 1080 x 1920, a voice, captions, a quiet ambience.
// The page is the real one, driven by a real browser: real typing, real answers. It is recorded once; each language
// then gets its own captions, voice and last frame, and each scene lasts as long as its sentence.
//
//   node marketing/ask-film/make.mjs --site https://ask.islam.museum/ --out <folder> --voices <folder> [--sound <mp3>] [--lang en,ar] [--keep]
//
// <voices>/<lang>.mp3 is the five sentences of `say` in script.json, read in one go with a pause between them.
// --keep uses the page recording already in <out>. The recorder is the Place film's (marketing/place-walkthrough).
import { chromium } from "playwright";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Rec } from "../place-walkthrough/scripts/rec.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const SITE = arg("site", "https://ask.islam.museum/"), OUT = arg("out", join(HERE, "renders")), VOICES = arg("voices", ""), SOUND = arg("sound", "");
const LOCAL = /localhost/.test(SITE), TODAY = new Date(arg("date", new Date().toISOString().slice(0, 10)) + "T12:00:00");
mkdirSync(OUT, { recursive: true });
const { scenes, url, languages } = JSON.parse(readFileSync(join(HERE, "script.json"), "utf8"));
const LANGS = arg("lang", Object.keys(languages).join(",")).split(",");
const tool = (cmd, a) => { const r = spawnSync(cmd, a, { encoding: "utf8", maxBuffer: 1 << 26 }); if (r.status) throw new Error(r.stderr); return r; };
const run = (...a) => tool("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const length = (f) => Number(tool("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).stdout);

// ---- the page, once
// Each scene starts on a fresh page in its own browser, so they are recorded side by side.
async function record(s, i) {
  const r = await Rec.open({ width: 540, height: 760, dpr: 2, kind: "touch", colorScheme: "light" });
  // This browser's quick screenshot ignores the pixel ratio, so the picture is asked for at twice the size.
  const send = r.cdp.send.bind(r.cdp);
  r.cdp.send = async (name, o) => name !== "Page.captureScreenshot" ? send(name, o) : send(name, { ...o, clip: { x: 0, y: await r.page.evaluate(() => scrollY), width: 540, height: 760, scale: 2 } });
  const at = (sel) => r.page.evaluate((s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, sel);
  const answered = (q) => r.settle((q) => { const a = document.querySelector("#answer"); return !a.hidden && !a.hasAttribute("aria-busy") && a.querySelector(".youasked")?.textContent === q && !a.querySelector(".wait"); }, q);
  const glide = async (sel, seconds, room = 90) => { const [from, to] = await r.page.evaluate(([s, room]) => { const e = document.querySelector(s); return [scrollY, e ? Math.max(0, scrollY + e.getBoundingClientRect().top - room) : scrollY]; }, [sel, room]); const n = Math.round(seconds * 30); for (let i = 1; i <= n; i++) { const u = i / n, e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; await r.page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), from + (to - from) * e); await r.frame(); } };
  await r.goto(SITE);
  const dir = join(OUT, `s${i}.frames`); r.begin(dir);
  await r.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  if (s.lead) await r.hold(s.lead);
  const [x, y] = await at("#q"); await r.move(x, y, 0.5); r.ring = r.n; await r.page.click("#q"); await r.page.fill("#q", "");
  const pace = s.pace ?? 2;
  for (let k = 1; k <= s.ask.length; k += pace) { await r.page.fill("#q", s.ask.slice(0, k + pace - 1)); await r.frame(); }
  await r.page.fill("#q", s.ask); await r.hold(0.35); await r.page.press("#q", "Enter"); await answered(s.ask); r.x = r.y = -200;
  for (const [sel, seconds, hold] of s.look) { await glide(sel, seconds); await r.hold(hold); }
  run("-framerate", "30", "-i", join(dir, "f%05d.jpg"), "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", join(OUT, `s${i}.mp4`));
  console.log(`page ${i + 1}: ${(r.n / 30).toFixed(1)} s`);
  await r.close();
}
if (!process.argv.includes("--keep") || !scenes.every((_, i) => existsSync(join(OUT, `s${i}.mp4`)))) await Promise.all(scenes.map(record));

// ---- where the five sentences start: the four pauses that best fit their lengths
function sentences(file, say) {
  const all = length(file), log = tool("ffmpeg", ["-hide_banner", "-i", file, "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"]).stderr;
  const from = [...log.matchAll(/silence_start: ([\d.-]+)/g)].map((m) => Number(m[1])), to = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const gaps = from.map((a, i) => ({ a, b: to[i] ?? all })).filter((g) => g.a > 0.5 && g.b < all - 0.5);
  const chars = say.map((s) => s.length), sum = chars.reduce((a, b) => a + b); let run = 0; const due = chars.slice(0, -1).map((c) => ((run += c) / sum) * all);
  let best = null;
  (function pick(k, i, cost, got) {
    if (k === due.length) { if (!best || cost < best.cost) best = { cost, got }; return; }
    for (let j = i; j < gaps.length; j++) pick(k + 1, j + 1, cost + Math.abs((gaps[j].a + gaps[j].b) / 2 - due[k]) - 3 * Math.min(1, gaps[j].b - gaps[j].a), [...got, gaps[j]]);
  })(0, 0, 0, []);
  if (!best) throw new Error(`${file}: fewer than ${due.length} pauses`);
  const cuts = [{ b: 0 }, ...best.got, { a: all }];
  return say.map((_, i) => ({ from: Math.max(0, cuts[i].b - 0.08), to: Math.min(all, cuts[i + 1].a + 0.12) }));
}

// ---- cards: the caption above the page, and the last frame
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const FONT = { ar: "'Geeza Pro',serif", ur: "'Noto Nastaliq Urdu','Geeza Pro',serif" };
const css = (lang) => `*{box-sizing:border-box}body{margin:0;width:1080px;height:1920px;background:linear-gradient(170deg,#0a2533,#113f4e);color:#f9f8f6;font-family:${FONT[lang] ?? "Georgia,serif"};text-align:center}
.cap{height:400px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:${lang === "ur" ? 6 : 22}px;padding:50px 80px 16px;font-size:${lang === "ur" ? 46 : 58}px;line-height:${lang === "ur" ? 1.95 : 1.22};text-wrap:balance}.cap .g{font-size:${lang === "ur" ? 31 : 37}px;color:#e6c98a}
.end{height:1920px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:52px;padding:0 90px}.end h1{font-size:${lang === "ur" ? 84 : 100}px;margin:0;line-height:${lang === "ur" ? 1.9 : 1.12}}.end .u{font:74px Georgia,serif;color:#e6c98a}.end p{font-size:${lang === "ur" ? 42 : 48}px;margin:0;line-height:${lang === "ur" ? 2 : 1.38}}.end small{font-size:${lang === "ur" ? 27 : 30}px;line-height:${lang === "ur" ? 2.1 : 1.5};color:#c9d6da;max-width:860px}`;

const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const lang of LANGS) {
  const L = languages[lang], dir = join(OUT, lang), rtl = lang === "ar" || lang === "ur"; mkdirSync(dir, { recursive: true });
  const doc = (body) => `<!doctype html><html lang="${lang}" dir="${rtl ? "rtl" : "ltr"}"><meta charset="utf-8"><style>${css(lang)}</style>${body}`;
  const tag = { ar: "ar-EG-u-nu-latn", ur: "ur-PK-u-nu-latn", en: "en-GB" }[lang] ?? lang;
  const day = TODAY.toLocaleDateString(tag, { day: "numeric", month: "long", year: "numeric" });
  for (const i of scenes.keys()) {
    await page.setContent(doc(`<div class="cap"><div>${esc(L.cap[i])}</div>${L.gloss ? `<div class="g">${esc(L.gloss[i])}</div>` : ""}</div>`));
    await page.screenshot({ path: join(dir, `cap${i}.png`), clip: { x: 0, y: 0, width: 1080, height: 1920 } });
    if (await page.evaluate(() => document.querySelector(".cap").scrollHeight > 400)) throw new Error(`${lang}: caption ${i + 1} does not fit`);
  }
  await page.setContent(doc(`<div class="end"><h1>${esc(L.title)}</h1><div class="u" dir="ltr">${esc(url)}</div><p>${esc(L.line)}</p><small>${esc(L.note)} ${esc((LOCAL ? L.local : L.live).replace("{day}", day))}</small></div>`));
  await page.screenshot({ path: join(dir, "end.png") });

  const voice = join(VOICES, `${lang}.mp3`), cut = sentences(voice, L.say), parts = [], says = []; let t = 0;
  for (const [i, c] of cut.entries()) {
    const last = i === scenes.length, lead = i ? 0.3 : 0.5, need = lead + (c.to - c.from) + (last ? 2.2 : 0.35), out = join(dir, `p${i}.mp4`);
    const seconds = last ? need : Math.max(need, length(join(OUT, `s${i}.mp4`)));
    if (last) run("-loop", "1", "-framerate", "30", "-t", seconds.toFixed(3), "-i", join(dir, "end.png"), "-vf", "fade=in:0:12,format=yuv420p", "-c:v", "libx264", "-crf", "16", out);
    else run("-loop", "1", "-framerate", "30", "-i", join(dir, `cap${i}.png`), "-i", join(OUT, `s${i}.mp4`), "-filter_complex", "[1]tpad=stop_mode=clone:stop_duration=20[p];[0][p]overlay=0:400,format=yuv420p", "-t", seconds.toFixed(3), "-r", "30", "-c:v", "libx264", "-crf", "16", out);
    parts.push(out); says.push({ ...c, at: t + lead }); t += Math.round(seconds * 30) / 30;
  }
  writeFileSync(join(dir, "list.txt"), parts.map((f) => `file '${f}'`).join("\n"));
  const n = says.length, film = join(OUT, `ask-islam-museum-${lang}-9x16.mp4`);
  const mix = `[1]asplit=${n}${says.map((_, i) => `[i${i}]`).join("")};` + says.map((s, i) => `[i${i}]atrim=${s.from.toFixed(3)}:${s.to.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,adelay=${Math.round(s.at * 1000)}:all=1[v${i}]`).join(";")
    + `;${says.map((_, i) => `[v${i}]`).join("")}amix=inputs=${n}:normalize=0,loudnorm=I=-15:TP=-1.5,aresample=48000,apad[v]`
    + (SOUND ? `;[2]loudnorm=I=-34:TP=-6,aresample=48000,afade=t=in:d=1,afade=t=out:st=${(t - 1.5).toFixed(2)}:d=1.5[a];[v][a]amix=inputs=2:normalize=0:duration=longest[m]` : ";[v]anull[m]");
  run("-f", "concat", "-safe", "0", "-i", join(dir, "list.txt"), "-i", voice, ...(SOUND ? ["-stream_loop", "-1", "-i", SOUND] : []), "-filter_complex", mix, "-map", "0:v", "-map", "[m]", "-t", t.toFixed(3), "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-metadata", `title=${L.title}`, "-metadata", `language=${lang}`, film);
  console.log(`${film}  ${length(film).toFixed(1)} s  sentences at ${says.map((s) => s.at.toFixed(1)).join(", ")}`);
}
await browser.close();
