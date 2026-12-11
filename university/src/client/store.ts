// The learner's record. It lives in this browser only (IndexedDB, with localStorage as a fallback) and is
// never sent anywhere. Export and import are plain JSON files.

export interface LessonRec { o?: string; d?: string; t?: string; ex?: Record<string, [number, number]>; s?: number }
export interface CardRec { b: number; due: string; n: number; l: number }
export interface Prefs { theme?: string; size?: number; lang?: string; track?: string; pace?: number; left?: boolean; right?: boolean; fit?: boolean; panel?: boolean }
export interface State {
  v: 1;
  prefs: Prefs;
  lessons: Record<string, LessonRec>; // key "ISL101/01-01"
  cards: Record<string, CardRec>; // key "ISL101/01-01#3"
  notes: Record<string, string>;
  resp: Record<string, { t: string; c: number[] }>; // written answers, key "ISL101/01-01#q6"
  plan: string[];
  days: Record<string, number>; // seconds studied per day
  last?: string; // last lesson opened
}

const DB = "oie", STORE = "kv", KEY = "state", LS = "oie-state", LSP = "oie-prefs";
const blank = (): State => ({ v: 1, prefs: {}, lessons: {}, cards: {}, notes: {}, resp: {}, plan: [], days: {} });
export let state: State = blank();
let db: IDBDatabase | null = null;
let timer = 0;
const listeners = new Set<() => void>();

export const today = (d = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (iso: string, n: number): string => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return today(d); };

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((res) => {
    try {
      const rq = indexedDB.open(DB, 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore(STORE);
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => res(null);
      rq.onblocked = () => res(null);
    } catch { res(null); }
  });
}
function idbGet(): Promise<State | null> {
  return new Promise((res) => {
    if (!db) return res(null);
    try { const rq = db.transaction(STORE).objectStore(STORE).get(KEY); rq.onsuccess = () => res((rq.result as State) || null); rq.onerror = () => res(null); } catch { res(null); }
  });
}
function normalise(s: Partial<State> | null): State {
  const b = blank();
  if (!s || typeof s !== "object" || s.v !== 1) return b;
  return { ...b, ...s, prefs: { ...(s.prefs || {}) }, lessons: s.lessons || {}, cards: s.cards || {}, notes: s.notes || {}, resp: s.resp || {}, plan: Array.isArray(s.plan) ? s.plan : [], days: s.days || {} };
}

export async function load(): Promise<State> {
  db = await openDb();
  let s = await idbGet();
  if (!s) { try { s = JSON.parse(localStorage.getItem(LS) || "null"); } catch { s = null; } }
  state = normalise(s);
  try { const p = JSON.parse(localStorage.getItem(LSP) || "{}"); state.prefs = { ...p, ...state.prefs }; } catch { /* no prefs */ }
  return state;
}

function flush(): void {
  timer = 0;
  try { localStorage.setItem(LSP, JSON.stringify(state.prefs)); } catch { /* storage may be closed */ }
  if (db) { try { db.transaction(STORE, "readwrite").objectStore(STORE).put(state, KEY); return; } catch { /* fall through */ } }
  try { localStorage.setItem(LS, JSON.stringify(state)); } catch { /* storage may be full */ }
}
/** Record a change. Saving is batched; listeners repaint at once. */
export function save(quiet = false): void {
  if (!timer) timer = setTimeout(flush, 250) as unknown as number;
  if (!quiet) for (const f of listeners) f();
}
export function onChange(f: () => void): void { listeners.add(f); }
if (typeof addEventListener === "function") addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && timer) { clearTimeout(timer); flush(); } });
if (typeof addEventListener === "function") addEventListener("pagehide", () => { if (timer) { clearTimeout(timer); flush(); } });

export function exportData(): void {
  const blob = new Blob([JSON.stringify({ app: "open-islamic-education", exported: new Date().toISOString(), state }, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `open-islamic-education-${today()}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export async function importData(file: File): Promise<boolean> {
  try {
    const d = JSON.parse(await file.text());
    if (d?.app !== "open-islamic-education" || d?.state?.v !== 1) return false;
    const inc = normalise(d.state);
    // Merge, keeping the more advanced record of each lesson and card.
    for (const [k, r] of Object.entries(inc.lessons)) { const cur = state.lessons[k]; if (!cur || (r.d && !cur.d) || Object.keys(r.ex || {}).length > Object.keys(cur.ex || {}).length) state.lessons[k] = r; }
    for (const [k, c] of Object.entries(inc.cards)) { const cur = state.cards[k]; if (!cur || c.n > cur.n) state.cards[k] = c; }
    for (const [k, n] of Object.entries(inc.notes)) if (!state.notes[k] || n.length > state.notes[k].length) state.notes[k] = n;
    for (const [k, r] of Object.entries(inc.resp)) if (!state.resp[k]) state.resp[k] = r;
    for (const [k, n] of Object.entries(inc.days)) state.days[k] = Math.max(state.days[k] || 0, n);
    state.plan = [...new Set([...state.plan, ...inc.plan])];
    state.prefs = { ...inc.prefs, ...state.prefs };
    save();
    return true;
  } catch { return false; }
}
export function resetAll(): void {
  const prefs = { theme: state.prefs.theme, size: state.prefs.size, lang: state.prefs.lang };
  state = { ...blank(), prefs };
  try { localStorage.removeItem(LS); } catch { /* nothing to remove */ }
  save();
}
