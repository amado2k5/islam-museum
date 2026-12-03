// Puts the recorded scenes (footage/, made by record.mjs) together into one 1080p film with captions and music.
//
//   node marketing/graph-launch/scripts/compose.mjs [--lang en] [--music <file>] [--out <file.mp4>]
//
// A still or a card is held for its seconds with a slow move in; a motion scene is cut from its recording. Scenes
// meet in short cross-fades. The captions are already in the pictures (record.mjs writes them on the page); the same
// text is also written beside the film as an .srt file for players that take one. The music is the museum's own
// track, kept outside the repository; without it the film is silent.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const LANG = arg("lang", "en");
const script = JSON.parse(readFileSync(join(HERE, "script", `${LANG}.json`), "utf8"));
const FOOTAGE = join(HERE, "footage"), RENDERS = join(HERE, "renders"); mkdirSync(RENDERS, { recursive: true });
const MUSIC = arg("music", join(homedir(), "Music/Music/Media.localized/Music/stemoven/Unknown Album/Fourteen Centuries (Restructured).mp3"));
const OUT = arg("out", join(RENDERS, `islam-museum-neo4j-launch-${LANG}.mp4`));
const [W, H] = script.size, FPS = script.fps, FADE = 0.4;
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });
const enc = ["-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", String(FPS), "-an"];

// 1. one clip per scene, all of the same size and rate
const clips = [];
for (const s of script.scenes) {
  const clip = join(FOOTAGE, `${s.id}.mp4`);
  if (s.kind === "motion") {
    const { start } = JSON.parse(readFileSync(join(FOOTAGE, `${s.id}.json`), "utf8"));
    ff(["-ss", String(start), "-t", String(s.seconds), "-i", join(FOOTAGE, `${s.id}.webm`), "-vf", `scale=${W}:${H}:flags=lanczos,fps=${FPS},format=yuv420p`, ...enc, clip]);
  } else {
    // a slow move in, about three per cent over the scene, on a picture first made larger so the move is smooth
    const frames = Math.round(s.seconds * FPS);
    ff(["-loop", "1", "-framerate", String(FPS), "-t", String(s.seconds), "-i", join(FOOTAGE, `${s.id}.png`),
      "-vf", `scale=${W * 2}:${H * 2}:flags=lanczos,zoompan=z='1+0.03*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},format=yuv420p`, ...enc, clip]);
  }
  clips.push({ file: clip, seconds: s.seconds });
}

// 2. the clips, cross-faded
const inputs = clips.flatMap((c) => ["-i", c.file]);
let chain = "", last = "[0:v]", at = 0;
clips.forEach((c, i) => {
  if (i === 0) { at = c.seconds; return; }
  const out = i === clips.length - 1 ? "[v]" : `[x${i}]`;
  chain += `${last}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${(at - FADE).toFixed(3)}${out};`;
  last = out; at += c.seconds - FADE;
});
const total = at;
const silent = join(FOOTAGE, "film-silent.mp4");
ff([...inputs, "-filter_complex", chain.replace(/;$/, ""), "-map", "[v]", ...enc, silent]);

// 3. the music under it, faded in and out; and the captions as a file
if (existsSync(MUSIC)) {
  ff(["-i", silent, "-i", MUSIC, "-filter_complex", `[1:a]atrim=0:${total.toFixed(2)},afade=t=in:st=0:d=1.5,afade=t=out:st=${(total - 3).toFixed(2)}:d=3,volume=0.55[a]`,
    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", OUT]);
} else {
  console.log(`no music at ${MUSIC}: the film is silent`);
  ff(["-i", silent, "-c:v", "copy", "-movflags", "+faststart", OUT]);
}
const stamp = (t) => { const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
let t = 0, srt = "";
script.scenes.forEach((s, i) => { const end = t + s.seconds - (i < script.scenes.length - 1 ? FADE : 0); srt += `${i + 1}\n${stamp(t + 0.15)} --> ${stamp(end - 0.1)}\n${s.say}\n\n`; t = end; });
writeFileSync(OUT.replace(/\.mp4$/, ".srt"), srt);
console.log(`${OUT}\n${total.toFixed(1)} seconds, ${W}x${H}, ${FPS} fps${existsSync(MUSIC) ? ", with music" : ", silent"}`);
