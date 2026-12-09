// Strict Ed25519 point checks for the release verifier (and, by import, the approval gate).
//
// Verification of signatures stays with node:crypto (OpenSSL). This module only REFUSES inputs before they reach it:
// a public key, or a signature's R, must decode to a point of the curve (RFC 8032 section 5.1.3), must not be of small
// order, and must lie in the prime-order subgroup: [L]P must be the identity. That last test is the "mixed-order" check
// the fifth review asked for (R5-02): a point P + T, with T a torsion point of order 2, 4 or 8, decodes, is on the
// curve and is not of small order, yet is not a valid public key.
//
// Why curve arithmetic here, when the fifth review warns against home-grown cryptography? It is not a replacement for
// the verifier: it can only make us refuse more, never accept anything node:crypto refuses. The decision and its
// limits are recorded in university/verifier/README.md. The arithmetic is checked in the tests against node:crypto
// itself: for freshly generated keys, [a]B computed here must equal the public key OpenSSL derives from the seed.
//
// Plain JavaScript (BigInt), no dependency, no import from the authoring tools.
import crypto from "node:crypto";

export const P = 2n ** 255n - 19n;
export const L = 2n ** 252n + 27742317777372353535851937790883648493n;
const mod = (a) => { const r = a % P; return r < 0n ? r + P : r; };
export function modPow(b, e, m = P) { let r = 1n; b %= m; if (b < 0n) b += m; while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; }
const inv = (a) => modPow(mod(a), P - 2n);
export const D = mod(-121665n * inv(121666n));
const D2 = mod(2n * D);
const SQRT_M1 = modPow(2n, (P - 1n) / 4n);
const le = (b) => { let n = 0n; for (let i = b.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(b[i]); return n; };

/** Extended coordinates (X, Y, Z, T), x = X/Z, y = Y/Z, xy = T/Z. */
export const IDENTITY = Object.freeze({ X: 0n, Y: 1n, Z: 1n, T: 0n });

/** RFC 8032 section 5.1.3: the point a 32-byte encoding names, or null if it names none (or is not canonical). */
export function decodePoint(enc) {
  if (!enc || enc.length !== 32) return null;
  const b = Buffer.from(enc);
  const sign = b[31] >> 7;
  b[31] &= 0x7f;
  const y = le(b);
  if (y >= P) return null;
  const y2 = mod(y * y);
  const u = mod(y2 - 1n), v = mod(D * y2 + 1n);
  const x2 = mod(u * inv(v));
  if (x2 === 0n) return sign ? null : { X: 0n, Y: y, Z: 1n, T: 0n };
  let x = modPow(x2, (P + 3n) / 8n);
  if (mod(x * x - x2) !== 0n) x = mod(x * SQRT_M1);
  if (mod(x * x - x2) !== 0n) return null;
  if (Number(x & 1n) !== sign) x = P - x;
  return { X: x, Y: y, Z: 1n, T: mod(x * y) };
}

/** RFC 8032 section 5.1.2. */
export function encodePoint(pt) {
  const zi = inv(pt.Z);
  const x = mod(pt.X * zi), y = mod(pt.Y * zi);
  const out = Buffer.alloc(32);
  let n = y;
  for (let i = 0; i < 32; i++) { out[i] = Number(n & 0xffn); n >>= 8n; }
  if (x & 1n) out[31] |= 0x80;
  return out;
}

/** RFC 8032 section 5.1.4, the addition law for a = -1 (complete: it also doubles). */
export function add(p, q) {
  const A = mod((p.Y - p.X) * (q.Y - q.X));
  const B = mod((p.Y + p.X) * (q.Y + q.X));
  const C = mod(p.T * D2 * q.T);
  const Dd = mod(p.Z * 2n * q.Z);
  const E = B - A, F = Dd - C, G = Dd + C, H = B + A;
  return { X: mod(E * F), Y: mod(G * H), Z: mod(F * G), T: mod(E * H) };
}

export function multiply(pt, n) {
  let r = IDENTITY, q = pt;
  while (n > 0n) { if (n & 1n) r = add(r, q); q = add(q, q); n >>= 1n; }
  return r;
}

export const isIdentity = (pt) => mod(pt.X) === 0n && mod(pt.Y - pt.Z) === 0n;
export const BASE = decodePoint(Buffer.from("5866666666666666666666666666666666666666666666666666666666666666", "hex"));

/** The public key of a 32-byte seed, by RFC 8032 section 5.1.5: used by the tests to check this arithmetic. */
export function publicFromSeed(seed) {
  const h = crypto.createHash("sha512").update(seed).digest();
  const a = Buffer.from(h.subarray(0, 32));
  a[0] &= 248; a[31] &= 127; a[31] |= 64;
  return encodePoint(multiply(BASE, le(a)));
}

/**
 * Null for an encoding that names a point of prime order L (a usable public key or signature R), else the reason it
 * is refused. Small order and mixed order are both refused.
 */
export function strictPointProblem(enc) {
  if (!enc || enc.length !== 32) return "not 32 bytes";
  const b = Buffer.from(enc); b[31] &= 0x7f;
  if (le(b) >= P) return "a non-canonical encoding (y is not below p)";
  const pt = decodePoint(enc);
  if (!pt) return "not a point of the curve (no x exists for its y)";
  if (isIdentity(multiply(pt, 8n))) return "a point of small order (such as the identity)";
  if (!isIdentity(multiply(pt, L))) return "a point outside the prime-order subgroup (mixed order)";
  return null;
}

/** Null for a 64-byte signature whose R is a point of prime order and whose S is below L, else why not. */
export function strictSignatureProblem(sig) {
  if (!sig || sig.length !== 64) return "not 64 bytes";
  const r = strictPointProblem(sig.subarray(0, 32));
  if (r) return `its R is ${r}`;
  if (le(sig.subarray(32, 64)) >= L) return "its S is not below the group order L";
  return null;
}

/** The 32 raw bytes of an Ed25519 SPKI public key given as canonical base64, or null. */
export function rawPublicKey(spkiBase64) {
  if (typeof spkiBase64 !== "string") return null;
  try {
    const der = Buffer.from(spkiBase64, "base64");
    if (der.toString("base64") !== spkiBase64) return null;
    const key = crypto.createPublicKey({ key: der, format: "der", type: "spki" });
    if (key.asymmetricKeyType !== "ed25519" || !der.equals(key.export({ type: "spki", format: "der" }))) return null;
    return { key, raw: Buffer.from(key.export({ format: "jwk" }).x, "base64url") };
  } catch {
    return null;
  }
}
