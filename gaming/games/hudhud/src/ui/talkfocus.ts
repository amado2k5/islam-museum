// Where keyboard focus goes when the page under it changes, in the flying scene and in every room (found by the
// Chapter 1 check, 28 November 2026: a player using the keyboard was left on the page body after a talk and after a
// list was drawn again, and had to Tab from the top of the page).
//
// - When a talk ends, its box is hidden with the focused button inside it. Focus goes back to the control that was
//   focused when the talk began (the thing's button in the list, found again by its thing if the list was drawn anew);
//   if that is gone, to the first control of the room's list (the door, once the room is solved); else to the stage.
// - When a room's list of things is drawn again, focus goes back to the button for the same thing, or, if it is gone,
//   to the first button of the list.

const before = new WeakMap<HTMLElement, HTMLElement | string | null>();

/** The thing a focused control in `scope` stands for: its id, "" for a control with none, undefined if focus is elsewhere. */
function focusedThing(scope: HTMLElement): string | undefined {
  const a = document.activeElement as HTMLElement | null;
  return a && scope.contains(a) ? (a.dataset.thing ?? "") : undefined;
}

const usable = (e: HTMLElement | null | undefined): e is HTMLElement => !!e && e.isConnected && !(e as HTMLButtonElement).disabled && e.offsetParent !== null;

/** Focus on the control for `id` in `scope`, or on its first control. Does nothing if focus is still somewhere real. */
function focusBack(scope: HTMLElement, id: string | undefined | null, also: HTMLElement | null = null): void {
  const a = document.activeElement;
  if (a && a !== document.body && a !== document.documentElement && (a as HTMLElement).offsetParent !== null && !a.closest("[hidden]")) return;
  const same = id ? scope.querySelector<HTMLElement>(`[data-thing='${CSS.escape(id)}']`) : null;
  const target = [same, ...scope.querySelectorAll<HTMLElement>("button, input, select"), also].find(usable);
  target?.focus({ preventScroll: true });
}

/** Called as a talk is drawn: remembers, at its first line, where focus was. */
export function talkOpened(box: HTMLElement): void {
  if (before.has(box)) return;
  const a = document.activeElement as HTMLElement | null;
  before.set(box, a && a !== document.body && !box.contains(a) ? (a.dataset.thing ?? a) : null);
}

/** Called as a talk ends: once the page is drawn, focus goes back where it was, or to the room's list, or the stage. */
export function talkClosed(box: HTMLElement, list: HTMLElement, stage: HTMLElement): void {
  if (!before.has(box)) return;
  const was = before.get(box) ?? null;
  before.delete(box);
  const scope = list.closest("section") ?? list;
  queueMicrotask(() => {
    if (was instanceof HTMLElement && usable(was) && (document.activeElement === document.body || box.contains(document.activeElement))) {
      was.focus({ preventScroll: true });
      return;
    }
    focusBack(scope, typeof was === "string" ? was : null, stage);
  });
}

/** Draws a room's list of things again, keeping focus on the same thing's button (or the list's first). */
export function replaceKeepingFocus(list: HTMLElement, ...nodes: (Node | string)[]): void {
  const id = focusedThing(list);
  list.replaceChildren(...nodes);
  if (id !== undefined) focusBack(list, id);
}

const guarded = new WeakMap<HTMLElement, { inside: boolean }>();

/**
 * Called on every redraw of a scene or room: if focus was in it and has fallen to the page body (the control it was on
 * was taken away, or disabled while a mechanism runs, or the list became only the door), it goes to the room's first
 * usable control in its list, else to the stage, once the redraw is done. Focus the player moved elsewhere is left alone.
 */
export function settleFocus(stage: HTMLElement): void {
  const root = (stage.closest(".room") ?? stage.closest("main")) as HTMLElement | null;
  if (!root) return;
  let g = guarded.get(root);
  if (!g) {
    const state = { inside: root.contains(document.activeElement) };
    root.addEventListener("focusin", () => (state.inside = true));
    root.addEventListener("focusout", (e) => {
      const to = (e as FocusEvent).relatedTarget as Node | null;
      if (to && !root.contains(to)) state.inside = false;
    });
    guarded.set(root, state);
    g = state;
  }
  const watch = g;
  queueMicrotask(() => {
    if (!watch.inside || !root.isConnected) return;
    const a = document.activeElement as HTMLElement | null;
    if (a && a !== document.body && a !== document.documentElement && a.offsetParent !== null && !(a as HTMLButtonElement).disabled) return;
    const words = root.querySelector<HTMLElement>(".room-words, .words") ?? root;
    const target = [...words.querySelectorAll<HTMLElement>("button, input, select"), stage].find(usable);
    target?.focus({ preventScroll: true });
  });
}
