// Decides the order in which answer options, sorting items and ordering items are shown.
// Authors write the best answer wherever is natural (usually first). If pages kept that order,
// position would give answers away. This step puts every list into a fixed order derived from
// the ids alone: no randomness and no clock, so the same content always builds the same pages,
// and the answer page, the print pack and the screen always agree.
//
// It runs on the loaded model after the release gate has hashed the records as written.
// A block may set `keep_order: true` when its options have a natural order (for example times).
import { sha256 } from "./util.mjs";

const rank = (key) => sha256(key);

/** A copy of `items` in the fixed order for `key`. */
export function fixedOrder(items, key) {
  return [...items].map((it) => ({ it, r: rank(`${key}|${it?.id}`) })).sort((a, b) => (a.r < b.r ? -1 : a.r > b.r ? 1 : 0)).map((x) => x.it);
}

function arrangeBlock(b, key) {
  if (!b || typeof b !== "object") return;
  const k = `${key}|${b.id ?? b.type}`;
  if (b.type === "choice") {
    if (b.keep_order !== true) {
      if (Array.isArray(b.options)) b.options = fixedOrder(b.options, `${k}|main`);
      if (Array.isArray(b.reason?.options)) b.reason.options = fixedOrder(b.reason.options, `${k}|reason`);
      if (Array.isArray(b.retry?.options)) b.retry.options = fixedOrder(b.retry.options, `${k}|retry`);
    }
  } else if (b.type === "sort") {
    if (Array.isArray(b.items)) b.items = fixedOrder(b.items, `${k}|items`);
  } else if (b.type === "order") {
    if (Array.isArray(b.items) && Array.isArray(b.orders)) {
      let shown = fixedOrder(b.items, `${k}|items`);
      // Never start an ordering task already solved: turn the list until it matches no model order.
      const solved = (list) => b.orders.some((o) => Array.isArray(o) && o.join("|") === list.map((i) => i.id).join("|"));
      for (let n = 0; n < shown.length && solved(shown); n++) shown = [...shown.slice(1), shown[0]];
      b.items = shown;
    }
  } else if (b.type === "case") {
    for (const br of b.branches ?? []) if (br?.follow) arrangeBlock(br.follow, `${k}|${br.id}`);
  }
}

export function arrangeSite(site) {
  for (const c of site.courses ?? []) {
    for (const l of c.lessonRecords ?? []) for (const s of l.steps ?? []) for (const b of s.blocks ?? []) arrangeBlock(b, l.id);
    for (const u of c.unitRecords ?? []) {
      for (const s of u.investigation?.steps ?? []) for (const b of s.blocks ?? []) arrangeBlock(b, u.investigation.id);
      for (const form of [u.checks?.a, u.checks?.b]) for (const it of form?.items ?? []) arrangeBlock(it, form.id);
    }
    for (const card of c.bridges?.cards ?? []) if (Array.isArray(card?.question?.options) && card.question.keep_order !== true) card.question.options = fixedOrder(card.question.options, `bridge|${card.id}|main`);
  }
  return site;
}
