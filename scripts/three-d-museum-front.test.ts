import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

describe("3D museum landing banner", () => {
  it("links once to the separate gallery and serves its own artwork", () => {
    const source = readFileSync("site/src/components/ThreeDMuseumFront.astro", "utf8");
    expect(source.match(/href="https:\/\/3d\.islam\.museum\/"/g)).toHaveLength(1);
    expect(source).toContain('loading="lazy"');
    expect(source).not.toContain("<script");
    expect(readFileSync("site/public/media/three-d-museum/masjid-al-haram.webp").length).toBeGreaterThan(0);
  });
  it("has accessible copy in every landing language", () => {
    for (const lang of ["ar", "en", "ur", "fr", "es", "tr", "id"]) {
      const copy = parse(readFileSync(`i18n/${lang}.yaml`, "utf8")).three_d_museum_front;
      for (const key of ["title", "lede", "go", "alt"]) expect(copy[key].trim(), lang).toBeTruthy();
    }
  });
});
