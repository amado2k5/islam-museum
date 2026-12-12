// The promotional film (tools/film-shots.ts, tools/film-cut.json): that the cut joins the shots as they are filmed,
// that both languages say the same lines over the same shots, and that what the film writes on the picture keeps
// to what the record says of DIVE.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fastest, poseAt } from "../tools/film-path";
import { SHOTS } from "../tools/film-shots";

interface Line { id: string; from: number; to: number; at: number; says: [number, string][] }
interface Tongue { direction: string; words: Record<string, string>; lines: Line[] }
const cut = JSON.parse(readFileSync(new URL("../tools/film-cut.json", import.meta.url), "utf8")) as {
  framesASecond: number;
  shots: [string, number][];
  underWater: [number, number][];
  marks: { filmed: [number, number]; name: [number, number]; court: [number, number]; end: number };
  en: Tongue;
  ar: Tongue;
};
const length = cut.shots.reduce((sum, [, seconds]) => sum + seconds, 0);
/** The shot on screen at a second of the film. */
const shotAt = (t: number): string => {
  let from = 0;
  for (const [name, seconds] of cut.shots) {
    if (t < from + seconds) return name;
    from += seconds;
  }
  return "after the end";
};
const startOf = (shot: string): number => cut.shots.slice(0, cut.shots.findIndex(([n]) => n === shot)).reduce((sum, [, s]) => sum + s, 0);

describe("the promotional film's shots (tools/film-shots.ts)", () => {
  it("are cut in the order and at the lengths they are filmed", () => {
    expect(cut.shots).toEqual(SHOTS.map((s) => [s.name, s.seconds]));
    expect(new Set(SHOTS.map((s) => s.name)).size).toBe(SHOTS.length);
    // (every shot is a whole number of frames, so the joined film is exactly as long as the sound laid under it)
    for (const s of SHOTS) expect((s.seconds * cut.framesASecond) % 1, s.name).toBe(0);
  });

  it("begin and end where their keys say, and none goes at a pace no camera in water would", () => {
    for (const s of SHOTS) {
      const a = poseAt(s, 0);
      const z = poseAt(s, 1);
      const first = s.keys[0]!.p;
      const last = s.keys[s.keys.length - 1]!.p;
      expect([a.x, a.y, a.z].map((n) => +n.toFixed(3)), s.name).toEqual(first);
      expect([z.x, z.y, z.z].map((n) => +n.toFixed(3)), s.name).toEqual(last);
      const pace = fastest(s, s.seconds);
      expect(pace.metres, `${s.name} goes ${pace.metres.toFixed(1)} m a second at its fastest`).toBeLessThan(7);
      expect(pace.degrees, `${s.name} turns ${pace.degrees.toFixed(0)} degrees a second at its fastest`).toBeLessThan(80);
    }
  });

  it("film the turtle only on a page of its own, at an early hour of its round (it is a long swim from a far hour)", () => {
    const turtle = SHOTS.filter((s) => s.follow?.kind === "turtle" || /turtle/.test(s.says));
    expect(turtle.map((s) => s.name)).toEqual(["arcade", "turtle"]);
    for (const s of turtle) {
      expect(s.fresh, s.name).toBe(true);
      expect(s.sea, s.name).toBeLessThan(40);
    }
  });

  it("show the visitor's own interface in one shot only: the one where a record of the museum opens", () => {
    expect(SHOTS.filter((s) => s.hud).map((s) => s.name)).toEqual(["astrolabe"]);
  });
});

describe("the promotional film's cut (tools/film-cut.json)", () => {
  it("says the same lines in both languages, each wholly inside the film and none over another", () => {
    expect(cut.ar.lines.map((l) => l.id)).toEqual(cut.en.lines.map((l) => l.id));
    for (const tongue of [cut.en, cut.ar]) {
      let free = 0;
      for (const l of tongue.lines) {
        const end = l.at + l.to - l.from;
        expect(l.at, l.id).toBeGreaterThanOrEqual(free);
        expect(end, l.id).toBeLessThanOrEqual(length - 1.5);
        free = end;
      }
    }
  });

  it("sets each line over the same shot in both languages (one picture serves both films)", () => {
    cut.en.lines.forEach((l, i) => expect(shotAt(cut.ar.lines[i]!.at), l.id).toBe(shotAt(l.at)));
    // and the lines that name what is on screen are over it
    const over = (id: string): string => shotAt(cut.en.lines.find((l) => l.id === id)!.at);
    expect(over("wonder")).toBe("arcade");
    expect(over("come")).toBe("plunge");
    expect(over("court")).toBe("found");
    expect(over("star")).toBe("tile");
    expect(over("astrolabe")).toBe("astrolabe");
    expect(over("free")).toBe("round");
    expect(over("sky")).toBe("ascent");
  });

  it("writes each line's captions in the order they are spoken, a few words at a time", () => {
    for (const tongue of [cut.en, cut.ar])
      for (const l of tongue.lines) {
        expect(l.says[0]![0], l.id).toBe(l.from);
        l.says.forEach(([at, words], i) => {
          if (i) expect(at, `${l.id}: ${words}`).toBeGreaterThan(l.says[i - 1]![0]);
          expect(at, `${l.id}: ${words}`).toBeLessThan(l.to);
          expect(words.split(/\s+/).length, words).toBeLessThanOrEqual(6);
        });
      }
  });

  it("keeps the sea's own sound to the seconds the camera is under water", () => {
    // (the opening shot is under water; the next begins over the waves and goes under; the last comes up for good)
    expect(cut.underWater[0]).toEqual([0, startOf("plunge")]);
    const [down, up] = cut.underWater[1]!;
    expect(shotAt(down)).toBe("plunge");
    expect(shotAt(up)).toBe("ascent");
    expect(cut.marks.end).toBeGreaterThan(up);
  });

  it("claims no more than the record does", () => {
    // the court is DIVE's own and copies no standing building: the film says "in the manner of", in both languages
    expect(cut.en.words.court).toMatch(/DIVE's own/);
    expect(cut.en.words.court).toMatch(/in the manner of/);
    expect(cut.ar.words.court).toMatch(/على طراز/);
    expect(cut.en.lines.find((l) => l.id === "court")!.says.map((s) => s[1]).join(" ")).toMatch(/in the manner of/);
    // "the first of its kind" is the museum's belief, and is said as one
    expect(cut.en.lines.find((l) => l.id === "first")!.says[0]![1]).toMatch(/^We believe/);
    expect(cut.ar.lines.find((l) => l.id === "first")!.says[0]![1]).toMatch(/^نحسبها/);
    // the closing card says it is an early preview and what it needs, and that the voice is not a person's
    expect(cut.en.words.endNote).toMatch(/early preview/);
    expect(cut.en.words.endNote).toMatch(/WebGPU/);
    expect(cut.ar.words.endNote).toMatch(/نسخة أولية/);
    expect(cut.en.words.credits).toMatch(/AI-narrated/);
    expect(cut.en.words.credits).toMatch(/frame by frame/);
    expect(cut.ar.words.credits).toMatch(/الذكاء الاصطناعي/);
    // no place that is not yet built is named
    const said = [cut.en, cut.ar].flatMap((t) => [...Object.values(t.words), ...t.lines.flatMap((l) => l.says.map((s) => s[1]))]).join(" ");
    for (const unbuilt of ["Baghdad", "Cairo", "Damascus", "Samarkand", "Istanbul", "Cordoba", "Córdoba", "بغداد", "القاهرة", "دمشق", "سمرقند", "إسطنبول", "قرطبة"]) expect(said).not.toContain(unbuilt);
  });

  it("writes the same things in both languages, and no bracket in the Arabic", () => {
    expect(Object.keys(cut.ar.words).sort()).toEqual(Object.keys(cut.en.words).sort());
    expect(cut.ar.direction).toBe("rtl");
    const arabic = [...Object.values(cut.ar.words), ...cut.ar.lines.flatMap((l) => l.says.map((s) => s[1]))].join(" ");
    expect(arabic).not.toMatch(/[()]/);
  });
});
