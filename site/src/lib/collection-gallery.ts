import type { ExplorePage } from "./nav";
import type { Lang } from "./i18n";

export const galleryPath = (lang: Lang) => `/${lang}/collection/gallery/`;

// Reuse the one shelf entry. The full-site menu retains its stable, script-free URL.
export function landingCollection(pages: ExplorePage[], lang: Lang): ExplorePage[] {
  const collection = pages.find((page) => page.key === "collection");
  const rest = pages.filter((page) => page.key !== "collection");
  const hadith = rest.findIndex((page) => page.key === "hadith");
  if (!collection || hadith === -1) throw new Error("Missing collection or hadith browser");
  rest.splice(hadith + 1, 0, { ...collection, href: galleryPath(lang) });
  return rest;
}
