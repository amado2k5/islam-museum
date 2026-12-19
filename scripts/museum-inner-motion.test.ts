import { describe, expect, it, vi } from "vitest";
import { ALL_LANGS } from "../site/src/lib/i18n";
import { explorePages } from "../site/src/lib/nav";
import { EXPLORER_MOTION, innerMotionFor } from "../site/src/lib/museum-inner-motion";

// Navigation destinations do not depend on the graph. Keep this routing test
// small by replacing only the unrelated wing-count input, not nav or its hrefs.
vi.mock("../site/src/lib/graph", () => ({ realNodes: [] }));

describe("decorative motion in museum browser families", () => {
  it.each(ALL_LANGS)("accounts for every actual %s Explore key and destination", lang => {
    const pages = explorePages(lang);
    expect(new Set(pages.map(page => page.key)).size).toBe(pages.length);
    expect(Object.keys(EXPLORER_MOTION).sort()).toEqual(pages.map(page => page.key).sort());
    for (const page of pages) {
      const policy = EXPLORER_MOTION[page.key];
      expect(page.href, `${page.key} policy must follow its actual navigation route`)
        .toBe(`/${lang}/${policy.prefix}/`);
    }
  });

  it.each(ALL_LANGS)("keeps %s map, camera and independent-view families static", lang => {
    for (const family of ["time", "place", "journeys", "graph", "sighar", "world", "3d", "tour", "time-machine", "screen", "games"]) {
      expect(innerMotionFor(`/${lang}/${family}/`, lang)).toBe("static");
      expect(innerMotionFor(`/${lang}/${family}/section/2/`, lang)).toBe("static");
    }
  });

  it.each(ALL_LANGS)("distinguishes %s catalogues from their exact active stages", lang => {
    for (const route of ["collection", "collection/objects/2", "time-browser", "time-browser/guide", "surah", "battles/kind/expedition/2", "qurun/muharram-month", "qurun/quran/2", "words/quran/juz/1"]) {
      expect(innerMotionFor(`/${lang}/${route}/`, lang), route).toBe("ground");
    }
    for (const route of ["collection/gallery", "collection/gallery/detail", "time-browser/s", "time-browser/s/person/ibn-battuta-muhammad", "surah/maryam", "surah/maryam/section", "battles"]) {
      expect(innerMotionFor(`/${lang}/${route}/`, lang), route).toBe("static");
    }
  });

  it.each(ALL_LANGS)("uses slash boundaries and safe defaults in %s", lang => {
    for (const page of explorePages(lang)) {
      const sibling = page.href.replace(/\/$/, "-unreviewed/");
      expect(innerMotionFor(sibling, lang), sibling).toBe("static");
    }
    // Stage prefixes must not swallow a separate catalogue child with a similar name.
    expect(innerMotionFor(`/${lang}/collection/gallery-not-a-stage/`, lang)).toBe("ground");
    expect(innerMotionFor(`/${lang}/time-browser/studies/`, lang)).toBe("ground");
    expect(innerMotionFor(`/${lang}/`, lang)).toBe("static");
    expect(innerMotionFor(`/${lang}/unreviewed-family/record/`, lang)).toBe("static");
    expect(innerMotionFor("/not-a-language/qurun/", lang)).toBe("static");
    const other = lang === "en" ? "ar" : "en";
    expect(innerMotionFor(`/${other}/qurun/`, lang)).toBe("static");
  });
});
