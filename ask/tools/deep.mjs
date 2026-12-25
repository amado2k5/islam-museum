// The larger model's numbers for the English passages, made on a workstation (like the table of meaning, meaning.mjs).
// The file: one line of JSON {format, inputs, dim, passages}, a line feed, float32 mean[inputs], float32
// matrix[dim][inputs], passages x 8 bytes (keyOf), passages x dim int8.
import { existsSync, readFileSync } from "node:fs";

export const FORMAT = "im.ask.deep.1";
export function readDeep(file) {
  if (!existsSync(file)) return null;
  const b = readFileSync(file), cut = b.indexOf(10), { format, inputs, dim, passages } = JSON.parse(b.toString("utf8", 0, cut));
  if (format !== FORMAT) throw new Error(`${file} is not a table of the larger model`);
  const floats = 4 * inputs * (dim + 1), keys = cut + 1 + floats, vecs = keys + 8 * passages;
  if (b.length !== vecs + passages * dim) throw new Error(`${file} is cut short`);
  const row = new Map(); for (let i = 0; i < passages; i++) row.set(b.readBigUInt64BE(keys + 8 * i), i);
  return { inputs, dim, passages, projection: b.subarray(cut + 1, keys), passage: (key) => { const i = row.get(key); return i === undefined ? null : new Int8Array(b.buffer, b.byteOffset + vecs + i * dim, dim); } };
}
/** project.bin, as workers/ask/src/embed.js reads it. */
export function writeProjection({ inputs, dim, projection }) {
  const out = Buffer.alloc(8 + projection.length); out.writeUInt32LE(inputs, 0); out.writeUInt32LE(dim, 4); projection.copy(out, 8); return out;
}
