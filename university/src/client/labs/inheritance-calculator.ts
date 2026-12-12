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
        else if (i.daughters > 0) { sis = { who: label, n: i.sis, share: ZERO, kind: "residue", why: "With a daughter and no brother, the sisters take what is left after the fixed shares. This is the rule the jurists call residue alongside another.", color: COL.sis }; rows.push(sis); }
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
      notes.push(`The fixed shares leave ${show(left)} and there is no residuary heir. Here the remainder is returned to the sharers in proportion to their shares, the spouse excepted. This is radd, the position of the Hanafi and Hanbali schools. The classical Maliki and Shafii position sends the remainder to the public treasury; later jurists of both schools adopted the return when no orderly treasury exists.`);
      left = ZERO;
    } else if (spouse) notes.push(`The spouse is the only heir, and ${show(left)} remains. The classical rule sends it to the public treasury; some later jurists and several modern codes return it to the spouse. The lab leaves it unassigned.`);
  }
  for (const r of rows) if (r.kind === "residue" && cmp(r.share, ZERO) === 0) r.why += " In this case the fixed shares use up the whole estate, so nothing is left.";
  if (i.spouse === "husband" && i.mother && i.mat >= 2 && i.bro > 0 && !desc && !i.father) notes.push(`This is the case known as the shared case (al-mushtaraka). The fixed shares use up the estate, so the full brothers, who are residuaries, receive nothing: the Hanafi and Hanbali position, shown above. The Maliki and Shafii schools let the full brothers and sisters share the maternal siblings' third with them in equal parts, since they have the same mother: each of the ${i.mat + i.bro + i.sis} would then receive ${show(div(fr(1, 3), fr(i.mat + i.bro + i.sis)))}.`);
  if (!rows.length) notes.push("No heir from the list is selected.");
  return { rows, base, raised, notes, left };
}

// A study tool for the textbook cases of the law of inheritance, not a calculator for a real estate (review B06).
// A learner chooses one of a fixed list of classical cases and sees its shares as fractions and parts of the base
// only. There is no input of heirs at all (reviews R2-11 and 3): each case is a fixed record, looked up by its id,
// and test/inheritance-cases.test.ts checks the arithmetic of every one. Only these cases are offered until a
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

/** The living heirs of a case, in words. */
export function heirsText(i: In): string {
  const list: string[] = [];
  if (i.spouse !== "none") list.push(i.spouse === "husband" ? "a husband" : i.wives > 1 ? `${i.wives} wives` : "a wife");
  if (i.father) list.push("the father"); if (i.mother) list.push("the mother");
  const cnt = (n: number, one: string, many: string): void => { if (n > 0) list.push(n === 1 ? one : `${n} ${many}`); };
  cnt(i.sons, "one son", "sons"); cnt(i.daughters, "one daughter", "daughters"); cnt(i.bro, "one full brother", "full brothers"); cnt(i.sis, "one full sister", "full sisters"); cnt(i.mat, "one maternal half-sibling", "maternal half-siblings");
  return "Living heirs in this case: " + list.join(", ") + ". No other relative survives.";
}

export function mount(el: HTMLElement): void {
  const cases = select(CASES.map((c) => [c.id, c.title] as [string, string]), CASES[0].id);
  const heirs = h("p", "lab-heirs");
  const caseName = h("p", "lab-case");
  const out = h("div");
  out.setAttribute("aria-live", "polite");

  const draw = (c: Case): void => {
    const o = solve(c.heirs);
    const pctOf = (s: Fr): number => (s[0] / s[1]) * 100;
    const live = o.rows.filter((r) => cmp(r.share, ZERO) > 0);
    const denom = o.raised ?? live.reduce((a, r) => lcm(a, r.share[1]), 1);
    const seg = (r: (typeof live)[number]): string => `<i style="flex:${pctOf(r.share)};background:${r.color}" title="${esc(r.who)}: ${show(r.share)}"><span>${esc(r.who)} ${show(r.share)}</span></i>`;
    const left = cmp(o.left, ZERO) > 0 ? `<i class="fb-left" style="flex:${pctOf(o.left)}"><span>Unassigned ${show(o.left)}</span></i>` : "";
    const row = (r: (typeof o.rows)[number]): string => {
      const each = div(r.share, fr(r.n));
      const has = r.kind !== "blocked" && cmp(r.share, ZERO) > 0;
      const many = r.n > 1 ? ` <small>× ${r.n}</small>` : "";
      const parts = has ? `<small> = ${(r.share[0] * denom) / r.share[1]} of ${denom} parts</small>` : "";
      const eachCell = has && r.n > 1 ? `${show(each)} each` : "";
      return `<tr class="${r.kind === "blocked" ? "fb-blocked" : ""}"><th scope="row"><i class="sw" style="background:${r.color}"></i>${esc(r.who)}${many}</th><td><b>${r.kind === "blocked" ? "excluded" : show(r.share)}</b>${parts}</td><td>${eachCell}</td><td>${esc(r.why)}</td></tr>`;
    };
    const raised = o.raised ? `; the shares add up to more than the whole, so the base is raised to ${o.raised} ${ar("عول")} and every share is taken out of ${o.raised}` : "";
    out.innerHTML = `<div class="fbar" aria-hidden="true">${live.map(seg).join("")}${left}</div>
<p><b>Base of the case</b> ${ar("أصل المسألة")}: ${o.base}${raised}.</p>
<div class="table-wrap"><table class="ftable"><caption>Shares in this practice case, as fractions of what passes to the heirs</caption><thead><tr><th scope="col">Heir</th><th scope="col">Share</th><th scope="col">Each</th><th scope="col">The rule</th></tr></thead><tbody>${o.rows.map(row).join("")}</tbody></table></div>
${o.notes.map((n) => `<p class="callout callout-careful">${esc(n)}</p>`).join("")}`;
  };

  const load = (): void => {
    const c = caseById(cases.value);
    if (!c) { out.textContent = "Unknown case."; return; }
    caseName.textContent = "Practice case: " + c.title;
    heirs.textContent = heirsText(c.heirs);
    draw(c);
  };
  cases.addEventListener("change", load);
  const r0 = h("div", "lab-row");
  r0.append(field("Choose a practice case from the books", cases));
  el.append(
    h("p", "callout callout-careful", "<b>Textbook cases only.</b> Eight fixed cases, not reviewed by a qualified person yet. Never use it for a real estate; where the schools differ, the notes say so."),
    r0, caseName, heirs, h("h2", "", "The shares"), out,
    h("details", "lab-note", "<summary>What this lab covers, and what it leaves out</summary><p>In the classical manuals an estate is settled in this order: the costs of burial, then debts, then bequests (in the schools' rules, up to one third of what remains and not to an heir without the other heirs' consent), then the heirs. National law may differ. Only the shares of the last step are shown here, as fractions, never as amounts of money.</p><p>The lab covers the spouse, children, parents, full brothers and sisters, and maternal half-siblings. It does not cover grandparents, grandchildren, paternal half-siblings, more distant relatives, a missing heir, an unborn child, or heirs barred from inheriting. A grandfather together with brothers and sisters is a famous point of difference between the schools and is taught in the law courses.</p><p>The rules rest on Qur'an 4:11, 4:12 and 4:176 and on their reading by the jurists.</p>"),
  );
  load();
}
