// A fictional course for a young grade (1 to 5), written to the limits of src/lib/grades.mjs: one unit of four
// short lessons, an investigation and two checks. Test data only: it is written into a temporary root as a
// fixture (fixtures/<id>/), is marked as one on every page, and never reaches a build of the real school.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import { limitsFor } from "../src/lib/grades.mjs";
import { PROMPT_ENDING } from "../src/lib/pictures.mjs";
import { writeYaml } from "./helpers.mjs";

/** The smallest WebP file there is: one pixel, lossless. A real picture, so a browser can show it. */
export const TINY_WEBP = Buffer.from("524946461a000000574542505650384c0d0000002f00000010071011118888fe0700", "hex");

/** The header of an extended WebP file that says it is `width` by `height`, followed by `pad` bytes. Only the checker reads it. */
export function webpHeader(width, height, pad = 0) {
  const b = Buffer.alloc(30 + pad);
  b.write("RIFF", 0, "latin1"); b.writeUInt32LE(22 + pad, 4); b.write("WEBP", 8, "latin1"); b.write("VP8X", 12, "latin1"); b.writeUInt32LE(10, 16);
  b.writeUIntLE(width - 1, 24, 3); b.writeUIntLE(height - 1, 27, 3);
  return b;
}

/** The generated picture of the fixture, and a drawing the temporary school already holds. */
export const PICTURE = "young-empty-table";
export const DRAWING = "u1-empty-table";
export const PICTURE_ENTRY = {
  id: PICTURE, kind: "illustration", file: `${PICTURE}.webp`, status: "original",
  title: "A table with nothing on it", concept: "A place where something stood shows only that it is gone.",
  alt_before: "A wooden table in a hall. A cloth lies on it. Nothing else is on the table.",
  text_equivalent: ["A table stands in a hall.", "A cloth is on the table.", "Nothing else is on it."],
  caption: "The table in the hall.",
  rights: "Fixture picture used only by the automated tests.", provenance: "One pixel, written by the test helper.", reviewer: "Fixture entry used only by the automated tests.",
  generated: { tool: "Fixture image tool (test only)", date: "2026-12-16", prompt: `A wooden table with a cloth in a plain hall, soft daylight. ${PROMPT_ENDING}`, checked_by: "Fixture model (test only)" },
};

/** Register the fixture's generated picture in a temporary root and put its file in assets/art/. */
export function addPicture(root, entry = PICTURE_ENTRY, bytes = TINY_WEBP) {
  mkdirSync(join(root, "assets", "art"), { recursive: true });
  if (bytes) writeFileSync(join(root, "assets", "art", entry.file), bytes);
  writeYaml(root, `assets/register.d/${entry.id}.yaml`, { assets: [entry] });
}

const REVIEW = { status: "draft", authored_by: "Test fixture", human_review: "none" };
const SLUGS = ["the-missing-box", "the-shut-gate", "the-empty-shelf", "the-quiet-room"];
const TITLES = ["The missing box", "The shut gate", "The empty shelf", "The quiet room"];
// Every sentence has ten words at most, so the same text passes the sentence rule of every young grade.
const STORY = "Sami walks into the hall. The table is empty. A box was there before. Sami runs to his friend. He says the box was stolen.";
const MORE_2 = "A guess can be wrong. The box may be safe. A teacher may have moved it. Sami does not know yet. So Sami should not blame anyone.";
const MORE_3 = "Later the teacher comes in. She holds the box. She moved it to the office that morning. She wanted to keep it safe. Sami feels glad he asked first. He did not blame his friends. He tells his friend the true story. Now they both know what happened. A clue is not the whole story. An empty table is only one clue. The time on the wall is another clue. A note from the office is a third clue. Good checkers put the clues side by side. Then they say what they know. They also say what they do not know. That is fair to everyone in the hall.";

/** One lesson record. `pictures` puts the generated picture in a figure and pictures beside options and items. */
export function youngLesson(id, n, grade, { pictures = false, adultNote = false } = {}) {
  const lid = `${id}.u1.l${n}`;
  const pic = (asset) => (pictures ? { picture: asset } : {});
  return {
    id: lid, unit: `${id}.u1`, number: n, slug: SLUGS[n - 1], title: TITLES[n - 1], question: "What did Sami really see?",
    outcome: { id: `${lid}.o`, can: "tell what I saw from what I guess" },
    minutes: limitsFor(grade).minutes[0] + 1, updated: "2026-12-16", review: REVIEW,
    ...(adultNote ? { adult_note: "Read the story aloud once, without stopping. Then ask the child to point to what Sami saw, and only after that to what Sami guessed." } : {}),
    terms: [{ id: "clue", term: "clue", plain: "a small thing that helps you find out" }],
    sources: ["q:49:6"],
    steps: [
      { id: "story", title: "The empty table", blocks: [
        { type: "story", text: STORY },
        ...(pictures ? [{ type: "figure", asset: PICTURE }] : []),
        { type: "choice", id: "predict", evidence: "predict", prompt: "What did Sami see?", options: [
          { id: "table", text: "An empty table.", ...pic(PICTURE), correct: true, feedback: "Yes. Sami saw the empty table." },
          { id: "thief", text: "Someone taking the box.", ...pic(DRAWING), feedback: "No. Sami did not see that." },
        ], unsure: "Look at the story again. What was in the hall?", hint: "Think about what Sami saw with his eyes." },
      ] },
      { id: "learn", title: "See and guess", blocks: [
        { type: "text", text: "Seeing is one thing. Guessing is another. Sami saw an empty table. He guessed the rest." },
        ...(grade >= 2 ? [{ type: "text", text: MORE_2 }] : []),
        ...(grade >= 3 ? [{ type: "text", text: MORE_3 }] : []),
        { type: "gloss", term: "clue" },
        { type: "source", ref: "q:49:6", teach: "This verse tells us to check news first. Then we do not hurt anyone by mistake." },
        { type: "example", title: "Sami checks", setup: "Sami stops and thinks.", moves: [{ label: "He looks", text: "The table is empty. That is all he knows." }, { label: "He asks", text: "He asks the teacher where the box is." }] },
        { type: "sort", id: "guided", evidence: "guided", prompt: "Did Sami see it or guess it?", categories: [{ id: "saw", label: "He saw it" }, { id: "guess", label: "He guessed it" }], items: [
          { id: "s1", text: "The table is empty.", ...pic(PICTURE), category: "saw", feedback: "He saw this with his eyes." },
          { id: "s2", text: "The box was stolen.", category: "guess", feedback: "He did not see this." },
          { id: "s3", text: "A cloth is on the table.", category: "saw", feedback: "He saw the cloth." },
        ], hint: "Ask: did his eyes see it?" },
      ] },
      { id: "try", title: "Your turn", blocks: [
        { type: "order", id: "steps", evidence: "guided", prompt: "Put the steps in order.", items: [{ id: "ask", text: "Ask a grown-up." }, { id: "look", text: "Look with care.", ...pic(PICTURE) }, { id: "tell", text: "Tell what you know." }], orders: [["look", "ask", "tell"]], why: "First look. Then ask. Then tell only what is true.", hint: "What do you do first?" },
        { type: "choice", id: "transfer", evidence: "independent", prompt: "The gate is shut. What do you know?", options: [
          { id: "shut", text: "The gate is shut.", correct: true, feedback: "Yes. That is what you see." },
          { id: "off", text: "The trip is off.", feedback: "No. That is a guess." },
        ], unsure: "Say only what your eyes can see.", hint: "What can you see at the gate?",
        retry: { prompt: "The shelf is empty. What do you know?", options: [{ id: "empty", text: "The shelf is empty.", correct: true, feedback: "Yes. You can see that." }, { id: "lost", text: "The books are lost.", feedback: "No. You did not see that." }] } },
      ] },
    ],
    recall: [{ id: `${lid}.r1`, q: "What did Sami see?", a: "An empty table." }, { id: `${lid}.r2`, q: "What should Sami do first?", a: "Look with care and ask." }],
    paper: { title: "On paper", text: "Draw the empty table. Tell a grown-up what Sami saw." },
  };
}

/** The unit record: four lessons, an investigation and two check forms of five items. */
export function youngUnit(id, grade, { pictures = false } = {}) {
  const uid = `${id}.u1`;
  const pic = (asset) => (pictures ? { picture: asset } : {});
  const pair = (yes, no) => [{ id: "yes", text: yes, correct: true, feedback: "Yes. That is right." }, { id: "no", text: no, feedback: "Not this one. Look again." }];
  const form = (key, title) => ({ id: `${uid}.${key}`, title, items: [
    { id: `${uid}.${key}.1`, goal: `${uid}.l1.o`, kind: "recall", rationale: "Sami saw only the empty table.", type: "choice", prompt: "What did Sami see?", options: [{ id: "yes", text: "An empty table.", ...pic(PICTURE), correct: true, feedback: "Yes. That is right." }, { id: "no", text: "A thief.", feedback: "Not this one. Look again." }], unsure: "Think of the hall.", hint: "What was on the table?" },
    { id: `${uid}.${key}.2`, goal: `${uid}.l2.o`, kind: "meaning", rationale: "A clue helps us find out.", type: "choice", prompt: "What is a clue?", options: pair("A thing that helps you find out.", "A thing you make up."), unsure: "Think of the empty table.", hint: "A clue helps you." },
    { id: `${uid}.${key}.3`, goal: `${uid}.l3.o`, kind: "source", show: "q:49:6", rationale: "The verse tells us to check news.", type: "choice", prompt: "What does the verse tell us to do?", options: pair("Check the news first.", "Tell everyone fast."), unsure: "Read the verse again.", hint: "Look for the word that means check." },
    { id: `${uid}.${key}.4`, goal: `${uid}.l4.o`, kind: "apply", rationale: "Only the shut gate was seen.", type: "sort", prompt: "Seen or guessed?", categories: [{ id: "saw", label: "Seen" }, { id: "guess", label: "Guessed" }], items: [{ id: "g1", text: "The gate is shut.", category: "saw", feedback: "You can see it." }, { id: "g2", text: "The trip is off.", category: "guess", feedback: "Nobody saw that." }, { id: "g3", text: "The street is quiet.", ...pic(DRAWING), category: "saw", feedback: "You can see it." }], hint: "Ask what your eyes see." },
    { id: `${uid}.${key}.5`, goal: "transfer", kind: "apply", rationale: "Looking comes before telling.", type: "order", prompt: "Put the steps in order.", items: [{ id: "ask", text: "Ask." }, { id: "look", text: "Look." }, { id: "tell", text: "Tell." }], orders: [["look", "ask", "tell"]], why: "We look, then ask, then tell.", hint: "What comes first?" },
  ] });
  return {
    id: uid, number: 1, slug: "unit-1", title: "See first, then tell", question: "What do we really know?", intro: "A table is empty. What happened? Let us find out.",
    lessons: [1, 2, 3, 4].map((n) => `${uid}.l${n}`),
    likely_error: "Saying a guess as if we saw it.", repair: "Ask: did my eyes see this?",
    summary_points: ["Seeing and guessing are not the same.", "A clue helps us find out.", "We ask before we tell."],
    key_visual: pictures ? PICTURE : DRAWING,
    handout: { title: "Clue hunt", task: "Find one clue at home. Tell a grown-up what you see." },
    investigation: {
      id: `${uid}.inv`, title: "The quiet classroom", minutes: 10, brief: "The classroom is quiet. Find out why.",
      steps: [
        { id: "look", title: "Look", blocks: [{ type: "text", text: "The chairs are empty. The bags are gone. The lights are off." }, { type: "inspect", id: "clues", prompt: "Open each clue.", clues: [{ id: "board", label: "The board", reveal: "The board says: sports day." }, { id: "window", label: "The window", reveal: "You can see the field." }] }] },
        { id: "tell", title: "Tell", blocks: [{ type: "selfcheck", id: "sure", prompt: "Check your answer.", criteria: ["I said what I saw.", "I said what I guessed."] }] },
      ],
      product: "Say one thing you saw and one guess.", self_check: ["I looked first.", "I used a clue.", "I asked before telling."], paper: "Draw the quiet classroom and its clues.",
    },
    checks: { a: form("ca", "Check A"), b: form("cb", "Check B") },
    updated: "2026-12-16", review: REVIEW,
  };
}

/**
 * Add the fixture course to a temporary root made by `makeRoot()`. `f` is { id, grade: "g01", n: 1, subject, slug }.
 * With `pictures`, the generated picture is registered too and the lessons use it.
 */
export function addYoungCourse(root, f, opts = {}) {
  const to = `fixtures/${f.id}`;
  const course = YAML.parse(readFileSync(join(root, "content/courses/is-g06/course.yaml"), "utf8").replaceAll("is-g06", f.id));
  Object.assign(course, { grade: f.grade, subject: f.subject, slug: f.slug, status: "fixture", title: "Fixture course (not a real course)", short: `Fixture ${f.id}`, headline: "A fictional course for a young grade", connections: [], units: [`${f.id}.u1`] });
  if (f.band) course.band = f.band;
  delete course.grades; delete course.former_slugs;
  writeYaml(root, `${to}/course.yaml`, course);
  writeYaml(root, `${to}/units/u1.yaml`, youngUnit(f.id, f.n, opts));
  for (const n of [1, 2, 3, 4]) writeYaml(root, `${to}/lessons/l0${n}.yaml`, youngLesson(f.id, n, f.n, opts));
  if (opts.pictures) addPicture(root);
}
