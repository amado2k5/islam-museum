// Which key does what (src/ui/keys.ts): the table the sea swims by and the card of controls is written from.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BY_LETTER, cap, capsOf, does, KEYS, kickOf, LINES, type Act } from "../src/ui/keys";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;
const table = (lang: string): Record<string, string> => JSON.parse(readFileSync(new URL(`../i18n/${lang}.json`, import.meta.url), "utf8")) as Record<string, string>;
const en = table("en");
const holding = (...codes: string[]): Set<string> => new Set(codes);

describe("the keys of DIVE", () => {
  it("swims forward and back, to either side, up and down, by either key of each", () => {
    expect(kickOf(holding())).toEqual({ f: 0, s: 0, u: 0, fast: false });
    const want: [Act, Partial<Record<"f" | "s" | "u", number>>][] = [
      ["forward", { f: 1 }],
      ["back", { f: -1 }],
      ["right", { s: 1 }],
      ["left", { s: -1 }],
      ["up", { u: 1 }],
      ["down", { u: -1 }],
    ];
    for (const [act, kick] of want)
      for (const code of KEYS[act]) expect(kickOf(holding(code)), `${act} by ${code}`).toEqual({ f: 0, s: 0, u: 0, fast: false, ...kick });
    // the ones the card names first: W and S or the arrows, Space to rise and C to dive
    expect(kickOf(holding("KeyW")).f).toBe(1);
    expect(kickOf(holding("ArrowDown")).f).toBe(-1);
    expect(kickOf(holding("Space")).u).toBe(1);
    expect(kickOf(holding("KeyC")).u).toBe(-1);
  });

  it("comes to nothing when two keys pull against each other, and tows with either Shift", () => {
    expect(kickOf(holding("KeyW", "KeyS")).f).toBe(0);
    expect(kickOf(holding("KeyA", "ArrowRight")).s).toBe(0);
    expect(kickOf(holding("Space", "KeyQ")).u).toBe(0);
    expect(kickOf(holding("KeyW", "KeyD", "KeyE"))).toEqual({ f: 1, s: 1, u: 1, fast: false });
    expect(kickOf(holding("ShiftLeft")).fast).toBe(true);
    expect(kickOf(holding("ShiftRight", "KeyW"))).toEqual({ f: 1, s: 0, u: 0, fast: true });
  });

  it("gives no key two acts", () => {
    const all = Object.values(KEYS).flat();
    expect(new Set(all).size).toBe(all.length);
    expect(does("sound", "KeyM")).toBe(true);
    expect(does("sound", "KeyH")).toBe(false);
    expect(does("help", "KeyH")).toBe(true);
  });

  it("knows a letter key by its letter and a key that moves the diver by its place", () => {
    expect(BY_LETTER).toEqual(["card", "sound", "lamp", "help"]);
    // an English board
    expect(does("sound", "KeyM", "m")).toBe(true);
    expect(does("help", "KeyH", "H")).toBe(true);
    expect(does("card", "KeyF", "f")).toBe(true);
    expect(does("card", "Enter", "Enter")).toBe(true);
    // a French board: M stands where the semicolon is on an English one, and that place types a comma
    expect(does("sound", "Semicolon", "m")).toBe(true);
    expect(does("sound", "KeyM", ",")).toBe(false);
    // the keys that move go by their place: the key printed Z on a French board swims forward
    expect(does("forward", "KeyW", "z")).toBe(true);
    expect(does("forward", "KeyZ", "w")).toBe(false);
    // an Arabic board types its own letter and prints the English one beside it: the place is kept
    expect(does("sound", "KeyM", "ة")).toBe(true);
    expect(does("help", "KeyH", "ا")).toBe(true);
    // nothing told of what the key types (a script's press): the place
    expect(does("help", "KeyH", "")).toBe(true);
    // a board that prints F on a key that moves the diver (Colemak, in E's place): the diver rises and no card opens
    expect(does("up", "KeyE", "f")).toBe(true);
    expect(does("card", "KeyE", "f")).toBe(false);
  });

  it("says every act on the card, once, in words every language has", () => {
    const said = LINES.flatMap((l) => l.acts);
    expect([...said].sort()).toEqual(Object.keys(KEYS).sort());
    expect(new Set(said).size).toBe(said.length);
    for (const lang of LANGS) {
      const t = table(lang);
      for (const key of [...LINES.map((l) => l.says), "help", "help_mark", "help_title", "help_mouse", "help_look", "help_touch", "help_museum", "help_close", "help_hint", "key_space", "key_shift", "key_enter"])
        expect(t[key]?.trim(), `${lang}: ${key}`).toBeTruthy();
    }
    // the moving comes first, as the diver needs it
    expect(LINES.slice(0, 5).map((l) => l.says)).toEqual(["help_forward", "help_back", "help_side", "help_up", "help_down"]);
  });

  it("prints on a key what the reader's keyboard prints", () => {
    expect(cap("ArrowUp", en)).toBe("↑");
    expect(cap("ArrowLeft", en)).toBe("←");
    expect(cap("Space", en)).toBe("Space");
    expect(cap("Space", table("fr"))).toBe("Espace");
    expect(cap("ShiftRight", table("es"))).toBe("Mayús");
    expect(cap("Enter", table("fr"))).toBe("Entrée");
    // no layout known: the letter of the key's place
    expect(cap("KeyW", en)).toBe("W");
    // a French board: the key in W's place is printed Z, and the one in A's place Q
    const azerty = new Map([["KeyW", "z"], ["KeyA", "q"], ["KeyQ", "a"]]);
    expect(cap("KeyW", en, azerty)).toBe("Z");
    expect(cap("KeyA", en, azerty)).toBe("Q");
    expect(cap("KeyS", en, azerty)).toBe("S");
    // an Arabic board carries the Latin letter beside its own: that one is kept
    expect(cap("KeyW", table("ar"), new Map([["KeyW", "ص"]]))).toBe("W");
    // a board that types a sign in that place (Dvorak types a comma where W is): the sign
    expect(cap("KeyW", en, new Map([["KeyW", ","]]))).toBe(",");
    // a letter key is its letter on every board: M on a French one, though its English place types a comma there
    expect(capsOf(["sound"], en, new Map([["KeyM", ","]]))).toEqual(["M"]);
    expect(capsOf(["down"], table("fr"), azerty)).toEqual(["C", "A"]);
    expect(capsOf(["left", "right"], table("fr"), azerty)).toEqual(["Q", "D", "←", "→"]);
  });

  it("sets a line's letters before its arrows, each once", () => {
    expect(capsOf(["forward"], en)).toEqual(["W", "↑"]);
    expect(capsOf(["left", "right"], en)).toEqual(["A", "D", "←", "→"]);
    expect(capsOf(["up"], en)).toEqual(["Space", "E"]);
    expect(capsOf(["down"], en)).toEqual(["C", "Q"]);
    expect(capsOf(["fast"], en)).toEqual(["Shift"]);
    expect(capsOf(["card"], en)).toEqual(["Enter", "F"]);
  });

  it("is the only place the sea reads its keys from", () => {
    const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
    expect(main).toContain("kickOf(keys)");
    expect(main).not.toMatch(/keys\.has\(/);
    expect(main).not.toMatch(/e\.code === "Key/);
  });
});
