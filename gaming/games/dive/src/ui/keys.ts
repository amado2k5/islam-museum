// Which key does what.
//
// One table. The sea reads the diver's kick from it (main.ts) and the card of controls is written from it
// (ui/help.ts), so the card cannot say one thing while the keys do another.
import type { Kick } from "./diver";
import type { Strings } from "./plaques";

/** Each act, and the keys that do it, as a keyboard event names them in `code`: the key's place on the board,
 * whatever letter the reader's layout prints on it. */
export const KEYS = {
  forward: ["KeyW", "ArrowUp"],
  back: ["KeyS", "ArrowDown"],
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  up: ["Space", "KeyE"],
  down: ["KeyC", "KeyQ"],
  fast: ["ShiftLeft", "ShiftRight"],
  card: ["Enter", "KeyF"],
  sound: ["KeyM"],
  lamp: ["KeyL"],
  help: ["KeyH"],
} as const satisfies Record<string, readonly string[]>;
export type Act = keyof typeof KEYS;

/** The acts whose letter stands for a word (M for the sound, L for the lamp, H for the help, F to open a card). Those go by the
 * letter printed on the key, wherever the reader's layout puts it; the keys that move the diver go by their place
 * under the hand, whatever is printed on them. */
export const BY_LETTER: readonly Act[] = ["card", "sound", "lamp", "help"];
const byLetter = (act: Act): boolean => BY_LETTER.includes(act);
/** the places under the hand that move the diver: a letter printed on one of them is not also a letter key */
const MOVES: ReadonlySet<string> = new Set((Object.keys(KEYS) as Act[]).filter((a) => !byLetter(a)).flatMap((a) => KEYS[a] as readonly string[]));

/**
 * Is this press one of the keys of this act? `code` is the key's place and `key` what it types. A key that moves
 * the diver is known by its place. A letter key is known by its letter where the layout types a Latin one (on a
 * French board M stands where the semicolon does on an English one); where the layout types another script, or
 * nothing is told, by its place on an English board, which such boards print beside their own letters.
 */
export function does(act: Act, code: string, key = ""): boolean {
  const codes = KEYS[act] as readonly string[];
  if (!byLetter(act)) return codes.includes(code);
  const latin = /^[a-z]$/i.test(key);
  const otherScript = key === "" || (!latin && /^\p{L}$/u.test(key));
  return codes.some((c) => {
    if (!c.startsWith("Key")) return c === code;
    if (latin) return c.slice(3) === key.toUpperCase() && !MOVES.has(code);
    return otherScript && c === code;
  });
}

const held = (keys: ReadonlySet<string>, act: Act): boolean => KEYS[act].some((k) => keys.has(k));

/** The diver's kick from the keys held down: two keys that pull against each other come to nothing. */
export function kickOf(keys: ReadonlySet<string>): Kick {
  const pull = (a: Act, b: Act): number => (held(keys, a) ? 1 : 0) - (held(keys, b) ? 1 : 0);
  return { f: pull("forward", "back"), s: pull("right", "left"), u: pull("up", "down"), fast: held(keys, "fast") };
}

/** The lines of the card, in the order they are read: the acts a line stands for, and the string that says what
 * they do. (The mouse's line is not a key and is written in ui/help.ts, after `fast`.) */
export const LINES: readonly { acts: readonly Act[]; says: string }[] = [
  { acts: ["forward"], says: "help_forward" },
  { acts: ["back"], says: "help_back" },
  { acts: ["left", "right"], says: "help_side" },
  { acts: ["up"], says: "help_up" },
  { acts: ["down"], says: "help_down" },
  { acts: ["fast"], says: "help_fast" },
  { acts: ["card"], says: "help_card" },
  { acts: ["sound"], says: "help_sound" },
  { acts: ["lamp"], says: "help_lamp" },
  { acts: ["help"], says: "help_again" },
];

/** What a keyboard's layout says is printed on a key (the browser's own map, where it has one). */
export interface Layout {
  get(code: string): string | undefined;
}

const ARROWS: Readonly<Record<string, string>> = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };

/** What is printed on a key: an arrow, the key's name in the reader's language, or what its place types. That is
 * the layout's own where the browser can tell and it is a plain Latin letter or sign (on a French board the key in
 * W's place is printed Z); a board of another script carries the English letter beside its own, so that one is
 * kept. A letter key (`byItsLetter`) is its letter on every board. */
export function cap(code: string, t: Strings, layout?: Layout, byItsLetter = false): string {
  const arrow = ARROWS[code];
  if (arrow) return arrow;
  if (code === "Space") return t.key_space!;
  if (code.startsWith("Shift")) return t.key_shift!;
  if (code === "Enter") return t.key_enter!;
  if (code.startsWith("Key")) {
    const own = byItsLetter ? undefined : layout?.get(code);
    return own && /^[\x21-\x7e]$/.test(own) ? own.toUpperCase() : code.slice(3);
  }
  return code;
}

/** The caps of a line: letters and named keys first, then the arrows, each once. */
export function capsOf(acts: readonly Act[], t: Strings, layout?: Layout): string[] {
  const keys = acts.flatMap((a) => (KEYS[a] as readonly string[]).map((code) => ({ code, letter: byLetter(a) })));
  const first = keys.filter((k) => !ARROWS[k.code]);
  const arrows = keys.filter((k) => ARROWS[k.code]);
  return [...new Set([...first, ...arrows].map((k) => cap(k.code, t, layout, k.letter)))];
}
