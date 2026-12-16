// Optional memory (decision D8). Three states:
//   none     nothing is written anywhere; the default
//   session  kept in this tab only and gone when it closes ("Use without saving")
//   local    kept in this browser until cleared ("Remember on this browser")
// What is kept: place, finished lesson ids, a compact state per outcome, review days, settings.
// Never kept: answers, anything typed, a time finer than a day, any identifier. Never sent.
const KEY = "school.v1";
const fresh = () => ({ v: 1, at: null, seen: {}, done: {}, out: {}, due: {}, checks: {}, set: {} });

let mode = "none";
let blocked = false;
let state = fresh();
const listeners = new Set();

function read(area) {
  try { const raw = area.getItem(KEY); const s = raw ? JSON.parse(raw) : null; return s && s.v === 1 ? s : null; } catch { return null; }
}

export function init() {
  let local = null, ses = null;
  try { void localStorage.length; local = read(localStorage); ses = read(sessionStorage); } catch { blocked = true; }
  if (local && local.keep) { mode = "local"; state = { ...fresh(), ...local }; }
  else if (ses) { mode = "session"; state = { ...fresh(), ...ses, ui: local?.ui }; }
  else if (local) state = { ...fresh(), ui: local.ui, set: local.set ?? {} }; // a remembered menu language only
  return state;
}

function persist() {
  try {
    if (mode === "local") localStorage.setItem(KEY, JSON.stringify({ ...state, keep: true }));
    else if (mode === "session") sessionStorage.setItem(KEY, JSON.stringify({ ...state, ui: undefined }));
  } catch { blocked = true; }
  for (const fn of listeners) fn(state, mode);
}

export const get = () => state;
export const getMode = () => mode;
/** True once the browser has refused a read or a write. Nothing is written to find out. */
export const isBlocked = () => blocked;
export const onChange = (fn) => { listeners.add(fn); };

/**
 * Change the record. With no memory chosen it lives in this page only and is written nowhere;
 * if the learner then chooses to remember, what this page already holds is kept.
 */
export function update(fn) { fn(state); persist(); return state; }

export function setMode(next) {
  if (!["local", "session"].includes(next)) return mode;
  try {
    const ui = read(localStorage)?.ui;
    if (next === "local") { sessionStorage.removeItem(KEY); mode = "local"; }
    else { localStorage.removeItem(KEY); if (ui) localStorage.setItem(KEY, JSON.stringify({ v: 1, ui })); mode = "session"; }
  } catch { blocked = true; }
  persist();
  if (blocked) mode = "none";
  return mode;
}

/** Remember the menu language alone. It does not turn on progress. */
export function rememberUi(loc) {
  state.ui = loc || undefined;
  try {
    if (mode === "local") return persist();
    const cur = read(localStorage) ?? { v: 1 };
    if (loc) localStorage.setItem(KEY, JSON.stringify({ ...cur, v: 1, ui: loc }));
    else { delete cur.ui; if (Object.keys(cur).length > 1) localStorage.setItem(KEY, JSON.stringify(cur)); else localStorage.removeItem(KEY); }
  } catch { blocked = true; }
}
export const rememberedUi = () => { try { return read(localStorage)?.ui || ""; } catch { return ""; } };

/** "Clear this browser": the record, every cache the school made, and its offline worker. */
export async function clearAll() {
  try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch { /* blocked */ }
  mode = "none"; state = fresh();
  try { if (self.caches) for (const k of await caches.keys()) if (k.startsWith("school-")) await caches.delete(k); } catch { /* no caches */ }
  try { if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch { /* none */ }
  for (const fn of listeners) fn(state, mode);
}
