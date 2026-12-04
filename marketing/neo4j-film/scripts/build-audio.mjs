// Makes assets/audio/bed.wav: one track of the museum's own suite, cut so that a lift in it falls on a moment of the
// film, brought to the same loudness whichever track it is, lowered under every spoken line and raised between them,
// faded in and out. The track, where the cut starts and the loudness come from script/<lang>.json (`music`); the
// lines' times from the same file (`at`) and from assets/audio/voice/lines.json.
//   node scripts/build-audio.mjs [--lang en] [--track <file>] [--from <seconds>] [--title <name>] [--open 0.46] [--under 0.15]
// The flags try another track or another balance without changing the script file.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const lang = arg("lang", "en");
const script = JSON.parse(readFileSync(`script/${lang}.json`, "utf8")), lines = JSON.parse(readFileSync("assets/audio/voice/lines.json", "utf8"));
const track = arg("track", script.music.file).replace(/^~/, homedir()), FROM = Number(arg("from", script.music.from)), title = arg("title", script.music.track);
const LEN = script.seconds, TARGET = script.music.lufs ?? -14.5;
// Gain between lines, and under a line. A beat carries the gaps and wants more than a score does.
const OPEN = Number(arg("open", script.music.open ?? 0.46)), UNDER = Number(arg("under", script.music.under ?? 0.15));

// The cut's own loudness, so every track sits at the same level before the gains above are applied.
const meter = spawnSync("ffmpeg", ["-nostats", "-ss", String(FROM), "-t", String(LEN), "-i", track, "-af", "ebur128=peak=none", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const cut = Number([...meter.matchAll(/I:\s*(-?[\d.]+) LUFS/g)].pop()?.[1]);
if (!Number.isFinite(cut)) throw new Error(`could not measure ${track}`);
const match = 10 ** ((TARGET - cut) / 20);

// One window per line: down over 0.15 s before it starts, back up over 0.3 s after it ends.
const win = script.lines.map((l) => { const s = l.at, e = l.at + lines[l.id].seconds; return `clip((t-${(s - 0.15).toFixed(2)})/0.15,0,1)*clip((${(e + 0.3).toFixed(2)}-t)/0.3,0,1)`; });
const duck = win.reduce((a, b) => `max(${a},${b})`);
const volume = `${(match * OPEN).toFixed(4)}-${(match * (OPEN - UNDER)).toFixed(4)}*(${duck})`;
mkdirSync("assets/audio", { recursive: true });
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(FROM), "-t", String(LEN), "-i", track,
  "-af", `volume=eval=frame:volume='${volume}',afade=t=in:st=0:d=0.3,afade=t=out:st=${LEN - 2.2}:d=2.2`, "-ar", "48000", "-ac", "2", "assets/audio/bed.wav"]);
console.log(`bed.wav: ${LEN} s of "${title}" from ${FROM} s; the cut measured ${cut} LUFS and was brought to ${TARGET} (x${match.toFixed(3)}); ${OPEN} between lines, ${UNDER} under them`);
