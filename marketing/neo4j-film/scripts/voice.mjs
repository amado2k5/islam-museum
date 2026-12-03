// Speaks each line of script/<lang>.json with the local Kokoro voice of the HyperFrames CLI, one file per line, and
// writes assets/audio/voice/lines.json with each file's measured length. Run from this folder:
//   node scripts/voice.mjs [--lang en] [--only l02,l03]
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const lang = arg("lang", "en"), only = arg("only", "").split(",").filter(Boolean);
const script = JSON.parse(readFileSync(`script/${lang}.json`, "utf8"));
const dir = "assets/audio/voice"; mkdirSync(dir, { recursive: true });
const metaPath = `${dir}/lines.json`, meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, "utf8")) : {};
for (const line of script.lines) {
  if (only.length && !only.includes(line.id)) continue;
  const raw = `${dir}/${line.id}.raw.wav`, out = `${dir}/${line.id}.wav`;
  execFileSync("npx", ["--yes", "hyperframes", "tts", line.tts, "--voice", script.voice, "--speed", String(script.speed), "-o", raw], { stdio: ["ignore", "ignore", "inherit"] });
  // Trim the silence Kokoro leaves at both ends (keep 40 ms), 48 kHz mono, peak held under -1.5 dBFS.
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "1", out]);
  const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).toString().trim());
  meta[line.id] = { scene: line.scene, say: line.say, seconds: Math.round(seconds * 1000) / 1000 };
  console.log(line.id, seconds.toFixed(2), "s ", line.say);
}
writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n");
console.log("total speech", Object.values(meta).reduce((a, b) => a + b.seconds, 0).toFixed(2), "s");
