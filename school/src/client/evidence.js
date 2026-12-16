// What the school is willing to say about learning, and when a review is offered again.
// Pure functions: the browser and the tests share them. Nothing here stores or sends anything.
//
// Progress words are kept apart on purpose (plan section 9):
//   practice   only answers given with a hint or after looking at the answer
//   explain    one answer given unaided
//   apply      two unaided answers in different situations, at least one of them an application
//   later      a further unaided answer seven or more days after the first
export const INTERVALS = [1, 3, 7, 14, 30];
export const today = (now = Date.now()) => Math.floor(now / 86400000);

/**
 * Add one attempt to an outcome's compact record.
 * @param {{c?: [string, number, number][], h?: number}|undefined} rec
 * @param {{context: string, own: boolean, app?: boolean, day: number}} attempt
 */
export function addAttempt(rec, { context, own, app = false, day }) {
  const out = { c: [...(rec?.c ?? [])], h: rec?.h ?? 0 };
  if (!own) { out.h = Math.min(99, out.h + 1); return out; }
  // One entry per situation; a later success in the same situation counts only for "later".
  const same = out.c.findIndex((x) => x[0] === context);
  if (same === -1) out.c.push([context, day, app ? 1 : 0]);
  else if (day - out.c[same][1] >= 7) out.c.push([`${context}~`, day, app ? 1 : 0]);
  if (out.c.length > 6) out.c.splice(1, out.c.length - 6);
  return out;
}

/** @returns {"none"|"practice"|"explain"|"apply"|"later"} */
export function outcomeState(rec) {
  const c = rec?.c ?? [];
  if (!c.length) return (rec?.h ?? 0) > 0 ? "practice" : "none";
  const contexts = new Set(c.map((x) => x[0].replace(/~$/, "")));
  const applied = contexts.size >= 2 && c.some((x) => x[2] === 1);
  const first = Math.min(...c.map((x) => x[1]));
  const later = c.some((x) => x[1] - first >= 7);
  if (later) return "later";
  return applied ? "apply" : "explain";
}

/**
 * When a recall question should come back.
 * @param {[number, number]|undefined} entry [dueDay, stage]
 * @param {"got"|"help"|"later"} rating
 * @returns {[number, number]|null} null when the question has been remembered at every interval
 */
export function nextDue(entry, rating, day) {
  const stage = entry?.[1] ?? 0;
  if (rating === "got") { const n = stage + 1; return n >= INTERVALS.length ? null : [day + INTERVALS[n], n]; }
  if (rating === "help") return [day + 1, Math.max(0, stage - 1)];
  return [day + 1, stage];
}

/** The ids due on `day`, oldest first, capped. */
export function dueNow(due, day, cap = 3) {
  return Object.entries(due ?? {}).filter(([, v]) => Array.isArray(v) && v[0] <= day).sort((a, b) => a[1][0] - b[1][0]).slice(0, cap).map(([id]) => id);
}
