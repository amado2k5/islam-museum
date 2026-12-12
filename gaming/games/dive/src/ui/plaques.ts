// Where the museum's records are met in the sea.
//
// A plaque is a place and a record: come within its reach and a card opens with the record's own name and summary
// in the diver's language, exactly as the museum holds them, its sources, what it is connected to in the museum's
// graph, and a way to the record's page. Nothing on the card is written here except one line, kept apart from the
// record's words, that says what the diver is looking at is DIVE's own making and not a surviving object.
//
// The card is ordinary page text over the sea: it is read by a screen reader, reached by the keyboard, set in the
// direction of its language, and announced once when it opens.
import { museumBase } from "@im/platform/host";
import type { Store } from "../data/store";

export interface Plaque {
  /** the record, as the museum names it: class/slug */
  id: string;
  x: number;
  y: number;
  z: number;
  /** metres: how near the diver comes before the card opens */
  r: number;
  /** the key of the line that says what is DIVE's own here */
  note: string;
  /** other records the place has to do with (DIVE's own pointing, shown apart from the museum's graph) */
  also: readonly string[];
}
export type Strings = Readonly<Record<string, string>>;

/** pixels a touch or mouse press may travel and still be a tap, rather than a drag that turns the sea */
export const TAP_SLOP = 12;

/** Whether a press that began at `x, y` ended as a tap. */
export function isTap(x: number, y: number, toX: number, toY: number): boolean {
  return Math.hypot(toX - x, toY - y) <= TAP_SLOP;
}

/**
 * The nearest plaque in reach, apart from one the diver has shut while standing beside it. A shut plaque is left
 * alone until the diver has gone a little beyond its reach; without that, the next frame would open it straight
 * back under the finger that shut it.
 */
export function choosePlaque(
  eye: { x: number; y: number; z: number },
  plaques: readonly Plaque[],
  shown: number,
  dismissed: number,
): { best: number; dismissed: number } {
  const metres = (k: number): number => {
    const p = plaques[k];
    return p ? Math.hypot(eye.x - p.x, eye.y - p.y, eye.z - p.z) : 1e9;
  };
  let shut = dismissed;
  if (shut >= 0) {
    const p = plaques[shut];
    if (!p || metres(shut) >= p.r * 1.25) shut = -1;
  }
  let best = -1;
  let near = 1e9;
  plaques.forEach((p, k) => {
    if (k === shut) return;
    const d = metres(k);
    if (d < p.r * (k === shown ? 1.25 : 1) && d < near) {
      near = d;
      best = k;
    }
  });
  return { best, dismissed: shut };
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export class Plaques {
  /** which plaque's card is open, or −1 */
  shown = -1;
  private readonly card = el("aside", "plaque");
  private expanded = false;
  private turn = 0;
  /** a plaque shut by the diver while still beside it: left alone until they have gone beyond its reach */
  private dismissed = -1;
  /** presses outside the card whose ends may be taps */
  private readonly outside = new Map<number, { x: number; y: number }>();

  constructor(
    private readonly store: Store,
    hud: HTMLElement,
    private readonly live: HTMLElement,
    private readonly t: Strings,
    private readonly plaques: readonly Plaque[],
    private readonly sea?: HTMLElement,
  ) {
    this.card.hidden = true;
    hud.append(this.card);
    // A tap anywhere outside the card shuts it. A drag does not: the diver may still turn and look at what the
    // card describes while reading. Pointer events are used rather than clicks because a browser may swallow a
    // touch's click after the sea prevents the press's default action.
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (this.shown < 0 || (e.pointerType === "mouse" && e.button !== 0)) return;
        if (e.target instanceof Node && this.card.contains(e.target)) return;
        this.outside.set(e.pointerId, { x: e.clientX, y: e.clientY });
      },
      { capture: true },
    );
    document.addEventListener(
      "pointermove",
      (e) => {
        const from = this.outside.get(e.pointerId);
        // (a drag that comes back to where it began is still a drag: it has turned the sea on the way)
        if (from && !isTap(from.x, from.y, e.clientX, e.clientY)) this.outside.delete(e.pointerId);
      },
      { capture: true },
    );
    document.addEventListener(
      "pointerup",
      (e) => {
        const from = this.outside.get(e.pointerId);
        this.outside.delete(e.pointerId);
        if (!from || this.shown < 0) return;
        if (isTap(from.x, from.y, e.clientX, e.clientY)) this.close();
      },
      { capture: true },
    );
    document.addEventListener("pointercancel", (e) => this.outside.delete(e.pointerId), { capture: true });
    addEventListener("blur", () => this.outside.clear());
  }

  /** Each frame: open the card of the nearest plaque in reach; keep it a little past its reach, so it does not flicker. */
  update(eye: { x: number; y: number; z: number }): void {
    const choice = choosePlaque(eye, this.plaques, this.shown, this.dismissed);
    this.dismissed = choice.dismissed;
    if (choice.best !== this.shown) void this.open(choice.best);
  }

  /** Shut the card beside its plaque until the diver has gone away from it. */
  close(): void {
    if (this.shown < 0) return;
    this.outside.clear();
    this.dismissed = this.shown;
    this.shown = -1;
    // (a record still being read when the card was shut does not open it when the reading finishes)
    this.turn++;
    this.expanded = false;
    this.card.classList.remove("open");
    this.card.hidden = true;
    if (this.card.contains(document.activeElement)) this.sea?.focus({ preventScroll: true });
  }

  /** More, or less. */
  toggle(): void {
    if (this.shown < 0) return;
    this.expanded = !this.expanded;
    this.card.classList.toggle("open", this.expanded);
    const button = this.card.querySelector<HTMLButtonElement>(".plaque-toggle");
    if (button) {
      button.textContent = this.expanded ? this.t.less! : this.t.more!;
      button.setAttribute("aria-expanded", String(this.expanded));
    }
  }

  private link(i: number, id: string): HTMLLIElement {
    const li = el("li", "");
    const a = el("a", "", i >= 0 ? this.store.label(i).text : id);
    a.href = `${museumBase()}/${this.store.lang}/${id}/`;
    a.target = "_blank";
    a.rel = "noopener";
    li.append(a);
    return li;
  }

  private async open(k: number): Promise<void> {
    this.outside.clear();
    this.shown = k;
    const turn = ++this.turn;
    this.expanded = false;
    this.card.classList.remove("open");
    const p = this.plaques[k];
    const i = p ? this.store.no(p.id) : -1;
    if (!p || i < 0) {
      this.card.hidden = true;
      return;
    }
    const [opened, around] = await Promise.all([this.store.open(i), this.store.around(i)]);
    const sources = await this.store.sources(opened.record.s ?? []);
    // (the diver may have swum on while the record was being read)
    if (turn !== this.turn) return;
    const t = this.t;
    const body: HTMLElement[] = [];
    const close = el("button", "plaque-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", t.help_close);
    close.title = t.help_close;
    close.addEventListener("click", () => this.close());
    body.push(close);
    const kicker = el("p", "plaque-kicker", t.kicker);
    body.push(kicker);
    const title = el("h2", "plaque-title", opened.text.l);
    if (opened.text.ll) title.lang = opened.text.ll;
    body.push(title);
    if (opened.record.r === "d") body.push(el("p", "plaque-draft", t.draft));
    const summary = el("p", "plaque-summary", opened.text.s);
    if (opened.text.sl) summary.lang = opened.text.sl;
    body.push(summary, el("p", "plaque-note", t[p.note] ?? ""));
    const more = el("div", "plaque-more");
    const list = (heading: string, items: HTMLLIElement[]): void => {
      if (!items.length) return;
      const ul = el("ul", "");
      ul.append(...items);
      more.append(el("h3", "", heading), ul);
    };
    list(t.sources!, [...sources.values()].slice(0, 6).map((s) => el("li", "", s.label)));
    const seen = new Set<number>([i]);
    const linked: HTMLLIElement[] = [];
    for (const [other] of around) {
      if (seen.has(other) || linked.length >= 6) continue;
      seen.add(other);
      linked.push(this.link(other, this.store.id(other)));
    }
    list(t.related!, linked);
    list(t.also!, p.also.filter((id) => this.store.no(id) >= 0).map((id) => this.link(this.store.no(id), id)));
    body.push(more);
    const actions = el("p", "plaque-actions");
    const toggle = el("button", "plaque-toggle", t.more);
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => this.toggle());
    const read = el("a", "plaque-read", t.read);
    read.href = `${museumBase()}/${this.store.lang}/${p.id}/`;
    read.target = "_blank";
    read.rel = "noopener";
    actions.append(toggle, read);
    body.push(actions);
    this.card.replaceChildren(...body);
    this.card.setAttribute("aria-label", opened.text.l);
    this.card.hidden = false;
    this.live.textContent = t.near!.replace("{name}", opened.text.l);
  }
}
