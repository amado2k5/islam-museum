// Speaks each line of script/<lang>.json with a local Kokoro voice of the HyperFrames CLI, one file per line, sets
// the pauses the script asks for, and writes beside the files:
//   lines.json  each line's measured length
//   words.json  when each word starts in its line (from transcribing the recording), which the film is timed to
// Run from this folder:
//   node scripts/voice.mjs [--lang en] [--only l02,l03] [--voice am_michael] [--speed 1.15] [--dir <folder>]
// --voice and --speed try another reading without changing the script file; --dir writes it somewhere else than
// assets/audio/voice.
//
// A synthetic voice pauses too briefly at full stops. Two ways to set a pause, both placed by the sound itself and
// not by where a recogniser thinks a word is (that put pauses inside "Open | code" and "step | by step" once):
//   "pauses": [{ "pause": 1, "seconds": 0.5 }]   the line's first natural pause (a quiet stretch of 0.18 s or more)
//                                                 is made half a second long; `pause: 2` is the second, and so on
//   "parts": ["Open data.", "Open code.", ...]    the line is spoken as separate sentences, joined with `gap`
//                                                 seconds of silence (default 0.38). For sentences only: a clause
//                                                 spoken on its own sounds finished.
// Needs kokoro-onnx and soundfile in the Python that HYPERFRAMES_PYTHON names (README).
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const lang = arg("lang", "en"), only = arg("only", "").split(",").filter(Boolean);
const script = JSON.parse(readFileSync(`script/${lang}.json`, "utf8"));
const voice = arg("voice", script.voice), speed = Number(arg("speed", script.speed)), dir = arg("dir", "assets/audio/voice");
mkdirSync(dir, { recursive: true });
const read = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : {});
const meta = read(`${dir}/lines.json`), words = read(`${dir}/words.json`);
const SR = 48000, r2 = (x) => Math.round(x * 100) / 100;
const TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse";
const pcm = (file) => { const b = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 28 }).stdout; return new Float32Array(b.buffer, b.byteOffset, b.byteLength >> 2).slice(); };
const save = (x, file, filter) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", String(SR), "-i", "-", ...(filter ? ["-af", filter] : []), "-ar", String(SR), "-ac", "1", file], { input: Buffer.from(x.buffer, x.byteOffset, x.byteLength) });

// One sentence or line: the samples, with the silence Kokoro leaves at both ends taken off.
function speak(text, tag) {
  const raw = `${dir}/.${tag}.raw.wav`, cut = `${dir}/.${tag}.cut.wav`;
  execFileSync("npx", ["--yes", "hyperframes", "tts", text, "--voice", voice, "--speed", speed.toFixed(3), "-o", raw], { stdio: ["ignore", "ignore", "inherit"] });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", TRIM, "-ar", String(SR), "-ac", "1", cut]);
  const x = pcm(cut); for (const f of [raw, cut]) rmSync(f, { force: true });
  return x;
}
// When each word starts, by transcribing the samples (Whisper, through the HyperFrames CLI).
function hear(x) {
  const tmp = `${dir}/.hear`; rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
  save(x, `${tmp}/a.wav`); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${tmp}/a.wav`, "-ar", "16000", `${tmp}/b.wav`]);
  execFileSync("npx", ["--yes", "hyperframes", "transcribe", `${tmp}/b.wav`, "--dir", tmp], { stdio: "ignore" });
  const tr = JSON.parse(readFileSync(`${tmp}/transcript.json`, "utf8")); rmSync(tmp, { recursive: true, force: true });
  return (Array.isArray(tr) ? tr : tr.words).filter((w) => w && typeof w === "object").map((w) => [String(w.text ?? w.word ?? "").trim(), r2(w.start)]);
}
// The natural pauses inside a recording: stretches of 0.18 s or more that stay 34 dB under its peak, as [start, end] samples.
function naturalPauses(x) {
  const hop = Math.round(0.005 * SR), win = Math.round(0.012 * SR), edge = Math.round(0.05 * SR);
  let peak = 0; for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  const quiet = peak * 10 ** (-34 / 20), runs = []; let run = null;
  for (let i = edge; i + win < x.length - edge; i += hop) {
    let m = 0; for (let k = 0; k < win; k++) m = Math.max(m, Math.abs(x[i + k]));
    if (m < quiet) { run ??= [i, i + win]; run[1] = i + win; } else { if (run && run[1] - run[0] >= 0.18 * SR) runs.push(run); run = null; }
  }
  return runs;
}

for (const line of script.lines) {
  if (only.length && !only.includes(line.id)) continue;
  let x, heard; const notes = [], regions = [];
  if (line.parts) { // separate sentences, joined with silence
    const gap = Math.round((line.gap ?? 0.38) * SR), parts = line.parts.map((p, i) => speak(p, `${line.id}-${i}`));
    x = new Float32Array(parts.reduce((a, p) => a + p.length, 0) + gap * (parts.length - 1)); heard = []; let at = 0;
    parts.forEach((p, i) => { x.set(p, at); for (const [w, t] of hear(p)) heard.push([w, r2(t + at / SR)]); at += p.length; if (i + 1 < parts.length) { regions.push([at / SR, (at + gap) / SR]); at += gap; } });
    notes.push(`${parts.length} sentences, ${line.gap ?? 0.38} s between`);
  } else {
    x = speak(line.tts, line.id); heard = hear(x);
    const runs = naturalPauses(x);
    const jobs = (line.pauses ?? []).map((p) => { const run = runs[p.pause - 1]; if (!run) throw new Error(`${line.id}: no natural pause ${p.pause}; it has ${runs.length}: ${runs.map((r) => `${(r[0] / SR).toFixed(2)}-${(r[1] / SR).toFixed(2)}`).join(", ")}`); return { ...p, run }; }).sort((a, b) => b.run[0] - a.run[0]);
    for (const j of jobs) { // last first, so the earlier positions still hold
      const [a, b] = j.run, want = Math.round(j.seconds * SR), mid = (a + b) >> 1, delta = want - (b - a);
      const out = new Float32Array(x.length + delta);
      if (delta >= 0) { out.set(x.subarray(0, mid)); out.set(x.subarray(mid), mid + delta); } else { const s = mid + (delta >> 1); out.set(x.subarray(0, s)); out.set(x.subarray(s - delta), s); }
      x = out; for (const w of heard) if (w[1] >= mid / SR) w[1] = r2(w[1] + delta / SR);
      notes.push(`pause ${j.pause}: ${((b - a) / SR).toFixed(2)}→${j.seconds}`);
    }
    for (const [a, b] of naturalPauses(x)) regions.push([a / SR, b / SR]);
  }
  // A recogniser sometimes places a word inside a pause. No word starts in a silence. If the next word sits at the
  // pause's end, this one was said before the pause and is moved to 0.3 s before it begins; otherwise this is the
  // word that starts when the pause ends.
  heard.forEach((w, i) => {
    const r = regions.find(([a, b]) => w[1] > a - 0.02 && w[1] < b - 0.03); if (!r) return;
    const next = heard[i + 1]?.[1], before = next !== undefined && next >= r[1] - 0.06 && next < r[1] + 0.25;
    w[1] = r2(before ? Math.max(i ? heard[i - 1][1] + 0.05 : 0, r[0] - 0.3) : r[1]);
  });
  const out = `${dir}/${line.id}.wav`;
  save(x, out, "loudnorm=I=-16:TP=-1.5:LRA=11");
  const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).toString().trim());
  meta[line.id] = { scene: line.scene, say: line.say, seconds: Math.round(seconds * 1000) / 1000, voice, speed };
  words[line.id] = heard;
  console.log(line.id, seconds.toFixed(2), "s", notes.length ? `[${notes.reverse().join("; ")}]` : "", "pauses now:", regions.map(([a, b]) => `${(b - a).toFixed(2)}@${a.toFixed(2)}`).join(" ") || "none", "|", heard.map(([w, t]) => `${w}@${t}`).join(" "));
}
writeFileSync(`${dir}/lines.json`, JSON.stringify(meta, null, 2) + "\n");
writeFileSync(`${dir}/words.json`, JSON.stringify(words) + "\n");
console.log("total speech", Object.values(meta).reduce((a, b) => a + b.seconds, 0).toFixed(2), "s");
