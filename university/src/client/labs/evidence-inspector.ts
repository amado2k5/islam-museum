// Evidence inspector: take one claim apart. Who says it, in which work, of what kind, how long after the
// event, through what dependence, and how sure the attribution is. It organises what is known; it never rates truth.
import { h, esc, field, button, select, text, area, num, uid, shelf, shelfBar, bind, ahOf, type Doc } from "../labkit";

interface Att { id: string; who: string; work: string; year: number | null; copy: number | null; kind: string; basis: string; gist: string; seen: string; attr: string; dep: string }
interface Case extends Doc { claim: string; from: number | null; to: number | null; atts: Att[]; open: string }

const KINDS: [string, string][] = [["own", "The author's own statement"], ["eyewitness", "Eyewitness report"], ["chain", "Report transmitted with a chain"], ["nochain", "Report without a chain"], ["compilation", "Later compilation"], ["document", "Document, inscription or coin"], ["modern", "Modern study or edition"], ["unknown", "Not known"]];
const SEEN: [string, string][] = [["direct", "I have read it myself"], ["cited", "I know it through another work"], ["heard", "I have only heard it said"]];
const ATTR: [string, string][] = [["secure", "Attribution accepted"], ["disputed", "Attribution disputed"], ["unknown", "I do not know"]];
const kindName = (k: string): string => KINDS.find((x) => x[0] === k)?.[1] || "";

const att = (o: Partial<Att> = {}): Att => ({ id: uid(), who: "", work: "", year: null, copy: null, kind: "unknown", basis: "", gist: "", seen: "heard", attr: "unknown", dep: "", ...o });
const blank = (): Case => ({ id: uid(), title: "New claim", claim: "", from: null, to: null, atts: [att()], open: "" });

/** A worked example on a matter of the history of science, where the evidence is short and well known. */
function sample(): Case {
  const a = att({ who: "Muhammad ibn Musa al-Khwarizmi", work: "His book on algebra (al-Kitab al-mukhtasar fi hisab al-jabr wa'l-muqabala), the preface", year: 825, copy: 1342, kind: "own", basis: "He is speaking about his own book.", gist: "The preface says that the encouragement of the caliph al-Ma'mun led him to compose a short work on calculating by restoration and balancing.", seen: "cited", attr: "secure" });
  const b = att({ who: "Ibn al-Nadim", work: "al-Fihrist, the entry on al-Khwarizmi", year: 987, kind: "compilation", basis: "A bookseller's catalogue of authors and books. Check whether this entry names an informant.", gist: "Says that al-Khwarizmi was attached to the library of al-Ma'mun, the Khizanat al-hikma.", seen: "cited", attr: "secure" });
  const c = att({ who: "Frederic Rosen", work: "The Algebra of Mohammed ben Musa (London, 1831): Arabic text with an English translation", year: 1831, kind: "modern", basis: "Edited from one manuscript in Oxford, copied in 743 AH (1342 CE).", gist: "Prints and translates the preface, and so is the route by which most readers of English know it.", seen: "direct", attr: "secure", dep: a.id });
  return { id: uid(), title: "Example: al-Khwarizmi's algebra and al-Ma'mun", claim: "Al-Khwarizmi wrote his book on algebra with the encouragement of the caliph al-Ma'mun.", from: 813, to: 833, atts: [a, b, c], open: "The year 825 for the preface is a placeholder inside the reign of al-Ma'mun (813 to 833); the book is not dated more closely here. I have not read the Arabic of the preface or of the Fihrist myself. I do not know how many manuscripts of the algebra survive or how old the oldest is: the example records only the one Rosen used." };
}

const yr = (y: number | null): string => (y == null ? "date not entered" : `${y} CE (about ${ahOf(y)} AH)`);

export function mount(el: HTMLElement): void {
  const sh = shelf<Case>("evidence-inspector", sample);
  const gapOf = (d: Case, a: Att): number | null => (a.year == null || d.to == null && d.from == null ? null : Math.max(0, a.year - (d.to ?? d.from)!));
  const report = (d: Case): string => [
    d.title, "", "Claim: " + d.claim, `Event: ${d.from == null ? "date not entered" : d.to && d.to !== d.from ? `${d.from} to ${d.to} CE` : `${d.from} CE`}`, "",
    ...d.atts.flatMap((a, i) => [`${i + 1}. ${a.who}, ${a.work}`, `   Kind: ${kindName(a.kind)}`, `   Written: ${yr(a.year)}${a.copy ? `; oldest copy known to me: ${a.copy} CE` : ""}`, `   How the author knows: ${a.basis}`, `   What it says: ${a.gist}`, `   ${SEEN.find((s) => s[0] === a.seen)?.[1]}. ${ATTR.find((s) => s[0] === a.attr)?.[1]}.${a.dep ? ` Depends on: ${d.atts.find((x) => x.id === a.dep)?.who || ""}.` : ""}`, ""]),
    "Still unknown", d.open, "", "This sheet organises what is known about the claim. It does not say whether the claim is true.",
  ].join("\n");

  function chart(d: Case): string {
    const pts = d.atts.filter((a) => a.year != null);
    if (d.from == null || !pts.length) return `<p class="verdict mid">Enter the year of the event and the year of at least one attestation to draw the distances.</p>`;
    const end = d.to ?? d.from, all = [d.from, end, ...pts.flatMap((a) => (a.copy ? [a.year!, a.copy] : [a.year!]))];
    let lo = Math.min(...all), hi = Math.max(...all); const pad = Math.max(20, (hi - lo) * 0.06); lo -= pad; hi += pad;
    const W = 900, L = 24, R = 24, top = 46, rowH = 46, H = top + pts.length * rowH + 34, x = (y: number): number => L + ((y - lo) / (hi - lo)) * (W - L - R);
    const step = [10, 20, 50, 100, 200, 500].find((s) => (hi - lo) / s <= 10) || 1000, ticks: number[] = [];
    for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) ticks.push(y);
    const rows = pts.map((a, i) => {
      const y = top + i * rowH + 20, g = Math.max(0, a.year! - end), right = x(a.year!) > W * 0.62, tx = right ? x(a.year!) - 12 : x(a.copy || a.year!) + 12;
      const label = `${esc(a.who || "Unnamed")}, ${a.year}`, gap = g === 0 ? "from the time of the event" : `about ${g} years after`;
      return `<line class="ev-row" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/>${a.copy ? `<line class="ev-link" x1="${x(a.year!)}" x2="${x(a.copy)}" y1="${y}" y2="${y}"/><circle class="ev-copy" cx="${x(a.copy)}" cy="${y}" r="6"><title>Oldest copy known to you: ${a.copy}</title></circle>` : ""}<circle class="ev-dot" cx="${x(a.year!)}" cy="${y}" r="7"/>
<text class="ev-lb" x="${tx}" y="${y - 4}" text-anchor="${right ? "end" : "start"}">${label}</text><text class="ev-gap" x="${tx}" y="${y + 12}" text-anchor="${right ? "end" : "start"}">${gap}${a.copy ? `; oldest copy ${a.copy}` : ""}</text>`;
    }).join("");
    return `<div class="ev-chart"><svg class="ev-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Distance in time between the event and each attestation">
<rect class="ev-band" x="${x(d.from)}" y="${top - 14}" width="${Math.max(4, x(end) - x(d.from))}" height="${pts.length * rowH + 14}" rx="3"/><text class="ev-evt" x="${x(d.from)}" y="${top - 22}">The event${d.to && d.to !== d.from ? `, ${d.from} to ${d.to}` : `, ${d.from}`}</text>
${rows}<line class="ev-ax" x1="${L}" x2="${W - R}" y1="${H - 26}" y2="${H - 26}"/>${ticks.map((t) => `<line class="ev-ax" x1="${x(t)}" x2="${x(t)}" y1="${H - 30}" y2="${H - 22}"/><text class="ev-tk" x="${x(t)}" y="${H - 8}" text-anchor="middle">${t}</text>`).join("")}</svg></div>`;
  }

  function observe(d: Case): string {
    const A = d.atts, out: [string, string][] = [];
    if (!A.length) return "";
    const dated = A.filter((a) => a.year != null).sort((p, q) => p.year! - q.year!);
    if (dated.length && d.from != null) { const g = gapOf(d, dated[0])!; out.push([g === 0 ? "good" : g > 100 ? "warn" : "", `The earliest attestation you have recorded is ${esc(dated[0].who || "unnamed")}, ${g === 0 ? "from the time of the event itself" : `about ${g} years after the event`}.`]); }
    const indep = A.filter((a) => !a.dep).length;
    out.push([indep < 2 ? "warn" : "", `By your own marking, ${indep} of ${A.length} attestation${A.length === 1 ? "" : "s"} ${indep === 1 ? "does" : "do"} not depend on another one listed here. ${A.length - indep ? "The rest repeat or transmit an earlier one, so they do not add separate support." : ""}`]);
    const direct = A.filter((a) => a.seen === "direct").length;
    out.push([direct === A.length ? "good" : "warn", direct === A.length ? "You have read every one of these yourself." : `You have read ${direct} of ${A.length} yourself. Check the others before you cite them: a quotation carried through another book can be shortened or wrong.`]);
    for (const a of A) {
      if (a.attr === "disputed") out.push(["warn", `The attribution of ${esc(a.work || "one work")} to ${esc(a.who || "its named author")} is disputed. Say so when you cite it.`]);
      if (a.attr === "unknown") out.push(["", `You have not checked whether ${esc(a.work || "one work")} is securely attributed to ${esc(a.who || "its named author")}.`]);
      const g = gapOf(d, a); if (g != null && g > 100 && !a.basis.trim() && a.kind !== "modern") out.push(["warn", `${esc(a.who || "One author")} writes about ${g} years after the event and you have not recorded how he knows. Look for the source he names.`]);
      if (a.copy && a.year != null && a.copy - a.year > 150) out.push(["", `The oldest copy of ${esc(a.who || "this author")}'s text that you know of was made about ${a.copy - a.year} years after it was written. The wording reached us through copyists.`]);
    }
    const kinds = new Set(A.map((a) => a.kind)); kinds.delete("unknown");
    out.push(["", `Kinds of evidence present: ${[...kinds].map(kindName).join("; ").toLowerCase() || "none classified yet"}.`]);
    return `<ul class="ws-obs">${out.map(([c, t]) => `<li class="${c}">${t}</li>`).join("")}</ul><p class="lab-note">These lines describe the evidence you entered. None of them says that the claim is true or false.</p>`;
  }

  function draw(): void {
    const d = sh.cur(), keep = sh.keep;
    el.textContent = "";
    el.append(shelfBar(sh, { blank, sample, report, redraw: draw, noun: "claim" }));
    const title = bind(text(d.title, "A name for this sheet"), d, "title", keep, draw); title.className = "ws-title"; title.setAttribute("aria-label", "Title");
    const view = h("div"), refresh = (): void => { view.innerHTML = `<h2>How far each attestation stands from the event</h2>${chart(d)}<h2>What the sheet shows</h2>${observe(d)}`; };
    const head = h("div", "lab-row"), claim = field("The claim, in one sentence", bind(area(d.claim, 2, "State it so that it could be true or false."), d, "claim", keep)); claim.classList.add("full");
    const f1 = bind(num(d.from ?? 0, -1000, 2100), d, "from", keep, refresh) as HTMLInputElement, f2 = bind(num(d.to ?? 0, -1000, 2100), d, "to", keep, refresh) as HTMLInputElement;
    if (d.from == null) f1.value = ""; if (d.to == null) f2.value = "";
    head.append(claim, field("Year of the event (CE)", f1, "For a Hijri year, convert it in the Timeline and calendar lab."), field("Until (CE), if it spans years", f2));
    el.append(title, head, h("h2", "", "Who says so"));
    const cards = h("div", "ws-cards");
    d.atts.forEach((a, i) => {
      const c = h("article", "ws-card"), hd = h("header", "", `<b>Attestation ${i + 1}</b>`);
      const x = button("Remove", "ws-x"); x.addEventListener("click", () => { d.atts.splice(i, 1); for (const o of d.atts) if (o.dep === a.id) o.dep = ""; keep(); draw(); }); hd.append(x);
      const y1 = bind(num(a.year ?? 0, -1000, 2100), a, "year", keep, refresh) as HTMLInputElement, y2 = bind(num(a.copy ?? 0, -1000, 2100), a, "copy", keep, refresh) as HTMLInputElement;
      if (a.year == null) y1.value = ""; if (a.copy == null) y2.value = "";
      const r1 = h("div", "lab-row"); r1.append(field("Written (CE)", y1), field("Oldest copy you know of (CE)", y2));
      const r2 = h("div", "lab-row"); r2.append(field("Kind of evidence", bind(select(KINDS, a.kind), a, "kind", keep, refresh)), field("Your access", bind(select(SEEN, a.seen), a, "seen", keep, refresh)));
      const r3 = h("div", "lab-row"); r3.append(field("Attribution of the work", bind(select(ATTR, a.attr), a, "attr", keep, refresh)), field("Depends on", bind(select([["", "No other one listed"], ...d.atts.filter((o) => o.id !== a.id).map((o, k) => [o.id, o.who || "Attestation " + (k + 1)] as [string, string])], a.dep), a, "dep", keep, refresh)));
      c.append(hd, field("Who says it", bind(text(a.who, "Author, narrator or issuing office"), a, "who", keep, refresh)), field("In which work, and where in it", bind(text(a.work, "Title, edition, volume and page"), a, "work", keep, refresh)), r1, r2, r3,
        field("How does this author know?", bind(area(a.basis, 2, "Was present; names an informant; gives a chain; cites a book; does not say."), a, "basis", keep, refresh)), field("What exactly it says", bind(area(a.gist, 3, "In your own words, or a short quotation with its page."), a, "gist", keep)));
      cards.append(c);
    });
    const addA = button("Add an attestation", "btn btn-s"); addA.addEventListener("click", () => { d.atts.push(att()); keep(); draw(); });
    const open = field("What you still do not know", bind(area(d.open, 3, "Sources you have not seen, dates you could not fix, words you could not check."), d, "open", keep)); open.classList.add("full");
    el.append(cards, addA, view, open); refresh();
  }
  draw();
}
