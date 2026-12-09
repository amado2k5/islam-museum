// Source comparison: put texts side by side, see shared and separate wording, record point by point what
// each says, and write down what each can and cannot establish. The lab shows differences; it does not decide.
import { h, esc, field, tabs, button, select, text, area, uid, shelf, shelfBar, bind, type Doc } from "../labkit";

type Mark = "" | "says" | "differs" | "silent";
interface Src { id: string; label: string; who: string; when: string; kind: string; text: string; can: string; cannot: string }
interface Point { id: string; text: string; marks: Record<string, Mark>; note: string }
interface Cmp extends Doc { question: string; srcs: Src[]; points: Point[]; finding: string }

const KINDS: [string, string][] = [["witness", "Someone who was present"], ["near", "A contemporary who was not present"], ["later", "A later writer using earlier material"], ["document", "A document or register"], ["modern", "A modern study"], ["unknown", "Not known"]];
const COLORS = ["var(--green)", "var(--gold)", "#7b5ea7", "#2f7fb5"];
const LETTER = ["A", "B", "C", "D"];

const src = (label = "", who = "", when = "", kind = "unknown", textValue = "", can = "", cannot = ""): Src => ({ id: uid(), label, who, when, kind, text: textValue, can, cannot });
const blank = (): Cmp => ({ id: uid(), title: "New comparison", question: "", srcs: [src("Text A"), src("Text B")], points: [], finding: "" });

/** Three short texts written for practice. They are not historical sources, and the lab says so. */
function sample(): Cmp {
  const a = src("The merchant's letter", "A cloth merchant with a shop in the market", "Written four days after the fire", "witness",
    "The fire began on the night of Thursday in the perfumers' row, from a lamp left burning. By dawn forty shops were gone and mine among them. No one died, praise be to God, though two porters were burned. The governor came at noon and promised that the treasury would rebuild the roof of the market before winter.",
    "What one shopkeeper saw and lost; the night and the place the fire started; the promise as he heard it.", "The total number of shops beyond his own row; why the fire started, which he was told by others; whether the promise was kept.");
  const b = src("The chronicle", "A chronicler of the city", "Written about forty years later", "later",
    "In that year the great market burned. The fire began in the perfumers' row on a Thursday night and consumed more than a hundred shops. Some say it was set by a rival. Three men died. The market was rebuilt the following year at the expense of the merchants themselves, for the governor gave nothing.",
    "How the city remembered the fire a generation later; the outcome of the rebuilding, which the letter could not know.", "Exact numbers, which he gives without saying where they come from; the cause, which he reports as hearsay.");
  const c = src("The endowment register", "The clerk of the market's endowment", "Entry dated eleven months after the fire", "document",
    "Received from the merchants of the perfumers' row and the cloth row, for the rebuilding of sixty-two shops destroyed by fire: the sum recorded opposite each name. Nothing received from the treasury.",
    "Who paid, and how many shops were rebuilt from this fund.", "The cause of the fire, the deaths, or shops that were never rebuilt.");
  const p = (t: string, m: Mark[], note: string): Point => ({ id: uid(), text: t, marks: { [a.id]: m[0], [b.id]: m[1], [c.id]: m[2] }, note });
  return {
    id: uid(), title: "Practice: three accounts of a market fire", question: "How many shops burned, and who paid to rebuild them?", srcs: [a, b, c],
    points: [
      p("The fire began in the perfumers' row", ["says", "says", "silent"], "The register names the row among those rebuilt, which fits but does not state it."),
      p("It began on a Thursday night", ["says", "says", "silent"], ""),
      p("Forty shops burned", ["says", "differs", "differs"], "Letter: forty by dawn. Chronicle: more than a hundred. Register: sixty-two rebuilt. The three numbers measure different things."),
      p("Nobody died", ["says", "differs", "silent"], "Letter: none, two burned. Chronicle: three dead. The letter is four days after; men may have died later of burns."),
      p("The cause was an accident with a lamp", ["says", "differs", "silent"], "The chronicle reports a rumour of arson and marks it as hearsay with \"some say\"."),
      p("The treasury paid for the rebuilding", ["differs", "differs", "differs"], "The letter records only a promise. Chronicle and register both say the merchants paid."),
    ],
    finding: "All three agree on where the fire began; two agree on the night. They differ on the size of the loss and on deaths, and the differences can partly be explained by when each was written and what each was counting. On who paid, the register is the strongest witness, because it records the payments themselves; the letter records a promise, not a payment.",
  };
}

// ---- wording: the longest run of words the two texts share in the same order
const norm = (w: string): string => w.toLowerCase().normalize("NFKD").replace(/[̀-ًͯ-ٰٟـ]/g, "").replace(/[^\p{L}\p{N}]/gu, "");
export function tokens(s: string): string[] { return s.split(/\s+/).filter(Boolean); }
/** Marks each word of a and b as shared (true) when it belongs to their longest common subsequence. */
export function shared(a: string[], b: string[]): { a: boolean[]; b: boolean[]; n: number } {
  const A = a.map(norm), B = b.map(norm), n = Math.min(A.length, 1500), m = Math.min(B.length, 1500), w = m + 1;
  const t = new Uint16Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i * w + j] = A[i] && A[i] === B[j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
  const ma = a.map(() => false), mb = b.map(() => false); let i = 0, j = 0, k = 0;
  while (i < n && j < m) { if (A[i] && A[i] === B[j]) { ma[i] = mb[j] = true; i++; j++; k++; } else if (t[(i + 1) * w + j] >= t[i * w + j + 1]) i++; else j++; }
  return { a: ma, b: mb, n: k };
}

export function mount(el: HTMLElement): void {
  const sh = shelf<Cmp>("source-comparison", sample);
  const report = (d: Cmp): string => [
    d.title, "", "Question: " + d.question, "",
    ...d.srcs.flatMap((s, i) => [`${LETTER[i]}. ${s.label}`, `   Who: ${s.who}`, `   When: ${s.when}`, `   Kind: ${KINDS.find((k) => k[0] === s.kind)?.[1] || ""}`, `   Text: ${s.text}`, `   Can establish: ${s.can}`, `   Cannot establish: ${s.cannot}`, ""]),
    "Point by point", ...d.points.map((p) => `- ${p.text}: ` + d.srcs.map((s, i) => `${LETTER[i]} ${({ says: "states it", differs: "states otherwise", silent: "is silent", "": "not marked" } as Record<string, string>)[p.marks[s.id] || ""]}`).join("; ") + (p.note ? `. Note: ${p.note}` : "")),
    "", "What the comparison shows", d.finding, "", "A comparison shows differences. It does not decide between sources.",
  ].join("\n");

  function draw(): void {
    const d = sh.cur(), keep = sh.keep;
    el.textContent = "";
    el.append(shelfBar(sh, { blank, sample, report, redraw: draw, noun: "comparison" }));
    const title = bind(text(d.title, "A name for this comparison"), d, "title", keep, draw); title.className = "ws-title"; title.setAttribute("aria-label", "Title");
    const head = h("div", "lab-row"); head.append(field("The question you are asking of these texts", bind(area(d.question, 2, "For example: when did it happen, and who was there?"), d, "question", keep)));
    head.firstElementChild!.classList.add("full");
    el.append(title, head);
    if (d.title.startsWith("Practice:")) el.append(h("p", "lab-note", "<strong>Practice texts.</strong> The three texts in this example were written for this lab so that you can practise the method. They are not historical sources. Start a new comparison to work on real ones."));
    const [pTexts, pWords, pPoints, pFind] = tabs(el, ["1. The texts", "2. Wording", "3. Point by point", "4. What each can establish"]);

    // 1. the texts
    const cards = h("div", "ws-cards");
    d.srcs.forEach((s, i) => {
      const c = h("article", "ws-card"); c.style.setProperty("--k", COLORS[i]);
      const hd = h("header", "", `<b>Text ${LETTER[i]}</b>`);
      if (d.srcs.length > 2) { const x = button("Remove", "ws-x"); x.addEventListener("click", () => { d.srcs.splice(i, 1); for (const p of d.points) delete p.marks[s.id]; keep(); draw(); }); hd.append(x); }
      const row = h("div", "lab-row");
      row.append(field("Who wrote it", bind(text(s.who, "Author or office"), s, "who", keep)), field("When", bind(text(s.when, "Date, or distance from the event"), s, "when", keep)), field("Kind of source", bind(select(KINDS, s.kind), s, "kind", keep)));
      c.append(hd, field("Short name", bind(text(s.label, "How you will refer to it"), s, "label", keep)), row, field("The text, or the passage you are comparing", bind(area(s.text, 7, "Paste or type the passage. Give the edition and page in the name above."), s, "text", keep)));
      cards.append(c);
    });
    pTexts.append(cards);
    if (d.srcs.length < 4) { const addS = button("Add a text", "btn btn-s"); addS.addEventListener("click", () => { d.srcs.push(src("Text " + LETTER[d.srcs.length])); keep(); draw(); }); pTexts.append(addS); }

    // 2. wording
    const opts = (): [string, string][] => d.srcs.map((s, i) => [s.id, `${LETTER[i]}. ${s.label || "Untitled"}`]);
    const selA = select(opts(), d.srcs[0].id), selB = select(opts(), d.srcs[1].id), out = h("div");
    const wr = h("div", "lab-row"); wr.append(field("Compare", selA), field("with", selB)); pWords.append(h("p", "", "Words that both texts use in the same order are shaded green. Words found in only one of the two are marked in gold. This finds shared wording, such as a later text copying an earlier one; it knows nothing about meaning."), wr, out);
    const wording = (): void => {
      const A = d.srcs.find((s) => s.id === selA.value)!, B = d.srcs.find((s) => s.id === selB.value)!, ta = tokens(A.text), tb = tokens(B.text), r = shared(ta, tb);
      const paint = (ws: string[], m: boolean[]): string => ws.map((w, i) => `<span class="${m[i] ? "dw-s" : "dw-u"}">${esc(w)}</span>`).join(" ");
      const least = Math.min(ta.length, tb.length);
      out.innerHTML = A.id === B.id ? `<p class="verdict mid">Choose two different texts.</p>` : `<ul class="ws-stats"><li><b>${ta.length}</b><span>words in ${esc(A.label)}</span></li><li><b>${tb.length}</b><span>words in ${esc(B.label)}</span></li><li><b>${r.n}</b><span>shared in the same order</span></li><li><b>${least ? Math.round((r.n / least) * 100) : 0}%</b><span>of the shorter text</span></li></ul>
<div class="sc-cols"><div class="sc-col" dir="auto"><h3>${esc(A.label)}</h3>${paint(ta, r.a)}</div><div class="sc-col" dir="auto"><h3>${esc(B.label)}</h3>${paint(tb, r.b)}</div></div>
<p class="sc-key"><span><i class="dw-s"></i>in both, in the same order</span><span><i class="dw-u"></i>only in this text</span></p>`;
    };
    selA.addEventListener("change", wording); selB.addEventListener("change", wording); wording();

    // 3. point by point
    const NEXT: Record<Mark, Mark> = { "": "says", says: "differs", differs: "silent", silent: "" };
    const WORD: Record<Mark, string> = { "": "mark", says: "states it", differs: "states otherwise", silent: "silent" };
    const sum = h("ul", "ws-stats"), wrap = h("div", "pt-wrap"), tbl = h("table", "pt");
    const tally = (): void => {
      let all = 0, one = 0, clash = 0;
      for (const p of d.points) { const m = d.srcs.map((s) => p.marks[s.id] || ""); const says = m.filter((x) => x === "says").length; if (m.includes("differs")) clash++; else if (says >= 2) all++; else if (says === 1) one++; }
      sum.innerHTML = `<li><b>${d.points.length}</b><span>points recorded</span></li><li><b>${all}</b><span>stated by two or more, contradicted by none</span></li><li><b>${one}</b><span>resting on one text alone</span></li><li><b>${clash}</b><span>where the texts differ</span></li>`;
    };
    tbl.innerHTML = `<thead><tr><th>Point</th>${d.srcs.map((s, i) => `<th>${LETTER[i]}. ${esc(s.label)}</th>`).join("")}<th>Your note</th><th></th></tr></thead>`;
    const tb = h("tbody");
    d.points.forEach((p, i) => {
      const tr = h("tr"), c0 = h("td"); c0.append(bind(area(p.text, 2, "One statement of fact"), p, "text", keep)); tr.append(c0);
      for (const s of d.srcs) { const td = h("td", "pt-c"), b = button(WORD[p.marks[s.id] || ""], "pt-m"); b.dataset.m = p.marks[s.id] || ""; b.addEventListener("click", () => { p.marks[s.id] = NEXT[p.marks[s.id] || ""]; b.dataset.m = p.marks[s.id]; b.textContent = WORD[p.marks[s.id]]; keep(); tally(); }); td.append(b); tr.append(td); }
      const cn = h("td"); cn.append(bind(area(p.note, 2, "Why they might differ"), p, "note", keep)); const cx = h("td"), x = button("Remove", "ws-x"); x.addEventListener("click", () => { d.points.splice(i, 1); keep(); draw(); }); cx.append(x); tr.append(cn, cx); tb.append(tr);
    });
    tbl.append(tb); wrap.append(tbl);
    const addP = button("Add a point", "btn btn-s"); addP.addEventListener("click", () => { d.points.push({ id: uid(), text: "", marks: {}, note: "" }); keep(); draw(); });
    pPoints.append(h("p", "", "Break the accounts into single statements. For each one, press the cell to record whether a text states it, states otherwise, or is silent. Silence is not denial: a text may simply have had no reason to mention it."), sum, wrap, addP); tally();

    // 4. findings
    const fc = h("div", "ws-cards");
    d.srcs.forEach((s, i) => { const c = h("article", "ws-card"); c.style.setProperty("--k", COLORS[i]); c.append(h("header", "", `<b>${LETTER[i]}. ${esc(s.label)}</b>`), field("What this text can establish", bind(area(s.can, 3), s, "can", keep)), field("What it cannot establish", bind(area(s.cannot, 3), s, "cannot", keep))); fc.append(c); });
    const fin = field("What the comparison shows, in your own words", bind(area(d.finding, 5, "Where they agree, where they differ, and what would explain the difference."), d, "finding", keep)); fin.classList.add("full");
    pFind.append(h("p", "", "A text can only establish what its author was in a position to know. Ask of each: was the writer there, how long afterwards did they write, and what was the text for?"), fc, fin);
  }
  draw();
}
