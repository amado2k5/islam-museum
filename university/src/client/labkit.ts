// Small shared pieces for the labs: element building, tabs, saved work, exact fractions.
import { state, save } from "./store";

export const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", html = ""): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
export const esc = (s: string): string => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const ar = (s: string): string => `<span class="ar" lang="ar" dir="rtl">${s}</span>`;

/** A labelled control. */
export function field(label: string, control: HTMLElement, hint = ""): HTMLLabelElement {
  const l = h("label", "lab-f"); l.append(h("span", "lab-fl", label), control); if (hint) l.append(h("small", "", hint)); return l;
}
export function num(value: number, min: number, max: number, step = 1): HTMLInputElement { const i = h("input"); i.type = "number"; i.value = String(value); i.min = String(min); i.max = String(max); i.step = String(step); return i; }
export function select(options: [string, string][], value = ""): HTMLSelectElement { const s = h("select"); for (const [v, t] of options) s.append(new Option(t, v)); if (value) s.value = value; return s; }
export function button(text: string, cls = "btn"): HTMLButtonElement { const b = h("button", cls, text); b.type = "button"; return b; }

/** Tabs inside a lab. Returns the panes in order. */
export function tabs(root: HTMLElement, names: string[]): HTMLElement[] {
  const bar = h("div", "lab-tabs"); bar.setAttribute("role", "tablist");
  const panes = names.map(() => h("div", "lab-pane"));
  names.forEach((n, i) => { const b = button(n, ""); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(i === 0)); panes[i].hidden = i !== 0; b.addEventListener("click", () => { [...bar.children].forEach((x, k) => x.setAttribute("aria-selected", String(k === i))); panes.forEach((p, k) => (p.hidden = k !== i)); }); bar.append(b); });
  root.append(bar, ...panes);
  return panes;
}

/** Work the learner does in a lab is kept with the rest of the record, on this device. */
export function saved<T>(id: string, fallback: T): { get(): T; set(v: T): void } {
  const key = "lab:" + id;
  return {
    get() { try { return state.notes[key] ? (JSON.parse(state.notes[key]) as T) : fallback; } catch { return fallback; } },
    set(v) { state.notes[key] = JSON.stringify(v); save(true); },
  };
}
export function download(name: string, text: string): void {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---- exact fractions
export type Fr = [number, number];
const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;
export const fr = (n: number, d = 1): Fr => { const g = gcd(n, d); return d < 0 ? [-n / g, -d / g] : [n / g, d / g]; };
export const add = (a: Fr, b: Fr): Fr => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const sub = (a: Fr, b: Fr): Fr => fr(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
export const mul = (a: Fr, b: Fr): Fr => fr(a[0] * b[0], a[1] * b[1]);
export const div = (a: Fr, b: Fr): Fr => fr(a[0] * b[1], a[1] * b[0]);
export const cmp = (a: Fr, b: Fr): number => a[0] * b[1] - b[0] * a[1];
export const show = (a: Fr): string => (a[1] === 1 ? String(a[0]) : `${a[0]}/${a[1]}`);

// ---- workspaces: labs where the learner keeps several pieces of their own work
export const uid = (): string => Math.random().toString(36).slice(2, 9);
export function text(value: string, placeholder = ""): HTMLInputElement { const i = h("input"); i.type = "text"; i.value = value; i.placeholder = placeholder; return i; }
export function area(value: string, rows = 3, placeholder = ""): HTMLTextAreaElement { const a = h("textarea"); a.rows = rows; a.value = value; a.placeholder = placeholder; a.dir = "auto"; return a; }
/** About how many Hijri years a Gregorian year falls in, for orientation only. */
export const ahOf = (ce: number): number => Math.round((ce - 622) * 33 / 32);

export interface Doc { id: string; title: string }
export interface Shelf<T extends Doc> { docs(): T[]; cur(): T; open(id: string): void; add(d: T): void; remove(): void; keep(): void }
/** A shelf of saved pieces of work. It always holds at least one: the worked example. */
export function shelf<T extends Doc>(id: string, sample: () => T): Shelf<T> {
  const st = saved<{ cur: string; docs: T[] }>(id, { cur: "", docs: [] });
  let s = st.get();
  if (!s.docs || !s.docs.length) { const d = sample(); s = { cur: d.id, docs: [d] }; }
  return {
    docs: () => s.docs,
    cur: () => s.docs.find((d) => d.id === s.cur) || s.docs[0],
    open(i) { s.cur = i; st.set(s); },
    add(d) { s.docs.push(d); s.cur = d.id; st.set(s); },
    remove() { s.docs = s.docs.filter((d) => d.id !== s.cur); if (!s.docs.length) s.docs.push(sample()); s.cur = s.docs[0].id; st.set(s); },
    keep() { st.set(s); },
  };
}
/** The bar above a workspace: choose a piece of work, start a new one, delete, download as text. */
export function shelfBar<T extends Doc>(sh: Shelf<T>, o: { blank: () => T; sample: () => T; report: (d: T) => string; redraw: () => void; noun: string }): HTMLElement {
  const bar = h("div", "ws-bar");
  const pick = select(sh.docs().map((d) => [d.id, d.title || "Untitled"] as [string, string]), sh.cur().id);
  pick.setAttribute("aria-label", "Your saved " + o.noun + "s");
  pick.addEventListener("change", () => { sh.open(pick.value); o.redraw(); });
  const fresh = button("New " + o.noun, "btn btn-s btn-primary"); fresh.addEventListener("click", () => { sh.add(o.blank()); o.redraw(); });
  const ex = button("Worked example", "btn btn-s"); ex.addEventListener("click", () => { sh.add(o.sample()); o.redraw(); });
  const dl = button("Download as text", "btn btn-s"); dl.addEventListener("click", () => download((sh.cur().title || o.noun).replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 60) + ".txt", o.report(sh.cur())));
  const del = button("Delete", "btn btn-s btn-danger"); let armed = false;
  del.addEventListener("click", () => { if (!armed) { armed = true; del.textContent = "Delete this one? Press again"; setTimeout(() => { armed = false; del.textContent = "Delete"; }, 4000); return; } sh.remove(); o.redraw(); });
  const note = h("small", "ws-note", "Saved on this device only.");
  bar.append(pick, fresh, ex, dl, del, note);
  return bar;
}
/** Bind a control to a property and save on every change. `after` runs when the value should redraw something. */
export function bind<T extends object, K extends keyof T>(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, obj: T, key: K, keep: () => void, after?: () => void): typeof el {
  el.addEventListener("input", () => { const v = el.value; (obj as Record<string, unknown>)[key as string] = (el as HTMLInputElement).type === "number" ? (v === "" ? null : Number(v)) : v; keep(); });
  if (after) el.addEventListener("change", after);
  return el;
}
