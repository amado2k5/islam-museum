// Inheritance shares (faraid) for the close heirs, worked the classical way: fixed shares, the base of the
// case, proportional reduction when the shares exceed the estate, and the residue. Every line states its rule.
// The points on which the Sunni schools differ are named, not decided.
import { h, esc, field, select, ar, fr, add, sub, mul, div, cmp, show, lcm, type Fr } from "../labkit";

export interface In { spouse: "none" | "husband" | "wife"; wives: number; sons: number; daughters: number; father: boolean; mother: boolean; bro: number; sis: number; mat: number }
export interface Row { who: string; n: number; share: Fr; kind: "fixed" | "residue" | "both" | "blocked" | "returned"; why: string; color: string }
export interface Out { rows: Row[]; base: number; raised: number | null; notes: string[]; left: Fr }
const ZERO: Fr = [0, 1], ONE: Fr = [1, 1];
const COL = { spouse: "#a03d5f", mother: "#b4532a", father: "#1f5f99", sons: "#0f6b58", daughters: "#2c7f86", bro: "#6b4e9b", sis: "#8a6d1d", mat: "#4d5a6a" };

export function solve(i: In): Out {
  const rows: Row[] = [], notes: string[] = [];
  const desc = i.sons + i.daughters > 0, sibs = i.bro + i.sis + i.mat;
  const spouseN = i.spouse === "wife" ? Math.max(1, i.wives) : i.spouse === "husband" ? 1 : 0;
  const fixed = (who: string, n: number, share: Fr, why: string, color: string): Row => { const r: Row = { who, n, share, kind: "fixed", why, color }; rows.push(r); return r; };
  const blocked = (who: string, n: number, why: string, color: string): void => { rows.push({ who, n, share: ZERO, kind: "blocked", why, color }); };

  let spouse: Row | null = null;
  if (i.spouse === "husband") spouse = fixed("Husband", 1, desc ? fr(1, 4) : fr(1, 2), desc ? "One quarter, because the deceased left a child (Qur'an 4:12)." : "One half, because the deceased left no child (Qur'an 4:12).", COL.spouse);
  if (i.spouse === "wife") spouse = fixed(spouseN > 1 ? "Wives" : "Wife", spouseN, desc ? fr(1, 8) : fr(1, 4), (desc ? "One eighth, because the deceased left a child" : "One quarter, because the deceased left no child") + (spouseN > 1 ? "; the wives divide it equally" : "") + " (Qur'an 4:12).", COL.spouse);

  // The two cases named after Umar: spouse, mother and father only.
  const umari = !!spouse && i.father && i.mother && !desc && sibs < 2;
  let mother: Row | null = null;
  if (i.mother) {
    if (umari) { const m = div(sub(ONE, spouse!.share), fr(3)); mother = fixed("Mother", 1, m, "One third of what remains after the spouse, not a third of the whole: the rule of the two cases decided by Umar, followed by the four schools, so that the father receives twice the mother.", COL.mother); }
    else if (desc) mother = fixed("Mother", 1, fr(1, 6), "One sixth, because the deceased left a child (Qur'an 4:11).", COL.mother);
    else if (sibs >= 2) mother = fixed("Mother", 1, fr(1, 6), "One sixth, because the deceased left two or more brothers or sisters (Qur'an 4:11). They lower her share even when they themselves are excluded.", COL.mother);
    else mother = fixed("Mother", 1, fr(1, 3), "One third, because there is no child and fewer than two brothers or sisters (Qur'an 4:11).", COL.mother);
  }
  let father: Row | null = null;
  if (i.father) {
    if (i.sons > 0) father = fixed("Father", 1, fr(1, 6), "One sixth only, because the deceased left a son (Qur'an 4:11).", COL.father);
    else if (i.daughters > 0) { father = fixed("Father", 1, fr(1, 6), "One sixth as a fixed share, and whatever is left after the fixed shares, because the only children are daughters.", COL.father); father.kind = "both"; }
    else { father = { who: "Father", n: 1, share: ZERO, kind: "residue", why: "No fixed share here: with no child, the father takes whatever the fixed shares leave.", color: COL.father }; rows.push(father); }
  }
  let daughters: Row | null = null, sons: Row | null = null;
  if (i.sons > 0) { sons = { who: i.sons > 1 ? "Sons" : "Son", n: i.sons, share: ZERO, kind: "residue", why: "The residue. A son has no fixed share; he takes what the fixed shares leave" + (i.daughters ? ", sharing it with the daughters, each son receiving the share of two daughters (Qur'an 4:11)." : "."), color: COL.sons }; rows.push(sons); }
  if (i.daughters > 0) {
    if (i.sons > 0) { daughters = { who: i.daughters > 1 ? "Daughters" : "Daughter", n: i.daughters, share: ZERO, kind: "residue", why: "With a son, the daughters share the residue with him, each receiving half a son's share (Qur'an 4:11).", color: COL.daughters }; rows.push(daughters); }
    else daughters = fixed(i.daughters > 1 ? "Daughters" : "Daughter", i.daughters, i.daughters > 1 ? fr(2, 3) : fr(1, 2), i.daughters > 1 ? "Two thirds between them, because there are two or more daughters and no son (Qur'an 4:11)." : "One half, as the only child (Qur'an 4:11).", COL.daughters);
  }
  if (i.mat > 0) {
    const label = i.mat > 1 ? "Maternal half-siblings" : "Maternal half-sibling";
    if (desc) blocked(label, i.mat, "Excluded by the child of the deceased.", COL.mat);
    else if (i.father) blocked(label, i.mat, "Excluded by the father.", COL.mat);
    else fixed(label, i.mat, i.mat > 1 ? fr(1, 3) : fr(1, 6), i.mat > 1 ? "One third between them in equal parts, brother and sister alike (Qur'an 4:12)." : "One sixth (Qur'an 4:12).", COL.mat);
  }
  let bro: Row | null = null, sis: Row | null = null;
  if (i.bro + i.sis > 0) {
    const why = i.sons > 0 ? "Excluded by the son." : i.father ? "Excluded by the father." : "";
    if (why) { if (i.bro) blocked(i.bro > 1 ? "Full brothers" : "Full brother", i.bro, why, COL.bro); if (i.sis) blocked(i.sis > 1 ? "Full sisters" : "Full sister", i.sis, why, COL.sis); }
    else {
      if (i.bro > 0) { bro = { who: i.bro > 1 ? "Full brothers" : "Full brother", n: i.bro, share: ZERO, kind: "residue", why: "The residue" + (i.sis ? ", shared with the full sisters, each brother receiving the share of two sisters (Qur'an 4:176)." : "."), color: COL.bro }; rows.push(bro); }
      if (i.sis > 0) {
        const label = i.sis > 1 ? "Full sisters" : "Full sister";
        if (i.bro > 0) { sis = { who: label, n: i.sis, share: ZERO, kind: "residue", why: "With a full brother, the sisters share the residue with him, each receiving half a brother's share (Qur'an 4:176).", color: COL.sis }; rows.push(sis); }
        else if (i.daughters > 0) { sis = { who: label, n: i.sis, share: ZERO, kind: "residue", why: `With a daughter and no brother, the ${i.sis > 1 ? "full sisters are" : "full sister is"} not given the fixed share of a sister. ${i.sis > 1 ? "They become residuaries" : "She becomes a residuary"} together with the daughter, the rule the jurists call residue alongside another (asaba ma'a al-ghayr), and ${i.sis > 1 ? "take" : "takes"} whatever the fixed shares leave, whatever its size.`, color: COL.sis }; rows.push(sis); }
        else sis = fixed(label, i.sis, i.sis > 1 ? fr(2, 3) : fr(1, 2), i.sis > 1 ? "Two thirds between them, because there is no child, no father and no brother (Qur'an 4:176)." : "One half, because there is no child, no father and no brother (Qur'an 4:176).", COL.sis);
      }
    }
  }

  // The base of the case: the smallest number that every fixed share divides.
  const fx = rows.filter((r) => r.kind === "fixed" || r.kind === "both");
  let base = fx.reduce((a, r) => lcm(a, r.share[1]), 1);
  let total = fx.reduce((a, r) => add(a, r.share), ZERO);
  let raised: number | null = null;
  if (cmp(total, ONE) > 0) {
    // Awl: the shares exceed the estate, so every share is reduced in the same proportion.
    raised = (total[0] * base) / total[1];
    for (const r of fx) r.share = div(r.share, total);
    notes.push(`The fixed shares add up to ${show(total)}, more than the whole. The base ${base} is therefore raised to ${raised}, and every share shrinks in the same proportion. This is awl, accepted by the four Sunni schools; the Twelver Shia school does not use it and reduces particular heirs instead.`);
    total = ONE;
  }
  const fatherFixed: Fr | null = father && father.kind === "both" ? father.share : null;
  let left = sub(ONE, total);
  const split = (a: Row | null, b: Row | null, amount: Fr): void => { // a counts double
    const units = (a ? a.n * 2 : 0) + (b ? b.n : 0); if (!units) return;
    if (a) a.share = add(a.share, mul(amount, fr(a.n * 2, units))); if (b) b.share = add(b.share, mul(amount, fr(b.n, units)));
  };
  if (cmp(left, ZERO) > 0) {
    if (sons) { split(sons, daughters, left); left = ZERO; }
    else if (father && (father.kind === "residue" || father.kind === "both")) { father.share = add(father.share, left); left = ZERO; }
    else if (bro) { split(bro, sis, left); left = ZERO; }
    else if (sis && sis.kind === "residue") { sis.share = add(sis.share, left); left = ZERO; }
  }
  if (cmp(left, ZERO) > 0) {
    // Radd: no residuary heir. The remainder returns to the sharers other than the spouse.
    const back = rows.filter((r) => (r.kind === "fixed" || r.kind === "both") && r !== spouse);
    if (back.length) {
      const sum = back.reduce((a, r) => add(a, r.share), ZERO);
      for (const r of back) { r.share = add(r.share, mul(left, div(r.share, sum))); r.kind = "returned"; }
      notes.push(`The fixed shares leave ${show(left)} and there is no residuary heir. Here the remainder is returned to the sharers in proportion to their shares, the spouse excepted. This is radd, the position of the Hanafi and Hanbali schools. The classical Maliki and Shafii position sends the remainder to the public treasury. The secondary literature reports that later jurists of those two schools adopted the return when no orderly treasury exists; which jurists, in which period and with what limits is not yet cited here and needs named authorities.`);
      left = ZERO;
    } else if (spouse) notes.push(`The spouse is the only heir, and ${show(left)} remains. The classical rule sends it to the public treasury; some later jurists and several modern codes return it to the spouse. The lab leaves it unassigned.`);
  }
  for (const r of rows) if (r.kind === "residue" && cmp(r.share, ZERO) === 0) r.why += " In this case the fixed shares use up the whole estate, so nothing is left: a residuary with nothing remaining, not an excluded heir.";
  if (father && fatherFixed && cmp(father.share, fatherFixed) === 0) father.why += raised ? " Here the fixed shares already exceed the estate, so he is eligible for the residue but none remains: he keeps his sixth, reduced with every other share when the base is raised." : " Here the fixed shares use up the estate, so no residue is left for him.";
  if (isShared(i)) notes.push(`This is the case known as the shared case (al-mushtaraka). The fixed shares use up the estate, so the full brothers, who are residuaries, receive nothing under the treatment shown in the table: the Hanafi and Hanbali position. The Maliki and Shafii schools let the full brothers and sisters share the maternal siblings' third with them in equal parts, since they have the same mother: each of the ${i.mat + i.bro + i.sis} would then receive ${show(div(fr(1, 3), fr(i.mat + i.bro + i.sis)))}. Both profiles are set out side by side below.`);
  if (!rows.length) notes.push("No heir from the list is selected.");
  return { rows, base, raised, notes, left };
}

/** The shared case (al-mushtaraka): husband, mother, two or more maternal siblings and a full brother, no child, no father. */
export function isShared(i: In): boolean { return i.spouse === "husband" && i.mother && i.mat >= 2 && i.bro > 0 && i.sons + i.daughters === 0 && !i.father; }

/** The denominators of a case, each under its own name, so that the learner can tell them apart.
 *  base: the base of the case (asl al-mas'ala), the smallest number every fixed share divides;
 *  raised: the base raised by awl when the fixed shares exceed the whole;
 *  returned: the number the remainder is recalculated on when it returns to the sharers (radd);
 *  corrected: the corrected number (tashih), a multiple of the number above it, that gives every single heir,
 *  not only every group, a whole number of parts. Null when that step does not occur in the case. */
export interface Denoms { base: number; raised: number | null; returned: number | null; corrected: number | null; parts: number }
export function denominators(o: Out): Denoms {
  const live = o.rows.filter((r) => r.kind !== "blocked" && cmp(r.share, ZERO) > 0);
  const group = live.reduce((a, r) => lcm(a, r.share[1]), 1);
  const returned = o.rows.some((r) => r.kind === "returned") ? group : null;
  const working = o.raised ?? returned ?? o.base;
  const each = live.reduce((a, r) => lcm(a, div(r.share, fr(r.n))[1]), 1);
  const full = lcm(working, each);
  return { base: o.base, raised: o.raised, returned, corrected: full !== working ? full : null, parts: full };
}

/** A school profile of a case: the share of each group and of each person in it. */
export interface Profile { id: string; title: string; held: string; rows: { who: string; n: number; share: Fr; each: Fr }[]; why: string }
/** The two treatments of the shared case, side by side, with no verdict between them. */
export function sharedProfiles(i: In): Profile[] | null {
  if (!isShared(i)) return null;
  const o = solve(i);
  const prim = o.rows.map((r) => ({ who: r.who, n: r.n, share: r.share, each: div(r.share, fr(r.n)) }));
  const k = i.mat + i.bro + i.sis, third = fr(1, 3);
  const sharing = o.rows.map((r) => {
    const sib = r.who.startsWith("Maternal") || r.who.startsWith("Full");
    const share = sib ? mul(third, fr(r.n, k)) : r.share;
    return { who: r.who, n: r.n, share, each: div(share, fr(r.n)) };
  });
  return [
    { id: "primary", title: "Profile 1: the full brothers receive nothing", held: "Attributed to the Hanafi and Hanbali schools; the treatment shown in the table above.", rows: prim, why: "The fixed shares (one half, one sixth, one third) use up the estate. The full brothers are residuaries, so nothing remains for them; they are not excluded." },
    { id: "sharing", title: "Profile 2: the full brothers share the third with the maternal siblings", held: "Attributed to the Maliki and Shafii schools.", rows: sharing, why: `In this profile the full brothers are counted with the maternal siblings, because they have the same mother: all ${k} share the one third equally, so each receives 1/${3 * k}.` },
  ];
}

// A study tool for the textbook cases of the law of inheritance, not a calculator for an actual inheritance or estate
// distribution (review B06). A learner chooses one of a fixed list of classical cases and sees its shares as fractions
// and parts only. There is no input of heirs at all (reviews R2-11 and 3): each case is a fixed record, looked up by
// its id, and test/inheritance-cases.test.ts checks the arithmetic of every one. Only these cases are offered until a
// qualified jurist has reviewed them and any wider set. No estate, money, debts or bequests are entered or shown.
export interface Case { id: string; title: string; heirs: Readonly<In> }
const heirsOf = (o: Partial<In>): Readonly<In> => Object.freeze({ spouse: "none", wives: 1, sons: 0, daughters: 0, father: false, mother: false, bro: 0, sis: 0, mat: 0, ...o });
export const CASES: readonly Case[] = Object.freeze([
  { id: "wife-mother-son-2daughters", title: "Wife, mother, one son, two daughters", heirs: heirsOf({ spouse: "wife", mother: true, sons: 1, daughters: 2 }) },
  { id: "umariyya-husband", title: "Husband, mother, father (first case of Umar)", heirs: heirsOf({ spouse: "husband", mother: true, father: true }) },
  { id: "umariyya-wife", title: "Wife, mother, father (second case of Umar)", heirs: heirsOf({ spouse: "wife", mother: true, father: true }) },
  { id: "awl-24-27", title: "Wife, two daughters, father, mother (base 24 raised to 27)", heirs: heirsOf({ spouse: "wife", daughters: 2, father: true, mother: true }) },
  { id: "awl-6-7", title: "Husband and two full sisters (base 6 raised to 7)", heirs: heirsOf({ spouse: "husband", sis: 2 }) },
  { id: "radd-mother-daughter", title: "Mother and one daughter (the remainder returns)", heirs: heirsOf({ mother: true, daughters: 1 }) },
  { id: "mushtaraka", title: "Husband, mother, two maternal siblings, two full brothers (the shared case)", heirs: heirsOf({ spouse: "husband", mother: true, mat: 2, bro: 2 }) },
  { id: "daughter-sister", title: "One daughter and one full sister", heirs: heirsOf({ daughters: 1, sis: 1 }) },
].map((c) => Object.freeze(c)));
export const caseById = (id: string): Case | undefined => CASES.find((c) => c.id === id);

/** The textbook assumptions every case rests on, stated rather than implied (fourth review, A3). */
export const ASSUMPTIONS = "Textbook assumptions: no other eligible heir survives; the costs of burial, the debts and any bequests have already been settled; no heir is missing or unborn; and no heir is barred by an impediment to inheriting.";

/** The living heirs of a case, in words, with the assumptions of the model. */
export function heirsText(i: In): string {
  const list: string[] = [];
  if (i.spouse !== "none") list.push(i.spouse === "husband" ? "a husband" : i.wives > 1 ? `${i.wives} wives` : "a wife");
  if (i.father) list.push("the father"); if (i.mother) list.push("the mother");
  const cnt = (n: number, one: string, many: string): void => { if (n > 0) list.push(n === 1 ? one : `${n} ${many}`); };
  cnt(i.sons, "one son", "sons"); cnt(i.daughters, "one daughter", "daughters"); cnt(i.bro, "one full brother", "full brothers"); cnt(i.sis, "one full sister", "full sisters"); cnt(i.mat, "one maternal half-sibling", "maternal half-siblings");
  return "Living heirs in this case: " + list.join(", ") + ". " + ASSUMPTIONS;
}

const KIND: Record<Row["kind"], string> = { fixed: "fixed share", both: "fixed share and residuary", residue: "residuary", returned: "fixed share, with the return (radd)", blocked: "excluded (blocked)" };

/** The worked result of a case as HTML: the bar, the named denominators, the table, the notes and, for the shared
 *  case, both school profiles. A pure function, so that the tests can check what the learner is shown. */
export function caseHtml(c: Case): string {
  const o = solve(c.heirs), d = denominators(o), N = d.parts;
  const pctOf = (s: Fr): number => (s[0] / s[1]) * 100;
  const partsOf = (s: Fr): number => (s[0] * N) / s[1];
  const live = o.rows.filter((r) => cmp(r.share, ZERO) > 0);
  const seg = (r: Row): string => `<i style="flex:${pctOf(r.share)};background:${r.color}" title="${esc(r.who)}: ${show(r.share)}"><span>${esc(r.who)} ${show(r.share)}</span></i>`;
  const left = cmp(o.left, ZERO) > 0 ? `<i class="fb-left" style="flex:${pctOf(o.left)}"><span>Unassigned ${show(o.left)}</span></i>` : "";
  const row = (r: Row): string => {
    const each = div(r.share, fr(r.n));
    const blocked = r.kind === "blocked", zero = !blocked && cmp(r.share, ZERO) === 0;
    const many = r.n > 1 ? ` <small>× ${r.n}</small>` : "";
    const share = blocked ? "<b>excluded</b>" : zero ? "<b>0</b> <small>nothing remains</small>" : `<b>${show(r.share)}</b><small> = ${partsOf(r.share)} of ${N} parts</small>`;
    const eachCell = !blocked && !zero && r.n > 1 ? `${show(each)} each<small> = ${partsOf(each)} of ${N} parts</small>` : "";
    return `<tr class="${blocked ? "fb-blocked" : zero ? "fb-zero" : ""}"><th scope="row"><i class="sw" style="background:${r.color}"></i>${esc(r.who)}${many}<span class="fkind">${KIND[r.kind]}</span></th><td>${share}</td><td>${eachCell}</td><td>${esc(r.why)}</td></tr>`;
  };
  const dl = [`<dt>Base of the case ${ar("أصل المسألة")}</dt><dd><b>${d.base}</b>: the least common multiple of the denominators of the fixed shares.</dd>`];
  if (d.raised) dl.push(`<dt>Raised base, awl ${ar("العول")}</dt><dd><b>${d.raised}</b>: the fixed shares come to ${d.raised} parts of ${d.base}, more than the whole, so every share is taken out of ${d.raised} instead.</dd>`);
  if (d.returned) dl.push(`<dt>Recalculated for the return, radd ${ar("الرد")}</dt><dd><b>${d.returned}</b>: a new denominator, not the base. ${c.heirs.spouse === "none" ? "With no spouse, as here, the sharers' parts of the base are added up and the estate is divided on that total, so that the remainder goes back to them in proportion." : "The spouse's share is set aside first, and what is left is divided among the other sharers in proportion to their parts."}</dd>`);
  if (d.corrected) dl.push(`<dt>Corrected denominator, tashih ${ar("تصحيح المسألة")}</dt><dd><b>${d.corrected}</b>: a share that several heirs divide does not come out in whole parts of ${d.raised ?? d.returned ?? d.base}, so the number is multiplied until every single heir has a whole number of parts.</dd>`);
  const prof = sharedProfiles(c.heirs);
  const cards = prof ? `<h3>The two school profiles of this case</h3><div class="fprof">${prof.map((p) => {
    const pn = p.rows.reduce((a, r) => lcm(a, r.each[1]), 1);
    const pt = (s: Fr): string => `${(s[0] * pn) / s[1]} of ${pn} parts`;
    return `<article><h3>${esc(p.title)}</h3><p>${esc(p.held)}</p><ul>${p.rows.map((r) => `<li>${esc(r.who)}${r.n > 1 ? ` × ${r.n}` : ""}: ${cmp(r.share, ZERO) === 0 ? "nothing, 0" : r.n > 1 ? `${show(r.share)} together, <b>${show(r.each)} each</b> (${pt(r.each)})` : `<b>${show(r.share)}</b> (${pt(r.share)})`}</li>`).join("")}</ul><p>${esc(p.why)}</p></article>`;
  }).join("")}</div><p class="callout callout-careful">Both profiles are shown without a verdict between them. The school attributions follow the secondary literature and have not yet been checked by a qualified scholar against the schools' own books.</p>` : "";
  return `<div class="fbar" aria-hidden="true">${live.map(seg).join("")}${left}</div>
<dl class="fden">${dl.join("")}</dl>
<div class="table-wrap"><table class="ftable"><caption>Shares in this practice case, as fractions of what passes to the heirs, and as parts out of ${N}</caption><thead><tr><th scope="col">Heir</th><th scope="col">Share</th><th scope="col">Each</th><th scope="col">The rule</th></tr></thead><tbody>${o.rows.map(row).join("")}</tbody></table></div>
${o.notes.map((n) => `<p class="callout callout-careful">${esc(n)}</p>`).join("")}${cards}`;
}

export function mount(el: HTMLElement): void {
  const cases = select(CASES.map((c) => [c.id, c.title] as [string, string]), CASES[0].id);
  const heirs = h("p", "lab-heirs");
  const caseName = h("p", "lab-case");
  const out = h("div");
  out.setAttribute("aria-live", "polite");

  const load = (): void => {
    const c = caseById(cases.value);
    if (!c) { out.textContent = "Unknown case."; return; }
    caseName.textContent = "Practice case: " + c.title;
    heirs.textContent = heirsText(c.heirs);
    out.innerHTML = caseHtml(c);
  };
  cases.addEventListener("change", load);
  const r0 = h("div", "lab-row");
  r0.append(field("Choose a practice case from the books", cases));
  // The scope and its caution stand once, just above the activity, on the page itself (fourth review, screenshot 04);
  // the detail is in the section below, which the learner can open.
  el.append(
    r0, caseName, heirs, h("h2", "", "The shares"), out,
    h("details", "lab-note", "<summary>What this lab covers, and what it leaves out</summary><p><b>Textbook cases only.</b> The lab offers eight fixed cases from the manuals, not yet reviewed by a qualified person. It is never to be used for an actual inheritance or estate distribution; where the schools differ, the notes say so.</p><p>In the classical manuals an estate is settled in this order: the costs of burial, then debts, then bequests (in the schools' rules, up to one third of what remains and not to an heir without the other heirs' consent), then the heirs. National law may differ. Only the shares of the last step are shown here, as fractions, never as amounts of money.</p><p>The lab covers the spouse, children, parents, full brothers and sisters, and maternal half-siblings. It does not cover grandparents, grandchildren, paternal half-siblings, more distant relatives, a missing heir, an unborn child, or heirs barred from inheriting. A grandfather together with brothers and sisters is a famous point of difference between the schools and is taught in the law courses.</p><p>The rules rest on Qur'an 4:11, 4:12 and 4:176 and on their reading by the jurists.</p>"),
  );
  load();
}
