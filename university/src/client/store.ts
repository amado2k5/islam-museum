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

const DB = "oie", STORE = "kv", KEY = "state", LS = "oie-state", LSP = "oie-prefs", PENDING = "oie-pending";
const FALLBACK_PENDING = '{"recover":"oie-state"}';
const blank = (): State => ({ v: 1, prefs: {}, lessons: {}, cards: {}, notes: {}, resp: {}, plan: [], days: {} });
export let state: State = blank();
let db: IDBDatabase | null = null;
let timer = 0;
let revision = 0, committed = 0;
let flushing = false;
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

function pendingState(): State | null {
  try {
    let s = JSON.parse(localStorage.getItem(PENDING) || "null");
    if (s?.recover === LS) s = JSON.parse(localStorage.getItem(LS) || "null");
    const object = (x: unknown) => !!x && typeof x === "object" && !Array.isArray(x);
    return s?.v === 1 && [s.prefs, s.lessons, s.cards, s.notes, s.resp, s.days].every(object)
      && Array.isArray(s.plan) ? s : null;
  } catch { return null; }
}

/** A small synchronous recovery journal closes the gap between repaint and IDB commit.
 * Quiet typing remains batched; navigation journals its latest snapshot in pagehide. */
function journal(json: string): void {
  let previous: string | null = null;
  try {
    previous = localStorage.getItem(PENDING);
    localStorage.setItem(PENDING, json);
  } catch {
    // A failed overwrite must not leave an older journal masking a newer DB commit.
    try {
      const currentFallback = previous === FALLBACK_PENDING && localStorage.getItem(LS) === json;
      if (!currentFallback && previous !== null && localStorage.getItem(PENDING) === previous) localStorage.removeItem(PENDING);
    } catch { /* storage unavailable */ }
  }
  try { localStorage.setItem(LSP, JSON.stringify(state.prefs)); } catch { /* best effort prepaint preference */ }
}

export async function load(): Promise<State> {
  db = await openDb();
  const stored = await idbGet();
  const pending = pendingState();
  let s = pending || stored;
  if (!s) { try { s = JSON.parse(localStorage.getItem(LS) || "null"); } catch { s = null; } }
  state = normalise(s);
  if (!pending) { try { const p = JSON.parse(localStorage.getItem(LSP) || "{}"); state.prefs = { ...p, ...state.prefs }; } catch { /* no prefs */ } }
  if (pending) { revision++; schedule(); }
  return state;
}

function put(snapshot: State): Promise<boolean> {
  return new Promise((resolve) => {
    if (!db) return resolve(false);
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.oncomplete = () => resolve(true);
      tx.onabort = tx.onerror = () => resolve(false);
      tx.objectStore(STORE).put(snapshot, KEY);
    } catch { resolve(false); }
  });
}
function schedule(): void {
  if (!timer) timer = setTimeout(() => { void flush(); }, 250) as unknown as number;
}
async function flush(): Promise<void> {
  timer = 0;
  if (flushing || revision === committed) return;
  const at = revision, json = JSON.stringify(state), snapshot = JSON.parse(json) as State;
  let previousFallback: string | null = null;
  try { previousFallback = localStorage.getItem(LS); } catch { /* optional fallback */ }
  journal(json);
  flushing = true;
  const success = await put(snapshot);
  flushing = false;
  if (success) {
    committed = at;
    // Do not erase a newer revision or another tab's recovery copy.
    if (revision === at) {
      try {
        const pending = localStorage.getItem(PENDING);
        const own = pending === null || pending === json || (pending === FALLBACK_PENDING && localStorage.getItem(LS) === json);
        if (own && previousFallback !== null && localStorage.getItem(LS) === previousFallback && previousFallback !== json) {
          try { localStorage.setItem(LS, json); }
          catch {
            // An obsolete fallback must not resurrect progress during a later
            // DB outage. If removal also fails, retain this recovery journal.
            if (localStorage.getItem(LS) === previousFallback) localStorage.removeItem(LS);
          }
        }
        if (pending === json || (pending === FALLBACK_PENDING && localStorage.getItem(LS) === json)) localStorage.removeItem(PENDING);
      } catch { /* optional cleanup */ }
    }
  } else {
    if (revision === at) {
      try {
        localStorage.setItem(LS, json);
        // A small marker can fit when quota allows one complete copy but not two.
        // Never replace a newer full journal written by another tab.
        if (localStorage.getItem(PENDING) === null) localStorage.setItem(PENDING, FALLBACK_PENDING);
      } catch { /* storage may be full */ }
    }
    // Retain the journal: an older IDB value must not override this fallback on reload.
  }
  if (revision !== at) schedule();
}
/** Record a change. Saving is batched; listeners repaint at once. */
export function save(quiet = false): void {
  revision++;
  if (!quiet) journal(JSON.stringify(state));
  schedule();
  if (!quiet) for (const f of listeners) f();
}
export function onChange(f: () => void): void { listeners.add(f); }
function leaving(): void {
  if (revision === committed) return;
  journal(JSON.stringify(state));
  if (timer) clearTimeout(timer);
  void flush();
}
if (typeof addEventListener === "function") addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") leaving(); });
if (typeof addEventListener === "function") addEventListener("pagehide", leaving);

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
