// The short film of ask.islam.museum: 1080 x 1920, about 30 seconds, silent page footage with captions and a quiet
// ambience. The page is the real one, driven by a real browser: real typing, real answers.
//
//   node marketing/ask-film/make.mjs --site https://ask.islam.museum/ --out <folder> [--sound <mp3>]
//
// Every frame is recorded by the Place film's recorder (marketing/place-walkthrough/scripts/rec.mjs).
import { chromium } from "playwright";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Rec } from "../place-walkthrough/scripts/rec.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const SITE = arg("site", "https://ask.islam.museum/"), OUT = arg("out", join(HERE, "renders")), SOUND = arg("sound", "");
const LOCAL = /localhost/.test(SITE), DAY = arg("date", new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }));
mkdirSync(OUT, { recursive: true });
const { scenes, end } = JSON.parse(readFileSync(join(HERE, "script.json"), "utf8"));
const run = (...a) => { const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a], { encoding: "utf8" }); if (r.status) throw new Error(r.stderr); };

// ---- cards: the caption above the page, and the last frame
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const CSS = `*{box-sizing:border-box}body{margin:0;width:1080px;height:1920px;background:linear-gradient(170deg,#0a2533,#113f4e);color:#f9f8f6;font-family:Georgia,serif;text-align:center}
.cap{height:400px;display:grid;place-items:center;padding:60px 90px 20px;font-size:62px;line-height:1.2;text-wrap:balance}
.end{height:1920px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:52px;padding:0 90px}.end h1{font-size:104px;margin:0;line-height:1.08}.end .u{font-size:74px;color:#e6c98a}.end p{font-size:50px;margin:0;line-height:1.35}.end small{font:30px/1.5 -apple-system,sans-serif;color:#c9d6da;max-width:820px}`;
{
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, s] of scenes.entries()) { await p.setContent(`<style>${CSS}</style><div class="cap"><div>${esc(s.caption)}</div></div>`); await p.screenshot({ path: join(OUT, `cap${i}.png`) }); }
  await p.setContent(`<style>${CSS}</style><div class="end"><h1>${esc(end.title)}</h1><div class="u">${esc(end.url)}</div><p>${esc(end.line)}</p><small>${esc(end.note)} Recorded from ${LOCAL ? "a local copy of the site, before its release" : "the live site"}, ${DAY}.</small></div>`);
  await p.screenshot({ path: join(OUT, "end.png") }); await b.close();
}

// ---- the page
// Each scene starts on a fresh page in its own browser, so they are recorded side by side.
async function scene(s, i) {
const r = await Rec.open({ width: 540, height: 760, dpr: 2, kind: "touch", colorScheme: "light" });
// This browser's quick screenshot ignores the pixel ratio, so the picture is asked for at twice the size.
const send = r.cdp.send.bind(r.cdp);
r.cdp.send = async (name, o) => name !== "Page.captureScreenshot" ? send(name, o) : send(name, { ...o, clip: { x: 0, y: await r.page.evaluate(() => scrollY), width: 540, height: 760, scale: 2 } });
const at = (sel) => r.page.evaluate((s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, sel);
const answered = (q) => r.settle((q) => { const a = document.querySelector("#answer"); return !a.hidden && !a.hasAttribute("aria-busy") && a.querySelector(".youasked")?.textContent === q && !a.querySelector(".wait"); }, q);
const glide = async (sel, seconds, room = 90) => { const [from, to] = await r.page.evaluate(([s, room]) => { const e = document.querySelector(s); return [scrollY, e ? Math.max(0, scrollY + e.getBoundingClientRect().top - room) : scrollY]; }, [sel, room]); const n = Math.round(seconds * 30); for (let i = 1; i <= n; i++) { const u = i / n, e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; await r.page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), from + (to - from) * e); await r.frame(); } };
await r.goto(SITE);
{
  const dir = join(OUT, `s${i}.frames`); r.begin(dir);
  await r.page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  if (s.lead) await r.hold(s.lead);
  const [x, y] = await at("#q"); await r.move(x, y, 0.5); r.ring = r.n; await r.page.click("#q"); await r.page.fill("#q", "");
  for (let k = 1; k <= s.ask.length; k += s.pace ?? 2) { await r.page.fill("#q", s.ask.slice(0, k + (s.pace ?? 2) - 1)); await r.frame(); }
  await r.page.fill("#q", s.ask); await r.hold(0.35); await r.page.press("#q", "Enter"); await answered(s.ask); r.x = r.y = -200;
  for (const [sel, seconds, hold] of s.look) { await glide(sel, seconds); await r.hold(hold); }
  const mp4 = join(OUT, `s${i}.mp4`); run("-framerate", "30", "-i", join(dir, "f%05d.jpg"), "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", mp4);
  run("-loop", "1", "-framerate", "30", "-i", join(OUT, `cap${i}.png`), "-i", mp4, "-filter_complex", "[0][1]overlay=0:400:shortest=1,format=yuv420p", "-r", "30", "-c:v", "libx264", "-crf", "16", join(OUT, `c${i}.mp4`));
  console.log(`scene ${i + 1}: ${(r.n / 30).toFixed(1)} s`);
}
await r.close();
}
await Promise.all(scenes.map(scene));
const films = scenes.map((_, i) => join(OUT, `c${i}.mp4`));
run("-loop", "1", "-framerate", "30", "-t", String(end.seconds), "-i", join(OUT, "end.png"), "-vf", "fade=in:0:12,format=yuv420p", "-c:v", "libx264", "-crf", "16", join(OUT, "cend.mp4")); films.push(join(OUT, "cend.mp4"));
writeFileSync(join(OUT, "list.txt"), films.map((f) => `file '${f}'`).join("\n"));
const film = join(OUT, "ask-islam-museum-9x16.mp4");
run("-f", "concat", "-safe", "0", "-i", join(OUT, "list.txt"), ...(SOUND ? ["-stream_loop", "-1", "-i", SOUND, "-filter:a", "loudnorm=I=-24:TP=-3,afade=t=in:d=1", "-c:a", "aac", "-b:a", "192k", "-shortest"] : []), "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", film);
console.log(film);
