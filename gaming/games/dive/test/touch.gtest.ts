// The touch arithmetic of DIVE (src/ui/touch.ts): the stick, the buttons' kick, and how touch joins the keyboard.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mergeKicks, stickVector, TouchInput } from "../src/ui/touch";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;
const table = (lang: string): Record<string, string> => JSON.parse(readFileSync(new URL(`../i18n/${lang}.json`, import.meta.url), "utf8")) as Record<string, string>;

describe("the touch controls of DIVE", () => {
  it("is still at the stick's centre and in its dead zone", () => {
    expect(stickVector(0, 0, 50)).toEqual({ f: 0, s: 0 });
    expect(stickVector(3, -4, 50)).toEqual({ f: 0, s: 0 });
    expect(stickVector(0, -6, 50)).toEqual({ f: 0, s: 0 });
    expect(stickVector(0, 0, 0)).toEqual({ f: 0, s: 0 });
  });

  it("swims forward, back and to either side in the direction the stick is pushed", () => {
    expect(stickVector(0, -50, 50).f).toBeCloseTo(1);
    expect(stickVector(0, 50, 50).f).toBeCloseTo(-1);
    expect(stickVector(50, 0, 50).s).toBeCloseTo(1);
    expect(stickVector(-50, 0, 50).s).toBeCloseTo(-1);
    const diagonal = stickVector(30, -40, 50);
    expect(diagonal.f).toBeCloseTo(0.8);
    expect(diagonal.s).toBeCloseTo(0.6);
  });

  it("keeps a part-push analog, and clamps a finger beyond the rim without passing full speed", () => {
    const part = stickVector(0, -25, 50);
    expect(part.f).toBeCloseTo((0.5 - 0.12) / 0.88);
    expect(part.s).toBe(0);
    expect(stickVector(0, -120, 50).f).toBeCloseTo(1);
    const diagonal = stickVector(90, -120, 50);
    expect(Math.hypot(diagonal.f, diagonal.s)).toBeCloseTo(1);
  });

  it("reads the rise, dive and tow buttons as a kick, and resets them all", () => {
    const input = new TouchInput();
    expect(input.kick()).toEqual({ f: 0, s: 0, u: 0, fast: false });
    input.setAscending(true);
    input.setFast(true);
    expect(input.kick()).toEqual({ f: 0, s: 0, u: 1, fast: true });
    input.setAscending(false);
    input.setDescending(true);
    input.setStick(0.5, -0.25);
    expect(input.kick()).toEqual({ f: 0.5, s: -0.25, u: -1, fast: true });
    input.reset();
    expect(input.kick()).toEqual({ f: 0, s: 0, u: 0, fast: false });
  });

  it("joins keyboard and touch without either taking the diver past the analog reach", () => {
    expect(mergeKicks({ f: 1, s: -1, u: 1, fast: false }, { f: 0.5, s: -0.5, u: -1, fast: true })).toEqual({ f: 1, s: -1, u: 0, fast: true });
    expect(mergeKicks({ f: 0, s: 0, u: 0, fast: false }, { f: 0.4, s: 0.3, u: 0.5, fast: false })).toEqual({ f: 0.4, s: 0.3, u: 0.5, fast: false });
  });

  it("has its accessible names in every language", () => {
    for (const lang of LANGS) {
      const t = table(lang);
      for (const key of ["touch_controls", "touch_move", "touch_up", "touch_down", "touch_boost", "help_touch"]) expect(t[key]?.trim(), `${lang}: ${key}`).toBeTruthy();
      expect(t.help_touch).not.toMatch(/keyboard|clavier|teclado|papan ketik|klavye|کی بورڈ|لوحة مفاتيح/i);
    }
  });

  it("is joined into the sea with pointer cancellation handled", () => {
    const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
    expect(main).toContain("mergeKicks(kickOf(keys), touch.kick())");
    expect(main).toContain("new TouchControls(hud, touch, t)");
    expect(main).toContain("pointercancel");
    expect(main).toContain("lostpointercapture");
  });
});
