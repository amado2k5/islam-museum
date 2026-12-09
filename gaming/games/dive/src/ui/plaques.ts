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

  constructor(
    private readonly store: Store,
    hud: HTMLElement,
    private readonly live: HTMLElement,
    private readonly t: Strings,
    private readonly plaques: readonly Plaque[],
  ) {
    this.card.hidden = true;
    hud.append(this.card);
  }

  /** Each frame: open the card of the nearest plaque in reach; keep it a little past its reach, so it does not flicker. */
  update(eye: { x: number; y: number; z: number }): void {
    let best = -1;
    let near = 1e9;
    this.plaques.forEach((p, k) => {
      const d = Math.hypot(eye.x - p.x, eye.y - p.y, eye.z - p.z);
      if (d < p.r * (k === this.shown ? 1.25 : 1) && d < near) {
        near = d;
        best = k;
      }
    });
    if (best !== this.shown) void this.open(best);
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
