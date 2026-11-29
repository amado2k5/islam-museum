// Each game's emblem (AI-painted, draft; gaming/art/emblems.py makes the files): in the browser tab, on a phone's home
// screen, and beside the game's name on its first screen. The emblems are media, served by the games host under
// media/models/emblems/; nothing is shown, and nothing changes, until a file has loaded, so a host without them keeps
// the games exactly as they were.
const ENV = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const MEDIA = ENV?.VITE_MODELS_BASE ?? "/media/models/";
const ON = MEDIA !== "off" && MEDIA !== "";
const url = (file: string): string => `${MEDIA.endsWith("/") ? MEDIA : `${MEDIA}/`}emblems/${file}`;

/** Puts the game's emblem in the browser tab and as its home-screen icon, once each has loaded. */
export function useEmblem(game: string): void {
  if (!ON || typeof document === "undefined") return;
  for (const [rel, file, sizes] of [["icon", `${game}-icon-32.webp`, "32x32"], ["apple-touch-icon", `${game}-icon-180.webp`, "180x180"]] as const) {
    const src = url(file);
    const probe = new Image();
    probe.onload = () => {
      let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!link) {
        link = document.createElement("link");
        link.rel = rel;
        document.head.append(link);
      }
      link.type = "image/webp";
      link.setAttribute("sizes", sizes);
      link.href = src;
    };
    probe.src = src;
  }
}

/** The painted emblem as a picture beside the game's name: decorative (the name is the text), hidden until loaded. */
export function emblemImage(game: string, className = "game-emblem"): HTMLImageElement {
  const img = document.createElement("img");
  img.className = className;
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.width = 64;
  img.height = 64;
  img.decoding = "async";
  img.hidden = true;
  // Sized to the name beside it, whatever the game's own styles: a tile a little taller than the letters.
  img.style.cssText = "block-size: 1.7em; inline-size: auto; vertical-align: middle; margin-inline-end: 0.45em; border-radius: 0.3em;";
  if (!ON) return img;
  img.onload = () => (img.hidden = false);
  img.onerror = () => img.remove();
  img.srcset = `${url(`${game}-128.webp`)} 1x, ${url(`${game}-256.webp`)} 2x`;
  img.src = url(`${game}-128.webp`);
  return img;
}

/** The script a game's name is set in for a language, and so which of its title fonts it needs. */
const SCRIPT: Record<string, "latin" | "arabic" | "urdu"> = { ar: "arabic", ur: "urdu" };
const loadedFonts = new Map<string, Promise<boolean>>();

/**
 * Sets a game's name in its own title font (gaming/art/title-fonts.py: an OFL font cut to the letters of that name),
 * once the font has loaded; until then, or without it, the name keeps the game's own font. Returns the element.
 */
export function titleFont<E extends HTMLElement>(element: E, game: string, lang: string): E {
  if (!ON || typeof FontFace === "undefined") return element;
  const script = SCRIPT[lang] ?? "latin";
  const family = `im-title-${game}-${script}`;
  let ready = loadedFonts.get(family);
  if (!ready) {
    const face = new FontFace(family, `url("${MEDIA.endsWith("/") ? MEDIA : `${MEDIA}/`}fonts/${game}-${script}.woff2") format("woff2")`, { display: "swap" });
    ready = face.load().then((f) => (document.fonts.add(f), true), () => false);
    loadedFonts.set(family, ready);
  }
  void ready.then((ok) => {
    if (!ok) return;
    element.style.fontFamily = `"${family}", ${getComputedStyle(element).fontFamily}`;
    element.classList.add("has-title-font");
  });
  return element;
}
