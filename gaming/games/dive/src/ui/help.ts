// The card of controls, and the "?" that brings it back.
//
// As the sea first shows, the card opens by itself under the bar, says which keys swim, rise and dive and that
// the mouse looks around, stays a few seconds and closes. The "?" in the bar opens it again for as long as the
// reader wants it; the way back to the museum is on it. The time it stays is held while a pointer is moved over
// the card or the keyboard is in it, so nobody loses it while reading.
//
// It is ordinary page text over the sea: read by a screen reader, reached by the keyboard, set in the direction
// of its language. It never takes the keyboard from the sea: the diver can swim while it is open.
import { museumBase } from "@im/platform/host";
import { capsOf, LINES, type Layout } from "./keys";
import type { Strings } from "./plaques";

/** seconds the card stays when it opens by itself */
export const GREETING = 10;
/** seconds it stays, at the least, after the pointer or the keyboard has left it */
export const AFTER = 2.5;
/** milliseconds of its going */
const LEAVING = 360;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export class Help {
  /** the "?" of the bar */
  readonly button = el("button", "hud-button hud-help");
  /** the card: it goes into the page straight after the bar, so the keyboard reaches it next */
  readonly card = el("section", "help");
  private readonly keys = el("dl", "help-keys");
  private readonly still = matchMedia("(prefers-reduced-motion: reduce)");
  private timer = 0;
  private going = 0;
  /** milliseconds of the greeting still to run, and when its clock was last started */
  private left = 0;
  private since = 0;
  private greeting = false;
  /** is the pointer on the card, and is the keyboard in it */
  private over = false;
  private within = false;

  constructor(
    private readonly t: Strings,
    lang: string,
    private readonly live: HTMLElement,
    /** the sea: the keyboard goes back to it when the card is closed with the pointer */
    private readonly sea: HTMLElement,
  ) {
    const { button, card } = this;
    button.type = "button";
    button.textContent = t.help_mark!;
    button.title = t.help!;
    button.setAttribute("aria-label", t.help!);
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "help");
    button.addEventListener("click", (e) => {
      this.toggle();
      if (e.detail > 0) sea.focus({ preventScroll: true });
    });
    button.addEventListener("animationend", () => button.classList.remove("pulse"));

    card.id = "help";
    card.hidden = true;
    card.setAttribute("aria-labelledby", "help-title");
    const title = el("h2", "help-title", t.help_title);
    title.id = "help-title";
    this.write();
    const actions = el("p", "help-actions");
    const museum = el("a", "help-museum", t.help_museum);
    museum.href = `${museumBase()}/${lang}/`;
    const close = el("button", "help-close", t.help_close);
    close.type = "button";
    close.addEventListener("click", (e) => {
      this.close();
      if (e.detail > 0) sea.focus({ preventScroll: true });
    });
    actions.append(museum, close);
    card.append(title, this.keys);
    // a screen that is touched: say what a finger can do there, and what it cannot yet
    if (matchMedia("(any-pointer: coarse)").matches) card.append(el("p", "help-touch", t.help_touch));
    const time = el("span", "help-time");
    time.setAttribute("aria-hidden", "true");
    card.append(actions, el("p", "help-hint", t.help_hint), time);
    card.style.setProperty("--help-seconds", `${GREETING}s`);
    // the time it stays is held while somebody is on it
    // (a pointer moved onto the card or pressed on it, that is: one left resting where the card happens to open
    // is nobody reading, and does not keep it)
    const onIt = (): void => {
      if (this.over) return;
      this.over = true;
      this.hold();
    };
    card.addEventListener("pointermove", onIt);
    card.addEventListener("pointerdown", onIt);
    card.addEventListener("pointerleave", () => {
      this.over = false;
      this.resume();
    });
    card.addEventListener("focusin", () => {
      this.within = true;
      this.hold();
    });
    card.addEventListener("focusout", (e) => {
      if (e.relatedTarget instanceof Node && card.contains(e.relatedTarget)) return;
      this.within = false;
      this.resume();
    });
    // the letters as the reader's own keyboard prints them, where the browser can tell
    const board = (navigator as Navigator & { keyboard?: { getLayoutMap?: () => Promise<Layout> } }).keyboard;
    void board?.getLayoutMap?.().then((layout) => this.write(layout), () => undefined);
  }

  get open(): boolean {
    return !this.card.hidden && !this.card.classList.contains("leaving");
  }

  /** As the sea first shows: open, stay a few seconds, close. */
  greet(seconds = GREETING): void {
    this.show();
    this.greeting = true;
    this.card.style.setProperty("--help-seconds", `${seconds}s`);
    this.card.classList.add("greeting");
    this.left = seconds * 1000;
    this.run();
  }

  /** By the reader's own asking: it stays until it is closed. */
  toggle(): void {
    if (this.open) this.close();
    else this.show();
  }

  show(): void {
    clearTimeout(this.going);
    this.card.classList.remove("leaving", "greeting", "held");
    this.card.hidden = false;
    this.button.setAttribute("aria-expanded", "true");
    this.button.classList.remove("pulse");
    this.live.textContent = `${this.t.help_title}. ${this.t.help_hint}`;
  }

  close(): void {
    if (this.card.hidden) return;
    clearTimeout(this.timer);
    clearTimeout(this.going);
    const byItself = this.greeting && this.left <= 0;
    this.greeting = false;
    this.button.setAttribute("aria-expanded", "false");
    // the keyboard is not left on a card that has gone
    if (this.card.contains(document.activeElement)) this.button.focus({ preventScroll: true });
    this.over = this.within = false;
    const gone = (): void => {
      this.card.hidden = true;
      this.card.classList.remove("leaving", "greeting", "held");
    };
    if (this.still.matches) gone();
    else {
      this.card.classList.add("leaving");
      this.going = window.setTimeout(gone, LEAVING);
      // where it went: the "?" shows itself once, so the reader knows where to find the card again
      if (byItself) this.button.classList.add("pulse");
    }
  }

  private write(layout?: Layout): void {
    const { t } = this;
    const lines = LINES.map(({ acts, says }) => {
      const line = el("div", "");
      const keys = el("dt", "");
      for (const c of acts[0] === "help" ? [t.help_mark!, ...capsOf(acts, t, layout)] : capsOf(acts, t, layout)) {
        const k = el("kbd", "", c);
        k.dir = "ltr";
        keys.append(k);
      }
      line.append(keys, el("dd", "", t[says]));
      return line;
    });
    // the mouse, after the keys that move the diver
    const mouse = el("div", "");
    const by = el("dt", "");
    by.append(el("span", "help-mouse", t.help_mouse));
    mouse.append(by, el("dd", "", t.help_look));
    lines.splice(6, 0, mouse);
    this.keys.replaceChildren(...lines);
  }

  private run(): void {
    clearTimeout(this.timer);
    this.since = performance.now();
    this.timer = window.setTimeout(() => {
      this.left = 0;
      this.close();
    }, this.left);
  }

  private hold(): void {
    if (!this.greeting) return;
    clearTimeout(this.timer);
    this.left = Math.max(0, this.left - (performance.now() - this.since));
    this.since = performance.now();
    this.card.classList.add("held");
  }

  private resume(): void {
    if (!this.greeting || !this.card.classList.contains("held")) return;
    // (a pointer that leaves while the keyboard is still on the card, or the other way about, does not start the clock)
    if (this.over || this.within) return;
    this.card.classList.remove("held");
    this.left = Math.max(this.left, AFTER * 1000);
    this.run();
  }
}
