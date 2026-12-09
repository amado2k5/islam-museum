// The games' host and language resolution: UAT games belong to the UAT museum, a language asked for in the
// address beats a saved choice, a saved choice beats the browser's language, and English is the last resort.
import { afterEach, describe, expect, it, vi } from "vitest";
import { browserLangs, museumBase, resolveLang, savedLang } from "../src/host";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];

function place(o: { hostname?: string; search?: string; cookie?: string; languages?: string[] }): void {
  vi.stubGlobal("location", { hostname: o.hostname ?? "games.islam.museum", search: o.search ?? "" });
  vi.stubGlobal("document", { cookie: o.cookie ?? "" });
  vi.stubGlobal("navigator", { languages: o.languages ?? [], language: o.languages?.[0] ?? "" });
}

afterEach(() => vi.unstubAllGlobals());

describe("museumBase", () => {
  it("belongs the UAT games to the UAT museum and every other host to the museum", () => {
    expect(museumBase("uat-games.islam.museum")).toBe("https://uat.islam.museum");
    expect(museumBase("games.islam.museum")).toBe("https://islam.museum");
    expect(museumBase("localhost")).toBe("https://islam.museum");
  });

  it("belongs the UAT copy of DIVE to the UAT museum, and DIVE's own host to the museum", () => {
    expect(museumBase("uat-dive.islam.museum")).toBe("https://uat.islam.museum");
    expect(museumBase("dive.islam.museum")).toBe("https://islam.museum");
  });
});

describe("browserLangs", () => {
  it("cuts browser languages to base codes, best first", () => {
    expect(browserLangs({ languages: ["ar-EG", "en-GB"], language: "ar-EG" } as unknown as Navigator)).toEqual(["ar", "en"]);
    expect(browserLangs({ languages: [], language: "tr-TR" } as unknown as Navigator)).toEqual(["tr"]);
  });
});

describe("resolveLang", () => {
  it("takes the address's language first and keeps it in the cookie", () => {
    const doc = { cookie: "im-lang=ar" };
    vi.stubGlobal("location", { hostname: "games.islam.museum", search: "?lang=fr" });
    vi.stubGlobal("document", doc);
    vi.stubGlobal("navigator", { languages: ["en"], language: "en" });
    expect(resolveLang(LANGS)).toBe("fr");
    expect(doc.cookie).toContain("im-lang=fr");
    expect(doc.cookie).toContain("Domain=.islam.museum");
  });
  it("ignores an address language the museum does not publish", () => {
    place({ search: "?lang=de", cookie: "im-lang=ur" });
    expect(resolveLang(LANGS)).toBe("ur");
  });
  it("takes the saved choice over the browser's language", () => {
    place({ cookie: "other=1; im-lang=tr", languages: ["ar-EG"] });
    expect(savedLang(LANGS)).toBe("tr");
    expect(resolveLang(LANGS)).toBe("tr");
  });
  it("detects the browser's language when nothing was ever chosen", () => {
    place({ languages: ["de-DE", "es-ES", "en"] });
    expect(resolveLang(LANGS)).toBe("es");
  });
  it("falls back to English when the browser's languages are not published", () => {
    place({ languages: ["de-DE", "ja-JP"] });
    expect(resolveLang(LANGS)).toBe("en");
  });
});
