// Which museum a game belongs to, and which language it opens in. One release of the games is promoted from UAT
// to production unchanged (the games' deploy rule), so both answers are read at run time — from the address the
// game was served from, and from the visitor's own choices — never baked in when the release was built.

/** The museum's languages, in the order every list shows them. The games keep their own copies of this list
 * (./behind.ts, ../daily/src/pack.ts, each game's table); this one serves the helpers below. */
export const HOST_LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;

/** The shared language cookie. The museum's shell script writes it when a visitor chooses a language in the
 * site's header (site/public/shell/shell.js), and a game writes it when its player chooses one, so a choice made
 * on either host is honoured on the other. The .islam.museum domain makes it readable on the museum, the games
 * host and their UAT twins alike. It holds a language code and nothing else. */
export const LANG_COOKIE = "im-lang";

/** The UAT hosts that are served beside the UAT museum: the games', and DIVE's own (dive.islam.museum has a UAT twin
 * of its own; DIVE is not one of the games and shares only this package with them). */
const UAT_HOSTS: readonly string[] = ["uat-games.islam.museum", "uat-dive.islam.museum"];

/** The museum host that belongs to the host this game was served from: the UAT games (and the UAT copy of DIVE)
 * belong to the UAT museum; the production hosts, a local preview and anything else belong to the museum itself. */
export function museumBase(hostname: string = location.hostname): string {
  return UAT_HOSTS.includes(hostname) ? "https://uat.islam.museum" : "https://islam.museum";
}

/** The language a visitor last chose, as the shared cookie holds it, or null when they never chose one. */
export function savedLang(langs: readonly string[] = HOST_LANGS): string | null {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${LANG_COOKIE}=([a-z]{2})`));
    return m && langs.includes(m[1]!) ? m[1]! : null;
  } catch {
    return null;
  }
}

/** Keeps a chosen language in the shared cookie for a year. Never throws: a browser may refuse cookies, and
 * the game still plays in the chosen language — it is simply not kept for the next visit. */
export function saveLang(lang: string): void {
  try {
    document.cookie = `${LANG_COOKIE}=${lang}; Domain=.islam.museum; Path=/; Max-Age=31536000; SameSite=Lax`;
  } catch {
    /* not kept */
  }
}

/** The visitor's browser languages, best first, cut to their base codes ("ar-EG" becomes "ar"). */
export function browserLangs(nav: Navigator = navigator): string[] {
  const list = nav.languages && nav.languages.length ? [...nav.languages] : [nav.language ?? ""];
  return list.map((l) => String(l).toLowerCase().split("-")[0]).filter(Boolean);
}

/**
 * The language a game opens in, in the founder's order (30 November 2026):
 * 1. the address's own ?lang= — a link from the museum carries the page's language, and a game's own language
 *    switch reloads with it; an address is an explicit choice, so it is also kept in the shared cookie;
 * 2. the language the visitor last chose, on the museum or in a game (the shared cookie);
 * 3. the browser's own language, when the museum publishes it;
 * 4. English, the games' standing default.
 */
export function resolveLang(langs: readonly string[] = HOST_LANGS): string {
  const asked = new URLSearchParams(location.search).get("lang") ?? "";
  if (langs.includes(asked)) {
    saveLang(asked);
    return asked;
  }
  const saved = savedLang(langs);
  if (saved) return saved;
  for (const code of browserLangs()) if (langs.includes(code)) return code;
  return "en";
}
