// The call to the model's server (Modal), and the cut from its 1,024 numbers to the index's own size. The address and
// the key are secrets of the Worker; without both, nothing is called and the search is as it was. Nothing is logged.
export const INSTRUCTION = "Instruct: Given a web search query, retrieve relevant passages that answer the query\nQuery: ";
export const configured = (env) => !!(env.MODAL_EMBED_URL && env.MODAL_EMBED_KEY);

/** project.bin: uint32 inputs, uint32 dim, float32 mean[inputs], float32 matrix[dim][inputs], little-endian. */
export function readProjection(bytes) {
  const [inputs, dim] = new Uint32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + 8));
  if (bytes.length !== 8 + 4 * inputs * (dim + 1)) throw new Error("the projection is cut short");
  const f = new Float32Array(bytes.buffer.slice(bytes.byteOffset + 8, bytes.byteOffset + bytes.length));
  return { inputs, dim, mean: f.subarray(0, inputs), matrix: f.subarray(inputs) };
}
export function cut(v, { inputs, dim, mean, matrix }) {
  if (v?.length !== inputs) throw new Error("the model's vector has another size");
  const out = new Array(dim);
  for (let r = 0; r < dim; r++) { let s = 0; for (let i = 0; i < inputs; i++) s += matrix[r * inputs + i] * (v[i] - mean[i]); out[r] = s; }
  return out;
}
export async function modelVector(env, question, signal) {
  const r = await fetch(new URL("/v1/embeddings", env.MODAL_EMBED_URL), { method: "POST", signal, headers: { "content-type": "application/json", authorization: `Bearer ${env.MODAL_EMBED_KEY}` }, body: JSON.stringify({ input: INSTRUCTION + question }) });
  if (!r.ok) throw new Error(`model server ${r.status}`);
  return (await r.json()).data?.[0]?.embedding;
}
/** Wakes the server before a question is finished. */
export const wake = (env) => fetch(new URL("/health", env.MODAL_EMBED_URL), { signal: AbortSignal.timeout(20_000) }).catch(() => {});
