// Makes assets/audio/bed.wav: the museum's own track "Fourteen Centuries", cut so that its lift (87.7 s into the
// track) falls on the film's first product shot (18 s), lowered under every spoken line and raised between them,
// faded in and out. The lines' times come from script/<lang>.json (`at`) and assets/audio/voice/lines.json.
//   node scripts/build-audio.mjs [--lang en] [--track <file>]
import { execFileSync } from "node:child_process";
import { readFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const lang = arg("lang", "en");
const script = JSON.parse(readFileSync(`script/${lang}.json`, "utf8")), lines = JSON.parse(readFileSync("assets/audio/voice/lines.json", "utf8"));
const track = arg("track", `${homedir()}/Music/Music/Media.localized/Music/stemoven/Unknown Album/Fourteen Centuries (Restructured).mp3`);
const LEN = script.seconds, FROM = script.music.from, OPEN = 0.46, UNDER = 0.15; // gain between lines, and under a line
// One window per line: down over 0.15 s before it starts, back up over 0.3 s after it ends.
const win = script.lines.map((l) => { const s = l.at, e = l.at + lines[l.id].seconds; return `clip((t-${(s - 0.15).toFixed(2)})/0.15,0,1)*clip((${(e + 0.3).toFixed(2)}-t)/0.3,0,1)`; });
const duck = win.reduce((a, b) => `max(${a},${b})`);
const volume = `${OPEN}-${(OPEN - UNDER).toFixed(2)}*(${duck})`;
mkdirSync("assets/audio", { recursive: true });
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(FROM), "-t", String(LEN), "-i", track,
  "-af", `volume=eval=frame:volume='${volume}',afade=t=in:st=0:d=0.3,afade=t=out:st=${LEN - 2.2}:d=2.2`, "-ar", "48000", "-ac", "2", "assets/audio/bed.wav"]);
console.log(`bed.wav: ${LEN} s of "${script.music.track}" from ${FROM} s, ${OPEN} between lines and ${UNDER} under them`);
