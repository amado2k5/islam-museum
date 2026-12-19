// How DIVE chooses the record card at a plaque, especially after the diver has shut one while standing beside it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { choosePlaque, isTap, TAP_SLOP, type Plaque } from "../src/ui/plaques";

const plaque = (id: string, x: number, r = 5): Plaque => ({ id, x, y: 0, z: 0, r, note: "own", also: [] });
const two = [plaque("object/one", 0), plaque("object/two", 3)];
const at = (x: number) => ({ x, y: 0, z: 0 });

describe("the record cards of DIVE", () => {
  it("opens the nearest plaque in reach and none beyond it", () => {
    expect(choosePlaque(at(1), two, -1, -1).best).toBe(0);
    expect(choosePlaque(at(2.2), two, -1, -1).best).toBe(1);
    expect(choosePlaque(at(8), two, -1, -1).best).toBe(-1);
  });

  it("leaves a plaque shut while the diver is still beside it", () => {
    const choice = choosePlaque(at(1), two, -1, 0);
    expect(choice.best).toBe(1);
    expect(choice.dismissed).toBe(0);
    expect(choosePlaque(at(0), [two[0]!], -1, 0).best).toBe(-1);
  });

  it("keeps it shut through the card's little past-reach, then lets it be met again after the diver has gone away", () => {
    const one = [two[0]!];
    expect(choosePlaque(at(6.1), one, -1, 0)).toEqual({ best: -1, dismissed: 0 });
    expect(choosePlaque(at(6.3), one, -1, 0)).toEqual({ best: -1, dismissed: -1 });
    expect(choosePlaque(at(4.9), one, -1, -1)).toEqual({ best: 0, dismissed: -1 });
  });

  it("keeps the open card a little past its reach, as before", () => {
    expect(choosePlaque(at(6.1), [two[0]!], 0, -1).best).toBe(0);
    expect(choosePlaque(at(6.3), [two[0]!], 0, -1).best).toBe(-1);
  });

  it("knows a tap from a drag that turns the sea", () => {
    expect(isTap(100, 100, 100 + TAP_SLOP, 100)).toBe(true);
    expect(isTap(100, 100, 100 + TAP_SLOP + 1, 100)).toBe(false);
    expect(isTap(100, 100, 108, 108)).toBe(true);
  });

  it("is joined to a close control and to tapping outside the card", () => {
    const plaques = readFileSync(new URL("../src/ui/plaques.ts", import.meta.url), "utf8");
    const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
    const css = readFileSync(new URL("../src/ui/dive.css", import.meta.url), "utf8");
    expect(plaques).toContain('el("button", "plaque-close", "×")');
    expect(plaques).toContain('"pointerdown"');
    expect(plaques).toContain("this.card.contains(e.target)");
    expect(plaques).toContain("isTap(from.x, from.y, e.clientX, e.clientY)");
    expect(plaques).toContain('"pointermove"');
    expect(plaques).toContain("a drag that comes back to where it began is still a drag");
    expect(plaques).toContain("this.dismissed = this.shown");
    // (the cards of every place go to the one set of plaques, with the picture it listens on)
    expect(main).toContain("[...(court?.plaques() ?? []), ...(observatory?.plaques() ?? []), ...(noria?.plaques() ?? []), ...(well?.plaques() ?? []), ...(chamber?.plaques() ?? []), ...(mill?.plaques() ?? []), ...(tower?.plaques() ?? [])]");
    expect(main).toContain("new Plaques(store, hud, live, t, cards, canvas)");
    expect(css).toContain(".plaque-close");
  });
});
