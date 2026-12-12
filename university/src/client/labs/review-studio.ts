// Review studio: read a piece of scholarly writing against five questions (question, method, sources,
// argument, limits), record a judgement on each point, and turn the notes into a written review.
import { h, esc, field, button, text, area, uid, shelf, shelfBar, bind, type Doc } from "../labkit";

interface Rev extends Doc { author: string; work: string; piece: string; marks: Record<string, number>; notes: Record<string, string>; strong: string; weak: string; ask: string }

interface Sec { id: string; name: string; aim: string; q: string[] }
export const SECTIONS: Sec[] = [
  { id: "question", name: "Question", aim: "What is the author trying to find out, and is it answerable?", q: ["The question is stated in a sentence or two.", "It is clear why the question matters, and to whom.", "The scope is stated: which period, which place, which texts.", "The conclusion answers the question that was asked."] },
  { id: "method", name: "Method", aim: "How does the author go about answering it?", q: ["The method is named and suits the question.", "Another student could repeat the steps and check them.", "Key terms are defined, and used in the same sense throughout.", "Translation and transliteration are handled consistently."] },
  { id: "sources", name: "Sources", aim: "What is the answer built on?", q: ["Primary sources are read directly, not through someone else's quotation.", "The date, kind and standing of each main source are discussed.", "Editions and pages are given, so that each claim can be checked.", "Sources that tell against the thesis are included."] },
  { id: "argument", name: "Argument", aim: "Does the conclusion follow?", q: ["Each claim rests on evidence that is actually shown.", "Describing what a text says is kept apart from judging it.", "Other positions are reported in words their holders would accept.", "The strongest objection is stated and answered."] },
  { id: "limits", name: "Limits", aim: "Does the author know where the work stops?", q: ["The author says what the study does not show.", "Certainty is matched to the evidence: possible, probable, established.", "Gaps and silences in the sources are acknowledged.", "The piece does not rule on matters outside its competence."] },
];
const OPT: [number, string][] = [[1, "Yes"], [2, "Partly"], [3, "No"], [4, "Cannot tell"]];
const blank = (): Rev => ({ id: uid(), title: "New review", author: "", work: "", piece: "", marks: {}, notes: {}, strong: "", weak: "", ask: "" });

/** A practice abstract written for this lab, with faults put in on purpose. It is not a real publication. */
function sample(): Rev {
  return {
    id: uid(), title: "Practice: review of a student abstract", author: "A student (invented for practice)", work: "Abstract of a seminar paper on school endowments",
    piece: "This paper proves that endowments were the only source of funding for schools in the medieval Islamic world. Using a well-known modern history of education, which quotes several endowment deeds, I show that founders always fixed the salaries of teachers and the stipends of students in the deed. It follows that teachers had no other income and that the state played no part in education. The findings apply to all regions and periods. Scholars who have argued otherwise have misunderstood the sources.",
    marks: { "question:0": 1, "question:2": 3, "sources:0": 3, "limits:1": 3 },
    notes: { question: "The claim is stated clearly, but no period or region is given: \"the medieval Islamic world\" covers a thousand years and three continents.", sources: "The deeds are known only through quotations in one modern book. Which deeds, from where, in which edition?", limits: "\"Proves\", \"only\", \"always\", \"all regions and periods\": the certainty is far beyond what a handful of deeds could support." },
    strong: "", weak: "", ask: "",
  };
}

/** Share of points judged, and the score of each section: yes counts 1, partly a half, no 0; "cannot tell" is left out. */
export function profile(marks: Record<string, number>): { done: number; total: number; sec: { id: string; name: string; pct: number | null; judged: number }[] } {
  let done = 0, total = 0;
  const sec = SECTIONS.map((s) => { let sum = 0, n = 0, judged = 0; s.q.forEach((_, i) => { total++; const m = marks[`${s.id}:${i}`]; if (m) { done++; judged++; if (m !== 4) { n++; sum += m === 1 ? 1 : m === 2 ? 0.5 : 0; } } }); return { id: s.id, name: s.name, pct: n ? Math.round((sum / n) * 100) : null, judged }; });
  return { done, total, sec };
}

function compose(d: Rev): string {
  const out: string[] = [`Review of ${d.work || "an untitled piece"}${d.author ? ", by " + d.author : ""}`, ""];
  for (const s of SECTIONS) {
    const yes: string[] = [], partly: string[] = [], no: string[] = [], unk: string[] = [];
    s.q.forEach((q, i) => { const m = d.marks[`${s.id}:${i}`]; (m === 1 ? yes : m === 2 ? partly : m === 3 ? no : m === 4 ? unk : []).push(q.replace(/\.$/, "")); });
    if (!yes.length && !partly.length && !no.length && !unk.length && !d.notes[s.id]) continue;
    out.push(s.name.toUpperCase());
    if (yes.length) out.push("Met: " + yes.join("; ") + ".");
    if (partly.length) out.push("Partly met: " + partly.join("; ") + ".");
    if (no.length) out.push("Not met: " + no.join("; ") + ".");
    if (unk.length) out.push("Could not be judged from the text: " + unk.join("; ") + ".");
    if (d.notes[s.id]) out.push(d.notes[s.id]);
    out.push("");
  }
  if (d.strong) out.push("STRONGEST POINT", d.strong, "");
  if (d.weak) out.push("MAIN WEAKNESS", d.weak, "");
  if (d.ask) out.push("QUESTIONS FOR THE AUTHOR", d.ask, "");
  out.push("This is a practice review written against a checklist. It is not peer review.");
  return out.join("\n");
}

export function mount(el: HTMLElement): void {
  const sh = shelf<Rev>("review-studio", sample);
  function draw(): void {
    const d = sh.cur(), keep = sh.keep;
    el.textContent = "";
    el.append(shelfBar(sh, { blank, sample, report: compose, redraw: draw, noun: "review" }));
    const title = bind(text(d.title, "A name for this review"), d, "title", keep, draw); title.className = "ws-title"; title.setAttribute("aria-label", "Title");
    const head = h("div", "lab-row"); const f1 = field("Author", bind(text(d.author), d, "author", keep)), f2 = field("What you are reviewing", bind(text(d.work, "Title, year, and the pages you read"), d, "work", keep)); f1.classList.add("wide"); f2.classList.add("wide"); head.append(f1, f2);
    const piece = field("The passage, abstract or summary under review (optional)", bind(area(d.piece, 5, "Paste the abstract, or summarise the piece in your own words so the review can be read on its own."), d, "piece", keep)); piece.classList.add("full");
    el.append(title, head, piece);
    if (d.title.startsWith("Practice:")) el.append(h("p", "lab-note", "<strong>Practice text.</strong> The abstract above was written for this lab with faults put in on purpose. It is not a real publication. A few points are already judged to show how; finish the review yourself."));

    const grid = h("div", "rv"), main = h("div"), side = h("aside", "rv-side"), bars = h("div", "rv-bars"), outText = h("pre", "rv-text");
    const refresh = (): void => {
      const p = profile(d.marks);
      bars.innerHTML = `<h3>${p.done} of ${p.total} points judged</h3>${p.sec.map((s) => `<div class="rv-b"><span>${s.name}</span><i><u style="width:${s.pct ?? 0}%"></u></i><b>${s.pct == null ? "" : s.pct + "%"}</b></div>`).join("")}<small>A bar shows how far the piece meets the points you judged in that section. It describes your reading; it is not a grade.</small>`;
      outText.textContent = compose(d);
      for (const s of p.sec) { const t = main.querySelector<HTMLElement>(`[data-sec="${s.id}"] h3 small`); if (t) t.textContent = `${s.judged} of 4`; }
    };
    for (const s of SECTIONS) {
      const sec = h("section", "rv-sec"); sec.dataset.sec = s.id; sec.append(h("h3", "", `${esc(s.name)}<small></small>`), h("p", "", esc(s.aim)));
      s.q.forEach((q, i) => {
        const key = `${s.id}:${i}`, row = h("div", "rv-q"), o = h("span", "rv-o"); o.setAttribute("role", "group"); o.setAttribute("aria-label", q);
        row.append(h("span", "", esc(q)));
        for (const [v, word] of OPT) { const b = button(word, ""); b.dataset.v = String(v); b.setAttribute("aria-pressed", String(d.marks[key] === v)); b.addEventListener("click", () => { if (d.marks[key] === v) delete d.marks[key]; else d.marks[key] = v; for (const x of o.children) x.setAttribute("aria-pressed", String(Number((x as HTMLElement).dataset.v) === d.marks[key])); keep(); refresh(); }); o.append(b); }
        row.append(o); sec.append(row);
      });
      const n = area(d.notes[s.id] || "", 2, "Your evidence for these judgements: quote or point to the place in the text."); n.addEventListener("input", () => { d.notes[s.id] = n.value; keep(); refresh(); });
      sec.append(field("Notes on " + s.name.toLowerCase(), n)); main.append(sec);
    }
    const last = h("section", "rv-sec"); last.append(h("h3", "", "In sum"));
    for (const [k, lab, ph] of [["strong", "The strongest point of the piece", "What it does well, said specifically."], ["weak", "Its main weakness", "The one thing that most limits the conclusion."], ["ask", "What you would ask the author", "Questions that, if answered, would improve the piece."]] as const) { const a = bind(area(d[k], 2, ph), d, k, keep) as HTMLTextAreaElement; a.addEventListener("input", refresh); last.append(field(lab, a)); }
    main.append(last);
    side.append(bars, h("h3", "", "Your review, assembled"), outText);
    grid.append(main, side); el.append(grid); refresh();
  }
  draw();
}
