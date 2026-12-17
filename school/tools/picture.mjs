#!/usr/bin/env node
// Turn a picture downloaded from an AI image tool into a file the school can show (decision D44).
//
//   node tools/picture.mjs <downloaded picture: .png, .jpg or .webp> <picture id> [--replace]
//
// It writes assets/art/<picture id>.webp: WebP, at most 1024 pixels on its long side and at most 120 KB, which is
// what the checker accepts (src/lib/pictures.mjs). It then prints the register entry to fill in.
//
// The picture is drawn and encoded by the Chrome that Playwright drives, which the school's browser tests
// already use, so nothing new is installed. Set SCHOOL_E2E_CHANNEL=chrome to use the Chrome on this machine.
// The downloaded file itself is never committed: only the WebP this tool writes.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { SCHOOL } from "../src/lib/util.mjs";
import { PICTURE_LIMITS, PROMPT_ENDING, FRAME_ENDING, GENERATED_KIND, webpSize } from "../src/lib/pictures.mjs";

const MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };

/**
 * Draw a picture at most `side` pixels on its long side and encode it. Runs in a page of the browser.
 * @returns {Promise<{ data: Buffer, width: number, height: number }>}
 */
export async function encode(page, bytes, mime, { type = "image/webp", side = PICTURE_LIMITS.side, quality = 0.82 } = {}) {
  const out = await page.evaluate(async ({ src, type, side, quality }) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext("2d");
    // JPEG has no transparency: a clear background would turn black.
    if (type === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); }
    g.imageSmoothingQuality = "high";
    g.drawImage(img, 0, 0, c.width, c.height);
    const url = c.toDataURL(type, quality);
    return { url, width: c.width, height: c.height };
  }, { src: `data:${mime};base64,${Buffer.from(bytes).toString("base64")}`, type, side, quality });
  if (!out.url.startsWith(`data:${type};base64,`)) throw new Error(`this browser cannot write ${type}`);
  return { data: Buffer.from(out.url.slice(out.url.indexOf(",") + 1), "base64"), width: out.width, height: out.height };
}

/** The Chrome that Playwright drives, as the browser tests and tools/review-pdf.mjs use it. */
export async function openBrowser() {
  const { chromium } = await import("@playwright/test");
  return chromium.launch({ channel: process.env.SCHOOL_E2E_CHANNEL || undefined });
}

/**
 * The picture as WebP within the school's limits: the long side first, then the quality lowered step by step,
 * then the picture made smaller, until the file is light enough.
 */
export async function toWebp(page, bytes, mime, limits = PICTURE_LIMITS) {
  for (let side = limits.side; side >= 320; side = Math.round(side * 0.85)) {
    for (const quality of [0.86, 0.8, 0.74, 0.68, 0.62, 0.56, 0.5]) {
      const made = await encode(page, bytes, mime, { type: "image/webp", side, quality });
      if (made.data.length <= limits.bytes) return { ...made, quality };
    }
  }
  throw new Error(`could not bring the picture under ${limits.bytes / 1024} KB`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const replace = process.argv.includes("--replace");
  const [source, id] = args;
  const stop = (msg) => { console.error(msg); process.exit(1); };
  if (!source || !id || args.length !== 2) stop("usage: node tools/picture.mjs <downloaded picture: .png, .jpg or .webp> <picture id> [--replace]");
  if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(id)) stop(`"${id}" is not a picture id: lower-case letters, digits, dots and hyphens (for example is-g01-u1-three-dates)`);
  const mime = MIME[extname(source).toLowerCase()];
  if (!mime) stop(`${source}: give a .png, .jpg or .webp file`);
  if (!existsSync(source)) stop(`${source}: no such file`);
  const target = join(SCHOOL, "assets", "art", `${id}.webp`);
  if (existsSync(target) && !replace) stop(`assets/art/${id}.webp exists already. Pass --replace to write it again, or choose another id`);

  const browser = await openBrowser();
  let made;
  try { made = await toWebp(await browser.newPage(), readFileSync(source), mime); } finally { await browser.close(); }
  const size = webpSize(made.data);
  if (!size || size.width !== made.width || size.height !== made.height) stop("the browser did not write a WebP file this school can read");
  mkdirSync(join(SCHOOL, "assets", "art"), { recursive: true });
  writeFileSync(target, made.data);
  const today = new Date().toISOString().slice(0, 10);
  console.log(`wrote school/assets/art/${id}.webp: ${made.width} by ${made.height} pixels, ${Math.ceil(made.data.length / 1024)} KB, quality ${made.quality}`);
  console.log(`
Open the picture and look at it before you register it (docs/authoring.md section 11). Made-up, drawn people of
today may be part of a present-day scene, fully and modestly dressed. Make another picture, and do not register
this one, if it shows any of these:
  - a prophet, an angel, a Companion or anything of the unseen, in any form
  - a real person, a portrait or a likeness of anyone
  - any person in a scene of the past
  - a body showing how to pray or how to wash
  - a real named place or building
  - letters, numbers, writing, a logo, a flag, a map or a watermark

Then add this entry to your course's file under assets/register.d/ and fill in every line:

  - id: ${id}
    kind: ${GENERATED_KIND}
    file: ${id}.webp
    status: original
    title: ""
    concept: ""
    alt_before: ""
    text_equivalent:
      - ""
    rights: "Made for this course with an AI image tool, to the school's brief. No third-party material. To the extent that Islam Museum holds rights in it: CC BY-SA 4.0."
    provenance: "Made with <tool> on ${today} from the prompt recorded here; converted to WebP by tools/picture.mjs."
    reviewer: "Pending: a teacher to confirm a child of this grade reads the picture as intended."
    generated:
      tool: ""
      date: "${today}"
      prompt: "<the exact prompt sent, unchanged>"
      checked_by: ""    # who opened the finished picture and looked at it

The prompt is the one you sent, word for word. It ends in one of two ways:
  - as the school's picture frame does: "It must not contain:" (naming writing, and "any person" or, with
    people in the scene, "any real or recognisable person"), ending "${FRAME_ENDING}"
  - or with: "${PROMPT_ENDING}"
`);
}
