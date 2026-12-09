// The eight exercise engines. Each one turns the data the build left in the page into a small interactive
// widget made of ordinary form controls, so that it works with a keyboard and a screen reader.
import { state, save } from "./store";
import { t, $, $$ } from "./model";

interface Opt { h: string; ok: boolean; why: string }
interface Ex {
  id: string; type: string; prompt: string; explain: string;
  multiple?: boolean; options?: Opt[];
  pairs?: { l: string; r: string }[];
  items?: any[];
  parts?: (string | { a: string[] })[]; bank?: string[] | null;
  answer?: string; tol?: number; unit?: string; steps?: string[];
  cats?: string[]; labels?: string[]; segs?: { h: string; l: number }[]; rtl?: boolean;
  min?: number; rubric?: string[]; model?: string;
}
interface Widget { el: HTMLElement; check(reveal: boolean): { ok: boolean; partial?: boolean }; reset(): void; extra?: () => HTMLElement | null; ready?: () => boolean }

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", html = ""): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const shuffle = <X>(a: X[]): X[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const norm = (s: string): string => s.toLowerCase().normalize("NFKD").replace(/[̀-ًͯ-ْٰـ]/g, "").replace(/[’'`ʿʾ".,;:!?()\-\s]+/g, " ").trim();
const PAIR = ["#1f5f99", "#b4532a", "#6b4e9b", "#2c7f86", "#a03d5f", "#8a6d1d", "#4d5a6a", "#0f6b58"];

function choice(d: Ex): Widget {
  const el = h("div", "ex-opts");
  const order = shuffle(d.options!.map((_, i) => i));
  const rows = order.map((i) => {
    const o = d.options![i];
    const lab = h("label", "ex-opt");
    const inp = h("input"); inp.type = d.multiple ? "checkbox" : "radio"; inp.name = "ex-" + d.id;
    const body = h("span", "", o.h);
    const why = h("span", "why", o.why); why.hidden = true;
    body.append(why); lab.append(inp, body); el.append(lab);
    inp.addEventListener("change", () => rows.forEach((r) => r.lab.classList.toggle("sel", r.inp.checked)));
    return { o, lab, inp, why };
  });
  return {
    el,
    ready: () => rows.some((r) => r.inp.checked),
    check(reveal) {
      let ok = true, any = false;
      for (const r of rows) {
        r.lab.classList.remove("right", "wrong");
        if (r.inp.checked && r.o.ok) { r.lab.classList.add("right"); any = true; }
        else if (r.inp.checked && !r.o.ok) { r.lab.classList.add("wrong"); r.why.hidden = !r.o.why; ok = false; }
        else if (!r.inp.checked && r.o.ok) { ok = false; if (reveal) r.lab.classList.add("right"); }
      }
      return { ok, partial: !ok && any };
    },
    reset() { for (const r of rows) { r.inp.checked = false; r.lab.classList.remove("sel", "right", "wrong"); r.why.hidden = true; } },
  };
}

function match(d: Ex): Widget {
  const el = h("div", "ex-match");
  const left = h("div", "col"), right = h("div", "col");
  const n = d.pairs!.length;
  const rOrder = shuffle(d.pairs!.map((_, i) => i));
  const pick: (number | null)[] = Array(n).fill(null); // left i -> right index
  let sel: number | null = null;
  const lb = d.pairs!.map((p, i) => { const b = h("button", "", `<span class="pn" hidden></span>${p.l}`); b.type = "button"; b.addEventListener("click", () => { sel = sel === i ? null : i; draw(); }); left.append(b); return b; });
  const rb = rOrder.map((ri) => { const b = h("button", "", `<span class="pn" hidden></span>${d.pairs![ri].r}`); b.type = "button"; b.addEventListener("click", () => { if (sel === null) { const owner = pick.indexOf(ri); if (owner >= 0) { pick[owner] = null; draw(); } return; } for (let k = 0; k < n; k++) if (pick[k] === ri) pick[k] = null; pick[sel] = ri; sel = pick.findIndex((x, k) => x === null && k > sel!); if (sel < 0) sel = pick.findIndex((x) => x === null); if (sel < 0) sel = null; draw(); }); right.append(b); return { b, ri }; });
  function draw(): void {
    lb.forEach((b, i) => { b.classList.toggle("sel", sel === i); b.classList.toggle("paired", pick[i] !== null); b.style.setProperty("--pc", PAIR[i % PAIR.length]); const pn = $(".pn", b)!; pn.hidden = pick[i] === null; pn.textContent = String(i + 1); b.classList.remove("right", "wrong"); });
    rb.forEach(({ b, ri }) => { const owner = pick.indexOf(ri); b.classList.toggle("paired", owner >= 0); b.style.setProperty("--pc", PAIR[Math.max(0, owner) % PAIR.length]); const pn = $(".pn", b)!; pn.hidden = owner < 0; pn.textContent = String(owner + 1); b.classList.remove("right", "wrong"); });
  }
  el.append(left, right); draw();
  const hint = h("p", "ex-hint", t("js.matchHint"));
  const wrap = h("div"); wrap.append(hint, el);
  return {
    el: wrap,
    ready: () => pick.every((x) => x !== null),
    check() { let good = 0; lb.forEach((b, i) => { const ok = pick[i] === i; if (ok) good++; b.classList.add(ok ? "right" : "wrong"); const r = rb.find((x) => x.ri === pick[i]); r?.b.classList.add(ok ? "right" : "wrong"); }); return { ok: good === n, partial: good > 0 && good < n }; },
    reset() { pick.fill(null); sel = null; draw(); },
  };
}

function order(d: Ex): Widget {
  const el = h("ol", "ex-order");
  const n = d.items!.length;
  let cur = shuffle(d.items!.map((_, i) => i));
  if (cur.every((x, i) => x === i)) cur.reverse();
  function draw(marks?: boolean[]): void {
    el.innerHTML = "";
    cur.forEach((idx, pos) => {
      const li = h("li"); if (marks) li.classList.add(marks[pos] ? "right" : "wrong");
      const up = h("button", "mv", "↑"); up.type = "button"; up.setAttribute("aria-label", t("js.up")); up.disabled = pos === 0;
      const dn = h("button", "mv", "↓"); dn.type = "button"; dn.setAttribute("aria-label", t("js.down")); dn.disabled = pos === n - 1;
      up.addEventListener("click", () => { [cur[pos - 1], cur[pos]] = [cur[pos], cur[pos - 1]]; draw(); ($$(".mv", el)[Math.max(0, (pos - 1) * 2)] as HTMLElement)?.focus(); });
      dn.addEventListener("click", () => { [cur[pos + 1], cur[pos]] = [cur[pos], cur[pos + 1]]; draw(); ($$(".mv", el)[(pos + 1) * 2 + 1] as HTMLElement)?.focus(); });
      li.append(up, dn, h("span", "", d.items![idx]));
      el.append(li);
    });
  }
  draw();
  const wrap = h("div"); wrap.append(h("p", "ex-hint", t("js.drag")), el);
  return { el: wrap, check() { const marks = cur.map((x, i) => x === i); draw(marks); const good = marks.filter(Boolean).length; return { ok: good === n, partial: good > 0 && good < n }; }, reset() { cur = shuffle(cur); if (cur.every((x, i) => x === i)) cur.reverse(); draw(); } };
}

function cloze(d: Ex): Widget {
  const el = h("p", "ex-cloze");
  const fields: { inp: HTMLInputElement | HTMLSelectElement; a: string[] }[] = [];
  const bank = d.bank ? shuffle(d.bank) : null;
  for (const p of d.parts!) {
    if (typeof p === "string") { el.append(h("span", "", p)); continue; }
    let inp: HTMLInputElement | HTMLSelectElement;
    if (bank) { inp = h("select"); inp.append(new Option("…", "")); for (const w of bank) inp.append(new Option(w, w)); }
    else { inp = h("input"); inp.type = "text"; inp.placeholder = t("js.typeHere"); inp.autocapitalize = "off"; inp.spellcheck = false; inp.size = Math.max(8, p.a[0].length + 2); }
    inp.setAttribute("aria-label", t("js.yourAnswer"));
    fields.push({ inp, a: p.a }); el.append(" ", inp, " ");
  }
  return {
    el,
    ready: () => fields.every((f) => f.inp.value.trim() !== ""),
    check(reveal) { let good = 0; for (const f of fields) { const ok = f.a.some((x) => norm(x) === norm(f.inp.value)); f.inp.classList.remove("right", "wrong"); f.inp.classList.add(ok ? "right" : "wrong"); if (ok) good++; else if (reveal) f.inp.title = f.a[0]; } return { ok: good === fields.length, partial: good > 0 && good < fields.length }; },
    reset() { for (const f of fields) { f.inp.value = ""; f.inp.classList.remove("right", "wrong"); } },
    extra: () => h("p", "", `<b>${t("js.answer")}:</b> ` + d.parts!.map((p) => (typeof p === "string" ? p : `<strong>${p.a[0]}</strong>`)).join("")),
  };
}

function frac(s: string): [number, number] | null {
  const m = /^\s*(-?\d+)\s*\/\s*(\d+)\s*$/.exec(s);
  if (m && +m[2] !== 0) return [+m[1], +m[2]];
  const v = Number(s.replace(",", ".").replace(/\s/g, ""));
  return s.trim() !== "" && Number.isFinite(v) ? [v, 1] : null;
}
function numeric(d: Ex): Widget {
  const el = h("div", "ex-num");
  const inp = h("input"); inp.type = "text"; inp.inputMode = "text"; inp.placeholder = t("js.typeHere"); inp.setAttribute("aria-label", t("js.yourAnswer"));
  el.append(inp); if (d.unit) el.append(h("span", "", d.unit));
  return {
    el,
    ready: () => inp.value.trim() !== "",
    check() { const a = frac(d.answer!), b = frac(inp.value); const ok = !!a && !!b && Math.abs(a[0] * b[1] - b[0] * a[1]) <= (d.tol || 0) * Math.abs(a[1] * b[1]) + 1e-9 * Math.abs(a[1] * b[1]); inp.classList.remove("right", "wrong"); inp.classList.add(ok ? "right" : "wrong"); return { ok }; },
    reset() { inp.value = ""; inp.classList.remove("right", "wrong"); },
    extra: () => { const w = h("div"); w.append(h("p", "", `<b>${t("js.answer")}:</b> ${d.answer}${d.unit ? " " + d.unit : ""}`)); if (d.steps?.length) { w.append(h("p", "", `<b>${t("js.steps")}</b>`)); const ol = h("ol"); for (const s of d.steps) ol.append(h("li", "", s)); w.append(ol); } return w; },
  };
}

function classify(d: Ex): Widget {
  const el = h("div", "ex-rows");
  const rows = shuffle(d.items!.map((it: { h: string; c: number; why: string }) => it)).map((it) => {
    const row = h("div", "ex-row"); const seg = h("span", "segctl"); seg.setAttribute("role", "group");
    let val = -1;
    const btns = d.cats!.map((c, i) => { const b = h("button", "", c); b.type = "button"; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", () => { val = i; btns.forEach((x, k) => x.setAttribute("aria-pressed", String(k === i))); row.classList.remove("right", "wrong"); }); seg.append(b); return b; });
    const why = h("span", "why", it.why); why.hidden = true;
    row.append(h("span", "", it.h), seg, why); el.append(row);
    return { it, row, why, get: () => val, clear: () => { val = -1; btns.forEach((x) => x.setAttribute("aria-pressed", "false")); } };
  });
  const wrap = h("div"); wrap.append(h("p", "ex-hint", t("js.classifyHint")), el);
  return {
    el: wrap,
    ready: () => rows.every((r) => r.get() >= 0),
    check(reveal) { let good = 0; for (const r of rows) { const ok = r.get() === r.it.c; r.row.classList.remove("right", "wrong"); r.row.classList.add(ok ? "right" : "wrong"); r.why.hidden = !(r.it.why && (ok || reveal)); if (!ok && reveal && r.it.why) r.why.innerHTML = `<b>${d.cats![r.it.c]}.</b> ${r.it.why}`; if (ok) good++; } return { ok: good === rows.length, partial: good > 0 && good < rows.length }; },
    reset() { for (const r of rows) { r.clear(); r.row.classList.remove("right", "wrong"); r.why.hidden = true; } },
  };
}

function label(d: Ex): Widget {
  const el = h("div", "ex-label"); if (d.rtl) el.dir = "rtl";
  const opts = shuffle(d.labels!.map((l, i) => [l, i] as [string, number]));
  const segs = d.segs!.map((s) => {
    const box = h("div", "lseg"); const sel = h("select"); sel.setAttribute("aria-label", t("js.choose"));
    sel.append(new Option("…", ""));
    for (const [l, i] of opts) { const o = new Option("", String(i)); o.innerHTML = l.replace(/<[^>]+>/g, ""); sel.append(o); }
    sel.addEventListener("change", () => box.classList.remove("right", "wrong"));
    box.append(h("span", "", s.h), sel); el.append(box);
    return { s, box, sel };
  });
  const wrap = h("div"); wrap.append(h("p", "ex-hint", t("js.labelHint")), el);
  return {
    el: wrap,
    ready: () => segs.every((x) => x.sel.value !== ""),
    check() { let good = 0; for (const x of segs) { const ok = x.sel.value === String(x.s.l); x.box.classList.remove("right", "wrong"); x.box.classList.add(ok ? "right" : "wrong"); if (ok) good++; } return { ok: good === segs.length, partial: good > 0 && good < segs.length }; },
    reset() { for (const x of segs) { x.sel.value = ""; x.box.classList.remove("right", "wrong"); } },
    extra: () => { const ul = h("ul"); for (const s of d.segs!) ul.append(h("li", "", `${s.h} → <strong>${d.labels![s.l]}</strong>`)); return ul; },
  };
}

const wordCount = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;

/** Make every exercise on the page live. `changed` is called whenever an answer is recorded. */
export function hydrateExercises(lessonKey: string, changed: () => void): void {
  const rec = (state.lessons[lessonKey] ??= {});
  rec.ex ??= {};
  for (const sec of $$<HTMLElement>(".ex[data-ex]")) {
    let d: Ex;
    try { d = JSON.parse($("script", sec)!.textContent || ""); } catch { continue; }
    $(".ex-static", sec)?.remove();
    const live = h("div", "ex-live");
    const actions = h("div", "ex-actions");
    const verdict = h("span", "ex-verdict"); verdict.setAttribute("role", "status");
    const explain = h("div", "ex-explain"); explain.hidden = true;
    const prior = rec.ex![d.id];
    const record = (ok: boolean): void => { const p = rec.ex![d.id]; rec.ex![d.id] = [ok || p?.[0] ? 1 : 0, (p?.[1] || 0) + 1]; save(); changed(); };

    if (d.type === "respond") {
      const key = `${lessonKey}#${d.id}`;
      const saved = state.resp[key];
      const box = h("div", "ex-respond");
      const ta = h("textarea"); ta.value = saved?.t || ""; ta.setAttribute("aria-label", t("js.yourAnswer"));
      const wc = h("span", "ex-wc");
      const cmp = h("button", "btn btn-primary", t("js.compare")); cmp.type = "button";
      const after = h("div"); after.hidden = true;
      const ticks: HTMLInputElement[] = [];
      const ul = h("ul", "ex-rubric");
      d.rubric!.forEach((r, i) => { const lab = h("label"); const cb = h("input"); cb.type = "checkbox"; cb.checked = !!saved?.c?.includes(i); ticks.push(cb); lab.append(cb, h("span", "", r)); const li = h("li"); li.append(lab); ul.append(li); cb.addEventListener("change", done); });
      after.append(h("p", "", `<b>${t("js.selfCheck")}</b>`), ul, h("p", "", `<b>${t("js.model")}</b>`), h("div", "ex-model", d.model!));
      const upd = (): void => { const n = wordCount(ta.value); wc.textContent = `${n} / ${d.min} ${t("js.words")}`; cmp.disabled = n < d.min!; };
      function done(): void { const c = ticks.map((x, i) => (x.checked ? i : -1)).filter((i) => i >= 0); state.resp[key] = { t: ta.value, c }; const ok = c.length >= Math.ceil(d.rubric!.length * 0.6); sec.classList.toggle("ok", ok); record(ok); }
      ta.addEventListener("input", () => { upd(); state.resp[key] = { t: ta.value, c: state.resp[key]?.c || [] }; save(true); });
      cmp.addEventListener("click", () => { after.hidden = false; if (!rec.ex![d.id]) record(false); });
      box.append(h("p", "ex-hint", ""), ta); actions.append(cmp, wc); live.append(box, actions, after);
      upd(); if (saved?.c?.length) { after.hidden = false; sec.classList.toggle("ok", !!prior?.[0]); }
      sec.append(live);
      continue;
    }

    const make: Record<string, (d: Ex) => Widget> = { choice, match, order, cloze, numeric, classify, label };
    const w = make[d.type]?.(d);
    if (!w) continue;
    const check = h("button", "btn btn-primary", t("js.check")); check.type = "button";
    const retry = h("button", "btn", t("js.retry")); retry.type = "button"; retry.hidden = true;
    let tries = 0;
    check.addEventListener("click", () => {
      if (w.ready && !w.ready()) { verdict.textContent = "…"; return; }
      tries++;
      const reveal = tries >= 2;
      const r = w.check(reveal);
      sec.classList.toggle("ok", r.ok); sec.classList.toggle("no", !r.ok);
      verdict.textContent = r.ok ? t("js.correct") : r.partial ? t("js.partly") : t("js.notQuite");
      if (r.ok || reveal) { explain.innerHTML = ""; const x = !r.ok && w.extra ? w.extra() : d.type === "numeric" && w.extra ? w.extra() : null; if (x) explain.append(x); if (d.explain) explain.append(h("p", "", d.explain)); explain.hidden = false; }
      retry.hidden = r.ok; check.hidden = true;
      record(r.ok);
    });
    retry.addEventListener("click", () => { w.reset(); sec.classList.remove("ok", "no"); verdict.textContent = ""; explain.hidden = true; retry.hidden = true; check.hidden = false; });
    actions.append(check, retry, verdict);
    live.append(w.el, actions, explain);
    sec.append(live);
    if (prior?.[0]) { sec.classList.add("ok"); verdict.textContent = t("js.correct"); }
  }
}

export function exerciseTally(lessonKey: string, ids: string[]): { done: number; right: number; total: number } {
  const ex = state.lessons[lessonKey]?.ex || {};
  return { done: ids.filter((i) => ex[i]).length, right: ids.filter((i) => ex[i]?.[0]).length, total: ids.length };
}
