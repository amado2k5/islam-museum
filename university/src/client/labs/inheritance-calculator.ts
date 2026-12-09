// Inheritance shares (faraid) for the close heirs, worked the classical way: fixed shares, the base of the
// case, proportional reduction when the shares exceed the estate, and the residue. Every line states its rule.
// The points on which the Sunni schools differ are named, not decided.
import { h, esc, field, num, select, button, ar, fr, add, sub, mul, div, cmp, show, lcm, type Fr } from "../labkit";

interface In { spouse: "none" | "husband" | "wife"; wives: number; sons: number; daughters: number; father: boolean; mother: boolean; bro: number; sis: number; mat: number }
interface Row { who: string; n: number; share: Fr; kind: "fixed" | "residue" | "both" | "blocked" | "returned"; why: string; color: string }
interface Out { rows: Row[]; base: number; raised: number | null; notes: string[]; left: Fr }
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

export function mount(el: HTMLElement): void {
  const spouse = select([["none", "No spouse"], ["husband", "Husband"], ["wife", "Wife or wives"]], "wife");
  const wives = num(1, 1, 4), sons = num(1, 0, 12), daughters = num(2, 0, 12), bro = num(0, 0, 12), sis = num(0, 0, 12), mat = num(0, 0, 12);
  const father = select([["0", "Not living"], ["1", "Living"]], "0"), mother = select([["0", "Not living"], ["1", "Living"]], "1");
  const estate = num(120000, 0, 1e12, 1), debts = num(0, 0, 1e12, 1), bequest = num(0, 0, 1e12, 1);
  const r1 = h("div", "lab-row"); r1.append(field("Spouse", spouse), field("Number of wives", wives), field("Father", father), field("Mother", mother));
  const r2 = h("div", "lab-row"); r2.append(field("Sons", sons), field("Daughters", daughters), field("Full brothers", bro), field("Full sisters", sis), field("Maternal half-siblings", mat, "same mother, different father"));
  const r3 = h("div", "lab-row"); r3.append(field("Estate", estate, "any currency"), field("Debts and funeral costs", debts, "paid first"), field("Bequests", bequest, "at most one third of what is left after debts"));
  const cases = select([["", "A classical case…"], ["w,1,1,2,0,1,0,0,0", "Wife, mother, one son, two daughters"], ["h,1,0,0,1,1,0,0,0", "Husband, mother, father (first case of Umar)"], ["w,1,0,0,1,1,0,0,0", "Wife, mother, father (second case of Umar)"], ["w,1,0,2,1,1,0,0,0", "Wife, two daughters, father, mother (base 24 raised to 27)"], ["h,1,0,0,0,0,0,2,0", "Husband and two full sisters (base 6 raised to 7)"], ["n,1,0,1,0,1,0,0,0", "Mother and one daughter (the remainder returns)"], ["h,1,0,0,0,1,2,0,2", "Husband, mother, two maternal siblings, two full brothers (the shared case)"], ["n,1,0,1,0,0,0,1,0", "One daughter and one full sister"]]);
  const out = h("div");
  const draw = (): void => {
    wives.closest("label")!.hidden = spouse.value !== "wife";
    const inp: In = { spouse: spouse.value as In["spouse"], wives: +wives.value || 1, sons: +sons.value || 0, daughters: +daughters.value || 0, father: father.value === "1", mother: mother.value === "1", bro: +bro.value || 0, sis: +sis.value || 0, mat: +mat.value || 0 };
    const o = solve(inp);
    const gross = +estate.value || 0, afterDebts = Math.max(0, gross - (+debts.value || 0)), cap = afterDebts / 3, beq = Math.min(+bequest.value || 0, cap), net = afterDebts - beq;
    const money = (x: number): string => x.toLocaleString(undefined, { maximumFractionDigits: 2 });
    const pctOf = (s: Fr): number => (s[0] / s[1]) * 100;
    const live = o.rows.filter((r) => cmp(r.share, ZERO) > 0);
    const denom = o.raised ?? live.reduce((a, r) => lcm(a, r.share[1]), 1);
    const bar = live.map((r) => `<i style="flex:${pctOf(r.share)};background:${r.color}" title="${esc(r.who)}: ${show(r.share)}"><span>${esc(r.who)} ${pctOf(r.share).toFixed(1)}%</span></i>`).join("") + (cmp(o.left, ZERO) > 0 ? `<i class="fb-left" style="flex:${pctOf(o.left)}"><span>Unassigned ${pctOf(o.left).toFixed(1)}%</span></i>` : "");
    const rows = o.rows.map((r) => { const each = div(r.share, fr(r.n)); return `<tr class="${r.kind === "blocked" ? "fb-blocked" : ""}"><th scope="row"><i class="sw" style="background:${r.color}"></i>${esc(r.who)}${r.n > 1 ? ` <small>× ${r.n}</small>` : ""}</th><td><b>${r.kind === "blocked" ? "excluded" : show(r.share)}</b>${r.kind !== "blocked" && cmp(r.share, ZERO) > 0 ? `<small> = ${(r.share[0] * denom) / r.share[1]} of ${denom} parts</small>` : ""}</td><td>${r.kind === "blocked" || cmp(r.share, ZERO) === 0 ? "" : r.n > 1 ? `${show(each)} each` : ""}</td><td>${cmp(r.share, ZERO) > 0 ? money((net * r.share[0]) / r.share[1]) + (r.n > 1 ? `<small> (${money((net * each[0]) / each[1])} each)</small>` : "") : ""}</td><td>${esc(r.why)}</td></tr>`; }).join("");
    out.innerHTML = `<div class="fbar" role="img" aria-label="The estate divided among the heirs">${bar}</div>
<p><b>Base of the case</b> ${ar("أصل المسألة")}: ${o.base}${o.raised ? `, raised to ${o.raised} ${ar("عول")}` : ""}. <b>Net estate:</b> ${money(net)}${gross !== net ? ` <small>(${money(gross)} less debts ${money(gross - afterDebts)}${beq ? ` and bequests ${money(beq)}` : ""})</small>` : ""}.${(+bequest.value || 0) > cap + 1e-9 ? ` <b>The bequests exceed one third of the estate after debts; the excess takes effect only if the heirs consent, and it is left out here.</b>` : ""}</p>
<div class="table-wrap"><table class="ftable"><thead><tr><th>Heir</th><th>Share</th><th>Each</th><th>Amount</th><th>The rule</th></tr></thead><tbody>${rows}</tbody></table></div>
${o.notes.map((n) => `<p class="callout callout-careful">${esc(n)}</p>`).join("")}`;
  };
  for (const e of [spouse, wives, sons, daughters, bro, sis, mat, father, mother, estate, debts, bequest]) e.addEventListener("input", draw);
  cases.addEventListener("change", () => { if (!cases.value) return; const [s, w, so, d, f, m, b, si, ma] = cases.value.split(","); spouse.value = s === "h" ? "husband" : s === "w" ? "wife" : "none"; wives.value = w; sons.value = so; daughters.value = d; father.value = f; mother.value = m; bro.value = b; sis.value = si; mat.value = ma; draw(); });
  const reset = button("Clear the heirs", "btn btn-s"); reset.addEventListener("click", () => { spouse.value = "none"; for (const e of [sons, daughters, bro, sis, mat]) e.value = "0"; father.value = "0"; mother.value = "0"; cases.value = ""; draw(); });
  const r0 = h("div", "lab-row"); r0.append(field("Load a case from the books", cases), reset);
  el.append(h("h2", "", "Who survives the deceased?"), r0, r1, r2, h("h2", "", "The estate"), r3, h("h2", "", "The division"), out,
    h("details", "lab-note", `<summary>What this lab covers, and the order in which an estate is settled</summary><p>An estate is settled in this order: the costs of burial, then debts, then bequests up to one third of what remains, then the heirs. Only the last step is calculated here.</p><p>The lab covers the spouse, children, parents, full brothers and sisters, and maternal half-siblings. It does not cover grandparents, grandchildren, paternal half-siblings, more distant relatives, a missing heir, an unborn child, or heirs barred from inheriting. A grandfather together with brothers and sisters is a famous point of difference between the schools and is taught in the law courses.</p><p>The rules rest on Qur'an 4:11, 4:12 and 4:176 and on their reading by the jurists. National laws differ from one another and from the classical texts. For a real estate, consult a qualified jurist and the law of the country concerned.</p>`));
  draw();
}
