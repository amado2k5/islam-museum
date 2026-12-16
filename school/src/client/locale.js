// Which menu language to use (decision D6). A pure function, shared by the browser and the tests.
// Order: a valid explicit choice, then a remembered choice, then the browser's FIRST language
// only, then English. Nothing here reads geography and nothing is sent anywhere.
export const SUPPORTED = ["en", "ar", "ur", "fr", "es", "tr", "id"];

/** The language part of a BCP 47 tag ("ar-EG" gives "ar", "zh-Hant-TW" gives "zh"), or "" if the tag is not valid. */
export function primarySubtag(tag) {
  if (typeof tag !== "string" || !tag.trim()) return "";
  try { return new Intl.Locale(tag.trim()).language.toLowerCase(); } catch { return ""; }
}

const exact = (v, supported) => (typeof v === "string" && /^[a-z]{2}$/i.test(v) && supported.includes(v.toLowerCase()) ? v.toLowerCase() : "");

/**
 * @param {{ explicit?: string|null, remembered?: string|null, languages?: readonly string[]|string|null, supported?: string[] }} input
 * @returns {{ locale: string, from: "explicit"|"remembered"|"browser"|"default" }}
 */
export function pickLocale({ explicit, remembered, languages, supported = SUPPORTED } = {}) {
  const e = exact(explicit, supported);
  if (e) return { locale: e, from: "explicit" };
  const r = exact(remembered, supported);
  if (r) return { locale: r, from: "remembered" };
  // The first language only: a supported language further down the list is not searched for.
  const first = Array.isArray(languages) ? languages[0] : languages;
  const sub = primarySubtag(first);
  if (sub && supported.includes(sub)) return { locale: sub, from: "browser" };
  return { locale: "en", from: "default" };
}
