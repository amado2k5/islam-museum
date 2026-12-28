// sQoooshiiii's page: chooses the language, hands the words and the picture folder to the game, and starts it.
import en from "../../i18n/en.json";
import { resolveLang } from "../../../../packages/platform/src/host";
import { sqoooshiiii } from "../game.js";

type Words = Omit<typeof en, "_meta">;

/** Every item, by the game's own name for it, and its key in the string tables. */
const ITEMS = [
  ["Pomegranate", "pomegranate"], ["Apple", "apple"], ["Orange", "orange"], ["Pear", "pear"], ["Watermelon", "watermelon"],
  ["Honeycomb", "honeycomb"], ["Egg", "egg"], ["Jelly", "jelly"], ["Chocolate", "chocolate"], ["Geode", "geode"],
  ["Bubble wrap", "bubble_wrap"], ["Butter", "butter"], ["Candy", "candy"], ["Soap", "soap"], ["Balloons", "balloons"],
] as const;

// The pictures are media (gaming/art/manifest.json "sqoooshiiii/pictures"), served beside the release like the other
// games' models. Without them the game draws every item in code.
const ENV = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const BASE = ENV?.VITE_MODELS_BASE ?? "/media/models/";
const MEDIA = BASE === "off" || BASE === "" ? null : `${BASE.endsWith("/") ? BASE : `${BASE}/`}sqoooshiiii/`;

async function main(): Promise<void> {
  const lang = resolveLang();
  const t: Words = await import(`../../i18n/${lang}.json`).then((m) => m.default as Words, () => en);
  document.documentElement.lang = lang;
  document.getElementById("hint")!.dir = lang === "ar" || lang === "ur" ? "rtl" : "ltr";
  document.getElementById("c")!.setAttribute("aria-label", t.canvas);
  document.getElementById("nav")!.setAttribute("aria-label", t.choose);
  document.getElementById("full")!.setAttribute("aria-label", t.full);
  if (MEDIA) {
    document.fonts?.add(new FontFace("Shrikhand", `url(${MEDIA}shrikhand-latin.woff2) format("woff2")`, { display: "swap" }));
    const icon = document.createElement("link");
    icon.rel = "apple-touch-icon";
    icon.href = `${MEDIA}icon-180.png`;
    document.head.append(icon);
    document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute("href", icon.href);
  }
  sqoooshiiii({
    media: MEDIA,
    fruits: Object.fromEntries(ITEMS.map(([name, key]) => [name, { name: t[key], hint: [t[`${key}_open`], t[`${key}_press`]] }])),
    ui: { on: t.sound_on, off: t.sound_off, all: t.both_on, buzz: t.vibration_only, none: t.both_off },
  });
}
void main();
