// Run: node --test workers/site/test/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, notFoundKey, parseRedirects, parseDynamicRedirects, matchDynamicRedirect, parseHeaders, headersFor } from "../src/route.js";

test("French routes and search indexes stay on R2", () => {
  assert.deepEqual(resolve("/fr"), { type: "redirect", location: "/fr/" });
  assert.deepEqual(resolve("/fr/"), { type: "r2", key: "fr/index.html" });
  assert.deepEqual(resolve("/fr/x/"), { type: "r2", key: "fr/x/index.html" });
  assert.equal(notFoundKey("/fr/missing"), "fr/404/index.html");
  assert.deepEqual(resolve("/pagefind-fr/pagefind.js"), { type: "r2", key: "pagefind-fr/pagefind.js" });
});

test("every sync environment permits French HTML and search prefixes", () => {
  for (const config of ["wrangler.toml", "wrangler.production.toml"]) {
    const text = readFileSync(new URL(`../../r2-sync/${config}`, import.meta.url), "utf8");
    const lists = [...text.matchAll(/^ALLOWED_PREFIXES = "([^"]+)"/gm)];
    assert.ok(lists.length > 0);
    for (const [, list] of lists) {
      assert.ok(list.split(",").includes("fr/"));
      assert.ok(list.split(",").includes("pagefind-fr/"));
    }
  }
});

test("language pages map to index.html keys", () => {
  assert.deepEqual(resolve("/ar/person/muhammad/"), { type: "r2", key: "ar/person/muhammad/index.html" });
  assert.deepEqual(resolve("/en/"), { type: "r2", key: "en/index.html" });
});

test("files with extensions map to their own key", () => {
  assert.deepEqual(resolve("/ar/pagefind-x.json"), { type: "r2", key: "ar/pagefind-x.json" });
});

test("missing trailing slash redirects to the slash form", () => {
  assert.deepEqual(resolve("/ar/person/muhammad"), { type: "redirect", location: "/ar/person/muhammad/" });
  assert.deepEqual(resolve("/ar"), { type: "redirect", location: "/ar/" });
});

test("non-language paths go to static assets", () => {
  assert.deepEqual(resolve("/brand/logo-mark.svg"), { type: "r2", key: "brand/logo-mark.svg" });
  assert.deepEqual(resolve("/media/time-browser/explorer/x.webp"), { type: "r2", key: "media/time-browser/explorer/x.webp" });
  assert.deepEqual(resolve("/timeline-data/en/index.json"), { type: "r2", key: "timeline-data/en/index.json" });
  assert.deepEqual(resolve("/sitemap-index.xml"), { type: "r2", key: "sitemap-index.xml" });
  // Search indexes are served from the same site (the search page loads them from its own origin).
  assert.deepEqual(resolve("/pagefind-en/pagefind-ui.js"), { type: "r2", key: "pagefind-en/pagefind-ui.js" });
  assert.deepEqual(resolve("/pagefind-ur/"), { type: "r2", key: "pagefind-ur/index.html" });
  assert.deepEqual(resolve("/favicon.svg"), { type: "r2", key: "favicon.svg" });
  assert.deepEqual(resolve("/search-synonyms.ar.json"), { type: "r2", key: "search-synonyms.ar.json" });
  // The RFC 9727 API catalog (/.well-known/api-catalog) is a root data file too; other .well-known paths are not.
  assert.deepEqual(resolve("/.well-known/api-catalog"), { type: "r2", key: ".well-known/api-catalog" });
  assert.deepEqual(resolve("/.well-known/security.txt"), { type: "assets" });
  for (const key of ["robots.txt", "BingSiteAuth.xml", "podcast/feed.xml", "podcast/university-feed.xml"]) {
    assert.deepEqual(resolve("/" + key), { type: "r2", key });
  }
  assert.deepEqual(resolve("/_astro/app.js"), { type: "assets" });
  assert.deepEqual(resolve("/"), { type: "assets" });
  assert.deepEqual(resolve("/arabic/x/"), { type: "assets" });
});

test("parseRedirects keeps static rules and skips dynamic ones", () => {
  const rules = parseRedirects([
    "# comment",
    "/api/*  https://api.islam.museum/api/:splat  301",
    "/ar/event/old/ /ar/event/new/ 301",
    "",
  ].join("\n"));
  assert.deepEqual(rules.get("/ar/event/old/"), { to: "/ar/event/new/", status: 301 });
  assert.equal(rules.has("/api/*"), false);
});

test("dynamic /api/* redirect keeps the rest of the path", () => {
  const rules = parseDynamicRedirects("/api/*  https://api.islam.museum/api/:splat  301\n");
  assert.deepEqual(matchDynamicRedirect(rules, "/api/v1/meta/index.json"), {
    location: "https://api.islam.museum/api/v1/meta/index.json",
    status: 301,
  });
  assert.equal(matchDynamicRedirect(rules, "/ar/person/muhammad/"), null);
});

test("dynamic rules fill :placeholders from the path", () => {
  const rules = parseDynamicRedirects("/old/:slug  /new/:slug  302");
  assert.deepEqual(matchDynamicRedirect(rules, "/old/abc"), { location: "/new/abc", status: 302 });
  assert.equal(matchDynamicRedirect(rules, "/old/abc/def"), null);
});

test("_headers blocks apply to exact paths and to /* wildcards", () => {
  const blocks = parseHeaders([
    "# comment",
    "/",
    "  Link: </sitemap.xml>; rel=\"describedby\"",
    "/*",
    "  X-Frame-Options: DENY",
    "/.well-known/api-catalog",
    "  Content-Type: application/linkset+json",
    "",
  ].join("\n"));
  assert.deepEqual(headersFor(blocks, "/"), { Link: '</sitemap.xml>; rel="describedby"', "X-Frame-Options": "DENY" });
  assert.deepEqual(headersFor(blocks, "/.well-known/api-catalog"), {
    "X-Frame-Options": "DENY",
    "Content-Type": "application/linkset+json",
  });
  assert.deepEqual(headersFor(blocks, "/ar/"), { "X-Frame-Options": "DENY" });
});

test("edge cache: HTML and redirects carry an hour of cache, 404s none", async () => {
  const { HTML_CACHE_CONTROL, REDIRECT_CACHE_CONTROL, redirectTo, redirectLocation } = await import("../src/route.js");
  assert.match(HTML_CACHE_CONTROL, /public, max-age=3600, s-maxage=3600/);
  const r = redirectTo("/ar/person/muhammad/", 301);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("location"), "/ar/person/muhammad/");
  assert.equal(r.headers.get("cache-control"), REDIRECT_CACHE_CONTROL);
  // Same-site targets stay path-only (the cache key has no host); other hosts stay absolute.
  assert.equal(redirectLocation("/ar/person/ikrima-ibn-abi-jahl/"), "/ar/person/ikrima-ibn-abi-jahl/");
  assert.equal(redirectLocation("ar/x/"), "/ar/x/");
  assert.equal(redirectLocation("https://api.islam.museum/api/v1/meta/index.json"), "https://api.islam.museum/api/v1/meta/index.json");
});

test("aliasTarget redirects a former entity id to the current one in the same language", async () => {
  const { aliasTarget } = await import("../src/route.js");
  const aliases = { "person/tughrul-beg": "person/tughril-beg", "event/tulunid-collapse-292": "event/fall-of-tulunids-292" };
  assert.equal(aliasTarget("/ar/person/tughrul-beg/", aliases), "/ar/person/tughril-beg/");
  assert.equal(aliasTarget("/ur/event/tulunid-collapse-292", aliases), "/ur/event/fall-of-tulunids-292/");
  assert.equal(aliasTarget("/fr/person/tughrul-beg/", aliases), "/fr/person/tughril-beg/");
  assert.equal(aliasTarget("/es/event/tulunid-collapse-292/", aliases), "/es/event/fall-of-tulunids-292/");
  assert.equal(aliasTarget("/en/person/tughril-beg/", aliases), null);
  assert.equal(aliasTarget("/en/search/", aliases), null);
  assert.equal(aliasTarget("/brand/logo-mark.svg", aliases), null);
});


test("host rewrites translate only the listed production hosts in absolute Locations", async () => {
  const { parseHostRewrites, rewriteHost, robotsDisallowed } = await import("../src/route.js");
  const map = parseHostRewrites("api.islam.museum=uat-api.islam.museum, islam.museum=uat.islam.museum");
  assert.equal(map.size, 2);
  assert.equal(rewriteHost("https://api.islam.museum/api/v1/meta/index.json", map), "https://uat-api.islam.museum/api/v1/meta/index.json");
  assert.equal(rewriteHost("https://islam.museum/openapi/v1.json?x=1", map), "https://uat.islam.museum/openapi/v1.json?x=1");
  // Paths, other hosts and malformed values pass through untouched.
  assert.equal(rewriteHost("/ar/person/muhammad/", map), "/ar/person/muhammad/");
  assert.equal(rewriteHost("https://github.com/amado2k5/islam-museum", map), "https://github.com/amado2k5/islam-museum");
  assert.equal(rewriteHost("https://api.islam.museum/x", new Map()), "https://api.islam.museum/x");
  assert.equal(rewriteHost("https://api.islam.museum/x", parseHostRewrites(undefined)), "https://api.islam.museum/x");
  assert.equal(parseHostRewrites("garbage,=x,y=").size, 0);
  // Production: no ROBOTS var, so the site's own robots.txt is served and nothing is marked noindex.
  assert.equal(robotsDisallowed({}), false);
  assert.equal(robotsDisallowed({ ROBOTS: "disallow" }), true);
  assert.equal(robotsDisallowed({ ROBOTS: "Disallow" }), true);
  assert.equal(robotsDisallowed({ ROBOTS: "allow" }), false);
});

test("body rewrites translate the listed hosts in addresses, and only in addresses", async () => {
  const { parseHostRewrites, rewriteBodyHosts } = await import("../src/route.js");
  const map = parseHostRewrites("api.islam.museum=uat-api.islam.museum,games.islam.museum=uat-games.islam.museum");
  // The games page's Play link, emblem and title font all name the production games host.
  const body = `<a href="https://games.islam.museum/granada/?lang=en">Play</a><style>@font-face { src: url("https://games.islam.museum/media/models/fonts/granada-latin.woff2"); }</style><p>The games live at games.islam.museum for everyone.</p>`;
  const out = rewriteBodyHosts(body, map);
  assert.ok(out.includes(`href="https://uat-games.islam.museum/granada/?lang=en"`));
  assert.ok(out.includes(`url("https://uat-games.islam.museum/media/models/fonts/granada-latin.woff2")`));
  // A bare mention of the host in prose is not an address and is left alone.
  assert.ok(out.includes("The games live at games.islam.museum for everyone."));
  // The Content-Security-Policy value is rewritten the same way.
  const csp = "default-src 'self'; img-src 'self' https://games.islam.museum https://upload.wikimedia.org; font-src 'self' https://games.islam.museum";
  const cspOut = rewriteBodyHosts(csp, map);
  assert.ok(cspOut.includes("img-src 'self' https://uat-games.islam.museum https://upload.wikimedia.org"));
  assert.ok(cspOut.includes("font-src 'self' https://uat-games.islam.museum"));
  // The landing page's "Dive in" banner names DIVE's production host for its link and its picture (an inline style).
  const withDive = parseHostRewrites("api.islam.museum=uat-api.islam.museum,games.islam.museum=uat-games.islam.museum,dive.islam.museum=uat-dive.islam.museum");
  const banner = `<a class="dvf-box" href="https://dive.islam.museum/?lang=ar"><span class="dvf-pic" style="background-image:image-set(url(https://dive.islam.museum/media/front/banner-1600.webp) 1x)"></span></a><p>dive.islam.museum</p>`;
  const bannerOut = rewriteBodyHosts(banner, withDive);
  assert.ok(bannerOut.includes(`href="https://uat-dive.islam.museum/?lang=ar"`));
  assert.ok(bannerOut.includes("url(https://uat-dive.islam.museum/media/front/banner-1600.webp)"));
  assert.ok(bannerOut.includes("<p>dive.islam.museum</p>"));
  assert.ok(rewriteBodyHosts("img-src 'self' https://games.islam.museum https://dive.islam.museum", withDive).includes("https://uat-games.islam.museum https://uat-dive.islam.museum"));
  // No rewrites configured (production): the text comes back byte for byte.
  assert.equal(rewriteBodyHosts(body, new Map()), body);
  assert.equal(rewriteBodyHosts(body, parseHostRewrites(undefined)), body);
  assert.equal(rewriteBodyHosts("", map), "");
});

test("a missing page gets the not-found page in its URL's language; other paths get the Arabic root page", () => {
  assert.equal(notFoundKey("/en/no-such-page/"), "en/404/index.html");
  assert.equal(notFoundKey("/ur/person/nobody/"), "ur/404/index.html");
  assert.equal(notFoundKey("/ar/x.json"), "ar/404/index.html");
  assert.equal(notFoundKey("/english/x/"), null);
  assert.equal(notFoundKey("/media/x.png"), null);
});

test("legacy time-browser year URLs redirect to the explorer front page", () => {
  assert.deepEqual(resolve("/en/time-browser/-1000/"), { type: "redirect", location: "/en/time-browser/" });
  assert.deepEqual(resolve("/ar/time-browser/632"), { type: "redirect", location: "/ar/time-browser/" });
  assert.deepEqual(resolve("/en/time-browser/all/"), { type: "r2", key: "en/time-browser/all/index.html" });
  assert.deepEqual(resolve("/en/time-browser/guide/"), { type: "r2", key: "en/time-browser/guide/index.html" });
});

test("quick file caching is limited to discovery, podcast and Discord Games legal files", async () => {
  const { isQuickFile } = await import("../src/route.js");
  for (const path of ["/podcast/feed.xml", "/podcast/feed-ar.xml", "/podcast/university-feed.xml",
    "/podcast/university-cover.jpg", "/robots.txt", "/BingSiteAuth.xml",
    "/discord-games/index.html", "/discord-games/terms.html", "/discord-games/privacy.html"]) {
    assert.equal(isQuickFile(path), true);
  }
  for (const path of ["/feed.xml", "/podcast/big.mp3", "/en/", "/sitemap.xml", "/robots.txt/", "/discord-games/other.html"]) {
    assert.equal(isQuickFile(path), false);
  }
});

test("the root runs the Worker first, so www.islam.museum/ redirects to the apex", () => {
  const text = readFileSync(new URL("../wrangler.production.toml", import.meta.url), "utf8");
  const lists = [...text.matchAll(/^run_worker_first = \[(.*)\]$/gm)];
  assert.equal(lists.length, 2);
  for (const [, list] of lists) assert.ok(list.startsWith('"/",'), list.slice(0, 40));
});
