// The thirty juz' of the mushaf — the reading axis the sura reader does not give. A sura page answers "read this
// sura"; this answers "read this juz'", which is how a reader who sits down with the mushaf usually reads, and it
// crosses sura boundaries (most juz' begin in the middle of a sura and end in another).
//
// The starts below are the printed Madinah mushaf's, typed once here and read by three pages: the Mushaf index
// (words/quran/index.astro), the juz' index (words/quran/juz/index.astro) and each juz' page
// (words/quran/juz/[n].astro). The spans are not stored: each one is computed from the frozen passage records, so a
// start is the only thing that can be wrong, and it is checked at build time. A start that is wrong by a few verses
// silently moves them from one juz' to the next, so the checks throw rather than render.
import { byId, realNodes } from "./graph";
import type { Node } from "../../../scripts/build-graph";

/** The verse each juz' begins at, as printed in the Madinah mushaf: [sura, aya], juz' 1 to juz' 30. */
export const JUZ_STARTS: readonly (readonly [number, number])[] = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
  [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
  [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

/** One sura's share of a juz': its record, its verses in mushaf order, and the range it covers here. */
export interface JuzSura {
  sura: number;
  node: Node;
  ayahs: Node[];
  from: number;
  to: number;
}

/** One juz': where it begins and ends, its verses in mushaf order, and those verses grouped by sura. */
export interface Juz {
  n: number;
  start: { sura: number; aya: number };
  end: { sura: number; aya: number };
  ayahs: Node[];
  suras: JuzSura[];
}

/** Every ayah of the mushaf in mushaf order, from the frozen passage records (the same records the sura reader renders). */
const AYAHS: Node[] = realNodes
  .filter((n) => n.class === "passage" && n.data.unit === "ayah")
  .sort((a, b) => Number(a.data.sura) - Number(b.data.sura) || Number(a.data.aya) - Number(b.data.aya));

/** Position of each verse in that list, so a juz' start is a lookup and never a scan. */
const POSITION = new Map<string, number>();
for (const [i, a] of AYAHS.entries()) POSITION.set(`${a.data.sura}:${a.data.aya}`, i);

const at = (sura: number, aya: number): number => {
  const i = POSITION.get(`${sura}:${aya}`);
  if (i === undefined) throw new Error(`quran-juz: juz' start ${sura}:${aya} has no ayah record`);
  return i;
};

if (JUZ_STARTS.length !== 30) throw new Error(`quran-juz: expected 30 juz' starts, found ${JUZ_STARTS.length}`);
if (JUZ_STARTS[0][0] !== 1 || JUZ_STARTS[0][1] !== 1) throw new Error("quran-juz: the first juz' must begin at 1:1");
for (let i = 1; i < JUZ_STARTS.length; i++) {
  const [s, a] = JUZ_STARTS[i];
  const [ps, pa] = JUZ_STARTS[i - 1];
  if (at(s, a) <= at(ps, pa)) throw new Error(`quran-juz: juz' ${i + 1} (${s}:${a}) does not follow juz' ${i} (${ps}:${pa})`);
}

/** Group a run of verses by sura, keeping mushaf order. */
const group = (ayahs: Node[]): JuzSura[] => {
  const out: JuzSura[] = [];
  for (const a of ayahs) {
    const sura = Number(a.data.sura);
    const aya = Number(a.data.aya);
    const last = out[out.length - 1];
    if (last && last.sura === sura) {
      last.ayahs.push(a);
      last.to = aya;
      continue;
    }
    const node = byId.get(`passage/quran-${sura}`);
    if (!node) throw new Error(`quran-juz: no sura record for sura ${sura}`);
    out.push({ sura, node, ayahs: [a], from: aya, to: aya });
  }
  return out;
};

export const JUS: Juz[] = JUZ_STARTS.map(([sura, aya], k) => {
  const from = at(sura, aya);
  // the next juz' begins one verse after this one ends; the thirtieth ends at the last verse of the mushaf
  const to = k + 1 < JUZ_STARTS.length ? at(JUZ_STARTS[k + 1][0], JUZ_STARTS[k + 1][1]) - 1 : AYAHS.length - 1;
  const ayahs = AYAHS.slice(from, to + 1);
  if (ayahs.length === 0) throw new Error(`quran-juz: juz' ${k + 1} is empty`);
  const first = ayahs[0];
  const last = ayahs[ayahs.length - 1];
  return {
    n: k + 1,
    start: { sura, aya },
    end: { sura: Number(last.data.sura), aya: Number(last.data.aya) },
    ayahs,
    suras: group(ayahs),
  };
});

// The thirty spans must cover the mushaf end to end: no verse in two juz', none in none.
if (JUS.reduce((n, j) => n + j.ayahs.length, 0) !== AYAHS.length)
  throw new Error(`quran-juz: the thirty juz' hold ${JUS.reduce((n, j) => n + j.ayahs.length, 0)} verses, the mushaf ${AYAHS.length}`);
if (JUS[JUS.length - 1].end.sura !== 114 || JUS[JUS.length - 1].end.aya !== 6)
  throw new Error(`quran-juz: the thirtieth juz' must end at 114:6, found ${JUS[JUS.length - 1].end.sura}:${JUS[JUS.length - 1].end.aya}`);

export const juzByN = (n: number): Juz => {
  const j = JUS[n - 1];
  if (!j) throw new Error(`quran-juz: no juz' ${n}`);
  return j;
};

/** The verse each juz' begins at, as a position in the mushaf — the one comparison `juzOf` needs. */
const START_AT: number[] = JUS.map((j) => at(j.start.sura, j.start.aya));

/** The juz' a verse falls in — for the chip on the sura reader. */
export function juzOf(sura: number, aya: number): number {
  const i = at(sura, aya);
  let n = 1;
  for (let k = 0; k < START_AT.length; k++) if (i >= START_AT[k]) n = k + 1;
  return n;
}
