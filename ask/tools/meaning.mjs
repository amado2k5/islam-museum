// A table of meaning, made on a workstation and read when the index is built: for the words of a language, and for
// its passages, the numbers a strong open language model gave them (docs/engineering/113-ask-islam-museum.md, "Meaning").
// Nothing of the model itself is needed here or when a question is asked. Without the table the index falls back on the
// word vectors it can learn by itself, and a passage newer than the table is placed by its words.
//
// The file: one line of JSON {format, lang, dim, words, passages, terms: [...]}, a line feed, words x dim int8,
// passages x 8 bytes (the start of the SHA-1 of the passage's own text, sorted), passages x dim int8.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

export const FORMAT = "im.ask.meaning.1";
/** What a passage is known by: its card, its question, its heading and its text. A changed text is a new passage. */
export const keyOf = (id, c) => createHash("sha1").update(`${id}\n${c.q ?? ""}\n${c.h ?? ""}\n${c.t}`).digest().readBigUInt64BE(0);

export function readMeaning(file) {
  if (!existsSync(file)) return null;
  const b = readFileSync(file), cut = b.indexOf(10), head = JSON.parse(b.toString("utf8", 0, cut)), { dim, words, passages, terms } = head;
  if (head.format !== FORMAT) throw new Error(`${file} is not a table of meaning`);
  const need = cut + 1 + words * dim + passages * (8 + dim); if (b.length !== need || terms.length !== words) throw new Error(`${file} is cut short: ${b.length} bytes and not ${need}`);
  const int8 = (at, n) => new Int8Array(b.buffer, b.byteOffset + at, n), keys = cut + 1 + words * dim, vecs = keys + 8 * passages;
  const at = new Map(terms.map((t, i) => [t, i])), row = new Map(); for (let i = 0; i < passages; i++) row.set(b.readBigUInt64BE(keys + 8 * i), i);
  return {
    dim, words, passages,
    word: (t) => { const i = at.get(t); return i === undefined ? null : int8(cut + 1 + i * dim, dim); },
    passage: (key) => { const i = row.get(key); return i === undefined ? null : int8(vecs + i * dim, dim); },
  };
}
