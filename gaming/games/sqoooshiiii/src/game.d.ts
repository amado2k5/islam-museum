export interface FruitWords { name: string; hint: [string, string] }
export interface Options {
  /** Folder of the pictures, ending in "/"; null draws every part in code. */
  media?: string | null;
  /** The words for each fruit, by the game's own name for it. */
  fruits?: Record<string, FruitWords>;
  /** The sound button's labels. */
  ui?: { on: string; off: string; all: string; buzz: string; none: string };
}
/** Starts the game on the page's #c canvas, with #nav, #snd, #full and #hint around it. */
export function sqoooshiiii(options?: Options): void;
