import { describe, expect, it } from "vitest";
import { citationLd, publisherLd } from "../site/src/lib/structured-data";

const SITE = "https://islam.museum";

describe("structured data", () => {
  it("names the publisher and points at its corrections policy in the page's language", () => {
    expect(publisherLd(SITE, "ur")).toMatchObject({ "@id": `${SITE}/#organization`, correctionsPolicy: `${SITE}/ur/method/#corrections-h` });
  });

  it("cites a source with only what its record carries", () => {
    expect(citationLd([{ name: "A book", url: `${SITE}/en/source/a/`, data: {} }])).toEqual([
      { "@type": "CreativeWork", name: "A book", url: `${SITE}/en/source/a/` },
    ]);
  });

  it("adds identifiers and external links, and drops a link that is not a web address", () => {
    const [full, bad] = citationLd([
      { name: "B", url: "u", data: { ISBN: "9789004255807", DOI: "10.1/x", URL: "https://example.org/b" } },
      { name: "C", url: "u", data: { URL: "shelfmark 12" } },
    ]);
    expect(full.identifier).toEqual([
      { "@type": "PropertyValue", propertyID: "ISBN", value: "9789004255807" },
      { "@type": "PropertyValue", propertyID: "DOI", value: "10.1/x" },
    ]);
    expect(full.sameAs).toEqual(["https://example.org/b", "https://doi.org/10.1/x"]);
    expect(bad).not.toHaveProperty("sameAs");
  });
});
