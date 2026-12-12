// The Arabic script: the twenty-eight letters, their four shapes, how they join, and practice.
import { h, esc, field, tabs, button, select } from "../labkit";

interface Letter { c: string; n: string; a: string; t: string; s: string; j: boolean; sun: boolean; v: number }
// c letter, n name, a name in Arabic, t transliteration, s sound, j joins to the following letter, v abjad value
const L: Letter[] = [
  { c: "ا", n: "alif", a: "ألف", t: "a / ā", s: "A long a, as in father held longer; also the seat of the hamza.", j: false, sun: false, v: 1 },
  { c: "ب", n: "ba", a: "باء", t: "b", s: "b as in book.", j: true, sun: false, v: 2 },
  { c: "ت", n: "ta", a: "تاء", t: "t", s: "t, with the tongue on the back of the upper teeth.", j: true, sun: true, v: 400 },
  { c: "ث", n: "tha", a: "ثاء", t: "th", s: "th as in think.", j: true, sun: true, v: 500 },
  { c: "ج", n: "jim", a: "جيم", t: "j", s: "j as in jam.", j: true, sun: false, v: 3 },
  { c: "ح", n: "ha (deep)", a: "حاء", t: "ḥ", s: "A breathed h from the middle of the throat, with no voice. English has no equivalent.", j: true, sun: false, v: 8 },
  { c: "خ", n: "kha", a: "خاء", t: "kh", s: "As in Scottish loch or German Bach.", j: true, sun: false, v: 600 },
  { c: "د", n: "dal", a: "دال", t: "d", s: "d, with the tongue on the back of the upper teeth.", j: false, sun: true, v: 4 },
  { c: "ذ", n: "dhal", a: "ذال", t: "dh", s: "th as in this.", j: false, sun: true, v: 700 },
  { c: "ر", n: "ra", a: "راء", t: "r", s: "A tapped or rolled r.", j: false, sun: true, v: 200 },
  { c: "ز", n: "zay", a: "زاي", t: "z", s: "z as in zoo.", j: false, sun: true, v: 7 },
  { c: "س", n: "sin", a: "سين", t: "s", s: "s as in sun.", j: true, sun: true, v: 60 },
  { c: "ش", n: "shin", a: "شين", t: "sh", s: "sh as in ship.", j: true, sun: true, v: 300 },
  { c: "ص", n: "sad", a: "صاد", t: "ṣ", s: "A heavy s: the back of the tongue is raised, which darkens the vowel beside it.", j: true, sun: true, v: 90 },
  { c: "ض", n: "dad", a: "ضاد", t: "ḍ", s: "A heavy d. Arabic is called the language of the dad because of this letter.", j: true, sun: true, v: 800 },
  { c: "ط", n: "ta (heavy)", a: "طاء", t: "ṭ", s: "A heavy t, with the back of the tongue raised.", j: true, sun: true, v: 9 },
  { c: "ظ", n: "za (heavy)", a: "ظاء", t: "ẓ", s: "A heavy dh, as in this with the back of the tongue raised.", j: true, sun: true, v: 900 },
  { c: "ع", n: "ayn", a: "عين", t: "ʿ", s: "A voiced sound from the middle of the throat. English has no equivalent.", j: true, sun: false, v: 70 },
  { c: "غ", n: "ghayn", a: "غين", t: "gh", s: "Like a gargled r, as in Parisian French rue.", j: true, sun: false, v: 1000 },
  { c: "ف", n: "fa", a: "فاء", t: "f", s: "f as in fan.", j: true, sun: false, v: 80 },
  { c: "ق", n: "qaf", a: "قاف", t: "q", s: "A k made further back, at the uvula.", j: true, sun: false, v: 100 },
  { c: "ك", n: "kaf", a: "كاف", t: "k", s: "k as in king.", j: true, sun: false, v: 20 },
  { c: "ل", n: "lam", a: "لام", t: "l", s: "l as in leaf.", j: true, sun: true, v: 30 },
  { c: "م", n: "mim", a: "ميم", t: "m", s: "m as in moon.", j: true, sun: false, v: 40 },
  { c: "ن", n: "nun", a: "نون", t: "n", s: "n as in noon.", j: true, sun: true, v: 50 },
  { c: "ه", n: "ha (light)", a: "هاء", t: "h", s: "h as in house.", j: true, sun: false, v: 5 },
  { c: "و", n: "waw", a: "واو", t: "w / ū", s: "w as in water; as a long vowel, oo as in moon.", j: false, sun: false, v: 6 },
  { c: "ي", n: "ya", a: "ياء", t: "y / ī", s: "y as in yes; as a long vowel, ee as in see.", j: true, sun: false, v: 10 },
];
const ZWJ = "‍";
// Shapes that are written but are not counted among the twenty-eight.
const EXTRA: Record<string, { like: string; note: string }> = {
  "أ": { like: "ا", note: "alif carrying a hamza" }, "إ": { like: "ا", note: "alif with a hamza beneath" }, "آ": { like: "ا", note: "alif with a madda: a hamza followed by a long a" },
  "ة": { like: "ه", note: "ta marbuta: written only at the end of a word; pronounced a or at" }, "ى": { like: "ي", note: "alif maqsura: a final long a written in the shape of ya without dots" },
  "ؤ": { like: "و", note: "hamza seated on waw" }, "ئ": { like: "ي", note: "hamza seated on ya" }, "ء": { like: "ء", note: "hamza on the line: it joins to nothing" },
};
const base = (ch: string): Letter | null => L.find((x) => x.c === (EXTRA[ch]?.like ?? ch)) || null;
const joinsNext = (ch: string): boolean => (ch === "ء" || ch === "ة" || ch === "ى" ? false : !!base(ch)?.j);
const FORM = ["alone", "at the start", "in the middle", "at the end"];
const shape = (c: string, i: number): string => (i === 0 ? c : i === 1 ? c + ZWJ : i === 2 ? ZWJ + c + ZWJ : ZWJ + c);

function chart(root: HTMLElement): void {
  const grid = h("div", "as-grid"), card = h("div", "lab-out as-card");
  const pick = (x: Letter): void => {
    for (const b of grid.children) b.classList.toggle("on", (b as HTMLElement).dataset.c === x.c);
    const forms = (x.j ? [0, 1, 2, 3] : [0, 3]).map((i) => `<figure><span class="as-big ar" lang="ar" dir="rtl">${shape(x.c, i)}</span><figcaption>${FORM[i]}</figcaption></figure>`).join("");
    card.innerHTML = `<h3>${esc(x.n)} <span class="ar" lang="ar" dir="rtl">${x.a}</span> <small>written ${esc(x.t)}</small></h3><div class="as-forms">${forms}</div>
<p><b>Sound.</b> ${esc(x.s)}</p>
<p><b>Joining.</b> ${x.j ? "Joins to the letter before it and to the letter after it, so it has four shapes." : "Joins only to the letter before it. The letter after it starts afresh, so it has two shapes and always leaves a gap in the word."}</p>
<p><b>With the article.</b> ${x.c === "ا" ? "A word beginning with alif begins with a hamza, which is a moon letter: the l of al- is pronounced." : x.sun ? `A sun letter. The l of al- is written but not pronounced, and this letter is doubled: <span class="ar" lang="ar" dir="rtl">ال${x.c}</span> is read a${esc(x.t[0] === "ṣ" || x.t[0] === "ḍ" || x.t[0] === "ṭ" || x.t[0] === "ẓ" ? x.t : x.t)}-${esc(x.t)}…, not al-${esc(x.t)}….` : `A moon letter. The l of al- is pronounced: <span class="ar" lang="ar" dir="rtl">ال${x.c}</span> is read al-${esc(x.t.split(" ")[0])}….`}</p>
<p><b>As a number.</b> In the abjad reckoning used for dates and numbering in older books, this letter stands for ${x.v}.</p>`;
  };
  for (const x of L) { const b = button(`<span class="ar" lang="ar">${x.c}</span><small>${esc(x.n)}</small>`, "as-cell" + (x.j ? "" : " nj")); b.dataset.c = x.c; b.addEventListener("click", () => pick(x)); grid.append(b); }
  root.append(h("h2", "", "The twenty-eight letters"), h("p", "", "Arabic is written from right to left, and the chart reads the same way. Select a letter. The six letters with a dashed edge never join to the letter after them."), grid, card);
  grid.dir = "rtl"; pick(L[1]);
}

function builder(root: HTMLElement): void {
  const inp = h("input", "as-input ar"); inp.type = "text"; inp.dir = "rtl"; inp.lang = "ar"; inp.value = "كتاب"; inp.setAttribute("aria-label", "An Arabic word");
  const samples = select([["كتاب", "kitab, a book"], ["قلم", "qalam, a pen"], ["درس", "dars, a lesson"], ["مدرسة", "madrasa, a school"], ["مسجد", "masjid, a mosque"], ["ورق", "waraq, paper"], ["علم", "ilm, knowledge"], ["باب", "bab, a door"], ["دار", "dar, a house"], ["قرأ", "qaraa, he read"]]);
  const keys = h("div", "as-keys"); keys.dir = "rtl";
  for (const x of L) { const b = button(x.c, "as-key ar"); b.addEventListener("click", () => { inp.value += x.c; draw(); }); keys.append(b); }
  const del = button("⌫", "as-key"); del.setAttribute("aria-label", "Delete the last letter"); del.addEventListener("click", () => { inp.value = [...inp.value].slice(0, -1).join(""); draw(); }); keys.append(del);
  const out = h("div", "lab-out");
  const draw = (): void => {
    const chars = [...inp.value.replace(/[^ء-ي]/g, "")];
    if (!chars.length) { out.innerHTML = `<p class="muted">Type or tap letters to build a word.</p>`; return; }
    const rows = chars.map((ch, i) => {
      const prev = i > 0 && joinsNext(chars[i - 1]) && ch !== "ء", next = i < chars.length - 1 && joinsNext(ch) && chars[i + 1] !== "ء";
      const f = prev && next ? 2 : prev ? 3 : next ? 1 : 0; const b = base(ch);
      return `<tr><td><span class="as-mid ar" lang="ar" dir="rtl">${shape(ch, f)}</span></td><td>${esc(b && !EXTRA[ch] ? b.n : EXTRA[ch]?.note || "")}</td><td>${FORM[f]}</td><td>${!joinsNext(ch) && i < chars.length - 1 ? "does not join forward, so the next letter starts afresh" : prev && next ? "joined on both sides" : prev ? "joined to the letter before" : next ? "joined to the letter after" : "stands alone"}</td></tr>`;
    }).join("");
    const gaps = chars.slice(0, -1).filter((ch) => !joinsNext(ch)).length;
    out.innerHTML = `<p class="as-word ar" lang="ar" dir="rtl">${esc(chars.join(""))}</p><p>${chars.length} letter${chars.length === 1 ? "" : "s"}, written in ${gaps + 1} connected piece${gaps ? "s" : ""}. Read the table from the first letter, which is the one on the right of the word.</p><div class="table-wrap"><table><thead><tr><th>Shape in this word</th><th>Letter</th><th>Position</th><th>Why it looks like this</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  inp.addEventListener("input", draw); samples.addEventListener("change", () => { inp.value = samples.value; draw(); });
  const row = h("div", "lab-row"); row.append(field("A word", inp), field("Or take an example", samples));
  root.append(h("h2", "", "How letters join into a word"), h("p", "", "The same letter changes shape with its position. Build a word and see each letter's shape explained. Short vowels are left out here, as they are in most printed Arabic."), row, keys, out);
  draw();
}

function quiz(root: HTMLElement): void {
  const q = h("p", "as-q ar"), opts = h("div", "lab-row"), fb = h("p", "lab-out"), score = h("p", "muted");
  let n = 0, ok = 0;
  const ask = (): void => {
    const x = L[Math.floor(Math.random() * L.length)], f = x.j ? Math.floor(Math.random() * 4) : [0, 3][Math.floor(Math.random() * 2)];
    q.textContent = shape(x.c, f); q.lang = "ar"; q.dir = "rtl"; fb.textContent = ""; opts.innerHTML = "";
    const pool = new Set<Letter>([x]); while (pool.size < 4) pool.add(L[Math.floor(Math.random() * L.length)]);
    for (const o of [...pool].sort(() => Math.random() - 0.5)) { const b = button(o.n, "btn"); b.addEventListener("click", () => { n++; if (o === x) ok++; fb.innerHTML = o === x ? `<b>Yes.</b> ${esc(x.n)}, ${FORM[f]}.` : `<b>No.</b> That is ${esc(x.n)}, ${FORM[f]}. Its four shapes: <span class="ar" lang="ar" dir="rtl">${(x.j ? [0, 1, 2, 3] : [0, 3]).map((i) => shape(x.c, i)).join(" ، ")}</span>`; score.textContent = `${ok} right of ${n}`; for (const k of opts.querySelectorAll("button")) (k as HTMLButtonElement).disabled = true; setTimeout(ask, o === x ? 900 : 2600); }); opts.append(b); }
  };
  root.append(h("h2", "", "Name the letter"), h("p", "", "A letter appears in one of its shapes. Choose its name."), q, opts, fb, score);
  ask();
}

export function mount(el: HTMLElement): void {
  const [p1, p2, p3] = tabs(el, ["The letters", "Join letters into words", "Practise"]);
  chart(p1); builder(p2); quiz(p3);
}
