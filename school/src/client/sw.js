// The offline worker. It is registered only after a learner chooses "Save for offline use" and
// has a verified pack. Pages come from the network when there is one and from the saved pack
// when there is not; files named by content hash come from the pack first. It never caches by
// itself: the page fills the pack after checking every file. It sees no learner data.
const PREFIX = "school-pack-";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

async function fromPack(request) {
  const url = new URL(request.url);
  for (const name of (await caches.keys()).filter((k) => k.startsWith(PREFIX) && !k.endsWith("-incoming"))) {
    const hit = await (await caches.open(name)).match(url.pathname);
    if (hit) return hit;
  }
  return null;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/offline/")) return;
  const hashed = url.pathname.startsWith("/assets/");
  event.respondWith((async () => {
    if (hashed) return (await fromPack(req)) ?? fetch(req);
    try { return await fetch(req); } catch (err) {
      const saved = await fromPack(req);
      if (saved) return saved;
      if (req.mode === "navigate") {
        // Offline and not in the saved edition: say so with the saved "not found" page.
        const missing = await fromPack(new Request(new URL("/404.html", url)));
        if (missing) return new Response(missing.body, { status: 404, headers: missing.headers });
        const home = await fromPack(new Request(new URL("/en/", url))); if (home) return home;
      }
      throw err;
    }
  })());
});
