// The writing laid over DIVE's promotional film: the captions of the narration, the film's name, two labels and
// the closing card, drawn in the museum's own type and colours on nothing (a clear ground), one frame at a time.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/film-overlay.ts <out dir> --lang en|ar
//       [--fps 60] [--scale 2] [--stills 3.2,15,29,86] [--fonts dir] [--mark logo-mark.svg]
//       [--poster frame.png]
//
// What is written and when is film-cut.json's; this file is only how it looks and moves. Every frame is a
// function of its second alone (no clock, nothing random), so a film drawn twice is the same film. The page is
// 1920 by 1080 CSS pixels and is drawn at `scale` device pixels to each (2: 3840 by 2160). It writes
// overlay-<lang>.mov (QuickTime Animation, with its clear ground kept) for film-cut.py to lay over the shots, or
// with --stills one PNG for each second asked for. --poster lays the closing words and the mark over one frame of
// the film instead and writes poster-<lang>.png, a picture to stand for the film where it is listed. Fonts and the mark are read from the repository (the films'
// own font files under marketing/place-walkthrough/assets/fonts, the mark under site/public/brand).
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../../..");
const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: film-overlay.ts <out dir> --lang en|ar [--fps 60] [--scale 2] [--stills t,t,...]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const lang = opt("lang", "en");
const fps = Number(opt("fps", "60"));
const scale = Number(opt("scale", "2"));
const stills = opt("stills", "").split(",").filter(Boolean).map(Number);
const poster = opt("poster", "");
const fonts = resolve(opt("fonts", resolve(root, "marketing/place-walkthrough/assets/fonts")));
const mark = readFileSync(resolve(opt("mark", resolve(root, "site/public/brand/logo-mark.svg"))), "utf8");

interface Line { id: string; from: number; to: number; at: number; says: [number, string][] }
interface Tongue { direction: "ltr" | "rtl"; words: Record<string, string>; lines: Line[] }
const cut = JSON.parse(readFileSync(resolve(here, "film-cut.json"), "utf8")) as { shots: [string, number][]; marks: { filmed: [number, number]; name: [number, number]; court: [number, number]; end: number } } & Record<string, unknown>;
const tongue = cut[lang] as Tongue | undefined;
if (!tongue?.lines) throw new Error(`film-cut.json has no language ${lang}`);
const length = cut.shots.reduce((sum, [, seconds]) => sum + seconds, 0);

/** Every caption with the seconds of the film it shows over (as film-cut.py's captions()). */
const captions: { from: number; to: number; words: string }[] = [];
for (const line of tongue.lines)
  line.says.forEach(([at, words], i) => {
    const next = line.says[i + 1];
    captions.push({ from: line.at + at - line.from, to: line.at + (next ? next[0] : line.to + 0.3) - line.from, words });
  });

const face = (family: string, weight: number, file: string): string =>
  `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;src:url(data:font/woff2;base64,${readFileSync(resolve(fonts, file)).toString("base64")}) format("woff2")}`;
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// (small print stands in whole lines, broken only between its parts: each part of the note on a line of its own; the
// credits' first part on one line and the rest on the next)
const lines = (s: string, restTogether: boolean): string => {
  const [first, ...rest] = s.split(" · ").map(esc);
  const all = restTogether && rest.length ? [first, rest.join(" · ")] : [first, ...rest];
  return all.map((line) => `<span class="ln">${line}</span>`).join("");
};
const w = tongue.words;
const ar = tongue.direction === "rtl";

const html = `<!doctype html><html lang="${lang}" dir="${tongue.direction}"><head><meta charset="utf-8"><style>
${face("Serif4", 600, "source-serif-4-latin-600-normal.woff2")}
${face("InterX", 500, "inter-latin-500-normal.woff2")}
${face("InterX", 600, "inter-latin-600-normal.woff2")}
${face("AmiriX", 700, "amiri-arabic-700-normal.woff2")}
${face("NaskhX", 400, "noto-naskh-arabic-arabic-400-normal.woff2")}
${face("NaskhX", 600, "noto-naskh-arabic-arabic-600-normal.woff2")}
${face("NaskhX", 700, "noto-naskh-arabic-arabic-700-normal.woff2")}
:root{--lapis:#0a2533;--gold:#c5a059;--ivory:#f9f8f6;--sand:#e6d5b8;--lift:0 2px 6px rgba(4,22,32,.9),0 0 30px rgba(4,22,32,.75),0 0 2px rgba(4,22,32,.9)}
html,body{margin:0;background:transparent}
#stage{position:relative;width:1920px;height:1080px;overflow:hidden;color:var(--ivory);font-family:"InterX",sans-serif}
.it{position:absolute;opacity:0}
.ln{display:block;white-space:nowrap}
.cap{left:150px;right:150px;bottom:112px;text-align:center;font:600 62px/1.25 "Serif4",serif;text-shadow:var(--lift)}
.ar .cap{font:700 64px/1.5 "NaskhX","InterX",sans-serif;bottom:100px}
.tag{top:62px;inset-inline-start:76px;font:600 28px/1.3 "InterX",sans-serif;letter-spacing:.11em;text-transform:uppercase;color:var(--sand);text-shadow:var(--lift)}
.tag::before{content:"";display:inline-block;width:40px;height:2px;background:var(--gold);vertical-align:middle;margin-inline-end:16px;box-shadow:0 1px 5px rgba(4,22,32,.8)}
.ar .tag{font:700 37px/1.5 "NaskhX","InterX",sans-serif;letter-spacing:0;text-transform:none}
#name{left:0;right:0;top:232px;text-align:center}
#name .word{direction:ltr;font:600 200px/1 "Serif4",serif;letter-spacing:.3em;margin-right:-.3em;text-shadow:0 4px 14px rgba(4,22,32,.75),0 0 70px rgba(4,22,32,.6)}
#name .rule{width:260px;height:3px;background:var(--gold);margin:40px auto 30px;box-shadow:0 1px 8px rgba(4,22,32,.7)}
#name .under{font:600 44px/1.2 "InterX",sans-serif;letter-spacing:.16em;color:var(--sand);text-shadow:var(--lift)}
.ar #name .under{font:700 50px/1.4 "NaskhX","InterX",sans-serif;letter-spacing:.02em}
#scrim{inset:0;background:linear-gradient(180deg,rgba(10,37,51,.46) 0%,rgba(10,37,51,.62) 55%,rgba(10,37,51,.82) 100%)}
#end{left:0;right:0;top:150px;text-align:center}
#end .mark{width:128px;height:128px;margin:0 auto;filter:drop-shadow(0 4px 16px rgba(4,22,32,.55))}
#end .mark svg{width:100%;height:100%;display:block}
#end h1{margin:34px 0 0;font:600 156px/1.1 "Serif4",serif;letter-spacing:-.01em;text-shadow:0 4px 18px rgba(4,22,32,.6)}
.ar #end h1{font:700 150px/1.35 "AmiriX","NaskhX",serif;letter-spacing:0;margin-top:14px}
#end .address{margin-top:30px;font:600 60px/1.2 "InterX",sans-serif;letter-spacing:.12em;color:var(--gold);direction:ltr;text-shadow:0 2px 10px rgba(4,22,32,.6)}
#end .note{margin:30px auto 0;max-width:1500px;font:500 34px/1.42 "InterX",sans-serif;color:var(--sand);text-shadow:0 1px 6px rgba(4,22,32,.7)}
.ar #end .note{font:600 38px/1.6 "NaskhX","InterX",sans-serif;max-width:1400px}
#credits{left:230px;right:230px;bottom:30px;text-align:center;font:500 25px/1.42 "InterX",sans-serif;color:rgba(249,248,246,.86);letter-spacing:.01em;text-shadow:0 1px 5px rgba(4,22,32,.7)}
.ar #credits{font:400 28px/1.5 "NaskhX","InterX",sans-serif}
/* (a caption spoken over the closing card stands a little higher, clear of the credits) */
.cap.late{bottom:142px}.ar .cap.late{bottom:134px}
${poster ? `#stage{background:url("${pathToFileURL(resolve(poster)).href}") center/cover}
#scrim{background:linear-gradient(180deg,rgba(10,37,51,0) 30%,rgba(10,37,51,.5) 62%,rgba(10,37,51,.86) 100%)}
#end{top:auto;bottom:84px}#end .mark{width:104px;height:104px}#end h1{font-size:230px;margin-top:18px}.ar #end h1{font-size:220px;margin-top:0}
#end .address{font-size:70px;margin-top:14px}#end .note,#credits,.cap,.tag,#name{display:none}` : ""}
</style></head><body><div id="stage" class="${ar ? "ar" : "en"}">
<div class="it" id="scrim"></div>
<div class="it tag" id="filmed">${esc(w.filmed!)}</div>
<div class="it tag" id="court">${esc(w.court!)}</div>
<div class="it" id="name"><div class="word">${esc(w.name!)}</div><div class="rule"></div><div class="under">${esc(w.nameUnder!)}</div></div>
${captions.map((c, i) => `<div class="it cap${c.from >= cut.marks.end - 0.5 ? " late" : ""}" id="cap${i}">${esc(c.words)}</div>`).join("\n")}
<div class="it" id="end"><div class="mark part">${mark}</div><h1 class="part">${esc(w.endTitle!)}</h1><div class="address part">${esc(w.endAddress!)}</div><div class="note part">${lines(w.endNote!, false)}</div></div>
<div class="it" id="credits">${lines(w.credits!, true)}</div>
</div><script>
const CAPS = ${JSON.stringify(captions.map((c) => [c.from, c.to]))};
const MARKS = ${JSON.stringify(cut.marks)};
const sat = (x) => Math.max(0, Math.min(1, x));
const out3 = (x) => 1 - Math.pow(1 - sat(x), 3);
const $ = (id) => document.getElementById(id);
const said = [];
// one thing shown from a to b: it comes up a little as it appears, and goes as it stands
function show(el, t, a, b, into, away, rise) {
  const o = sat((t - a) / into) * sat((b - t) / away);
  const y = (1 - out3((t - a) / (into * 1.8))) * rise;
  el.style.opacity = o.toFixed(3);
  el.style.transform = "translateY(" + y.toFixed(2) + "px)";
  said.push(o.toFixed(3), y.toFixed(2));
}
window.frame = (t) => {
  said.length = 0;
  CAPS.forEach(([a, b], i) => show($("cap" + i), t, a, b, 0.16, 0.12, 8));
  show($("filmed"), t, MARKS.filmed[0], MARKS.filmed[1], 0.5, 0.5, 0);
  show($("court"), t, MARKS.court[0], MARKS.court[1], 0.5, 0.5, 0);
  // the name: its letters draw together as it comes, the rule opens from its middle, the address follows
  const [na, nb] = MARKS.name;
  const name = $("name");
  show(name, t, na, nb, 0.7, 0.6, 0);
  const wide = 0.3 + 0.16 * (1 - out3((t - na) / 2.4));
  name.querySelector(".word").style.letterSpacing = wide.toFixed(4) + "em";
  name.querySelector(".word").style.marginRight = (-wide).toFixed(4) + "em";
  const rule = out3((t - na - 0.35) / 0.9);
  name.querySelector(".rule").style.transform = "scaleX(" + rule.toFixed(3) + ")";
  const under = sat((t - na - 0.7) / 0.6);
  name.querySelector(".under").style.opacity = under.toFixed(3);
  said.push(wide.toFixed(4), rule.toFixed(3), under.toFixed(3));
  // the closing card: the sky is dimmed, then the mark, the words, the address and the note come one after another
  const e = MARKS.end;
  const scrim = sat((t - e) / 1.6);
  $("scrim").style.opacity = scrim.toFixed(3);
  $("end").style.opacity = t >= e ? "1" : "0";
  said.push(scrim.toFixed(3), t >= e ? "1" : "0");
  document.querySelectorAll("#end .part").forEach((part, i) => {
    const a = e + 1.5 + i * 0.45;
    const o = sat((t - a) / 0.7);
    const y = (1 - out3((t - a) / 1.1)) * 18;
    part.style.opacity = o.toFixed(3);
    part.style.transform = "translateY(" + y.toFixed(2) + "px)";
    said.push(o.toFixed(3), y.toFixed(2));
  });
  const credits = sat((t - e - 3.6) / 0.8);
  $("credits").style.opacity = credits.toFixed(3);
  said.push(credits.toFixed(3));
  return said.join(",");
};
</script></body></html>`;

const page0 = resolve(out, `overlay-${lang}.html`);
writeFileSync(page0, html);
const browser = await chromium.launch({ channel: "chrome", headless: true });
let failed = "";
try {
  const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale })).newPage();
  await page.goto(pathToFileURL(page0).href);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family} ${f.weight}`));
  const cdp = await page.context().newCDPSession(page);
  if (!poster) await cdp.send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  const picture = async (): Promise<Buffer> => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false, clip: { x: 0, y: 0, width: 1920, height: 1080, scale } })).data, "base64");
  const draw = (t: number): Promise<string> =>
    page.evaluate((at) => {
      const told = (window as unknown as { frame(t: number): string }).frame(at);
      return new Promise<string>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(told))));
    }, t);
  if (poster) {
    await draw(length);
    const file = resolve(out, `poster-${lang}.png`);
    writeFileSync(file, await picture());
    console.log(`${file}; fonts loaded: ${loaded.join(", ")}`);
  } else if (stills.length) {
    for (const t of stills) {
      await draw(t);
      writeFileSync(resolve(out, `overlay-${lang}-${t.toFixed(1)}.png`), await picture());
    }
    console.log(`${stills.length} pictures of the ${lang} writing; fonts loaded: ${loaded.join(", ")}`);
  } else {
    const file = resolve(out, `overlay-${lang}.mov`);
    const encoder = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-", "-c:v", "qtrle", "-pix_fmt", "argb", file], { stdio: ["pipe", "inherit", "inherit"] });
    const frames = Math.round(length * fps);
    let last = "";
    let png: Buffer | null = null;
    let drawn = 0;
    for (let i = 0; i < frames; i++) {
      const told = await draw(i / fps);
      // (most frames are as the one before: its picture is used again and nothing is drawn twice)
      if (told !== last || !png) {
        png = await picture();
        last = told;
        drawn++;
      }
      if (!encoder.stdin.write(png)) await new Promise<void>((done) => encoder.stdin.once("drain", () => done()));
    }
    encoder.stdin.end();
    const code = await new Promise<number>((done) => encoder.on("close", (c) => done(c ?? 1)));
    if (code !== 0) throw new Error(`the encoder stopped with ${code}`);
    console.log(`${file}: ${frames} frames (${drawn} of them drawn), ${captions.length} captions; fonts loaded: ${loaded.join(", ")}`);
  }
} catch (e) {
  failed = e instanceof Error ? `${e.message}\n${e.stack ?? ""}` : String(e);
} finally {
  await browser.close();
}
if (failed) {
  console.error(failed);
  process.exit(1);
}
