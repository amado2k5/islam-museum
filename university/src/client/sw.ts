// Service worker: pages you have opened stay readable without a connection; assets are kept by version.
declare const __STAMP__: string;
const sw = self as unknown as ServiceWorkerGlobalScope;
const ASSETS = "oie-assets-" + __STAMP__;
const PAGES = "oie-pages";

sw.addEventListener("install", (e) => { e.waitUntil(caches.open(ASSETS).then((c) => c.addAll(["/assets/app.css", "/assets/app.js", "/assets/data/catalog.json", "/assets/icon.svg"]).catch(() => undefined)).then(() => sw.skipWaiting())); });
sw.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("oie-assets-") && k !== ASSETS).map((k) => caches.delete(k)))).then(() => sw.clients.claim())); });

sw.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // A request that asks for no stored copy (the studio's offline download checks digests) goes to the network.
  if (req.cache === "no-store") return;
  // A page from a newer build asks for its assets with its own stamp (?v=); a copy cached under an older stamp would
  // load the wrong chunks, so those requests go to the network first.
  const v = url.searchParams.get("v");
  if (url.pathname.startsWith("/assets/") && v && v !== __STAMP__) {
    e.respondWith(fetch(req).catch(async () => (await caches.match(url.pathname, { ignoreSearch: true })) || new Response("", { status: 504 })));
    return;
  }
  if (url.pathname.startsWith("/assets/")) {
    // Assets: the copy we have, refreshed in the background.
    // A studio's offline pack is a cache of its own; it is the fallback when this cache and the network both fail.
    e.respondWith(caches.open(ASSETS).then(async (c) => { const hit = await c.match(req, { ignoreSearch: true }); const net = fetch(req).then((r) => { if (r.ok) void c.put(url.pathname, r.clone()); return r; }).catch(async () => (hit as Response) || (await caches.match(url.pathname, { ignoreSearch: true })) || new Response("", { status: 504 })); return hit || net; }));
    return;
  }
  if (req.mode === "navigate" || req.headers.get("accept")?.includes("text/html")) {
    // Pages: the network first, so that corrections arrive; the saved copy when there is no connection.
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); void caches.open(PAGES).then((c) => c.put(url.pathname, copy)); } return r; }).catch(async () => (await caches.match(url.pathname)) || (await caches.match("/en/")) || new Response("Offline, and this page has not been saved yet.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } })));
  }
});
