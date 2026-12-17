// Raster pictures made with an AI image tool (decision D44). A picture a course draws itself is an SVG file,
// as before. A generated picture is a WebP file in assets/art/, small enough for a slow connection, with a
// register entry that says how it was made. The rules a machine can check are here; docs/authoring.md
// section 11 holds the whole policy.
import { readFileSync } from "node:fs";

/** The largest generated picture the checker accepts. */
export const PICTURE_LIMITS = { bytes: 120 * 1024, side: 1024 };

/**
 * May a generated picture show a person? Yes. The founder was asked "May the generated pictures show drawn,
 * made-up children and adults in present-day scenes?" and answered "Yes, allow people" (16 December 2026).
 * So no rule here refuses or flags a person. The limits a writer keeps are in docs/authoring.md section 11:
 * made-up, drawn people of today, part of a present-day scene, never a portrait or a likeness of a real person,
 * and no person in a scene of the past. A machine cannot see a picture, so those are kept by whoever opens it.
 * This is the one line to change if the answer changes. A prophet, an angel, a Companion and anything of the
 * unseen are never shown, whatever this line says.
 */
export const PEOPLE_IN_GENERATED_PICTURES = true;

/** What a generated picture is: an illustration. Anything a child must read exactly is an SVG drawing. */
export const GENERATED_KIND = "illustration";

/** The sentences every prompt of a generated picture ends with, word for word. tools/picture.mjs prints them. */
export const PROMPT_ENDING = `${PEOPLE_IN_GENERATED_PICTURES ? "No prophet, angel or real person." : "No people: no face, figure, silhouette or hand."} No letters, numbers, writing, logo, flag, map or watermark.`;

/** The last sentence of the school's picture frame (the shared brief of Grades 1 to 5), the other ending accepted. */
export const FRAME_ENDING = "It is a drawing, not a photograph.";

/**
 * Does a recorded prompt end as the school asks? The register records the exact prompt sent, so either ending is
 * accepted, with line breaks read as spaces: PROMPT_ENDING, or the school's picture frame, which ends with
 * FRAME_ENDING after an "It must not contain:" list that names writing and a person ("any person", or in the
 * variant with people "any real or recognisable person").
 */
export function promptEndsWell(prompt) {
  const text = String(prompt ?? "").replace(/\s+/g, " ").trim();
  if (text.endsWith(PROMPT_ENDING)) return true;
  const at = text.lastIndexOf("It must not contain:");
  if (at < 0 || !text.endsWith(FRAME_ENDING)) return false;
  const list = text.slice(at);
  return /\bwriting\b/i.test(list) && /\bany (?:real or recognisable )?person\b/i.test(list);
}

// Words in the description of a picture (title, concept, alt text, text equivalent, caption) that say it
// shows what a generated picture may not show.
const NEVER = /\b(?:prophets?|messengers?|angels?|companions?|jinn|paradise|hell)\b/i;
// Read only while PEOPLE_IN_GENERATED_PICTURES is false, which it is not.
const PERSON = /\b(?:person|people|man|men|woman|women|boys?|girls?|child|children|kids?|bab(?:y|ies)|toddlers?|pupils?|students?|teachers?|mother|father|parents?|faces?|hands?|fingers?|figures?|silhouettes?)\b/i;
const PORTRAIT = /\b(?:portraits?|likeness(?:es)?)\b/i;
const NAMED_PLACE = /\b(?:ka[‘'’`]?bah?|kaaba|makkah|mecca|madinah|medina|jerusalem|al-aqsa|dome of the rock|al-haram|quba|zamzam|arafat)\b/i;
const READ_EXACTLY = /\b(?:clock|calendar|map|letters?|numbers?|numerals?|digits?|flags?|logos?|watermarks?)\b/i;

/**
 * What the words that describe a generated picture say it shows against the policy, as messages. `described`
 * is every such text of the register entry. The prompt is not read this way: its ending names what to leave out.
 */
export function generatedPictureProblems(described) {
  const text = described.filter((s) => typeof s === "string").join(" \n ");
  const out = [];
  const hit = (re, why) => { const m = re.exec(text); if (m) out.push(`is described with the word "${m[0]}": ${why} (docs/authoring.md section 11). If the word does not mean that here, use another word`); };
  hit(NEVER, "a generated picture never shows a prophet, an angel, a Companion or anything of the unseen");
  if (!PEOPLE_IN_GENERATED_PICTURES) hit(PERSON, "a generated picture shows no person, not a face, a figure, a silhouette or a hand");
  hit(PORTRAIT, "a made-up person may be part of a scene, but a generated picture is never a portrait or a likeness of anyone");
  hit(NAMED_PLACE, "a real named place or building is an SVG diagram or nothing, never a generated picture");
  hit(READ_EXACTLY, "anything a child must read exactly (a letter, a number, a clock, a calendar, a map) is an SVG drawing, and no generated picture holds writing, a flag, a logo or a watermark");
  return out;
}

export const isWebpName = (file) => /\.webp$/i.test(String(file ?? ""));
/** A picture file of the register is an SVG drawing; anything else is treated as a raster picture. */
export const isRasterName = (file) => typeof file === "string" && !/\.svg$/i.test(file);

/**
 * Width and height of a WebP file, read from its header (lossy VP8, lossless VP8L or extended VP8X).
 * Returns null when the bytes are not a WebP file this reader knows.
 */
export function webpSize(bytes) {
  const b = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes ?? []);
  if (b.length < 30 || b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 12) !== "WEBP") return null;
  const chunk = b.toString("latin1", 12, 16);
  if (chunk === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (chunk === "VP8 ") {
    if (b[23] !== 0x9d || b[24] !== 0x01 || b[25] !== 0x2a) return null;
    return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === "VP8L") {
    if (b[20] !== 0x2f) return null;
    const bits = b.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
  }
  return null;
}

/** What is wrong with the file of a raster picture, as messages: not WebP, too heavy, too large. */
export function rasterFileProblems(file, name = file) {
  let bytes;
  try { bytes = readFileSync(file); } catch { return [`its file assets/art/${name} is not in the repository`]; }
  const size = webpSize(bytes);
  if (!size || !size.width || !size.height) return [`assets/art/${name} is not a WebP file (its content is not WebP, whatever its name says)`];
  const out = [];
  if (bytes.length > PICTURE_LIMITS.bytes) out.push(`assets/art/${name} is ${Math.ceil(bytes.length / 1024)} KB (limit ${PICTURE_LIMITS.bytes / 1024} KB): convert it again with tools/picture.mjs`);
  if (Math.max(size.width, size.height) > PICTURE_LIMITS.side) out.push(`assets/art/${name} is ${size.width} by ${size.height} pixels (the long side may be ${PICTURE_LIMITS.side} at most): convert it again with tools/picture.mjs`);
  return out;
}
