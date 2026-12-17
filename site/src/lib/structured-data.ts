// JSON-LD shared by record, cite and developers pages: the museum as publisher, and a record's sources as citations.
// Pure functions (no graph imports), so scripts/structured-data.test.ts can check them without a build.

/** The museum as publisher, under the same @id the homepage declares; correctionsPolicy is the method page's Corrections section. */
export const publisherLd = (site: string, lang: string) => ({
  "@type": "Organization",
  "@id": `${site}/#organization`,
  name: "Islam Museum",
  alternateName: ["islam.museum", "متحف الإسلام"],
  url: `${site}/`,
  correctionsPolicy: `${site}/${lang}/method/#corrections-h`,
});

export interface CitedSource { name: string; url: string; data: { URL?: unknown; ISBN?: unknown; DOI?: unknown } }

/** One CreativeWork per source: its museum page, plus the ISBN, DOI and external link its own record carries (never guessed). */
export const citationLd = (sources: CitedSource[]) =>
  sources.map(({ name, url, data }) => {
    const identifier = (["ISBN", "DOI"] as const)
      .filter((k) => data[k])
      .map((k) => ({ "@type": "PropertyValue", propertyID: k, value: String(data[k]) }));
    const external = [data.URL, data.DOI ? `https://doi.org/${data.DOI}` : undefined]
      .filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u));
    return {
      "@type": "CreativeWork",
      name,
      url,
      ...(identifier.length ? { identifier } : {}),
      ...(external.length ? { sameAs: external } : {}),
    };
  });
