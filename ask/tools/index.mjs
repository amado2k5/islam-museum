// Turns the corpus of one language into the files the browser reads: small shards, fetched only when a question needs them.
//   node tools/index.mjs [--lang ar]      English is written to dist/i/, another language to dist/i/<lang>/
//   terms/   for each word, the passages it matters most in, with its word vector
//   near/    passages grouped by meaning (k-means over passage vectors), to find a passage that says it in other words
//   text/    the passages themselves     cards/  the cards with their dates and relations     names/  every name -> card
//
// The vectors are not from an AI model. They are counted from this corpus: which words stand near which others
// (positive pointwise mutual information), reduced to 96 numbers a word by a truncated eigendecomposition (Levy and
// Goldberg 2014 show this is what word2vec approximates). A question is the weighted sum of its words' vectors, so
// the browser needs a table lookup and a sum. Every random choice is seeded: the same corpus gives the same index.
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { cpus } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { keyOf, readMeaning } from "./meaning.mjs";
import { readDeep, writeProjection } from "./deep.mjs";
import { putFile } from "./files.mjs";
import { KINDS_IN, NAMES, NAMES_IN } from "./names.mjs";

export const DIM = 96, WINDOW = 6, MIN_DF_VEC = 5, MAX_VOCAB_VEC = 60000;

// ---------------------------------------------------------------- the parallel kernels
const kernels = {
  /** PPMI rows of the co-occurrence matrix for words [lo, hi): token stream T (-1 between passages), occurrence lists. */
  ppmi({ T, start, occ, count, V, total }, lo, hi) {
    const acc = new Float32Array(V), touched = [], rows = [], cols = [], vals = [];
    const pow = (c) => c ** 0.75; let powSum = 0; for (let i = 0; i < V; i++) powSum += pow(count[i]);
    for (let w = lo; w < hi; w++) {
      let sum = 0;
      for (let o = start[w]; o < start[w + 1]; o++) {
        const p = occ[o];
        for (const dir of [-1, 1]) for (let k = 1; k <= WINDOW; k++) {
          const c = T[p + dir * k]; if (c === undefined || c === -1) break;
          if (c < 0 || c === w) continue;
          const wt = 1 / (1 + 0.25 * (k - 1));
          if (acc[c] === 0) touched.push(c); acc[c] += wt; sum += wt;
        }
      }
      const before = cols.length;
      for (const c of touched) { const n = acc[c]; acc[c] = 0; if (n < 1.6) continue; const v = Math.log((n * powSum) / (sum * pow(count[c]))); if (v > 0) { cols.push(c); vals.push(v); } }
      touched.length = 0;
      rows.push(cols.length - before);
    }
    return { rows: Int32Array.from(rows), cols: Int32Array.from(cols), vals: Float32Array.from(vals) };
  },
  /** Y = M X for rows [lo, hi) of a sparse matrix. */
  mul({ ptr, col, val, X, Y, K }, lo, hi) {
    for (let r = lo; r < hi; r++) { const y = Y.subarray(r * K, (r + 1) * K); y.fill(0); for (let e = ptr[r]; e < ptr[r + 1]; e++) { const v = val[e], b = col[e] * K; for (let k = 0; k < K; k++) y[k] += v * X[b + k]; } }
    return null;
  },
  /** Nearest centre (cosine) for passages [lo, hi). */
  assign({ P, C, A, K, D, step }, lo, hi) {
    for (let i = lo; i < hi; i += step) { const b = i * D; let best = -2, at = 0; for (let c = 0; c < K; c++) { const o = c * D; let s = 0; for (let d = 0; d < D; d++) s += P[b + d] * C[o + d]; if (s > best) { best = s; at = c; } } A[i] = at; }
    return null;
  },
};
if (!isMainThread) {
  parentPort.on("message", ({ id, kernel, data, lo, hi }) => parentPort.postMessage({ id, out: kernels[kernel](data, lo, hi) }));
} else {
  const { LANGS, PACKS } = await import("../src/engine/lang/index.js"), { hash, plain } = await import("../src/engine/text.js");
  const asked = process.argv.indexOf("--lang"), LANG = asked > 0 ? process.argv[asked + 1] : "en", EN = LANG === "en"; if (!LANGS.includes(LANG)) throw new Error(`--lang is one of ${LANGS.join(", ")}`);
  const { nameKey, skeleton, terms } = PACKS[LANG].text;
  const { writeCluster, writeTerms } = await import("../src/engine/codec.js");
  const ASK = join(dirname(fileURLToPath(import.meta.url)), ".."), CACHE = join(ASK, ".cache", ...(EN ? [] : [LANG])), OUT = join(ASK, "dist", "i", ...(EN ? [] : [LANG]));
  const N_TERMS = 1024, N_NEAR = 1024, N_NAMES = 1024, PER_TEXT = 64, PER_CARD = 32, CAP = 6000;
  const t0 = Date.now(), log = (m) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s  ${m}`);
  const shared = (T, n) => new T(new SharedArrayBuffer(n * T.BYTES_PER_ELEMENT));

  const pool = Array.from({ length: Math.max(2, Math.min(cpus().length - 2, 10)) }, () => new Worker(fileURLToPath(import.meta.url), { workerData: 1 }));
  const run = (kernel, data, n, parts = pool.length * 3) => new Promise((ok, no) => {
    const out = [], size = Math.ceil(n / parts); let next = 0, left = 0;
    const give = (w) => { if (next * size >= n) return; const id = next++; left++; w.postMessage({ id, kernel, data, lo: id * size, hi: Math.min(n, (id + 1) * size) }); };
    for (const w of pool) { w.removeAllListeners(); w.on("error", no); w.on("message", (m) => { out[m.id] = m.out; left--; give(w); if (!left && next * size >= n) ok(out); }); give(w); }
  });
  const jsonl = (f) => { const b = readFileSync(join(CACHE, f)); const o = []; let a = 0; for (let i = b.indexOf(10); i >= 0; i = b.indexOf(10, a)) { o.push(JSON.parse(b.toString("utf8", a, i))); a = i + 1; } return o; };

  const docs = jsonl("docs.jsonl"), chunks = jsonl("chunks.jsonl"), corpus = JSON.parse(readFileSync(join(CACHE, "corpus.json"), "utf8"));
  const N = chunks.length;
  log(`${docs.length} cards, ${N} passages`);

  // ---- words of every passage, by field: a word in the question a passage answers, or in the card's name, counts more
  const vocab = new Map(), names = [], df = [], cf = [];
  const idOf = (t) => { let i = vocab.get(t); if (i === undefined) { vocab.set(t, (i = names.length)); names.push(t); df.push(0); cf.push(0); } return i; };
  const body = [], tfs = []; let totalLen = 0;
  const lens = new Float32Array(N);
  const labelTerms = docs.map((d) => terms(d.l).map(idOf));
  for (let i = 0; i < N; i++) {
    const c = chunks[i], tf = new Map(), add = (list, w) => { for (const t of list) tf.set(t, (tf.get(t) ?? 0) + w); };
    const b = terms(plain(c.s ?? c.t)).map(idOf), q = c.q ? terms(c.q).map(idOf) : [];
    add(b, 1); add(q, 2.2); add(labelTerms[c.d], c.k === "qa" ? 0.4 : c.k === "summary" ? 2.2 : 1.4); if (c.h && !c.q) add(terms(c.h).map(idOf), 1.2);
    for (const t of tf.keys()) df[t]++;
    for (const t of b) cf[t]++; for (const t of q) cf[t]++;
    lens[i] = b.length + q.length; totalLen += lens[i];
    body.push(Int32Array.from([...q, ...b])); tfs.push(tf);
  }
  const avg = totalLen / N;
  log(`${names.length} terms, average passage ${avg.toFixed(0)} terms`);

  // ---- the numbers of words and passages: from the table of meaning where there is one, else learned here from the text
  let seed = 20261221; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const meaning = readMeaning(join(CACHE, "meaning.bin")), D = meaning?.dim ?? DIM, vi = new Int32Array(names.length).fill(-1);
  let V = 0, W, WQ, P, scale = 1, placed = N, order = []; // order: the term of each word that has numbers
  if (meaning) {
    const have = names.map((t, i) => [i, meaning.word(t)]).filter((x) => x[1]); V = have.length; order = have.map((x) => x[0]);
    WQ = new Int8Array(V * D); W = new Float32Array(V * D); have.forEach(([t, v], i) => { vi[t] = i; WQ.set(v, i * D); for (let d = 0; d < D; d++) W[i * D + d] = v[d]; });
    P = shared(Float32Array, N * D); placed = 0;
    for (let i = 0; i < N; i++) {
      const v = P.subarray(i * D, (i + 1) * D), known = meaning.passage(keyOf(docs[chunks[i].d].id, chunks[i]));
      if (known) { for (let d = 0; d < D; d++) v[d] = known[d]; placed++; }
      else { const seen = new Map(), put = (t, w) => { const k = vi[t]; if (k < 0) return; const c = seen.get(k) ?? 0; seen.set(k, c + 1); const x = w / (1 + c); for (let d = 0; d < D; d++) v[d] += x * W[k * D + d]; }; for (const t of body[i]) put(t, 1); for (const t of labelTerms[chunks[i].d]) put(t, chunks[i].k === "qa" ? 0.3 : 1.5); }
      let n = 0; for (let d = 0; d < D; d++) n += v[d] * v[d]; n = Math.sqrt(n) || 1; for (let d = 0; d < D; d++) v[d] /= n;
    }
    log(`table of meaning: ${V} words, ${placed} of ${N} passages; the rest are placed by their words`);
  } else {
    order = names.map((_, i) => i).filter((i) => df[i] >= MIN_DF_VEC && !/^\d+$/.test(names[i])).sort((a, b) => df[b] - df[a] || (names[a] < names[b] ? -1 : 1)).slice(0, MAX_VOCAB_VEC);
    V = order.length; order.forEach((t, i) => (vi[t] = i));
    let stream = 0; for (const b of body) stream += b.length + 1;
    const T = shared(Int32Array, stream), count = shared(Float64Array, V), start = shared(Int32Array, V + 1);
    { let p = 0; for (const b of body) { for (const t of b) { T[p++] = vi[t] < 0 ? -2 : vi[t]; if (vi[t] >= 0) count[vi[t]]++; } T[p++] = -1; } }
    for (let i = 0; i < V; i++) start[i + 1] = start[i] + count[i];
    const occ = shared(Int32Array, start[V]); { const at = start.slice(); for (let p = 0; p < stream; p++) if (T[p] >= 0) occ[at[T[p]]++] = p; }
    const rows = await run("ppmi", { T, start, occ, count, V, total: stream }, V, 200);
    const nnz = rows.reduce((s, r) => s + r.cols.length, 0);
    const ptr = shared(Float64Array, V + 1), col = shared(Int32Array, nnz), val = shared(Float32Array, nnz);
    { let e = 0, r = 0; for (const x of rows) { col.set(x.cols, e); val.set(x.vals, e); e += x.cols.length; for (const n of x.rows) { ptr[r + 1] = ptr[r] + n; r++; } } }
    rows.length = 0;
    log(`${V} words with a vector, ${(nnz / 1e6).toFixed(1)}M co-occurrences`);

    const K = DIM + 16; let X = shared(Float32Array, V * K), Y = shared(Float32Array, V * K);
    for (let i = 0; i < X.length; i++) X[i] = Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283185307 * rnd());
    const gram = (A, B) => { const G = new Float64Array(K * K); for (let r = 0; r < V; r++) { const o = r * K; for (let i = 0; i < K; i++) { const a = A[o + i]; for (let j = 0; j < K; j++) G[i * K + j] += a * B[o + j]; } } return G; };
    const orth = (A) => { // Cholesky QR
      const G = gram(A, A), L = new Float64Array(K * K);
      for (let i = 0; i < K; i++) for (let j = 0; j <= i; j++) { let s = G[i * K + j]; for (let k = 0; k < j; k++) s -= L[i * K + k] * L[j * K + k]; L[i * K + j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j * K + j]; }
      for (let r = 0; r < V; r++) { const o = r * K; for (let i = 0; i < K; i++) { let s = A[o + i]; for (let k = 0; k < i; k++) s -= L[i * K + k] * A[o + k]; A[o + i] = s / L[i * K + i]; } }
    };
    orth(X);
    for (let it = 0; it < 7; it++) { await run("mul", { ptr, col, val, X, Y, K }, V, 120); [X, Y] = [Y, X]; orth(X); orth(X); }
    await run("mul", { ptr, col, val, X, Y, K }, V, 120);
    // Rayleigh-Ritz: eigenvalues of X'MX by Jacobi rotations
    const H = gram(X, Y), E = new Float64Array(K * K); for (let i = 0; i < K; i++) { E[i * K + i] = 1; for (let j = 0; j < i; j++) H[i * K + j] = H[j * K + i] = (H[i * K + j] + H[j * K + i]) / 2; }
    for (let sweep = 0; sweep < 12; sweep++) for (let p = 0; p < K; p++) for (let q = p + 1; q < K; q++) {
      const a = H[p * K + q]; if (Math.abs(a) < 1e-9) continue;
      const th = (H[q * K + q] - H[p * K + p]) / (2 * a), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < K; k++) { const x = H[k * K + p], y = H[k * K + q]; H[k * K + p] = c * x - s * y; H[k * K + q] = s * x + c * y; }
      for (let k = 0; k < K; k++) { const x = H[p * K + k], y = H[q * K + k]; H[p * K + k] = c * x - s * y; H[q * K + k] = s * x + c * y; const u = E[k * K + p], v = E[k * K + q]; E[k * K + p] = c * u - s * v; E[k * K + q] = s * u + c * v; }
    }
    const eig = Array.from({ length: K }, (_, i) => i).sort((a, b) => H[b * K + b] - H[a * K + a]).slice(0, DIM);
    W = new Float32Array(V * DIM);
    for (let r = 0; r < V; r++) { let n = 0; for (let d = 0; d < DIM; d++) { let s = 0; for (let k = 0; k < K; k++) s += X[r * K + k] * E[k * K + eig[d]]; s *= Math.sqrt(Math.max(H[eig[d] * K + eig[d]], 0)); W[r * DIM + d] = s; n += s * s; } n = Math.sqrt(n) || 1; for (let d = 0; d < DIM; d++) W[r * DIM + d] /= n; }
    log(`word vectors: eigenvalues ${H[eig[0] * K + eig[0]].toFixed(0)} to ${H[eig[DIM - 1] * K + eig[DIM - 1]].toFixed(0)}`);

    // ---- passage vectors: rarer words weigh more; the direction all passages share is taken out of every word
    const sif = (i) => 1 / (1 + count[i] / (stream * 0.0004));
    const mean = new Float64Array(DIM); { let z = 0; for (let i = 0; i < V; i++) { const w = sif(i) * count[i]; z += w; for (let d = 0; d < DIM; d++) mean[d] += w * W[i * DIM + d]; } let n = 0; for (let d = 0; d < DIM; d++) { mean[d] /= z; n += mean[d] ** 2; } n = Math.sqrt(n); for (let d = 0; d < DIM; d++) mean[d] /= n; }
    WQ = new Int8Array(V * DIM); const top = new Float32Array(V);
    for (let i = 0; i < V; i++) { let dot = 0; for (let d = 0; d < DIM; d++) dot += W[i * DIM + d] * mean[d]; let m = 0; for (let d = 0; d < DIM; d++) { W[i * DIM + d] = (W[i * DIM + d] - dot * mean[d]) * sif(i); m = Math.max(m, Math.abs(W[i * DIM + d])); } top[i] = m; }
    scale = 127 / top.reduce((a, b) => Math.max(a, b), 0); for (let i = 0; i < W.length; i++) WQ[i] = Math.round(W[i] * scale);
    P = shared(Float32Array, N * DIM);
    for (let i = 0; i < N; i++) {
      const v = P.subarray(i * DIM, (i + 1) * DIM), seen = new Map();
      const put = (t, w) => { const k = vi[t]; if (k < 0) return; const c = seen.get(k) ?? 0; seen.set(k, c + 1); const x = w / (1 + c); for (let d = 0; d < DIM; d++) v[d] += x * W[k * DIM + d]; };
      for (const t of body[i]) put(t, 1); for (const t of labelTerms[chunks[i].d]) put(t, chunks[i].k === "qa" ? 0.3 : 1.5);
      let n = 0; for (let d = 0; d < DIM; d++) n += v[d] * v[d]; n = Math.sqrt(n) || 1; for (let d = 0; d < DIM; d++) v[d] /= n;
    }
  }

  // ---- groups of passages near in meaning
  const C = shared(Float32Array, N_NEAR * D), A = shared(Int32Array, N);
  for (let c = 0; c < N_NEAR; c++) C.set(P.subarray(Math.floor(rnd() * N) * D).subarray(0, D), c * D);
  const recentre = (step) => { C.fill(0); for (let i = 0; i < N; i += step) for (let d = 0; d < D; d++) C[A[i] * D + d] += P[i * D + d]; for (let c = 0; c < N_NEAR; c++) { let n = 0; for (let d = 0; d < D; d++) n += C[c * D + d] ** 2; if (!n) { C.set(P.subarray(Math.floor(rnd() * N) * D).subarray(0, D), c * D); continue; } n = Math.sqrt(n); for (let d = 0; d < D; d++) C[c * D + d] /= n; } };
  const each = async (step, times) => { for (let k = 0; k < times; k++) { await runAligned(step); recentre(step); } };
  const runAligned = (step) => run("assign", { P, C, A, K: N_NEAR, D, step }, N, Math.max(1, Math.floor(N / (step * Math.ceil(N / step / 100)))));
  // the English groups are held from one build to the next where the file is there: groups learned afresh move as a
  // whole when one passage changes, and answers at the edge of being good moved with them (25 December 2026)
  const heldAt = join(CACHE, "centres.bin"), held = EN && existsSync(heldAt) ? readFileSync(heldAt) : null;
  if (held && held.length === C.length) { const h8 = new Int8Array(held.buffer, held.byteOffset, held.length); for (let i = 0; i < h8.length; i++) C[i] = h8[i] / 127; }
  else await (async () => { await each(8, 8); await each(1, 2); })();
  await runAligned(1);
  log("passages grouped");

  // ---- write
  for (const d of ["terms", "near", "text", "cards", "names"]) rmSync(join(OUT, d), { recursive: true, force: true }); // not the folders of the other languages
  // a new file each time, never the old one written over: a release made before holds the same files under a second name (site.mjs)
  let files = 0, bytes = 0; const put = (dir, n, data) => { putFile(join(OUT, dir, n), data); files++; bytes += data.length; };
  for (const d of ["terms", "near", "text", "cards", "names"]) mkdirSync(join(OUT, d), { recursive: true });

  const post = Array.from({ length: names.length }, () => null);
  const norm = (i) => 1.2 * (0.25 + 0.75 * (lens[i] / avg));
  for (let i = 0; i < N; i++) { for (const [t, f] of tfs[i]) (post[t] ??= []).push(i, Math.max(1, Math.round((255 * f) / (f + norm(i))))); tfs[i] = null; }
  const shards = Array.from({ length: N_TERMS }, () => []);
  for (let t = 0; t < names.length; t++) {
    const l = post[t]; if (!l) continue;
    let list = []; for (let i = 0; i < l.length; i += 2) list.push([l[i], l[i + 1]]);
    if (list.length > CAP) list = list.sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, CAP).sort((a, b) => a[0] - b[0]);
    const k = vi[t];
    shards[hash(names[t]) % N_TERMS].push({ term: names[t], df: df[t], vec: k >= 0 ? WQ.slice(k * D, (k + 1) * D) : null, ids: Uint32Array.from(list, (x) => x[0]), imp: Uint8Array.from(list, (x) => x[1]) });
  }
  shards.forEach((s, i) => put("terms", `${i}.bin`, writeTerms(s, D)));
  const groups = Array.from({ length: N_NEAR }, () => []); for (let i = 0; i < N; i++) groups[A[i]].push(i);
  groups.forEach((g, i) => { const v = new Int8Array(g.length * D); g.forEach((c, k) => { for (let d = 0; d < D; d++) v[k * D + d] = Math.round(P[c * D + d] * 127); }); put("near", `${i}.bin`, writeCluster(g, v, D)); });
  { const c8 = new Int8Array(N_NEAR * D); for (let i = 0; i < c8.length; i++) c8[i] = Math.round(C[i] * 127); put(".", "centres.bin", new Uint8Array(c8.buffer)); }
  for (let i = 0; i < N; i += PER_TEXT) put("text", `${i / PER_TEXT}.json`, JSON.stringify(chunks.slice(i, i + PER_TEXT)));

  // ---- the larger model's numbers for the passages, asked of its server when a question is asked (English only)
  rmSync(join(OUT, "deep"), { recursive: true, force: true });
  let deep;
  const table = EN ? readDeep(join(CACHE, "deep.bin")) : null;
  if (table) {
    const DD = table.dim, Q = shared(Float32Array, N * DD), ids = [];
    for (let i = 0; i < N; i++) { const known = table.passage(keyOf(docs[chunks[i].d].id, chunks[i])); if (!known) continue; const v = Q.subarray(ids.length * DD, (ids.length + 1) * DD); let n = 0; for (let d = 0; d < DD; d++) n += known[d] * known[d]; n = Math.sqrt(n) || 1; for (let d = 0; d < DD; d++) v[d] = known[d] / n; ids.push(i); }
    const M = ids.length, K = Math.min(N_NEAR, M), CC = shared(Float32Array, K * DD), AA = shared(Int32Array, M);
    for (let c = 0; c < K; c++) CC.set(Q.subarray(Math.floor((c * M) / K) * DD).subarray(0, DD), c * DD);
    const assign = (step) => run("assign", { P: Q, C: CC, A: AA, K, D: DD, step }, M, Math.max(1, Math.floor(M / (step * Math.ceil(M / step / 100)))));
    const recentre = (step) => { const was = CC.slice(); CC.fill(0); for (let i = 0; i < M; i += step) for (let d = 0; d < DD; d++) CC[AA[i] * DD + d] += Q[i * DD + d]; for (let c = 0; c < K; c++) { let n = 0; for (let d = 0; d < DD; d++) n += CC[c * DD + d] ** 2; if (!n) { CC.set(was.subarray(c * DD, (c + 1) * DD), c * DD); continue; } n = Math.sqrt(n); for (let d = 0; d < DD; d++) CC[c * DD + d] /= n; } };
    for (const [step, times] of [[8, 8], [1, 2]]) for (let k = 0; k < times; k++) { await assign(step); recentre(step); }
    await assign(1);
    mkdirSync(join(OUT, "deep", "near"), { recursive: true });
    const sets = Array.from({ length: K }, () => []); for (let k = 0; k < M; k++) sets[AA[k]].push(k);
    sets.forEach((g, c) => { const v = new Int8Array(g.length * DD); g.forEach((k, at) => { for (let d = 0; d < DD; d++) v[at * DD + d] = Math.round(Q[k * DD + d] * 127); }); put("deep/near", `${c}.bin`, writeCluster(g.map((k) => ids[k]), v, DD)); });
    const c8 = new Int8Array(K * DD); for (let i = 0; i < c8.length; i++) c8[i] = Math.round(CC[i] * 127); put("deep", "centres.bin", new Uint8Array(c8.buffer));
    put("deep", "project.bin", writeProjection(table));
    deep = { dim: DD, near: K, passages: M };
    log(`larger model: ${M} of ${N} passages`);
  }

  // ---- cards and names. A name leads to a card by its full form first, then by parts of it, the best known first.
  const nameMap = new Map(), spelt = new Map(), file = (key, d, w, as) => { if (!key || key.length < 2) return; let m = nameMap.get(key); if (!m) nameMap.set(key, (m = new Map())); if ((m.get(d) ?? 0) < w) { m.set(d, w); if (as) spelt.set(`${key}|${d}`, as); } };
  docs.forEach((d, i) => {
    if (d.s !== "m" || d.c === "passage") return;
    const pop = Math.log2(2 + d.pop);
    const whole = [d.l, ...(d.n ?? [])];
    for (const [k, n] of whole.entries()) {
      const clean = n.replace(/\s*\([^)]*\)\s*/g, " ").trim(), key = nameKey(clean), full = (k ? 8 : 10) + pop;
      file(key, i, full); const inside = /\(([^)]+)\)/.exec(n); if (inside && inside[1].length > 3 && (EN || ["person", "work", "building", "polity"].includes(d.c)) && !/\d/.test(inside[1])) file(nameKey(inside[1]), i, 6 + pop);
      if (d.c === "question") continue;
      const sk = skeleton(key); if (sk) file(`~${sk}`, i, full - 4, key);
      const w = key.split(" ");
      if (d.c === "person" && w.length > 1 && w.length < 12) { const ps = new Set(), part = EN ? /^(ibn|abu|bint|abi|abd|umm)$/ : /^(ibn|abu|bint|abi|abd|umm|ابن|ابو|عبد|ام|بنت|ال|الدين|دين|de|la)$/; for (let a = 0; a < w.length; a++) for (let b = a + 1; b <= w.length && b - a <= 3; b++) if (b - a < w.length) ps.add(w.slice(a, b).join(" ")); for (const p of ps) if (!part.test(p.split(" ").at(-1))) file(p, i, (key.startsWith(p) || key.endsWith(p) ? 1 : 0) + pop - (k ? 1.5 : 0)); }
      if (!EN) { for (const re of KINDS_IN[LANG]) { const m = re.exec(key); if (m && m[1].length > 2) file(m[1], i, 2 + pop); } continue; }
      const m = /^(?:battle|siege|conquest|treaty|expedition|city|kingdom|sultanate|caliphate|great mosque|mosque|book|empire|dynasty) (?:of )?(.+)$/.exec(key); if (m) file(m[1], i, 1 + pop);
      const m2 = /^(.+) (?:caliphate|sultanate|empire|dynasty|emirate|mosque|madrasa)$/.exec(key); if (m2) file(m2[1], i, 2 + pop);
      const m3 = d.c === "polity" && /^(\w{3,}id)s?(?: |$)/.exec(key); if (m3) { file(m3[1], i, 2 + pop); file(`${m3[1]} dynasty`, i, 5 + pop); } // "Jalayirids": the Jalayirid dynasty
    }
  });
  // the names readers use (tools/names.mjs)
  { const at = new Map(docs.map((d, i) => [d.id, i])); for (const [id, list] of Object.entries(EN ? NAMES : NAMES_IN[LANG])) { if (!at.has(id)) throw new Error(`tools/names.mjs names ${id}, which is not in the corpus`); for (const n of list) file(nameKey(n), at.get(id), 40, EN ? undefined : nameKey(n)); } }
  const nshards = Array.from({ length: N_NAMES }, () => ({}));
  for (const [k, m] of nameMap) nshards[hash(k) % N_NAMES][k] = [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 6).map(([d, w]) => { const as = spelt.get(`${k}|${d}`); return [d, Math.round(w * 10) / 10, ...(as ? [as] : [])]; });
  docs.forEach((d, i) => { const k = `#${d.id}`; nshards[hash(k) % N_NAMES][k] = i; }); // a card by its id
  nshards.forEach((s, i) => put("names", `${i}.json`, JSON.stringify(s)));
  const first = new Int32Array(docs.length).fill(-1), last = new Int32Array(docs.length).fill(-1); for (let i = 0; i < N; i++) { const d = chunks[i].d; if (first[d] < 0) first[d] = i; last[d] = i; }
  for (let i = 0; i < docs.length; i += PER_CARD) put("cards", `${i / PER_CARD}.json`, JSON.stringify(docs.slice(i, i + PER_CARD).map(({ n, ...d }, k) => ({ ...d, a: first[i + k], b: last[i + k] }))));
  const texts = {}; docs.forEach((d, i) => { if (first[i] >= 0) texts[d.s] = (texts[d.s] ?? 0) + 1; }); // the cards of each site that have a text in this language
  put(".", "index.json", JSON.stringify({ format: "im.ask.index", version: 1, ...(EN ? {} : { lang: LANG }), commit: corpus.commit, passages: N, cards: corpus.cards, texts, docs: docs.length, kinds: corpus.kinds, dim: D, ...(meaning ? { meaning: placed } : {}), ...(deep ? { deep } : {}), scale, terms: N_TERMS, near: N_NEAR, names: N_NAMES, perText: PER_TEXT, perCard: PER_CARD }));
  log(`${files} files, ${(bytes / 1e6).toFixed(0)} MB; ${nameMap.size} names`);
  // a look at what the vectors learned
  for (const q of { en: ["wife", "poem", "astronomy", "plague", "fasting"], ar: ["زوجة", "الفلك", "الصيام"], ur: ["بیوی", "روزہ"], fr: ["épouse", "astronomie", "jeûne"], es: ["esposa", "astronomía", "ayuno"], tr: ["eşi", "astronomi", "oruç"], id: ["istri", "astronomi", "puasa"] }[LANG]) { const [t] = terms(q), k = vi[vocab.get(t)]; if (!(k >= 0)) continue; const s = []; let nk = 0; for (let d = 0; d < D; d++) nk += W[k * D + d] ** 2; for (let i = 0; i < Math.min(V, 20000); i++) { let x = 0, n = 0; for (let d = 0; d < D; d++) { x += W[k * D + d] * W[i * D + d]; n += W[i * D + d] ** 2; } s.push([x / Math.sqrt(n * nk), i]); } s.sort((a, b) => b[0] - a[0]); console.log(`  ${q}: ${s.slice(1, 9).map((x) => names[order[x[1]]]).join(", ")}`); }
  for (const w of pool) w.terminate();
}
