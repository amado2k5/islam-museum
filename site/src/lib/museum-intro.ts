// The words the homepage intros show (docs/engineering/museum-intro.md). Pure: it takes the page's UI strings and returns the
// small JSON block the homepage carries for its own language. Most lines are the homepage's existing strings (the title,
// the lede, the nine wings, the pillars); the few new ones live in data/museum-intro.json, in all seven languages.
import copy from "../data/museum-intro.json";

export const INTRO_IDS = ["gates", "dusk", "road", "manuscript", "astrolabe", "tiles", "rooms", "sands", "words", "garden", "field", "mosque", "caravan"] as const;
export const INTRO_WINGS = ["time", "place", "people", "ideas", "objects", "words", "living", "today", "made"] as const;
// Each language in its own name: the same line on every page, so it needs no translation.
export const INTRO_ENDONYMS = "العربية · English · اردو · Français · Español · Türkçe · Bahasa Indonesia";

export type Line = [string, string, string];
// A scene added after the first thirteen keeps its own words beside it, in site/src/data/intro/<id>.json: how many
// screens it scrolls for, and its caption lines (small line, title, body) in all seven languages. A string is plain
// text, "@path" for one of the page's own UI strings (i18n/<lang>.yaml), or "$key" for a shared line in museum-intro.json.
export interface SceneFile { pages?: number; caps: Record<string, string[][]> }
export interface IntroData {
  lang: string; dir: "ltr" | "rtl"; num: string; name: string;
  ui: { label: string; skip: string; scroll: string };
  wings: { k: string; t: string; b: string }[];
  cities: string[];
  t: Record<string, Line[]>;
}

// The second sentence of the homepage lede ("Every person, place, event ... connected ..."), in the page's language.
export function ledeRest(lede: string): string {
  const m = /[.۔]\s+/.exec(lede);
  return m ? lede.slice(m.index + m[0].length).trim() : "";
}

const at = (o: any, path: string): string => {
  const v = path.split(".").reduce((a: any, k) => (a == null ? a : a[k]), o);
  return typeof v === "string" ? v : "";
};
export function sceneLines(file: SceneFile, lang: string, T: any, c: any): Line[] {
  const word = (s: string | undefined): string => (!s ? "" : s.startsWith("@") ? at(T, s.slice(1)) : s.startsWith("$") ? at(c, s.slice(1)) : s);
  return (file.caps[lang] ?? file.caps.en).map((l): Line => [word(l[0]), word(l[1]), word(l[2])]);
}
// import.meta.glob("../data/intro/*.json") or a folder listing, keyed by scene id.
export const scenesFromGlob = (g: Record<string, unknown>): Record<string, SceneFile> =>
  Object.fromEntries(Object.entries(g).map(([k, v]) => [k.replace(/^.*\/([a-z]+)\.json$/, "$1"), v as SceneFile]));
// The first-paint script knows the first thirteen; the scenes with their own file are added to its list here.
export function introHead(raw: string, scenes: Record<string, SceneFile> = {}): string {
  const ids = Object.keys(scenes).sort();
  return raw
    .replace("/*+ids*/", ids.map((x) => " " + x).join(""))
    .replace("/*+long*/", ids.filter((x) => (scenes[x].pages ?? 5) !== 5).map((x) => `, ${x}: ${scenes[x].pages}`).join(""));
}

export function introData(lang: string, T: any, numLocale: string, scenes: Record<string, SceneFile> = {}): IntroData {
  const c = (copy as Record<string, any>)[lang] ?? (copy as Record<string, any>).en;
  const W = (k: string): Line => ["", T.wings[k].title, T.wings[k].blurb];
  const kick = (k: string): Line => [T.wings[k].title, "", T.wings[k].blurb];
  const title = [T.landing.title_pre, T.landing.title_strong, T.landing.title_post].join(" ").replace(/\s+/g, " ").trim();
  const pillar = (i: number): string => (typeof T.landing.pillars[i] === "string" ? T.landing.pillars[i] : "");
  const enter: Line = ["", c.come_in, ""];
  // The title of one of the museum's browsers (battles, journeys), as the small line over a caption.
  const browser = (k: string): string => T.explore?.pages?.[k]?.title ?? "";
  const more = Object.fromEntries(Object.keys(scenes).sort().map((id) => [id, sceneLines(scenes[id], lang, T, c)]));
  return {
    lang,
    dir: lang === "ar" || lang === "ur" ? "rtl" : "ltr",
    num: numLocale,
    name: T.name,
    ui: { label: c.label, skip: c.skip, scroll: c.scroll },
    wings: INTRO_WINGS.map((k) => ({ k, t: T.wings[k].title, b: T.wings[k].blurb })),
    cities: c.cities,
    t: {
      gates: [[T.name, c.without_walls, T.landing.wings_lede], enter],
      dusk: [[T.name, title, ""], ["", c.lede[0], ""], ["", c.lede[1], ""], ["", c.lede[2], ""], enter],
      road: [[T.wings.place.title, c.road, T.wings.place.blurb], ["", c.road_end, ""]],
      manuscript: [["", c.line, ""], kick("place"), kick("ideas"), kick("objects"), ["", pillar(2), pillar(1)]],
      astrolabe: [[T.wings.ideas.title, c.closer, T.wings.ideas.blurb], ["", c.back, ""], ["", c.connected, ledeRest(T.landing.lede)], enter],
      tiles: [["", c.pieces, ""], ["", c.placed, ""], ["", c.whole, ""], enter],
      rooms: [["", T.landing.wings, T.landing.wings_lede], enter],
      sands: [[T.wings.time.title, c.centuries, T.wings.time.blurb], ["", c.lede[2], ""]],
      words: [[T.name, T.tagline, ""], ["", c.seven, INTRO_ENDONYMS], ["", pillar(5), ""], ["", pillar(0), ""]],
      garden: [["", c.detail, ""], ["", c.back, ""], ["", c.fits, ""], enter],
      field: [[browser("battles"), c.field, ""], ["", c.field_camp, ""], ["", c.field_plain, ""], ["", c.field_after, ""], enter],
      mosque: [[T.wings.objects.title, c.mosque, ""], ...(c.levels as string[]).map((x): Line => ["", x, ""]), enter],
      caravan: [[browser("journeys"), c.caravan, ""], ["", c.caravan_day, ""], ["", c.caravan_night, ""], ["", c.caravan_end, ""]],
      ...more,
    },
  };
}

export const introReplayLabel = (lang: string): string => ((copy as Record<string, any>)[lang] ?? (copy as Record<string, any>).en).replay;

// The first-paint rules, inlined on the homepage only. The reserved scroll length exists from the first layout, so
// nothing shifts when the stage arrives; the cover hides the page until the stage is up (or the head script gives up).
// When the intro ends the homepage is already in place under it, and it stays put for a further stretch of scrolling
// (the page is stuck to the top of the window while that stretch passes), so the speed a reader carried out of the
// intro is spent on the entrance, not on the page below it. This is plain CSS: no scroll is caught or cancelled.
export const INTRO_CSS =
  'html[data-intro] body::before{content:"";display:block;flex:none;height:calc(var(--intro-pages,5)*100vh)}' +
  "html[data-intro] body{position:sticky;top:calc(var(--intro-pages,5)*-100vh)}" +
  'html[data-intro]::after{content:"";display:block;height:600vh}' +
  "html[data-intro]{overflow-anchor:none}" +
  'html[data-intro]:not([data-intro-open])::before{content:"";position:fixed;inset:0;z-index:2147482000;background:#0a2533}' +
  // The replay link needs scripts, and is not offered where the intro itself would not play. The second rule names the
  // row under the search field so that it out-ranks that row's own `.arrival-invitations a { display: inline-flex }`.
  'html:not(.js) .intro-replay,html:is([data-effects="reduced"],[data-motion="reduce"],[data-contrast="high"],[data-view="tv"]) .intro-replay{display:none}' +
  "@media (prefers-reduced-motion:reduce),(forced-colors:active){.arrival-invitations>.intro-replay{display:none}}" +
  "@media print{html[data-intro] body::before,html[data-intro]::before,html[data-intro]::after{display:none!important}html[data-intro] body{position:static}}";
