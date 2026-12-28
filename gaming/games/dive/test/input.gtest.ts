import { describe, expect, it } from "vitest";
import { InputState, stickVector } from "../src/ui/input";

describe("the touch stick", () => {
  it("rests in a dead zone round the centre", () => {
    expect(stickVector(4, -3, 50)).toEqual({ f: 0, s: 0 });
  });

  it("pushes forward, back and sideways in the direction of the thumb", () => {
    expect(stickVector(0, -50, 50).f).toBeCloseTo(1);
    expect(stickVector(0, 50, 50).f).toBeCloseTo(-1);
    expect(stickVector(50, 0, 50).s).toBeCloseTo(1);
    expect(stickVector(-50, 0, 50).s).toBeCloseTo(-1);
  });

  it("keeps a part push as part speed", () => {
    const v = stickVector(0, -25, 50);
    expect(v.f).toBeGreaterThan(0.4);
    expect(v.f).toBeLessThan(0.5);
    expect(v.s).toBe(0);
  });

  it("never passes one however far the thumb goes", () => {
    const v = stickVector(500, -500, 50);
    expect(Math.hypot(v.f, v.s)).toBeCloseTo(1);
    expect(v.f).toBeCloseTo(Math.SQRT1_2);
    expect(v.s).toBeCloseTo(Math.SQRT1_2);
  });
});

describe("joined keyboard and touch input", () => {
  it("reads the keyboard as before", () => {
    const input = new InputState();
    input.keyDown("KeyW");
    input.keyDown("KeyD");
    input.keyDown("Space");
    input.keyDown("ShiftLeft");
    expect(input.kick()).toEqual({ f: 1, s: 1, u: 1, fast: true });
    input.keyUp("KeyW");
    expect(input.kick().f).toBe(0);
  });

  it("reads the stick and the touch buttons as one kick", () => {
    const input = new InputState();
    input.setStick(0.5, -0.25);
    input.setAscending(true);
    input.setTouchFast(true);
    expect(input.kick()).toEqual({ f: 0.5, s: -0.25, u: 1, fast: true });
    input.setAscending(false);
    input.setDescending(true);
    expect(input.kick().u).toBe(-1);
  });

  it("clamps keyboard and touch together instead of doubling them", () => {
    const input = new InputState();
    input.keyDown("KeyW");
    input.setStick(0.75, 0.75);
    expect(input.kick().f).toBe(1);
    expect(input.kick().s).toBe(0.75);
  });

  it("forgets every held input when the visitor leaves the page", () => {
    const input = new InputState();
    input.keyDown("ArrowUp");
    input.setStick(1, 1);
    input.setDescending(true);
    input.setTouchFast(true);
    input.reset();
    expect(input.kick()).toEqual({ f: 0, s: 0, u: 0, fast: false });
  });
});
