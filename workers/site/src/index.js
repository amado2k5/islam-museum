// Serves the HTML pages under /ar/, /en/, /ur/, /fr/ and /es/ from the R2 site prefix.
// Everything else (root pages, images, CSS, JS) comes from static assets, as before.
// Redirects and response headers follow the site's _redirects and _headers files, as Pages does.
//
// The two rule files are bundled at deploy time (scripts/bundle-rules.mjs writes
// src/rules.generated.js): static assets consume _redirects and _headers themselves
// and do not serve them, so they cannot be fetched through env.ASSETS.
import { isQuickFile, resolve, notFoundKey, parseRedirects, parseDynamicRedirects, matchDynamicRedirect, parseHeaders, headersFor, HTML_CACHE_CONTROL, redirectTo, redirectLocation, aliasTarget, parseHostRewrites, rewriteHost, rewriteBodyHosts, robotsDisallowed, ROBOTS_DISALLOW_TEXT, ROBOTS_NOINDEX_TAG } from "./route.js";
import { redirectsText, headersText, aliasesText } from "./rules.generated.js";

const rules = {
  static: parseRedirects(redirectsText),
  dynamic: parseDynamicRedirects(redirectsText),
  headers: parseHeaders(headersText),
  aliases: JSON.parse(aliasesText),
};

// R2 objects are HTML pages, the accessibility downloads under /{lang}/books/, and the data folders
// (route.js R2_DATA_DIRS): images, maps, video, JSON and other data.
const R2_CONTENT_TYPES = {
  ".epub": "application/epub+zip", ".brf": "text/plain; charset=us-ascii",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".avif": "image/avif",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".ogg": "audio/ogg",
  ".json": "application/json; charset=utf-8", ".geojson": "application/geo+json", ".pmtiles": "application/octet-stream",
  ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".csv": "text/csv; charset=utf-8",
  ".pdf": "application/pdf", ".yaml": "text/yaml; charset=utf-8", ".yml": "text/yaml; charset=utf-8",
  ".woff2": "font/woff2", ".woff": "font/woff", ".css": "text/css; charset=utf-8",
  // Pagefind search indexes (pagefind-ar/en/ur): scripts, and the binary index files.
  ".js": "text/javascript; charset=utf-8", ".pf_fragment": "application/octet-stream", ".pf_index": "application/octet-stream",
  ".pf_filter": "application/octet-stream", ".pf_meta": "application/octet-stream", ".pagefind": "application/octet-stream",
};
// Data files change rarely and are not HTML: a day at the edge, then refreshed in the background.
const DATA_CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=604800";
function r2ContentType(pathname) {
  const ext = pathname.slice(pathname.lastIndexOf("."));
  return R2_CONTENT_TYPES[ext] ?? "text/html; charset=utf-8";
}

// Copies the _headers values for this path onto a response. The response is rebuilt
// so its headers can be changed.
function withHeaders(response, blocks, pathname) {
  const extra = headersFor(blocks, pathname);
  if (Object.keys(extra).length === 0) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(extra)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

// Per-environment settings (wrangler `[env.<name>.vars]`): the same code serves production and UAT,
// and only these values differ. Parsed once per isolate; the vars never change while it runs.
let settings = null;
function settingsFor(env) {
  if (!settings) settings = { hostRewrites: parseHostRewrites(env.HOST_REWRITES), noindex: robotsDisallowed(env) };
  return settings;
}

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") return env.ASSETS.fetch(request);
    const url = new URL(request.url);
    // www is a duplicate of the apex (GSC duplicate-canonical report):
    // permanent-redirect it, path and query intact. no-store because
    // Workers Caching keys by path only, never by host.
    if (url.hostname === "www.islam.museum") {
      return new Response(null, { status: 301, headers: { location: `https://islam.museum${url.pathname}${url.search}`, "cache-control": "no-store" } });
    }
    const { hostRewrites, noindex } = settingsFor(env);
    const respond = async (response) => {
      let out = withHeaders(response, rules.headers, url.pathname);
      // An environment with host rewrites (UAT) also rewrites them inside HTML bodies and the
      // Content-Security-Policy: the build names production hosts (the games page names
      // games.islam.museum for its Play links, emblems and title fonts, and _headers allows
      // that host only), and UAT must serve its own. Production configures no rewrites, so its
      // responses pass through untouched. A rewritten body drops the source's etag: the bytes
      // are no longer the object the etag was minted for.
      if (hostRewrites.size) {
        const headers = new Headers(out.headers);
        const csp = headers.get("content-security-policy");
        if (csp) headers.set("content-security-policy", rewriteBodyHosts(csp, hostRewrites));
        const type = headers.get("content-type") ?? "";
        if (request.method === "GET" && out.status === 200 && type.startsWith("text/html") && out.body) {
          const text = rewriteBodyHosts(await out.text(), hostRewrites);
          headers.delete("etag");
          headers.delete("content-length");
          out = new Response(text, { status: out.status, statusText: out.statusText, headers });
        } else if (csp) {
          out = new Response(out.body, { status: out.status, statusText: out.statusText, headers });
        }
      }
      if (!noindex) return out;
      const headers = new Headers(out.headers);
      headers.set("x-robots-tag", ROBOTS_NOINDEX_TAG);
      return new Response(out.body, { status: out.status, statusText: out.statusText, headers });
    };
    // A rule target that names another production host (the API) is translated to this
    // environment's host; production has no rewrites, so its Locations are unchanged.
    const location = (to) => rewriteHost(redirectLocation(to), hostRewrites);

    if (noindex && url.pathname === "/robots.txt") {
      return respond(new Response(request.method === "HEAD" ? null : ROBOTS_DISALLOW_TEXT, {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      }));
    }

    const rule = rules.static.get(url.pathname);
    if (rule) return respond(redirectTo(location(rule.to), rule.status));

    const dynamic = matchDynamicRedirect(rules.dynamic, url.pathname);
    if (dynamic) return respond(redirectTo(location(dynamic.location), dynamic.status));

    const target = resolve(url.pathname);
    if (target.type === "assets") {
      const asset = await env.ASSETS.fetch(request);
      // The asset layer's own redirects name the request host in Location; keep them
      // out of the host-blind cache.
      if (asset.status >= 300 && asset.status < 400) {
        const headers = new Headers(asset.headers);
        headers.set("cache-control", "no-store");
        return respond(new Response(null, { status: asset.status, headers }));
      }
      return respond(asset);
    }
    if (target.type === "redirect") return respond(redirectTo(target.location + url.search, 301));

    // A former id (alias in data/) redirects to the entity's current page.
    const alias = aliasTarget(url.pathname, rules.aliases);
    if (alias) return respond(redirectTo(alias + url.search, 301));

    const object = await env.SITE_BUCKET.get(target.key);
    if (!object && (target.key === "robots.txt" || target.key === "BingSiteAuth.xml")) {
      return respond(await env.ASSETS.fetch(request));
    }
    if (!object) {
      // Never cached: the page appears as soon as a publish writes it to R2. The not-found page follows the URL's
      // language (/en/… gets /en/404/); the Arabic /404.html from the assets is the fallback.
      const key = notFoundKey(url.pathname);
      const localized = key ? await env.SITE_BUCKET.get(key) : null;
      const notFound = localized ?? await env.ASSETS.fetch(new URL("/404.html", url));
      const headers = new Headers(localized ? {} : notFound.headers);
      headers.set("content-type", "text/html; charset=utf-8");
      headers.set("cache-control", "no-store");
      return respond(new Response(request.method === "HEAD" ? null : notFound.body, { status: 404, headers }));
    }
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("content-type", r2ContentType(url.pathname));
    headers.set("etag", object.httpEtag);
    // A quick publish changes R2 without rolling the Worker cache partition.
    const quick = isQuickFile(url.pathname);
    const normal = r2ContentType(url.pathname).startsWith("text/html") ? HTML_CACHE_CONTROL : DATA_CACHE_CONTROL;
    headers.set("cache-control", quick ? "no-store" : normal);
    if (quick) headers.set("x-museum-quick-file", "r2");
    return respond(new Response(request.method === "HEAD" ? null : object.body, { status: 200, headers }));
  },
};
