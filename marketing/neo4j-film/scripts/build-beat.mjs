// Synthesises an electronic beat for the film (assets/audio/beat.wav), the way marketing/build-speed/ makes its own
// bed: no samples, every sound computed here. 120 beats a minute. The beat is laid out from script/timeline.json,
// which scripts/retime.mjs writes from the voice, so its moments follow the picture:
//
//   intro             pad, then a soft kick and bass from the word "Neo4j", a quiet arpeggio a little later
//   build (8 s)       the arpeggio opens, hats double, a roll and a riser into the drop
//   drop              on the first product shot: everything, for the views
//   lift              on the workbench: claps louder, the arpeggio an octave up
//   break             on the end card: no drums, under "Open data. Open code. Free to build on."
//   hit               on "islam.museum": one hit, ringing out
//
// The bar lines are counted from the drop, so the drop is always on one. Kick on every beat, a rolling bass, hats,
// claps, a sixteenth-note arpeggio and a pad over four chords (A minor, F, C, G; four seconds each).
// Run from this folder, after scripts/retime.mjs: node scripts/build-beat.mjs. Then: node scripts/build-audio.mjs.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const TL = JSON.parse(readFileSync("script/timeline.json", "utf8"));
const SR = 48000, DUR = TL.seconds, N = Math.round(SR * DUR), BEAT = 0.5, S16 = 0.125, TAU = 2 * Math.PI;
const bus = () => [new Float32Array(N), new Float32Array(N)];
const DRUMS = bus(), MUSIC = bus(), ARP = bus(), SEND = new Float32Array(N), SIDE = new Float32Array(N).fill(1);
let seed = 20261203;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const coef = (hz) => 1 - Math.exp((-TAU * hz) / SR);
const lerp = (a, b, x) => a + (b - a) * Math.max(0, Math.min(1, x));
// A saw wave without the harshness of a naive one (polyBLEP), as a function that returns the next sample.
const saw = (freq, phase = 0) => {
  let ph = phase; const dt = freq / SR;
  return () => {
    ph += dt; if (ph >= 1) ph -= 1;
    let v = 2 * ph - 1;
    if (ph < dt) { const x = ph / dt; v -= x + x - x * x - 1; } else if (ph > 1 - dt) { const x = (ph - 1) / dt; v -= x * x + x + x + 1; }
    return v;
  };
};
const span = (t0, len) => [Math.round(t0 * SR), Math.round(len * SR)];

function kick(t0, g, soft = false, long = false) {
  const [s0, n] = span(t0, long ? 1.4 : 0.42); let ph = 0, lp = 0; const k = coef(240);
  for (let i = 0; i < n && s0 + i < N; i++) {
    const t = i / SR; ph += (TAU * (46 + 118 * Math.exp(-t * 36))) / SR;
    const env = Math.exp(-t * (long ? 3 : 11)) * Math.min(1, t / 0.002);
    let v = Math.tanh(Math.sin(ph) * 3.2 * env) * 0.8 + Math.sin(ph * 3) * 0.22 * Math.exp(-t * 26) + rnd() * Math.exp(-t * 220) * 0.4;
    if (soft) { lp += k * (v - lp); v = lp * 1.4; }
    DRUMS[0][s0 + i] += v * g; DRUMS[1][s0 + i] += v * g;
  }
  if (!soft) { const m = Math.round(0.3 * SR); for (let i = 0; i < m && s0 + i < N; i++) SIDE[s0 + i] = Math.min(SIDE[s0 + i], 1 - 0.58 * Math.exp((-i / SR) * 9)); }
}
function hat(t0, g, pan, decay = 95, len = 0.06) {
  const [s0, n] = span(t0, len); let p1 = 0, p2 = 0;
  for (let i = 0; i < n && s0 + i < N; i++) {
    const x = rnd(), h1 = x - p1; p1 = x; const h2 = h1 - p2; p2 = h1;
    const v = h2 * 0.5 * Math.exp((-i / SR) * decay) * g;
    DRUMS[0][s0 + i] += v * (1 - pan); DRUMS[1][s0 + i] += v * (1 + pan);
  }
}
function clap(t0, g) {
  const [s0, n] = span(t0, 0.3); let lp = 0, slow = 0; const a = coef(3600), b = coef(900);
  for (let i = 0; i < n && s0 + i < N; i++) {
    const t = i / SR; lp += a * (rnd() - lp); slow += b * (lp - slow);
    const env = t < 0.03 ? Math.exp(-(t % 0.01) * 320) : Math.exp(-(t - 0.03) * 24);
    const v = (lp - slow) * 2.6 * env * g;
    DRUMS[0][s0 + i] += v * 0.95; DRUMS[1][s0 + i] += v * 1.05; SEND[s0 + i] += v * 0.5;
  }
}
function snare(t0, g) {
  const [s0, n] = span(t0, 0.16); let lp = 0, slow = 0, ph = 0; const a = coef(5200), b = coef(1200);
  for (let i = 0; i < n && s0 + i < N; i++) {
    const t = i / SR; lp += a * (rnd() - lp); slow += b * (lp - slow); ph += (TAU * 188) / SR;
    const v = ((lp - slow) * 2.2 * Math.exp(-t * 34) + Math.sin(ph) * 0.5 * Math.exp(-t * 44)) * g;
    DRUMS[0][s0 + i] += v; DRUMS[1][s0 + i] += v; SEND[s0 + i] += v * 0.25;
  }
}
function bass(t0, len, f, g, bright) {
  const [s0, n] = span(t0, len + 0.05); const osc = saw(f); let lp = 0, ph = 0;
  for (let i = 0; i < n && s0 + i < N; i++) {
    const t = i / SR; lp += coef(200 + bright * 2600 * Math.exp(-t * 14)) * (osc() - lp); ph += (TAU * f) / SR;
    const env = Math.min(1, t / 0.004) * (t < len ? 0.55 + 0.45 * Math.exp(-t * 9) : Math.exp(-(t - len) * 90));
    const v = Math.tanh((lp * 1.3 + Math.sin(ph) * 0.4 + Math.sin(ph * 2) * 0.25) * 1.5) * env * g;
    MUSIC[0][s0 + i] += v; MUSIC[1][s0 + i] += v;
  }
}
function pluck(t0, f, g, pan, bright, len = 0.3) {
  const [s0, n] = span(t0, len); const a = saw(f * 1.004), b = saw(f * 0.996, 0.37); let l1 = 0, l2 = 0;
  for (let i = 0; i < n && s0 + i < N; i++) {
    const t = i / SR, k = coef(320 + bright * 5600 * Math.exp(-t * 15));
    l1 += k * ((a() + b()) * 0.5 - l1); l2 += k * (l1 - l2);
    const v = l2 * Math.min(1, t / 0.003) * Math.exp(-t * (len > 1 ? 1.6 : 10)) * g;
    ARP[0][s0 + i] += v * (1 - pan); ARP[1][s0 + i] += v * (1 + pan); SEND[s0 + i] += v * 0.3;
  }
}
function pad(t0, len, freqs, g, cut0, cut1 = cut0, fadeOut = 0.6) {
  const [s0, n] = span(t0, len); const oscs = freqs.flatMap((f, i) => [saw(f * 1.005, i * 0.21), saw(f * 0.995, i * 0.47 + 0.3)]);
  let ll = 0, ll2 = 0, rl = 0, rl2 = 0;
  for (let i = 0; i < n && s0 + i < N; i++) {
    const t = i / SR, k = coef(lerp(cut0, cut1, t / len)); let l = 0, r = 0;
    for (let o = 0; o < oscs.length; o++) { const v = oscs[o](); if (o % 2) r += v; else l += v; }
    ll += k * (l - ll); ll2 += k * (ll - ll2); rl += k * (r - rl); rl2 += k * (rl - rl2);
    const env = Math.min(1, t / 0.5) * Math.min(1, (len - t) / fadeOut) * g;
    MUSIC[0][s0 + i] += ll2 * env; MUSIC[1][s0 + i] += rl2 * env; SEND[s0 + i] += (ll2 + rl2) * env * 0.2;
  }
}
function riser(t0, len, g) {
  const [s0, n] = span(t0, len); let lp = 0, slow = 0, lp2 = 0, slow2 = 0;
  for (let i = 0; i < n && s0 + i < N; i++) {
    const x = i / n, k = 0.012 + 0.55 * x * x * x, env = x ** 2.4 * g * 2.4;
    lp += k * (rnd() - lp); slow += 0.004 * (lp - slow); lp2 += k * (rnd() - lp2); slow2 += 0.004 * (lp2 - slow2);
    DRUMS[0][s0 + i] += (lp - slow) * env; DRUMS[1][s0 + i] += (lp2 - slow2) * env;
  }
}
function crash(t0, g, len = 2.6) {
  const [s0, n] = span(t0, len); let pl = 0, pr = 0;
  for (let i = 0; i < n && s0 + i < N; i++) {
    const a = rnd(), b = rnd(), env = Math.exp((-i / SR) * 1.9) * g;
    DRUMS[0][s0 + i] += (a - pl) * 0.5 * env; DRUMS[1][s0 + i] += (b - pr) * 0.5 * env; SEND[s0 + i] += (a - pl) * 0.2 * env; pl = a; pr = b;
  }
}

// --- the music ------------------------------------------------------------------------------------------------
const D = TL.drop, HIT = TL.hit, BRK = TL.brk;
const onGrid = (x, step = BEAT) => D + Math.round((x - D) / step) * step;
const FIRST = D + Math.ceil((TL.neo - 0.05 - D) / BEAT) * BEAT;          // the first beat at or after "Neo4j"
const BUILD = Math.max(FIRST + 2, D - 8);                                 // where the build starts
const LIFT = D + Math.round((TL.lift - D) / 2) * 2;                       // the bar line nearest the workbench's cut
const LAST = D + Math.floor((BRK - 0.3 - D) / BEAT) * BEAT;               // the last kick before the break
const STOP = LAST + BEAT;                                                 // where the drums end
const CHORDS = [
  { bass: 55.0, pad: [220.0, 261.63, 329.63], arp: [220.0, 261.63, 329.63, 440.0, 523.25, 659.26] },   // A minor
  { bass: 43.65, pad: [174.61, 220.0, 261.63], arp: [174.61, 220.0, 261.63, 349.23, 440.0, 523.25] },  // F
  { bass: 65.41, pad: [196.0, 261.63, 329.63], arp: [261.63, 329.63, 392.0, 523.25, 659.26, 783.99] }, // C
  { bass: 49.0, pad: [196.0, 246.94, 293.66], arp: [196.0, 246.94, 293.66, 392.0, 493.88, 587.33] },   // G
];
const chordAt = (t) => (t >= HIT ? CHORDS[0] : CHORDS[((Math.floor((t - D) / 4 + 1e-6) % 4) + 4) % 4]); // A minor on the drop
const STEPS_A = [0, 2, 1, 3, 2, 4, 3, 2, 0, 2, 1, 3, 2, 4, 3, 5], STEPS_B = [3, 5, 4, 3, 5, 4, 2, 4, 3, 5, 4, 3, 5, 4, 3, 2];
const each = (from, to, step, fn) => { for (let t = from, i = 0; t < to - 1e-6; t += step, i++) fn(t, i); };

// pad: one chord every four seconds, darker in the intro, opening through the build, brighter in the break
each(D - 4 * Math.ceil(D / 4), HIT, 4, (t0) => {
  const t = Math.max(0, t0), len = Math.min(t0 + 4.3, HIT + 0.2) - t; if (len < 0.4) return;
  const c = chordAt(t0 + 0.01).pad;
  if (t0 < BUILD - 1e-6) pad(t, len, c, 0.085, t < 1 ? 500 : 760, 760);
  else if (t0 < D - 1e-6) pad(t, len, c, 0.085, lerp(760, 1500, (t0 - BUILD) / 8), lerp(760, 1500, (t0 + 4 - BUILD) / 8));
  else if (t0 + 4 <= BRK) pad(t, len, c, 0.1, 1800);
  else pad(t, len, c, 0.11, 2000, 2600);
});
// kick: soft from "Neo4j", plain in the build, silent for its last second, full from the drop to the break
each(FIRST, BUILD, BEAT, (t) => kick(t, 0.3, true));
each(BUILD, D - 1, BEAT, (t) => kick(t, 0.5));
each(D, STOP, BEAT, (t) => kick(t, 0.74));
// bass: a note on each off-beat until the drop, then rolling sixteenths; two long notes in the break
each(FIRST, D, BEAT, (t) => bass(t + 0.25, 0.2, chordAt(t).bass, t < BUILD ? 0.12 : 0.18, t < BUILD ? 0.15 : lerp(0.2, 0.6, (t - BUILD) / 8)));
each(D, STOP, BEAT, (t) => { for (const [d, g] of [[S16, 0.2], [2 * S16, 0.27], [3 * S16, 0.2]]) bass(t + d, 0.095, chordAt(t).bass, g, t < LIFT ? 0.6 : 0.85); });
{ const gap = HIT - BRK; bass(BRK + 0.1, Math.min(2.3, gap * 0.55), chordAt(BRK).bass, 0.3, 0.2); if (gap > 2.4) bass(BRK + gap * 0.62, gap * 0.3, chordAt(BRK + gap * 0.62).bass, 0.3, 0.2); }
// hats
each(FIRST, D - 4, BEAT, (t) => hat(t + 0.25, t < BUILD ? 0.1 : 0.16, 0.2));
each(D - 4, D, S16, (t, i) => hat(t, lerp(0.1, 0.24, (t - D + 4) / 4) * (i % 2 ? 0.7 : 1), i % 2 ? 0.3 : -0.3));
each(D, STOP, BEAT, (t) => { [0.2, 0.11, 0.28, 0.11].forEach((g, i) => hat(t + i * S16, g, i % 2 ? 0.3 : -0.3)); hat(t + 0.25, 0.2, 0.15, 16, 0.2); });
// claps on the second and fourth beat: light from the third bar of the drop, full from the lift
each(D + 8, STOP - 1.5, 2, (t) => { clap(t + 0.5, t < LIFT ? 0.26 : 0.42); clap(t + 1.5, t < LIFT ? 0.26 : 0.42); });
// rolls into the drop, into every fourth bar and into the lift, and out of the last bar; the two risers
each(D - 2, D - 1, 0.25, (t, i) => snare(t, lerp(0.08, 0.15, i / 4)));
each(D - 1, D, S16, (t, i) => snare(t, lerp(0.15, 0.26, i / 8)));
for (const end of new Set([D + 8, D + 16, D + 24, D + 32, LIFT].filter((x) => x > D + 2 && x < STOP - 2))) for (let i = 0; i < 4; i++) snare(end - 0.5 + i * S16, 0.14 + 0.04 * i);
for (let i = 0; i < 8; i++) snare(STOP - 1 + i * S16, 0.14 + 0.03 * i);
riser(D - 4, 4, 0.2); riser(BRK - 2.1, 2.1, 0.14);
crash(D, 0.3); if (LIFT > D + 4) crash(LIFT, 0.22);
// arpeggio: quiet eighths before the build, sixteenths opening through it, open in the drop, an octave up from the lift
each(Math.min(FIRST + 4, BUILD), BUILD, 0.25, (t, i) => pluck(t, chordAt(t).arp[STEPS_A[(i * 2) % 16]], 0.07, i % 2 ? 0.35 : -0.35, 0.12));
each(BUILD, D, S16, (t, i) => pluck(t, chordAt(t).arp[STEPS_A[i % 16]], lerp(0.1, 0.2, (t - BUILD) / 8), i % 2 ? 0.4 : -0.4, lerp(0.14, 0.78, (t - BUILD) / 8)));
each(D, LIFT, S16, (t, i) => pluck(t, chordAt(t).arp[STEPS_A[i % 16]], 0.3, i % 2 ? 0.4 : -0.4, 0.86));
each(LIFT, STOP, S16, (t, i) => pluck(t, chordAt(t).arp[STEPS_B[i % 16]] * (i % 4 === 0 ? 2 : 1), 0.32, i % 2 ? 0.45 : -0.45, 1));
each(BRK + 0.15, HIT - 0.1, 0.25, (t, i) => pluck(t, chordAt(t).arp[STEPS_A[(i * 2) % 16]], 0.13, i % 2 ? 0.35 : -0.35, 0.6));
// the end: one hit on the mark, and the home chord ringing out
kick(HIT, 1, false, true); crash(HIT, 0.28, 3.2);
[110, 220, 261.63, 329.63, 440].forEach((f, i) => pluck(HIT, f, 0.13, (i - 2) * 0.2, 0.9, 3.4));
bass(HIT, 2.6, 55, 0.3, 0.25);
pad(HIT, DUR - HIT, CHORDS[0].pad, 0.11, 2200, 900, Math.min(4.2, DUR - HIT - 0.8));

// --- mix ------------------------------------------------------------------------------------------------------
// the arpeggio's echo, bouncing from side to side every dotted eighth
{ const d = Math.round(0.375 * SR); for (let i = d; i < N; i++) { ARP[0][i] += 0.3 * ARP[1][i - d]; ARP[1][i] += 0.3 * ARP[0][i - d]; } }
// a small room: four combs and two all-passes a side, the right side a little longer
function room(input, shift) {
  const out = new Float32Array(N), combs = [1687, 1601, 2053, 2251].map((d) => ({ d: d + shift, buf: new Float32Array(d + shift), i: 0, lp: 0 }));
  for (let i = 0; i < N; i++) {
    let v = 0;
    for (const c of combs) { const y = c.buf[c.i]; c.lp += 0.35 * (y - c.lp); c.buf[c.i] = input[i] + c.lp * 0.8; c.i = (c.i + 1) % c.d; v += y; }
    out[i] = v * 0.25;
  }
  for (const d of [347 + shift, 113 + shift]) { const buf = new Float32Array(d); let j = 0; for (let i = 0; i < N; i++) { const y = buf[j], x = out[i] + y * 0.5; buf[j] = x; j = (j + 1) % d; out[i] = y - x * 0.5; } }
  return out;
}
const wetL = room(SEND, 0), wetR = room(SEND, 37);
const L = new Float32Array(N), R = new Float32Array(N);
let peak = 0;
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh((DRUMS[0][i] + SIDE[i] * (MUSIC[0][i] + ARP[0][i]) + wetL[i] * 0.5) * 1.15);
  R[i] = Math.tanh((DRUMS[1][i] + SIDE[i] * (MUSIC[1][i] + ARP[1][i]) + wetR[i] * 0.5) * 1.15);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.84 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4); }
mkdirSync("assets/audio", { recursive: true });
writeFileSync("assets/audio/beat.wav", buf);
console.log(`beat.wav: ${DUR} s at 120 beats a minute; kick in at ${FIRST.toFixed(2)}, build ${BUILD.toFixed(2)}, drop ${D}, lift ${LIFT.toFixed(2)}, break ${BRK}, hit ${HIT}; peak before normalising ${peak.toFixed(3)}`);
