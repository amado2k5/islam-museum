// Logic: test a categorical syllogism (qiyas) against every possible state of affairs, see it on a
// three-circle diagram, and build truth tables. The verdicts are computed, not looked up.
import { h, esc, field, select, tabs, button, ar } from "../labkit";

type Q = "A" | "E" | "I" | "O";
const QN: Record<Q, [string, string]> = { A: ["universal affirmative", "موجبة كلية"], E: ["universal negative", "سالبة كلية"], I: ["particular affirmative", "موجبة جزئية"], O: ["particular negative", "سالبة جزئية"] };
const say = (q: Q, x: string, y: string): string => (q === "A" ? `All ${x} are ${y}.` : q === "E" ? `No ${x} are ${y}.` : q === "I" ? `Some ${x} are ${y}.` : `Some ${x} are not ${y}.`);
// A state of affairs: which of the eight regions of three overlapping classes have a member. Bit s=1, m=2, p=4.
type Term = 1 | 2 | 4;
const holds = (q: Q, x: Term, y: Term, model: number): boolean => {
  let xy = false, xNotY = false;
  for (let r = 0; r < 8; r++) if (model & (1 << r)) { if (r & x && r & y) xy = true; if (r & x && !(r & y)) xNotY = true; }
  return q === "A" ? !xNotY : q === "E" ? !xy : q === "I" ? xy : xNotY;
};
const nonEmpty = (t: Term, model: number): boolean => { for (let r = 0; r < 8; r++) if (model & (1 << r) && r & t) return true; return false; };
const S: Term = 1, M: Term = 2, P: Term = 4;
// The four figures, by the place of the middle term. Major premise first, as [subject, predicate].
const FIG: Record<number, { major: [Term, Term]; minor: [Term, Term]; rule: string }> = {
  1: { major: [M, P], minor: [S, M], rule: "The middle term is the predicate of the minor premise and the subject of the major." },
  2: { major: [P, M], minor: [S, M], rule: "The middle term is the predicate of both premises." },
  3: { major: [M, P], minor: [M, S], rule: "The middle term is the subject of both premises." },
  4: { major: [P, M], minor: [M, S], rule: "The middle term is the subject of the minor premise and the predicate of the major." },
};
interface Verdict { valid: boolean; needsImport: boolean; counter: number | null; broken: string[] }
export function test(fig: number, maj: Q, min: Q, con: Q): Verdict {
  const f = FIG[fig];
  let strict = true, trad = true, counter: number | null = null;
  for (let model = 0; model < 256; model++) {
    if (!holds(maj, f.major[0], f.major[1], model) || !holds(min, f.minor[0], f.minor[1], model)) continue;
    if (holds(con, S, P, model)) continue;
    strict = false;
    if (nonEmpty(S, model) && nonEmpty(M, model) && nonEmpty(P, model)) { trad = false; if (counter === null) counter = model; }
  }
  // The classical rules, stated by distribution: a universal distributes its subject, a negative its predicate.
  const dist = (q: Q, pos: 0 | 1): boolean => (pos === 0 ? q === "A" || q === "E" : q === "E" || q === "O");
  const neg = (q: Q): boolean => q === "E" || q === "O";
  const broken: string[] = [];
  const mMaj = f.major.indexOf(M) as 0 | 1, mMin = f.minor.indexOf(M) as 0 | 1;
  if (!dist(maj, mMaj) && !dist(min, mMin)) broken.push("The middle term is not taken universally in either premise, so nothing ties the two other terms together.");
  if (dist(con, 1) && !dist(maj, f.major.indexOf(P) as 0 | 1)) broken.push("The conclusion speaks of the whole of the major term, but the major premise speaks only of part of it.");
  if (dist(con, 0) && !dist(min, f.minor.indexOf(S) as 0 | 1)) broken.push("The conclusion speaks of the whole of the minor term, but the minor premise speaks only of part of it.");
  if (neg(maj) && neg(min)) broken.push("Both premises are negative. Two denials establish no link.");
  if ((neg(maj) || neg(min)) && !neg(con)) broken.push("A premise is negative, so the conclusion must be negative.");
  if (!neg(maj) && !neg(min) && neg(con)) broken.push("Both premises affirm, so the conclusion cannot deny.");
  return { valid: trad, needsImport: trad && !strict, counter, broken };
}

// ---- the diagram
const C = { M: [150, 95], S: [105, 170], P: [195, 170] } as const, R = 80;
const POINT: Record<number, [number, number]> = { 2: [150, 48], 1: [62, 196], 4: [238, 196], 3: [110, 122], 6: [190, 122], 5: [150, 208], 7: [150, 150] };
function diagram(fig: number, maj: Q, min: Q, names: [string, string, string]): string {
  const f = FIG[fig];
  const empty = new Set<number>();
  const universal = (q: Q, x: Term, y: Term): void => { for (let r = 1; r < 8; r++) if (q === "A" ? r & x && !(r & y) : q === "E" ? r & x && r & y : false) empty.add(r); };
  universal(maj, f.major[0], f.major[1]); universal(min, f.minor[0], f.minor[1]);
  const marks: string[] = [];
  const particular = (q: Q, x: Term, y: Term, label: string): void => {
    if (q !== "I" && q !== "O") return;
    const regs: number[] = []; for (let r = 1; r < 8; r++) if (q === "I" ? r & x && r & y : r & x && !(r & y)) regs.push(r);
    const open = regs.filter((r) => !empty.has(r));
    let pt: [number, number];
    if (open.length === 1) pt = POINT[open[0]];
    else if (open.length === 0) pt = POINT[regs[0]];
    else pt = [(POINT[regs[0]][0] + POINT[regs[1]][0]) / 2, (POINT[regs[0]][1] + POINT[regs[1]][1]) / 2];
    marks.push(`<text x="${pt[0]}" y="${pt[1] + 6}" class="vn-x" aria-label="${esc(label)}">×</text>`);
  };
  particular(maj, f.major[0], f.major[1], "major premise"); particular(min, f.minor[0], f.minor[1], "minor premise");
  const circle = (k: "S" | "M" | "P"): string => `<circle cx="${C[k][0]}" cy="${C[k][1]}" r="${R}"/>`;
  const defs = (["S", "M", "P"] as const).map((k) => `<clipPath id="vc-${k}">${circle(k)}</clipPath><mask id="vm-${k}"><rect width="300" height="270" fill="#fff"/><circle cx="${C[k][0]}" cy="${C[k][1]}" r="${R}" fill="#000"/></mask>`).join("");
  const shade = [...empty].map((r) => { let g = `<rect width="300" height="270" class="vn-empty"/>`; for (const [k, bit] of [["S", 1], ["M", 2], ["P", 4]] as const) g = r & bit ? `<g clip-path="url(#vc-${k})">${g}</g>` : `<g mask="url(#vm-${k})">${g}</g>`; return g; }).join("");
  return `<svg viewBox="0 0 300 270" class="venn" role="img" aria-label="Three overlapping circles for the minor, middle and major terms. Shaded regions are empty; a cross marks a region that has at least one member."><defs>${defs}<pattern id="vn-h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="vn-hl"/></pattern></defs>${shade}<g class="vn-c">${circle("M")}${circle("S")}${circle("P")}</g>${marks.join("")}<text x="150" y="10" class="vn-l">${esc(names[1])} (middle)</text><text x="38" y="262" class="vn-l">${esc(names[0])} (minor)</text><text x="262" y="262" class="vn-l">${esc(names[2])} (major)</text></svg>`;
}

function syllogism(root: HTMLElement): void {
  const qs = (v: Q): HTMLSelectElement => select((Object.keys(QN) as Q[]).map((k) => [k, `${k}: ${QN[k][0]}`] as [string, string]), v);
  const fig = select([1, 2, 3, 4].map((n) => [String(n), `Figure ${n}`] as [string, string])), maj = qs("A"), min = qs("A"), con = qs("A");
  const tS = h("input"), tM = h("input"), tP = h("input"); tS.value = "whales"; tM.value = "mammals"; tP.value = "animals";
  for (const i of [tS, tM, tP]) i.type = "text";
  const row1 = h("div", "lab-row"); row1.append(field("Figure", fig), field("Major premise", maj), field("Minor premise", min), field("Conclusion", con));
  const row2 = h("div", "lab-row"); row2.append(field("Minor term", tS, "a plural noun: subject of the conclusion"), field("Middle term", tM, "appears only in the premises"), field("Major term", tP, "predicate of the conclusion"));
  const out = h("div", "lab-two"), all = h("div", "lab-out");
  const draw = (): void => {
    const n = +fig.value, f = FIG[n], names: [string, string, string] = [tS.value || "S", tM.value || "M", tP.value || "P"];
    const name = (t: Term): string => (t === S ? names[0] : t === M ? names[1] : names[2]);
    const a = maj.value as Q, b = min.value as Q, c = con.value as Q;
    const v = test(n, a, b, c);
    let counter = "";
    if (v.counter !== null) { const regs: string[] = []; for (let r = 1; r < 8; r++) if (v.counter & (1 << r)) regs.push("among the " + [r & 1 ? names[0] : "", r & 2 ? names[1] : "", r & 4 ? names[2] : ""].filter(Boolean).join(" and the ") + (r === 7 ? "" : " but not the " + [r & 1 ? "" : names[0], r & 2 ? "" : names[1], r & 4 ? "" : names[2]].filter(Boolean).join(" or the "))); counter = `<p><b>A case that breaks it.</b> Suppose the only things that exist are: ${regs.map((x) => `one thing ${esc(x)}`).join("; ")}. Both premises are then true and the conclusion is false.</p>`; }
    out.innerHTML = `<div><ol class="syl"><li><small>Major premise ${ar("المقدمة الكبرى")} · ${QN[a][0]} ${ar(QN[a][1])}</small>${esc(say(a, name(f.major[0]), name(f.major[1])))}</li><li><small>Minor premise ${ar("المقدمة الصغرى")} · ${QN[b][0]} ${ar(QN[b][1])}</small>${esc(say(b, name(f.minor[0]), name(f.minor[1])))}</li><li class="syl-c"><small>Conclusion ${ar("النتيجة")} · ${QN[c][0]} ${ar(QN[c][1])}</small>Therefore: ${esc(say(c, names[0], names[2]))}</li></ol>
<p class="verdict ${v.valid ? "ok" : "no"}">${v.valid ? (v.needsImport ? "Valid, on the classical assumption that each term has at least one member." : "Valid. The conclusion holds in every case in which the premises hold.") : "Not valid. The premises can be true while the conclusion is false."}</p>
${v.needsImport ? `<p>A universal statement alone does not say that anything exists. The logicians of the tradition assume that the terms are not empty; with that assumption a particular conclusion may be drawn from two universal premises.</p>` : ""}${v.broken.length ? `<p><b>Which rule is broken.</b></p><ul>${v.broken.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${counter}
<p class="muted">Figure ${n} ${ar(["الشكل الأول", "الشكل الثاني", "الشكل الثالث", "الشكل الرابع"][n - 1])}. ${esc(f.rule)}</p></div><div>${diagram(n, a, b, names)}<p class="muted">The diagram shows the two premises only. Hatching means the region is empty; a cross means it has a member, and a cross on a line means the premise does not say which side. If the conclusion can be read off the diagram, the form is valid.</p></div>`;
    const rows = (["A", "E", "I", "O"] as Q[]).flatMap((x) => (["A", "E", "I", "O"] as Q[]).map((y) => { const good = (["A", "E", "I", "O"] as Q[]).filter((z) => test(n, x, y, z).valid); return good.length ? `<tr><td>${x}</td><td>${y}</td><td>${good.map((z) => `<button type="button" class="btn btn-s" data-m="${x}${y}${z}">${z}${test(n, x, y, z).needsImport ? "*" : ""}</button>`).join(" ")}</td></tr>` : ""; })).join("");
    all.innerHTML = `<h3>Every productive mood of figure ${n}</h3><p>Of the sixteen pairs of premises in this figure, these yield a conclusion. An asterisk marks a conclusion that needs the assumption that the terms are not empty.</p><div class="table-wrap"><table><thead><tr><th>Major</th><th>Minor</th><th>Conclusions that follow</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    for (const btn of all.querySelectorAll<HTMLButtonElement>("[data-m]")) btn.addEventListener("click", () => { const m = btn.dataset.m!; maj.value = m[0]; min.value = m[1]; con.value = m[2]; draw(); out.scrollIntoView({ block: "nearest", behavior: "smooth" }); });
  };
  for (const e of [fig, maj, min, con, tS, tM, tP]) e.addEventListener("input", draw);
  root.append(h("h2", "", "Test a syllogism"), h("p", "", "A categorical syllogism has two premises that share a middle term and a conclusion that joins the other two. Choose the figure and the kind of each statement; the lab checks the form against every possible state of affairs."), row1, row2, out, all);
  draw();
}

// ---- truth tables
type Node = { k: "v"; n: string } | { k: "not"; a: Node } | { k: "bin"; op: string; a: Node; b: Node };
export function parse(src: string): Node {
  const toks = src.replace(/<->|<=>|↔/g, "≡").replace(/->|=>|→/g, "⊃").replace(/&&?|∧|\band\b/gi, "∧").replace(/\|\|?|∨|\bor\b/gi, "∨").replace(/!|~|¬|\bnot\b/gi, "¬").match(/[a-z]|[¬∧∨⊃≡()]/gi) || [];
  let i = 0;
  const peek = (): string => toks[i] || "";
  const atom = (): Node => { const t = toks[i++]; if (t === "(") { const e = iff(); if (toks[i++] !== ")") throw new Error("A bracket is not closed."); return e; } if (t === "¬") return { k: "not", a: atom() }; if (t && /^[a-z]$/i.test(t)) return { k: "v", n: t.toLowerCase() }; throw new Error("The formula is incomplete."); };
  const and = (): Node => { let a = atom(); while (peek() === "∧") { i++; a = { k: "bin", op: "∧", a, b: atom() }; } return a; };
  const or = (): Node => { let a = and(); while (peek() === "∨") { i++; a = { k: "bin", op: "∨", a, b: and() }; } return a; };
  const imp = (): Node => { const a = or(); if (peek() === "⊃") { i++; return { k: "bin", op: "⊃", a, b: imp() }; } return a; };
  function iff(): Node { let a = imp(); while (peek() === "≡") { i++; a = { k: "bin", op: "≡", a, b: imp() }; } return a; }
  const e = iff(); if (i < toks.length) throw new Error("Something is left over after the formula."); return e;
}
const vars = (n: Node, acc = new Set<string>()): Set<string> => { if (n.k === "v") acc.add(n.n); else if (n.k === "not") vars(n.a, acc); else { vars(n.a, acc); vars(n.b, acc); } return acc; };
export const ev = (n: Node, env: Record<string, boolean>): boolean => (n.k === "v" ? env[n.n] : n.k === "not" ? !ev(n.a, env) : n.op === "∧" ? ev(n.a, env) && ev(n.b, env) : n.op === "∨" ? ev(n.a, env) || ev(n.b, env) : n.op === "⊃" ? !ev(n.a, env) || ev(n.b, env) : ev(n.a, env) === ev(n.b, env));
const str = (n: Node, top = true): string => (n.k === "v" ? n.n : n.k === "not" ? "¬" + str(n.a, false) : (top ? "" : "(") + str(n.a, false) + " " + (n.op === "⊃" ? "→" : n.op === "≡" ? "↔" : n.op) + " " + str(n.b, false) + (top ? "" : ")"));

function tables(root: HTMLElement): void {
  const inp = h("input", "lab-wide"); inp.type = "text"; inp.value = "(p -> q) & p -> q"; inp.spellcheck = false;
  const ex = select([["(p -> q) & p -> q", "Affirming the antecedent (valid)"], ["(p -> q) & q -> p", "Affirming the consequent (a fallacy)"], ["(p -> q) & !q -> !p", "Denying the consequent (valid)"], ["(p -> q) & !p -> !q", "Denying the antecedent (a fallacy)"], ["(p | q) & !p -> q", "Disjunctive syllogism (valid)"], ["(p -> q) & (q -> r) -> (p -> r)", "Chain argument (valid)"], ["p & !p", "A contradiction"], ["p -> (q -> p)", "A law of logic"]]);
  const out = h("div", "lab-out");
  const draw = (): void => {
    try {
      const tree = parse(inp.value); const vs = [...vars(tree)].sort();
      if (vs.length > 5) throw new Error("Use at most five letters.");
      let trues = 0; const rows: string[] = [];
      for (let k = 0; k < 1 << vs.length; k++) { const env: Record<string, boolean> = {}; vs.forEach((v, i) => (env[v] = !(k & (1 << (vs.length - 1 - i))))); const r = ev(tree, env); if (r) trues++; rows.push(`<tr>${vs.map((v) => `<td>${env[v] ? "T" : "F"}</td>`).join("")}<td class="${r ? "t" : "f"}"><b>${r ? "T" : "F"}</b></td></tr>`); }
      const total = 1 << vs.length;
      out.innerHTML = `<p class="lab-big">${esc(str(tree))}</p><p class="verdict ${trues === total ? "ok" : trues === 0 ? "no" : "mid"}">${trues === total ? "True in every row: a law of logic. An argument of this form is valid." : trues === 0 ? "False in every row: a contradiction." : `True in ${trues} of ${total} rows: it depends on the facts. An argument of this form is not valid; the rows marked F are the counterexamples.`}</p><div class="table-wrap"><table class="tt"><thead><tr>${vs.map((v) => `<th>${v}</th>`).join("")}<th>${esc(str(tree))}</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
    } catch (e) { out.innerHTML = `<p class="verdict mid">${esc((e as Error).message)}</p>`; }
  };
  inp.addEventListener("input", draw); ex.addEventListener("change", () => { inp.value = ex.value; draw(); });
  const row = h("div", "lab-row"); row.append(field("Formula", inp, "Letters stand for statements. Write ! for not, & for and, | for or, -> for if…then, <-> for if and only if."), field("Or take an example", ex));
  root.append(h("h2", "", "Truth tables"), h("p", "", "To test an argument, write it as one conditional: the premises joined by and, then an arrow, then the conclusion. The argument is valid exactly when that conditional is true in every row."), row, out);
  draw();
}

export function mount(el: HTMLElement): void {
  const [p1, p2] = tabs(el, ["Syllogisms", "Truth tables"]);
  syllogism(p1); tables(p2);
}
