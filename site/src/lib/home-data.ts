// The data two homepage widgets search: the "this day" index and the Time Browser's subjects. It used to be written
// into the page (about 245 KB); it is now one small file each per language, fetched after the page has loaded or when
// a reader first uses the search (19 December 2026, the homepage speed budget: docs/engineering/05-testing.md).
import { ui, type Lang } from "./i18n";
import { HIJRI_MONTHS, GREG_MONTHS, ERA } from "./dates";
import { todayIndex } from "./today";
import { subjects, subjectHref, pick } from "./explorer";

export const todayDataPath = (lang: Lang) => `/${lang}/home-data/today.json`;
export const explorerDataPath = (lang: Lang) => `/${lang}/home-data/explorer.json`;

export function todayPayload(lang: Lang) {
  const T = ui(lang), idx = todayIndex(lang);
  return { h: idx.h, g: idx.g, hm: HIJRI_MONTHS[lang], gm: GREG_MONTHS[lang], lang, t: { nearest: T.today.nearest, none: T.today.none, ah: ERA[lang].ah, ce: lang === "en" ? "" : ERA[lang].ce, today: T.landing.today_is } };
}

export const explorerIndex = (lang: Lang) => subjects().map((s) => ({ href: subjectHref(lang, s.id), label: pick(s.title, lang), keys: Object.values(s.title).join(" ").toLowerCase() }));
