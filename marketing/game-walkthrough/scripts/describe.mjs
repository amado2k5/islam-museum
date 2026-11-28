// The description.txt that goes with each film: title, a short description, the play link, the AI-voice disclosure
// and suggested tags. Every claim in it is read from the game itself or from its release evidence
// (docs/gaming/evidence/<game>/release-2026-11-28.md); re-read both before changing a sentence.
//   node scripts/describe.mjs <game>
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const ROOT = new URL("..", import.meta.url).pathname;
const game = process.argv[2];
const script = JSON.parse(readFileSync(`${ROOT}script/${game}.json`, "utf8"));
const OUT = `${ROOT}renders/${game}/`;
const len = (f) => { const s = +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim(); return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`; };
const day = script.date && new Date(script.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const DAILY = "Free, with no account and no ads; results stay on your device, and a new puzzle comes every day at midnight UTC. It plays in Arabic, English, Urdu, French, Spanish, Turkish and Indonesian; the film plays it in English.";
const TEXT = {
  kalima: {
    title: "Kalima: my first time playing the museum's daily word game (full play-through)",
    body: `Kalima is a free daily word game from islam.museum: guess the day's place name in six tries, with every letter marked right, misplaced or absent. In this play-through a first-time player works out the puzzle for ${day} in three tries, then reads what the museum's record says about the answer. ${DAILY}`,
    tags: ["Kalima", "word game", "daily puzzle", "islam.museum", "Islamic history", "geography", "browser game", "free game", "museum game", "walkthrough"],
  },
  "five-questions": {
    title: "Five Questions: a first try at the museum's daily history quiz (full play-through)",
    body: `Five Questions is a free daily quiz from islam.museum: five questions a day, the same for every player, each answered from one of the museum's sourced records and linked to it. In this play-through a first-time player takes the quiz for ${day}, gets two wrong, learns why, and finishes with three out of five. ${DAILY}`,
    tags: ["Five Questions", "history quiz", "daily quiz", "islam.museum", "Islamic history", "trivia", "browser game", "free game", "museum game", "walkthrough"],
  },
  thread: {
    title: "The Thread of Time: putting five events in order, first try (full play-through)",
    body: `The Thread of Time is a free daily game from islam.museum: put five events from the museum's records in order, earliest to latest, in one try, then see each event's year. In this play-through a first-time player orders the events for ${day}, gets three of five in the right place, and sees where she went wrong. ${DAILY}`,
    tags: ["The Thread of Time", "timeline game", "daily puzzle", "islam.museum", "Islamic history", "history game", "browser game", "free game", "museum game", "walkthrough"],
  },
  lantern: {
    title: "The Lantern: guessing a hidden name before the oil runs out (full play-through)",
    body: `The Lantern is a free daily game from islam.museum: reveal a name from the museum, a place or a person, letter by letter, before the lantern's seven drops of oil run out. In this play-through a first-time player finds the name for ${day} with three drops to spare, then reads the museum's record about it. ${DAILY}`,
    tags: ["The Lantern", "word game", "daily puzzle", "islam.museum", "Islamic history", "geography", "browser game", "free game", "museum game", "walkthrough"],
  },
  lamp: {
    title: "The Lamp of the Ages: all five time-travel missions, first play-through",
    body: "The Lamp of the Ages is a free browser game from islam.museum: turn a time dial to a century, travel to a place, meet a figure from the museum's records and answer one question from what the record says, then carry a record card on to the next mission. In this play-through a first-time player completes all five missions, from Baghdad to Timbuktu, with one wrong answer along the way. The journey and its jinni guide are fiction, as the game says; what each place shows comes from the museum's sourced records, which have not yet been reviewed by a named historian, and the pictures are placeholders drawn by code for now. Free, with no account and no ads; progress stays on your device. It plays in Arabic, English, Urdu, French, Spanish, Turkish and Indonesian; the film plays it in English.",
    tags: ["The Lamp of the Ages", "time travel game", "islam.museum", "Islamic history", "al-Khwarizmi", "Ibn al-Haytham", "Mansa Musa", "browser game", "free game", "museum game", "walkthrough"],
  },
}[game];
const text = `TITLE
${TEXT.title}

DESCRIPTION
${TEXT.body}

The games are made by AI agents for islam.museum, a free digital museum of Islam. Play it: https://games.islam.museum/${game}/
(The link goes live at the museum's next deploy of the games; until then it may not open.)

${"Narration: AI-generated voice; a dramatised first play-through."} The player is a character voiced by a synthetic text-to-speech voice (Kokoro, run on the museum's own machine), not a real child's recording. Everything she reads aloud is shown on screen in the game.

Recorded from a local build of the game${day ? `, playing the puzzle for ${day}` : ""}. Music: the museum's own "Fourteen Centuries".

LENGTH
16:9 ${len(`${OUT}${game}-walkthrough-16x9.mp4`)} · 9:16 ${len(`${OUT}${game}-walkthrough-9x16.mp4`)} (English captions burned in on the vertical cut; ${game}-walkthrough.en.srt for both)

TAGS
${TEXT.tags.join(", ")}
`;
writeFileSync(`${OUT}description.txt`, text);
console.log(text);
