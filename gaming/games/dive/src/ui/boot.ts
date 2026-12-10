// What a visitor reads while DIVE is made ready: which step it is on, how far along it is, and what to expect.
//
// Making a visit ready took from about twelve seconds to about half a minute on the one machine measured, and longer on a slower computer or
// connection; for much of it the page's own thread is busy building, and a visitor who saw only a turning mark
// could take the browser for stuck. So the loading screen names each step as it begins, shows how many of the
// files a step asked for have come, and keeps a bar with a percentage. The percentage is an estimate: each step
// carries the share of a start it took on the one machine DIVE was measured on (STEPS, below); within a step that fetches
// files it moves with the files, and within one that builds it moves with the time the step usually takes, never
// past nine tenths of it, so that it does not run ahead of what is happening. The mark beside it is moved by the
// browser's compositor, so it keeps moving while the page's thread is busy.

/** The steps of a start, in order, with the share of a start each took, and whether it fetches files that can be
 * counted. The shares were measured at High on the one machine measured, its files already in the browser's cache
 * (`tools/safety.ts`, 9 December 2026: 17.8 seconds in all, most of it in making the court, the animals and the reef
 * around the diver); on a first visit the steps that fetch take longer, and the bar moves with their files. */
export const STEPS = [
  { key: "load_map", share: 0.01, files: false },
  { key: "load_device", share: 0.01, files: false },
  { key: "load_seabed", share: 0.01, files: true },
  { key: "load_sea", share: 0.01, files: false },
  { key: "load_records", share: 0.02, files: false },
  { key: "load_reef", share: 0.02, files: true },
  { key: "load_court", share: 0.12, files: true },
  { key: "load_life", share: 0.28, files: false },
  { key: "load_place", share: 0.36, files: false },
  { key: "load_picture", share: 0.16, files: false },
] as const;
export type Step = (typeof STEPS)[number]["key"];

/** A start that was stopped on purpose (the graphics were lost, or the dive moved to another tab): not a failure to
 * report, for what stopped it has already said so. */
export class Stopped extends Error {
  constructor(why: string) {
    super(`stopped: ${why}`);
    this.name = "Stopped";
  }
}

/** Wait while the tab is hidden. The start does not go on in a tab in the background (the fifth outside review, D5-05
 * and D5-06): it pauses, and goes on when the visitor comes back. */
export function whileHidden(): Promise<void> {
  if (!document.hidden) return Promise.resolve();
  return new Promise<void>((r) => {
    const back = (): void => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", back);
      r();
    };
    document.addEventListener("visibilitychange", back);
  });
}

/** Give the page's thread back for one turn, without waiting for a frame: the browser paints, and answers the
 * visitor, between turns. (`scheduler.postTask` where the browser has it, else a message to the page itself, which
 * a browser does not slow down as it does a timer of nought.) */
export function yieldNow(): Promise<void> {
  const s = (globalThis as unknown as { scheduler?: { postTask?: (f: () => void, o?: { priority?: string }) => Promise<void> } }).scheduler;
  if (s?.postTask) return s.postTask(() => {}, { priority: "user-visible" });
  return new Promise<void>((r) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = () => {
      ch.port1.close();
      r();
    };
    ch.port2.postMessage(0);
  });
}

/** Give the page's thread back until a frame has been painted (so that what the loading screen says is seen); in a
 * hidden tab, wait until it is shown again. A frame asked for just before the tab is hidden comes when it is shown. */
export async function breathe(): Promise<void> {
  await whileHidden();
  await new Promise<void>((r) => requestAnimationFrame(() => r()));
  await yieldNow();
}

export interface BootElements {
  text: HTMLElement;
  bar: HTMLElement;
  meter: HTMLElement;
  step: HTMLElement;
}

/** How far through a step is, 0 to 1: by its files when it fetches any, else by time against what it usually takes. */
export function within(files: { done: number; asked: number } | undefined, elapsed: number, usual: number): number {
  // (files that failed are counted as settled: the step is no further along for them, but no longer waits on them;
  // the line beneath the bar says how many failed)
  if (files && files.asked > 0 && Number.isFinite(files.done) && files.done >= 0) return Math.min(1, files.done / files.asked);
  // (an estimate by time stops at nine tenths: a step is done when it says so, not when the clock runs out)
  return 0.9 * (1 - Math.exp(-elapsed / Math.max(0.1, usual)));
}

/** The share of the whole start done: the steps finished, and the part of the one under way. */
export function overall(index: number, part: number): number {
  let done = 0;
  for (let i = 0; i < index && i < STEPS.length; i++) done += STEPS[i]!.share;
  const total = STEPS.reduce((a, s) => a + s.share, 0);
  const here = index < STEPS.length ? STEPS[index]!.share * Math.max(0, Math.min(1, part)) : 0;
  return Math.max(0, Math.min(1, (done + here) / total));
}

export class BootProgress {
  private index = -1;
  private began = 0;
  private shown = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private stopped: string | undefined;
  private lastRender = 0;
  /** the times each step began, for the page's own report (ms since the page began) */
  readonly times: { step: Step; at: number }[] = [];

  constructor(
    private readonly el: BootElements,
    private readonly t: Record<string, string | undefined>,
    private readonly files: () => { done: number; asked: number; failed?: number },
    /** seconds a whole start usually takes, to pace the estimate of steps that fetch nothing */
    private readonly usualSeconds = 20,
  ) {}

  private base = { done: 0, asked: 0, failed: 0 };

  /** A step begins: it is named, and the page is given a frame to show it before the work goes on. */
  async step(key: Step): Promise<void> {
    this.check();
    const i = STEPS.findIndex((s) => s.key === key);
    if (i < 0) return;
    this.index = i;
    this.began = performance.now();
    const f = this.files();
    this.base = { done: f.done, asked: f.asked, failed: f.failed ?? 0 };
    this.times.push({ step: key, at: Math.round(performance.now()) });
    this.el.text.textContent = this.t[key] ?? key;
    this.render();
    this.timer ??= setInterval(() => this.render(), 250);
    // (a frame's grace, so that the name of the step is painted before the work that follows takes the thread; in a
    // tab in the background the start waits until the visitor comes back)
    await breathe();
    this.check();
  }

  /** Throw if the start has been stopped: every step and every pause asks, so that nothing goes on after a loss. */
  private check(): void {
    if (this.stopped) throw new Stopped(this.stopped);
  }

  private render(): void {
    if (this.index < 0) return;
    const s = STEPS[this.index]!;
    const now = this.files();
    const counted = { done: now.done - this.base.done, asked: now.asked - this.base.asked, failed: (now.failed ?? 0) - this.base.failed };
    const part = within(s.files ? counted : undefined, (performance.now() - this.began) / 1000, s.share * this.usualSeconds);
    // (the bar never goes back)
    this.shown = Math.max(this.shown, overall(this.index, part));
    const pct = Math.round(this.shown * 100);
    this.el.bar.style.inlineSize = `${pct}%`;
    this.el.meter.setAttribute("aria-valuenow", String(pct));
    const line = (this.t.load_step ?? "Step {step} of {steps}, about {pct}%")
      .replace("{step}", String(this.index + 1))
      .replace("{steps}", String(STEPS.length))
      .replace("{pct}", String(pct));
    const fill = (k: string, fallback: string, n: Record<string, number>): string => Object.entries(n).reduce((x, [key, v]) => x.replace(`{${key}}`, String(v)), this.t[k] ?? fallback);
    const fileLine = s.files && counted.asked > 0 ? ` · ${fill("load_files", "{done} of {total} files", { done: counted.done - counted.failed, total: counted.asked })}${counted.failed > 0 ? ` · ${fill("load_failed", "{n} could not be fetched", { n: counted.failed })}` : ""}` : "";
    this.el.step.textContent = line + fileLine;
    // (what a screen reader is told of the bar: the same words, the percentage called an estimate in them)
    this.el.meter.setAttribute("aria-valuetext", line);
  }

  /** A pause inside a long step: the thread is given back for a turn (the bar is brought up to date at most ten
   * times a second); in a hidden tab the start waits; a stopped start goes no further. */
  async pause(): Promise<void> {
    this.check();
    const now = performance.now();
    if (now - this.lastRender > 100) {
      this.render();
      this.lastRender = now;
    }
    await whileHidden();
    await yieldNow();
    this.check();
  }

  /** The first picture is drawn: the bar is full, and nothing more is counted. */
  done(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    this.shown = 1;
    this.render();
  }

  /** The start failed, or was stopped (`why`): the counting stops where it was, and any step or pause still to come
   * throws `Stopped`. */
  stop(why?: string): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    if (why) this.stopped ??= why;
  }
  get isStopped(): boolean {
    return this.stopped !== undefined;
  }
}
