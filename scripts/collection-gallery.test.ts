import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { galleryPath, landingCollection } from "../site/src/lib/collection-gallery";
import type { ExplorePage } from "../site/src/lib/nav";
import { ALL_LANGS } from "../site/src/lib/i18n";
import labels from "../site/src/components/objects/labels.json";
import studies from "../site/src/components/objects/inspection.json";

const read = (path: string) => parse(readFileSync(path, "utf8"));

describe("Objects and Artifacts Browser", () => {
  it("moves the existing homepage card after Hadith and keeps the shelf URL in shared navigation", () => {
    for (const lang of ALL_LANGS) {
      const pages = (["quran", "hadith", "qudsi", "collection", "imara"] as const).map((key) => ({
        key,
        href: `/${lang}/${key}/`,
        ready: true,
      })) as ExplorePage[];
      const result = landingCollection(pages, lang);
      expect(result.map((p) => p.key)).toEqual(["quran", "hadith", "collection", "qudsi", "imara"]);
      expect(result[2].href).toBe(galleryPath(lang));
      expect(pages[3].href).toBe(`/${lang}/collection/`);
      expect(Object.keys(labels[lang]).sort()).toEqual(Object.keys(labels.en).sort());
      expect(Object.values(labels[lang]).every((value) => value.trim())).toBe(true);
    }
  });

  it("links 30 different records to their Met photographs and CC0 media records", () => {
    expect(studies.objects).toHaveLength(30);
    for (const field of ["slug", "ref", "id"] as const) {
      expect(new Set(studies.objects.map((o) => o[field])).size).toBe(studies.objects.length);
    }
    for (const o of studies.objects) {
      const record = read(`data/object/${o.slug}.yaml`);
      const media = read(`data/media/photo-${o.slug}.yaml`);
      expect(record.external_ids.official).toBe(`https://www.metmuseum.org/art/collection/search/${o.ref}`);
      expect(record.accession_number).toBeTruthy();
      expect(media.depicts).toContain(record.id);
      expect(media.license).toBe("CC0");
      expect(media.sources).toContain("source/met-open-access");
      expect(o.photography[0][0]).toBe(o.id);
      expect(o.facts).toHaveLength(4);
    }
  });

  it("anchors each guided stop within the measured frame of its own photograph", () => {
    const used = new Set<string>();
    let total = 0;
    for (const o of studies.objects) {
      for (const [key, , photo] of o.photography) {
        expect(used.has(key)).toBe(false);
        used.add(key);
        expect(photo).toMatch(/^D[PT]\d+$/);
        const frame = studies.frames[key as keyof typeof studies.frames];
        expect(frame.alt.length).toBeGreaterThan(20);
        const [left, top, right, bottom] = frame.bounds;
        expect(left >= 0 && top >= 0 && right <= frame.width && bottom <= 900).toBe(true);
        const points = o.views[key as keyof typeof o.views]!;
        expect(points.length).toBeGreaterThanOrEqual(2);
        for (const p of points) {
          expect(p.x > left && p.x < right && p.y > top && p.y < bottom).toBe(true);
          expect(p.zoom > 1 && p.zoom <= 8).toBe(true);
          expect(p.label && p.text.length > 30).toBe(true);
          total++;
        }
      }
    }
    expect([...used].sort()).toEqual(Object.keys(studies.frames).sort());
    expect(total).toBe(69);
  });
});
