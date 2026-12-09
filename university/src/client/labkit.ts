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
