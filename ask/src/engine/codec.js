// The small binary formats of the index. The builder writes them, the browser reads them; test/codec.test.mjs holds both ends.
export class Writer {
  constructor(size = 1 << 16) { this.b = new Uint8Array(size); this.n = 0; }
  need(k) { if (this.n + k > this.b.length) { const b = new Uint8Array(Math.max(this.b.length * 2, this.n + k)); b.set(this.b); this.b = b; } }
  byte(v) { this.need(1); this.b[this.n++] = v; }
  varint(v) { this.need(5); while (v > 127) { this.b[this.n++] = (v & 127) | 128; v >>>= 7; } this.b[this.n++] = v; }
  bytes(a) { this.need(a.length); this.b.set(a, this.n); this.n += a.length; }
  str(s) { const a = new TextEncoder().encode(s); this.varint(a.length); this.bytes(a); }
  done() { return this.b.slice(0, this.n); }
}
export class Reader {
  constructor(b) { this.b = b; this.n = 0; }
  get end() { return this.n >= this.b.length; }
  byte() { return this.b[this.n++]; }
  varint() { let v = 0, s = 0, c; do { c = this.b[this.n++]; v |= (c & 127) << s; s += 7; } while (c & 128); return v >>> 0; }
  bytes(k) { const a = this.b.subarray(this.n, this.n + k); this.n += k; return a; }
  str() { return new TextDecoder().decode(this.bytes(this.varint())); }
}
const i8 = (u) => new Int8Array(u.buffer, u.byteOffset, u.length);

/** A term shard: [{ term, df, vec: Int8Array|null, ids: Uint32Array, imp: Uint8Array }]. */
export function writeTerms(list, dim) {
  const w = new Writer();
  w.varint(list.length);
  for (const t of list) {
    const body = new Writer(t.ids.length * 3 + dim + 16);
    body.varint(t.df);
    body.byte(t.vec ? 1 : 0);
    if (t.vec) body.bytes(new Uint8Array(t.vec.buffer, t.vec.byteOffset, dim));
    body.varint(t.ids.length);
    let p = 0;
    for (let i = 0; i < t.ids.length; i++) { body.varint(t.ids[i] - p); p = t.ids[i]; }
    body.bytes(t.imp);
    w.str(t.term); w.varint(body.n); w.bytes(body.b.subarray(0, body.n));
  }
  return w.done();
}
/** Reads only the terms asked for; the rest of the shard is stepped over. */
export function readTerms(bytes, wanted, dim) {
  const r = new Reader(bytes), out = new Map();
  for (let n = r.varint(); n > 0; n--) {
    const term = r.str(), len = r.varint();
    if (!wanted.has(term)) { r.n += len; continue; }
    const df = r.varint(), vec = r.byte() ? i8(r.bytes(dim)) : null, k = r.varint(), ids = new Uint32Array(k);
    for (let i = 0, p = 0; i < k; i++) ids[i] = p += r.varint();
    out.set(term, { df, vec, ids, imp: r.bytes(k) });
  }
  return out;
}
/** A cluster: passages near one another in meaning, with their vectors. */
export function writeCluster(ids, vecs, dim) {
  const w = new Writer(ids.length * (dim + 3) + 8);
  w.varint(ids.length);
  let p = 0;
  for (const id of ids) { w.varint(id - p); p = id; }
  w.bytes(new Uint8Array(vecs.buffer, vecs.byteOffset, ids.length * dim));
  return w.done();
}
export function readCluster(bytes, dim) {
  const r = new Reader(bytes), n = r.varint(), ids = new Uint32Array(n);
  for (let i = 0, p = 0; i < n; i++) ids[i] = p += r.varint();
  return { ids, vecs: i8(r.bytes(n * dim)) };
}
