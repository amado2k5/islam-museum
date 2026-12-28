import type { Kick } from "./diver";

export const STICK_DEAD_ZONE = 0.12;

const clamp1 = (n: number): number => Math.max(-1, Math.min(1, n));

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

export class InputState {
  private readonly keys = new Set<string>();
  private stickF = 0;
  private stickS = 0;
  private ascending = false;
  private descending = false;
  private touchFast = false;

  keyDown(code: string): void {
    this.keys.add(code);
  }

  keyUp(code: string): void {
    this.keys.delete(code);
  }

  setStick(f: number, s: number): void {
    this.stickF = clamp1(f);
    this.stickS = clamp1(s);
  }

  setAscending(held: boolean): void {
    this.ascending = held;
  }

  setDescending(held: boolean): void {
    this.descending = held;
  }

  setTouchFast(held: boolean): void {
    this.touchFast = held;
  }

  reset(): void {
    this.keys.clear();
    this.stickF = 0;
    this.stickS = 0;
    this.ascending = false;
    this.descending = false;
    this.touchFast = false;
  }

  kick(): Kick {
    const keyF = (this.keys.has("KeyW") || this.keys.has("ArrowUp") ? 1 : 0) - (this.keys.has("KeyS") || this.keys.has("ArrowDown") ? 1 : 0);
    const keyS = (this.keys.has("KeyD") || this.keys.has("ArrowRight") ? 1 : 0) - (this.keys.has("KeyA") || this.keys.has("ArrowLeft") ? 1 : 0);
    const keyU = (this.keys.has("Space") || this.keys.has("KeyE") ? 1 : 0) - (this.keys.has("KeyC") || this.keys.has("KeyQ") ? 1 : 0);
    return {
      f: clamp1(keyF + this.stickF),
      s: clamp1(keyS + this.stickS),
      u: clamp1(keyU + (this.ascending ? 1 : 0) - (this.descending ? 1 : 0)),
      fast: this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || this.touchFast,
    };
  }
}
