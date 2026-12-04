// Writes the rooms' conversations for the outside voice (ElevenLabs on the museum's account, recorded by the founder's
// assistant), as export_jsonl.mjs does for the narration: one row per talk line in film order, with its speaker, so
// each character can be given a voice of their own.
//   node scripts/export_talk.mjs <ar|en>     (after a dry run has written script/<lang>-talk.json)
// Out: ~/Movies/islam-museum/game-walkthroughs/hudhud/voice/<lang>-talk/script.jsonl, speakers.json and map.json.
// The returned audio, converted to voice/<lang>/<talk id>.wav, is said by film.ts while each line is on screen.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
const ROOT = new URL("..", import.meta.url).pathname;
const lang = process.argv[2];
const { lines } = JSON.parse(readFileSync(`${ROOT}script/${lang}-talk.json`, "utf8"));
const dir = `${homedir()}/Movies/islam-museum/game-walkthroughs/hudhud/voice/${lang}-talk/`;
mkdirSync(dir, { recursive: true });
const rows = [], map = {}, speakers = {};
lines.forEach((l, i) => {
  const id = `${lang}-talk-${String(i + 1).padStart(3, "0")}`;
  map[id] = l.id;
  speakers[l.who] = (speakers[l.who] ?? 0) + 1;
  rows.push(JSON.stringify({ id, speaker: l.who, room: l.room, text: l.text, pause_after_ms: 300 }));
});
writeFileSync(`${dir}script.jsonl`, rows.join("\n") + "\n");
writeFileSync(`${dir}map.json`, JSON.stringify(map, null, 1));
writeFileSync(`${dir}speakers.json`, JSON.stringify(speakers, null, 1));
console.log(lang, rows.length, "talk lines,", Object.keys(speakers).length, "speakers, to", dir);
