// "Save for offline use" (decision D9). Nothing is cached and no worker is registered until the
// learner asks. Every file is checked against the SHA-256 in the manifest before it is kept, and
// a new copy replaces the old one only when the whole pack has been verified.
import { label } from "./i18n.js";

const C = __SCHOOL__;
const PREFIX = "school-pack-";
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const size = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

async function savedPack() {
  for (const name of (await caches.keys()).filter((k) => k.startsWith(PREFIX) && !k.endsWith("-incoming"))) {
    const meta = await (await caches.open(name)).match("/offline/__meta");
    if (meta) return { name, ...(await meta.json()) };
  }
  return null;
}

export async function initOffline() {
  const boxes = [...document.querySelectorAll("[data-offline]")];
  if (!boxes.length) return;
  const supported = "serviceWorker" in navigator && "caches" in window && window.crypto?.subtle && window.isSecureContext;
  const draw = (...kids) => { for (const b of boxes) { b.replaceChildren(...kids.map((k) => k.cloneNode(true))); b.hidden = false; wire(b); } };
  const say = (key, args) => label(key, args, "p");
  if (!supported) return draw(say("offline.unsupported"));

  let manifest = null, pack = null;
  const render = async (extra) => {
    pack = await savedPack();
    const kids = [say(__MANY__ ? "many.offlineIntro" : "offline.intro")];
    if (pack) {
      kids.push(say("offline.saved", { edition: pack.edition, date: new Date(pack.day * 86400000).toISOString().slice(0, 10) }), say("offline.audioNot"), say("offline.stale"));
      const row = el("p", { className: "btn-row" });
      if (manifest && manifest.digest !== pack.digest) { kids.push(say("offline.update")); row.append(el("button", { type: "button", className: "btn btn-main" }, label("offline.updateBtn"))); row.lastChild.dataset.offlineSave = ""; }
      row.append(el("button", { type: "button", className: "btn" }, label("offline.remove"))); row.lastChild.dataset.offlineRemove = "";
      kids.push(row);
    } else if (manifest) {
      kids.push(say("offline.size", { size: size(manifest.bytes), edition: manifest.edition }));
      const b = el("button", { type: "button", className: "btn" }, label("offline.save")); b.dataset.offlineSave = "";
      kids.push(el("p", { className: "btn-row" }, b));
    }
    if (extra) kids.push(extra);
    draw(...kids);
  };
  const status = (node) => { for (const b of boxes) { let s = b.querySelector("[data-offline-status]"); if (!s) { s = el("div"); s.dataset.offlineStatus = ""; s.setAttribute("role", "status"); b.append(s); } s.replaceChildren(node.cloneNode(true)); } };

  async function save() {
    const ui = window.__school.ui;
    const files = manifest.files.filter((f) => f.group === "core" || f.group === `ui-${ui}`);
    const incoming = `${PREFIX}${manifest.digest}-incoming`;
    await caches.delete(incoming);
    const cache = await caches.open(incoming);
    let done = 0;
    try {
      for (const f of files) {
        const res = await fetch(f.path, { cache: "no-store" });
        if (!res.ok) throw new Error(`${f.path}: ${res.status}`);
        const buf = await res.arrayBuffer();
        if (buf.byteLength !== f.bytes || hex(await crypto.subtle.digest("SHA-256", buf)) !== f.sha256) throw new Error(`${f.path}: checksum`);
        await cache.put(f.path, new Response(buf, { headers: { "content-type": res.headers.get("content-type") || "application/octet-stream" } }));
        done++;
        if (done % 5 === 0 || done === files.length) status(el("div", {}, label("offline.saving", { done, total: files.length }, "p"), el("progress", { max: files.length, value: done })));
      }
    } catch {
      await caches.delete(incoming); // the copy that was working, if any, is untouched
      return render(say("offline.failed"));
    }
    await cache.put("/offline/__meta", new Response(JSON.stringify({ edition: manifest.edition, digest: manifest.digest, day: Math.floor(Date.now() / 86400000) }), { headers: { "content-type": "application/json" } }));
    // Verified: publish it under its final name, then drop older packs.
    const final = await caches.open(`${PREFIX}${manifest.digest}`);
    for (const req of await cache.keys()) await final.put(req, await cache.match(req));
    await caches.delete(incoming);
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== `${PREFIX}${manifest.digest}`) await caches.delete(k);
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    render();
  }
  async function remove() {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX)) await caches.delete(k);
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    render(say("offline.removed"));
  }
  function wire(box) {
    box.querySelector("[data-offline-save]")?.addEventListener("click", (e) => { e.currentTarget.disabled = true; save(); });
    box.querySelector("[data-offline-remove]")?.addEventListener("click", remove);
  }
  try { manifest = await fetch(C.offline, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)); } catch { manifest = null; }
  render();
  document.addEventListener("school:cleared", () => render());
}
