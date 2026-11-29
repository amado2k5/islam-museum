// Writes the narration for an outside voice (the museum's ElevenLabs account, recorded by the founder's assistant):
// ~/Movies/islam-museum/game-walkthroughs/hudhud/voice/<lang>/script.jsonl, one row per line in film order, with
// ids <lang>-001… and the beat each id belongs to in map.json (so the films can use the returned audio).
//   node scripts/export_jsonl.mjs <ar|en>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
const ROOT = new URL("..", import.meta.url).pathname;
const lang = process.argv[2];
const { lines } = JSON.parse(readFileSync(`${ROOT}script/${lang}.json`, "utf8"));
const dir = `${homedir()}/Movies/islam-museum/game-walkthroughs/hudhud/voice/${lang}/`;
mkdirSync(dir, { recursive: true });
const rows = [], map = {};
lines.forEach((l, i) => {
  const id = `${lang}-${String(i + 1).padStart(3, "0")}`;
  map[id] = l.id;
  // A line that opens a room is followed by the room's own talk and the bird's flying; the others by play.
  rows.push(JSON.stringify({ id, text: l.say ?? l.show, mood: l.mood, pause_after_ms: l.id.endsWith("room-open") || l.id.startsWith("opening") ? 3000 : 1500 }));
});
writeFileSync(`${dir}script.jsonl`, rows.join("\n") + "\n");
writeFileSync(`${dir}map.json`, JSON.stringify(map, null, 1));
console.log(lang, rows.length, "rows to", dir);
