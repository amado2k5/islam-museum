// The card of graphics settings, the button of the bar that opens it, and the page's few words about the level.
//
// A visitor chooses "Auto" (the page picks a level for the device and keeps the picture smooth) or one of the five
// levels by name, and may set each lever by hand. What can change while the diver swims changes at once: the share
// of the pixels drawn, the frames a second to hold, the fineness of rock and coral, how far the reef is drawn.
// The rest (the level itself, shadows, shafts of light, the light on the seabed, the photographs, the glow) needs
// the sea built again: the page reloads and the diver is put back where they were. The choice is kept on this
// device (localStorage) and nowhere else; nothing about the device or the choice is sent anywhere.
//
// The card is ordinary page text over the sea, as the card of controls is: read by a screen reader, reached and
// worked by the keyboard, set in the direction of its language. It never takes the keyboard from the sea unless the
// visitor moves into it.
import { DENSITIES, DETAILS, RATES, RECOMMENDED, SCALES, TIERS, rebuilds, rememberedOf, settingsOf, type Device, type Plan, type Remembered, type Settings, type Tier, type Why } from "../view/quality";
import type { Strings } from "./plaques";

const KEPT = "dive.graphics";
const DEVICE = "dive.graphics.device";
const RESUME = "dive.resume";

/** What is kept on this device: the visitor's settings, and what the device did the last times. Storage that is closed to the page reads as nothing kept. */
export const store = {
  settings(): Settings {
    try {
      return settingsOf(JSON.parse(localStorage.getItem(KEPT) ?? "null"));
    } catch {
      return { ...RECOMMENDED };
    }
  },
  keep(s: Settings): void {
    try {
      localStorage.setItem(KEPT, JSON.stringify(s));
    } catch {
      /* not kept: the settings hold for this sitting */
    }
  },
  remembered(): Remembered {
    try {
      return rememberedOf(JSON.parse(localStorage.getItem(DEVICE) ?? "null"));
    } catch {
      return {};
    }
  },
  remember(r: Remembered): void {
    try {
      localStorage.setItem(DEVICE, JSON.stringify(r));
    } catch {
      /* not kept */
    }
  },
  /** Where the diver was last kept in this tab: when the page reloaded itself to build the sea again, after a lost
   * graphics device, or a tab Chrome discarded. It is kept until the next is written (the fifth outside review, D5-07:
   * reading it no longer forgets it), and only for the same world (`world`, the ocean's digest). */
  resume(world?: string): { x: number; y: number; z: number; yaw: number; pitch: number } | undefined {
    try {
      const p = JSON.parse(sessionStorage.getItem(RESUME) ?? "null") as Record<string, unknown> | null;
      if (!p) return undefined;
      if (world && typeof p.w === "string" && p.w !== world) return undefined;
      const n = (k: string): number => (typeof p[k] === "number" && Number.isFinite(p[k]) ? (p[k] as number) : NaN);
      const out = { x: n("x"), y: n("y"), z: n("z"), yaw: n("yaw"), pitch: n("pitch") };
      return Object.values(out).some(Number.isNaN) ? undefined : out;
    } catch {
      return undefined;
    }
  },
  /** Keep where the diver is. True when it was kept: a place that is not a number, or storage the browser refuses,
   * keeps nothing, and the page says so rather than claim it. */
  leave(pose: { x: number; y: number; z: number; yaw: number; pitch: number }, world?: string): boolean {
    const v = { x: pose.x, y: pose.y, z: pose.z, yaw: pose.yaw, pitch: pose.pitch };
    if (!Object.values(v).every(Number.isFinite)) return false;
    try {
      sessionStorage.setItem(RESUME, JSON.stringify(world ? { ...v, w: world } : v));
      return true;
    } catch {
      return false;
    }
  },
};

/** What the page can tell of the device before it draws anything (view/quality.ts, `Device`). Nothing of it is kept or sent. */
export async function deviceOf(): Promise<Device> {
  let webgpu = false;
  try {
    const gpu = (navigator as unknown as { gpu?: { requestAdapter(): Promise<{ isFallbackAdapter?: boolean; info?: { isFallbackAdapter?: boolean } } | null> } }).gpu;
    const adapter = gpu ? await gpu.requestAdapter() : null;
    webgpu = !!adapter && !(adapter.isFallbackAdapter ?? adapter.info?.isFallbackAdapter ?? false);
  } catch {
    webgpu = false;
  }
  const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  return {
    webgpu,
    cores: navigator.hardwareConcurrency || 4,
    memory: typeof memory === "number" ? memory : undefined,
    handheld: matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches,
  };
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

const WHY: Record<Why, string> = { chosen: "gfx_why_chosen", address: "gfx_why_address", fallback: "gfx_why_fallback", handheld: "gfx_why_handheld", modest: "gfx_why_modest", capable: "gfx_why_capable", held: "gfx_why_held", ceiling: "gfx_why_ceiling", recovery: "gfx_why_recovery" };

export interface GraphicsHooks {
  /** a setting that changes while the diver swims was changed: the page takes it up at once */
  live(settings: Settings): void;
  /** settings that need the sea built again were applied: the page keeps the diver's place and reloads */
  rebuild(settings: Settings): void;
}

export class Graphics {
  /** the button of the bar */
  readonly button = el("button", "hud-button hud-gfx");
  /** the card: it goes into the page after the card of controls */
  readonly card = el("section", "help gfx");
  /** a line under the bar when the page has something to say about the level; hidden when it has not */
  readonly notice = el("p", "gfx-notice");
  private readonly now = el("p", "gfx-now");
  private readonly state = el("div", "gfx-state");
  private readonly apply = el("button", "help-close gfx-apply");
  private readonly fields: Record<string, HTMLSelectElement> = {};
  /** the boxes for what is shown over the sea: not settings of the picture, so never kept and never a reason to rebuild */
  private readonly shows = el("div", "gfx-fields gfx-shows");
  /** the settings as the card shows them: the live ones are already in force, the rest wait for "apply" */
  private shown: Settings;

  constructor(
    private readonly t: Strings,
    private readonly live: HTMLElement,
    private readonly sea: HTMLElement,
    private kept: Settings,
    private plan: Plan,
    private readonly hooks: GraphicsHooks,
  ) {
    this.shown = { ...kept };
    const { button, card, notice } = this;
    button.type = "button";
    button.textContent = t.gfx_button!;
    button.title = t.gfx!;
    button.setAttribute("aria-label", t.gfx!);
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "gfx");
    button.addEventListener("click", () => this.toggle());

    card.id = "gfx";
    card.hidden = true;
    card.setAttribute("aria-labelledby", "gfx-title");
    const title = el("h2", "help-title", t.gfx_title);
    title.id = "gfx-title";
    const form = el("div", "gfx-fields");
    const percent = (share: number): string => t.gfx_percent!.replace("{n}", String(Math.round(share * 100)));
    const level = this.field(form, "level", t.gfx_level!, [["auto", t.gfx_auto!], ...TIERS.map((tier): [string, string] => [tier, t[`gfx_${tier}`]!])]);
    this.field(form, "scale", t.gfx_scale!, [["auto", t.gfx_opt_auto!], ...[...SCALES].reverse().map((s): [string, string] => [String(s), percent(s)])]);
    this.field(form, "rate", t.gfx_rate!, RATES.map((r): [string, string] => [String(r), r === 0 ? t.gfx_rate_screen! : String(r)]));
    this.field(form, "detail", t.gfx_detail!, [["auto", t.gfx_opt_auto!], ...[...DETAILS].reverse().map((s): [string, string] => [String(s), percent(s)])]);
    this.field(form, "density", t.gfx_density!, [["auto", t.gfx_opt_auto!], ...[...DENSITIES].reverse().map((s): [string, string] => [String(s), percent(s)])]);
    this.field(form, "shadows", t.gfx_shadows!, [["level", t.gfx_as_level!], ["off", t.gfx_off!]]);
    this.field(form, "shafts", t.gfx_shafts!, [["level", t.gfx_as_level!], ["off", t.gfx_off!]]);
    this.field(form, "caustics", t.gfx_caustics!, [["level", t.gfx_as_level!], ["coarse", t.gfx_coarse!]]);
    this.field(form, "textures", t.gfx_textures!, [["level", t.gfx_as_level!], ["1k", t.gfx_standard!]]);
    this.field(form, "effects", t.gfx_effects!, [["level", t.gfx_as_level!], ["off", t.gfx_off!]]);
    void level;
    const note = el("p", "help-hint", t.gfx_note);
    const actions = el("p", "help-actions");
    this.apply.type = "button";
    this.apply.textContent = t.gfx_apply!;
    this.apply.hidden = true;
    this.apply.addEventListener("click", () => {
      this.kept = { ...this.shown };
      store.keep(this.kept);
      this.hooks.rebuild(this.kept);
    });
    const reset = el("button", "help-close", t.gfx_reset);
    reset.type = "button";
    reset.addEventListener("click", () => {
      this.shown = { ...RECOMMENDED };
      this.write();
      this.changed();
    });
    const close = el("button", "help-close", t.gfx_close);
    close.type = "button";
    close.addEventListener("click", (e) => {
      this.close();
      if (e.detail > 0) sea.focus({ preventScroll: true });
    });
    actions.append(this.apply, reset, close);
    this.shows.hidden = true;
    card.append(title, this.now, this.state, form, this.shows, note, actions);
    card.addEventListener("keydown", (e) => {
      // (the keys of the card are the card's: the diver does not swim while a list is being worked)
      e.stopPropagation();
      if (e.code === "Escape") {
        this.close();
        sea.focus({ preventScroll: true });
      }
    });
    notice.hidden = true;
    this.write();
    this.tell(plan);
  }

  /** A box for something drawn over the sea (the radar): it takes effect at once and is not kept, so a page loaded
   * again shows the thing again whatever the box said. */
  addShown(key: string, label: string, on: boolean, change: (on: boolean) => void): void {
    const row = el("div", "gfx-row gfx-show");
    const box = el("input", "gfx-box");
    box.type = "checkbox";
    box.id = `gfx-show-${key}`;
    box.checked = on;
    const l = el("label", "", label);
    l.htmlFor = box.id;
    box.addEventListener("change", () => change(box.checked));
    row.append(box, l);
    this.shows.append(row);
    this.shows.hidden = false;
  }

  private field(into: HTMLElement, key: string, label: string, options: readonly (readonly [string, string])[]): HTMLSelectElement {
    const row = el("div", "gfx-row");
    const id = `gfx-${key}`;
    const l = el("label", "", label);
    l.htmlFor = id;
    const select = el("select", "gfx-select");
    select.id = id;
    for (const [value, text] of options) {
      const o = el("option", "", text);
      o.value = value;
      select.append(o);
    }
    select.addEventListener("change", () => {
      this.read();
      this.changed();
    });
    row.append(l, select);
    into.append(row);
    this.fields[key] = select;
    return select;
  }

  /** The lists show `shown`. */
  private write(): void {
    const s = this.shown;
    const f = this.fields;
    f.level!.value = s.level;
    f.scale!.value = String(s.scale);
    f.rate!.value = String(s.rate);
    f.detail!.value = String(s.detail);
    f.density!.value = String(s.density);
    f.shadows!.value = s.shadows;
    f.shafts!.value = s.shafts;
    f.caustics!.value = s.caustics;
    f.textures!.value = s.textures;
    f.effects!.value = s.effects;
  }
  /** `shown` is what the lists say (anything they cannot say is put back to what is recommended). */
  private read(): void {
    const f = this.fields;
    const share = (v: string): "auto" | number => (v === "auto" ? "auto" : Number(v));
    this.shown = settingsOf({ level: f.level!.value, scale: share(f.scale!.value), rate: Number(f.rate!.value), detail: share(f.detail!.value), density: share(f.density!.value), shadows: f.shadows!.value, shafts: f.shafts!.value, caustics: f.caustics!.value, textures: f.textures!.value, effects: f.effects!.value });
  }
  /** After a change in the card: what changes while swimming is taken up and kept at once; the rest waits for "apply". */
  private changed(): void {
    const s = this.shown;
    const live: Settings = { ...this.kept, scale: s.scale, rate: s.rate, detail: s.detail, density: s.density };
    if (JSON.stringify(live) !== JSON.stringify(this.kept)) {
      this.kept = live;
      store.keep(live);
      this.hooks.live(live);
    }
    this.apply.hidden = !rebuilds(this.kept, s);
  }

  /** The line that says which level is drawn and why (when the page starts, and when what is drawn changes). */
  tell(plan: Plan): void {
    this.plan = plan;
    const t = this.t;
    this.now.textContent = `${t.gfx_now!.replace("{level}", t[`gfx_${plan.tier}`]!)} ${t[WHY[plan.why]]!}`;
  }
  /**
   * What Auto is doing at this moment (shown in the card; not announced: it may change every few seconds). Only
   * what Auto itself has lowered is said to be Auto's doing: a lever the visitor set stands in its own list, and
   * is not spoken for here.
   */
  levers(now: { scale: number; detail: number; density: number }, byAuto: { scale: boolean; detail: boolean; density: boolean }): void {
    const t = this.t;
    const state = this.state;
    state.textContent = "";
    if (!this.plan.governed) return;
    const lowered = (["scale", "detail", "density"] as const).filter((k) => byAuto[k] && now[k] < 1);
    if (!lowered.length) {
      const free = this.plan.free;
      if (free.scale && free.detail && free.density) state.append(el("p", "", t.gfx_auto_full!));
      return;
    }
    state.append(el("p", "", t.gfx_auto_state!));
    const list = el("ul", "gfx-lowered");
    for (const k of lowered) {
      const line = el("li", "");
      line.append(el("span", "", t[`gfx_${k}`]!), el("span", "", t.gfx_percent!.replace("{n}", String(Math.round(now[k] * 100)))));
      list.append(line);
    }
    state.append(list);
  }

  /**
   * A line under the bar, with what the visitor may do about it: "this level is too much for this device", "a finer
   * one can be tried", "DIVE began at the lightest level". Said to a screen reader too. One at a time.
   */
  say(text: string, action?: { label: string; run(): void }): void {
    const { notice, t } = this;
    notice.textContent = "";
    notice.append(el("span", "", text));
    if (action) {
      const go = el("button", "help-close", action.label);
      go.type = "button";
      go.addEventListener("click", () => action.run());
      notice.append(go);
    }
    const no = el("button", "help-close", t.gfx_dismiss);
    no.type = "button";
    no.addEventListener("click", (e) => {
      notice.hidden = true;
      if (e.detail > 0) this.sea.focus({ preventScroll: true });
    });
    notice.append(no);
    notice.hidden = false;
    this.live.textContent = text;
  }
  /** The name of a level in the visitor's language. */
  name(tier: Tier): string {
    return this.t[`gfx_${tier}`]!;
  }

  get open(): boolean {
    return !this.card.hidden;
  }
  show(): void {
    this.shown = { ...this.kept };
    this.write();
    this.apply.hidden = true;
    this.card.hidden = false;
    this.button.setAttribute("aria-expanded", "true");
  }
  close(): void {
    this.card.hidden = true;
    this.button.setAttribute("aria-expanded", "false");
  }
  toggle(): void {
    if (this.open) this.close();
    else {
      this.show();
      this.fields.level!.focus({ preventScroll: true });
    }
  }
}
