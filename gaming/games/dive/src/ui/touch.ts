// Touch swimming: the analog kick a finger gives, apart from the controls drawn on the page.
//
// The stick's arithmetic is plain and tested on its own. Screen up is forward, screen right is right; a small dead
// zone at the middle keeps the heel of a hand or a trembling finger from swimming by itself.
import type { Kick } from "./diver";

export const STICK_DEAD_ZONE = 0.12;

const clamp1 = (n: number): number => Math.max(-1, Math.min(1, n));

/** The diver's forward and sideways push from a finger's offset in pixels. */
export function stickVector(dx: number, dy: number, radius: number, deadZone = STICK_DEAD_ZONE): { f: number; s: number } {
  if (radius <= 0) return { f: 0, s: 0 };
  const x = dx / radius;
  const y = dy / radius;
  const distance = Math.hypot(x, y);
  if (distance <= deadZone) return { f: 0, s: 0 };
  const magnitude = Math.min(1, (distance - deadZone) / (1 - deadZone));
  const scale = magnitude / distance;
  return { f: -y * scale, s: x * scale };
}

/** Two ways of swimming at once, neither allowed past the diver's analog reach. */
export function mergeKicks(a: Kick, b: Kick): Kick {
  return { f: clamp1(a.f + b.f), s: clamp1(a.s + b.s), u: clamp1(a.u + b.u), fast: a.fast || b.fast };
}

/** What the touch controls are holding at this frame. */
export class TouchInput {
  private f = 0;
  private s = 0;
  private ascending = false;
  private descending = false;
  private fast = false;

  setStick(f: number, s: number): void {
    this.f = clamp1(f);
    this.s = clamp1(s);
  }

  setAscending(held: boolean): void {
    this.ascending = held;
  }

  setDescending(held: boolean): void {
    this.descending = held;
  }

  setFast(held: boolean): void {
    this.fast = held;
  }

  reset(): void {
    this.f = 0;
    this.s = 0;
    this.ascending = false;
    this.descending = false;
    this.fast = false;
  }

  kick(): Kick {
    return { f: this.f, s: this.s, u: (this.ascending ? 1 : 0) - (this.descending ? 1 : 0), fast: this.fast };
  }
}
