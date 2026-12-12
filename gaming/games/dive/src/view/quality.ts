// The graphics levels of DIVE, the visitor's own settings, and which level a device is started at.
//
// One sea is drawn at every level: the same ground, the same seeds, the same rock and coral in the same places, the
// same bodies a diver cannot swim through, the same records. A level changes only how finely that sea is drawn and
// how far. The levels run from Extreme, the finest DIVE can draw and never lowered for the sake of weaker machines,
// down to Low; "auto" is not a level but the choice to let the page pick one and keep the picture smooth
// (view/govern.ts). The founder's requirement of 9 December 2026, as the outside review of that day wrote it down
// (finding E02a): keep a flagship level, adapt to each visitor's hardware, and do not hold a capable machine to
// the limits of a weak one.
//
// Nothing here touches the renderer or the page: it is tables and plain rules, so that they can be tested alone.

export type Tier = "extreme" | "ultra" | "high" | "balanced" | "low";
/** The levels, finest first. */
export const TIERS: readonly Tier[] = ["extreme", "ultra", "high", "balanced", "low"];

export interface Quality {
  tier: Tier;
  /** most backing-store pixels per CSS pixel */
  pixelRatio: number;
  samples: number;
  rings: number;
  spokes: number;
  ripple: number;
  caustic: number;
  causticGrid: number;
  /** steps of the march that draws the shafts of light; 0 for none */
  shafts: number;
  cloud: number;
  bloom: boolean;
  /** metres of floor drawn round the diver */
  reach: number;
  /** side of the sun's shadow map in texels; 0 for no shadows */
  shadow: number;
  /** how many specks hang in the cube of water that goes with the diver; 0 for none */
  motes: number;
  /** which copies of the photographs and scans are fetched: a level never fetches a finer copy than its own */
  media: "1k" | "2k";
  /** how obliquely a photograph is still read sharply */
  anisotropy: number;
  /** how far a rock or a colony keeps a finer shape, as a multiple of the distances its kind was given */
  detail: number;
  /** metres round the diver in which the reef's rock stands, and in which coral and sea grass live on it */
  rockReach: number;
  lifeReach: number;
  /** metres round the diver in which the reef's own rock is cut fine, and coarse */
  crust: readonly [number, number];
  /** side of the pictures the court's cut stone and tile are painted into */
  court: number;
  /**
   * The finest shape that is fetched of the reef's rock and of its coral: 0 is the finest there is. A level that
   * draws nothing finer than a coarser shape does not fetch the finer ones. (The rock's second shape is fetched at
   * every level: where coral grows on a rock is read from it, and the reef is one reef.)
   */
  shapes: readonly [rock: number, coral: number];
}

// (High is the level every picture and measurement before 9 December 2026 was taken at; it, Ultra, Balanced and Low
// draw what they drew then. Extreme is new and is every measure above Ultra: see docs/gaming/dive/graphics-levels.md.)
export const QUALITY: Record<Tier, Quality> = {
  extreme: { tier: "extreme", pixelRatio: 2, samples: 4, rings: 520, spokes: 640, ripple: 512, caustic: 2048, causticGrid: 896, shafts: 64, cloud: 4, bloom: true, reach: 620, shadow: 8192, motes: 20000, media: "2k", anisotropy: 16, detail: 1.6, rockReach: 170, lifeReach: 95, crust: [30, 96], court: 4096, shapes: [0, 0] },
  ultra: { tier: "ultra", pixelRatio: 2, samples: 4, rings: 440, spokes: 540, ripple: 512, caustic: 1024, causticGrid: 640, shafts: 40, cloud: 4, bloom: true, reach: 520, shadow: 4096, motes: 14000, media: "2k", anisotropy: 8, detail: 1, rockReach: 130, lifeReach: 70, crust: [22, 76], court: 2048, shapes: [0, 0] },
  high: { tier: "high", pixelRatio: 1.5, samples: 4, rings: 360, spokes: 448, ripple: 256, caustic: 1024, causticGrid: 448, shafts: 28, cloud: 3, bloom: true, reach: 420, shadow: 2048, motes: 9000, media: "2k", anisotropy: 8, detail: 1, rockReach: 130, lifeReach: 70, crust: [22, 76], court: 2048, shapes: [0, 0] },
  balanced: { tier: "balanced", pixelRatio: 1.25, samples: 2, rings: 260, spokes: 320, ripple: 256, caustic: 512, causticGrid: 288, shafts: 18, cloud: 2, bloom: true, reach: 320, shadow: 1024, motes: 5000, media: "1k", anisotropy: 8, detail: 1, rockReach: 128, lifeReach: 45, crust: [22, 76], court: 2048, shapes: [0, 0] },
  low: { tier: "low", pixelRatio: 1, samples: 0, rings: 170, spokes: 200, ripple: 128, caustic: 256, causticGrid: 160, shafts: 0, cloud: 0, bloom: false, reach: 240, shadow: 0, motes: 2000, media: "1k", anisotropy: 2, detail: 1, rockReach: 96, lifeReach: 45, crust: [22, 76], court: 1024, shapes: [1, 2] },
};

/** A level as an address may name it: the names above, "mobile" as Low was called before 9 December 2026. */
export function tierOf(name: string | null | undefined): Tier | undefined {
  if (name === "mobile") return "low";
  return (TIERS as readonly string[]).includes(name ?? "") ? (name as Tier) : undefined;
}

/** The level next below one, and next above (undefined at either end). */
export const below = (tier: Tier): Tier | undefined => TIERS[TIERS.indexOf(tier) + 1];
export const above = (tier: Tier): Tier | undefined => TIERS[TIERS.indexOf(tier) - 1];

// ---------------------------------------------------------------------------------------------------------------
// The visitor's settings

/** The shares a lever may be set to by hand. */
export const SCALES = [0.5, 0.6, 0.75, 0.85, 1] as const;
export const DETAILS = [0.55, 0.7, 0.85, 1] as const;
export const DENSITIES = [0.7, 0.8, 0.9, 1] as const;
/**
 * Frames a second a visitor may ask the page to hold: 0 is "as many as the screen shows". Sixty is what is held
 * unless the visitor says otherwise: on a screen that shows a hundred and twenty, a sea held to all of them would be
 * drawn more coarsely than the same machine draws it at sixty, and the level is for the picture first.
 */
export const RATES = [60, 30, 0] as const;

export interface Settings {
  /** "auto": the page picks the level and keeps the picture smooth; a name: that level, as it is */
  level: "auto" | Tier;
  /** the share of the level's own pixels that is drawn (the page's words and buttons stay sharp whatever it is) */
  scale: "auto" | number;
  /** frames a second to hold; 0: as many as the screen shows */
  rate: number;
  /** the share of the level's fineness of rock and coral, and of the reef's reach */
  detail: "auto" | number;
  density: "auto" | number;
  /** "level": as the level has it; otherwise turned down or off */
  shadows: "level" | "off";
  shafts: "level" | "off";
  caustics: "level" | "coarse";
  textures: "level" | "1k";
  effects: "level" | "off";
}

export const RECOMMENDED: Settings = { level: "auto", scale: "auto", rate: 60, detail: "auto", density: "auto", shadows: "level", shafts: "level", caustics: "level", textures: "level", effects: "level" };

const oneOf = <T>(v: unknown, list: readonly T[], otherwise: T): T => (list.includes(v as T) ? (v as T) : otherwise);

/** Settings as they were kept, with anything missing, unknown or out of range put back to what is recommended. */
export function settingsOf(kept: unknown): Settings {
  const k = (kept && typeof kept === "object" ? kept : {}) as Record<string, unknown>;
  const share = (v: unknown, list: readonly number[]): "auto" | number => (typeof v === "number" && list.includes(v) ? v : "auto");
  return {
    level: k.level === "auto" ? "auto" : (tierOf(typeof k.level === "string" ? k.level : null) ?? "auto"),
    scale: share(k.scale, SCALES),
    rate: oneOf(k.rate, RATES as readonly number[], 60),
    detail: share(k.detail, DETAILS),
    density: share(k.density, DENSITIES),
    shadows: oneOf(k.shadows, ["level", "off"] as const, "level"),
    shafts: oneOf(k.shafts, ["level", "off"] as const, "level"),
    caustics: oneOf(k.caustics, ["level", "coarse"] as const, "level"),
    textures: oneOf(k.textures, ["level", "1k"] as const, "level"),
    effects: oneOf(k.effects, ["level", "off"] as const, "level"),
  };
}

/** True when two sets of settings differ in something that the sea must be built again for (a short reload that keeps the diver's place). */
export function rebuilds(a: Settings, b: Settings): boolean {
  return a.level !== b.level || a.shadows !== b.shadows || a.shafts !== b.shafts || a.caustics !== b.caustics || a.textures !== b.textures || a.effects !== b.effects;
}

// ---------------------------------------------------------------------------------------------------------------
// Which level a device is started at

/**
 * What the page can tell of the device without asking anything of it that it does not need to draw: whether the
 * graphics interface DIVE is written for is there, how many threads and (where the browser says) how much memory,
 * and whether it is held in the hand. Nothing of it is kept or sent anywhere.
 */
export interface Device {
  /** WebGPU, and not a software stand-in for it */
  webgpu: boolean;
  cores: number;
  /** gigabytes, where the browser tells (it rounds down and stops at 8) */
  memory?: number;
  /** a touch screen with no mouse or keyboard to it */
  handheld: boolean;
}

/**
 * What this device did the last times, kept on the device alone (localStorage) so that the next visit starts at the
 * right level: the finest level it held at full with nothing lowered, and a level that proved too much for it.
 */
export interface Remembered {
  held?: Tier;
  ceiling?: Tier;
  /** how many starts in a row never reached a steady picture, and at which level */
  unfinished?: number;
  unfinishedAt?: Tier;
}

export function rememberedOf(kept: unknown): Remembered {
  const k = (kept && typeof kept === "object" ? kept : {}) as Record<string, unknown>;
  const out: Remembered = {};
  const held = tierOf(typeof k.held === "string" ? k.held : null);
  const ceiling = tierOf(typeof k.ceiling === "string" ? k.ceiling : null);
  if (held) out.held = held;
  if (ceiling) out.ceiling = ceiling;
  if (typeof k.unfinished === "number" && k.unfinished > 0 && k.unfinished < 100) out.unfinished = Math.floor(k.unfinished);
  const at = tierOf(typeof k.unfinishedAt === "string" ? k.unfinishedAt : null);
  if (at) out.unfinishedAt = at;
  return out;
}

export type Why =
  /** the visitor chose this level */
  | "chosen"
  /** an address named it (the tools, and a link that says ?q=) */
  | "address"
  /** no WebGPU: the lightest level, on the browser's older interface */
  | "fallback"
  | "handheld"
  | "modest"
  | "capable"
  /** this device held the level below at full the last time */
  | "held"
  /** this device was started at a level it could not hold, and is kept below it */
  | "ceiling"
  /** the last starts never reached a steady picture: the lightest level, whatever was chosen, until the visitor says otherwise */
  | "recovery";

/** The level Auto starts a device at, and why. It starts no higher than High on a first visit: what it learns moves it from there. */
export function recommend(device: Device, remembered: Remembered = {}): { tier: Tier; why: Why } {
  if (!device.webgpu) return { tier: "low", why: "fallback" };
  if (device.handheld) return { tier: "low", why: "handheld" };
  let tier: Tier = "high";
  let why: Why = "capable";
  if (device.cores <= 4 || (device.memory !== undefined && device.memory <= 4)) {
    tier = "balanced";
    why = "modest";
  }
  // one level above the finest it has held at full
  if (remembered.held) {
    const next = above(remembered.held) ?? remembered.held;
    if (TIERS.indexOf(next) < TIERS.indexOf(tier)) {
      tier = next;
      why = "held";
    }
  }
  // and never a level that proved too much, nor one above it
  if (remembered.ceiling) {
    const most = below(remembered.ceiling) ?? remembered.ceiling;
    if (TIERS.indexOf(tier) < TIERS.indexOf(most)) {
      tier = most;
      why = "ceiling";
    }
  }
  return { tier, why };
}

/** How many unfinished starts in a row put the page into its lightest level whatever was chosen. */
export const RECOVER_AFTER = 2;

export interface Plan {
  tier: Tier;
  why: Why;
  quality: Quality;
  /** true when the page keeps the picture smooth by itself (Auto), false when a level was chosen and stands as it is */
  governed: boolean;
  /** the levers the governor may move: one set by hand is not its to move */
  free: { scale: boolean; detail: boolean; density: boolean };
  /** the levers as the sea starts */
  scale: number;
  detail: number;
  density: number;
  /** milliseconds a frame to hold; 0: the screen's own */
  target: number;
}

/**
 * What is drawn, from the visitor's settings, the device, and (for the tools) a level named in the address. A level
 * named in the address stands exactly as its table says, with nothing governed, so that a measurement or a picture
 * is of that level and no other.
 */
export function plan(settings: Settings, device: Device, remembered: Remembered = {}, address?: Tier): Plan {
  let tier: Tier;
  let why: Why;
  let governed = false;
  let s = settings;
  if (address) {
    tier = address;
    why = "address";
    s = { ...RECOMMENDED, level: address };
  } else if ((remembered.unfinished ?? 0) >= RECOVER_AFTER && (remembered.unfinishedAt ?? "low") !== "low") {
    tier = "low";
    why = "recovery";
    s = { ...RECOMMENDED, level: "low" };
  } else if (settings.level === "auto") {
    ({ tier, why } = recommend(device, remembered));
    governed = true;
  } else {
    tier = settings.level;
    why = "chosen";
    // (without WebGPU only the lightest level can be drawn at all)
    if (!device.webgpu) {
      tier = "low";
      why = "fallback";
    }
  }
  const q: Quality = { ...QUALITY[tier] };
  if (s.shadows === "off") q.shadow = 0;
  if (s.shafts === "off") q.shafts = 0;
  if (s.caustics === "coarse") {
    q.caustic = Math.min(q.caustic, 256);
    q.causticGrid = Math.min(q.causticGrid, 160);
  }
  if (s.textures === "1k") q.media = "1k";
  if (s.effects === "off") {
    q.bloom = false;
    q.motes = 0;
  }
  const lever = (v: "auto" | number): number => (v === "auto" ? 1 : v);
  return {
    tier,
    why,
    quality: q,
    governed,
    // (Auto moves what was left to it; with a level chosen by hand, only a lever expressly left on "auto" beside a hand-set one is not moved at all)
    free: { scale: governed && s.scale === "auto", detail: governed && s.detail === "auto", density: governed && s.density === "auto" },
    scale: lever(s.scale),
    detail: lever(s.detail),
    density: lever(s.density),
    // (a level named in the address is held to nothing: its frames are whatever the machine makes of it)
    target: address || s.rate <= 0 ? 0 : 1000 / s.rate,
  };
}

/**
 * What to keep of a sitting, for the next one on this device. `steady`: the picture was reached and held. `lowest`:
 * the lowest rung the governor went to and stayed at (0: nothing was lowered), of `rungs`. `seconds`: how long the
 * sitting was watched.
 */
export function learn(before: Remembered, tier: Tier, sitting: { governed: boolean; seconds: number; settled: number; rungs: number }): Remembered {
  const out: Remembered = { ...before };
  delete out.unfinished;
  delete out.unfinishedAt;
  if (!sitting.governed || sitting.seconds < 60) return out;
  if (sitting.settled === 0) {
    // held at full: remembered if it is finer than what was remembered, and no longer a ceiling
    if (!out.held || TIERS.indexOf(tier) < TIERS.indexOf(out.held)) out.held = tier;
    if (out.ceiling && TIERS.indexOf(out.ceiling) >= TIERS.indexOf(tier)) delete out.ceiling;
  } else if (sitting.settled >= Math.min(3, sitting.rungs - 1)) {
    // lowered a good way and kept there: too much for this device
    if (!out.ceiling || TIERS.indexOf(tier) > TIERS.indexOf(out.ceiling)) out.ceiling = tier;
    if (out.held && TIERS.indexOf(out.held) <= TIERS.indexOf(tier)) out.held = below(tier);
    if (!out.held) delete out.held;
  }
  return out;
}
