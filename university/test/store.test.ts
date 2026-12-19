// Transaction-controlled tests of the browser learner record. No new dependency or browser database
// emulation is needed: this harness exposes the request/transaction boundary and commits only when
// the test tells it to. Real-browser reload/offline checks remain a separate required layer.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { State } from "../src/client/store";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const PENDING = "oie-pending", PREFS = "oie-prefs", FALLBACK = "oie-state";
const record = (note = "", prefs: State["prefs"] = {}): State => ({
  v: 1, prefs, lessons: {}, cards: {}, notes: note ? { "ISL101/01-01": note } : {}, resp: {}, plan: [], days: {},
});
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value));

class MemoryStorage {
  values = new Map<string, string>();
  failRead = false;
  failWrite: (key: string, value: string) => boolean = () => false;
  failRemove = false;
  getItem(key: string): string | null { if (this.failRead) throw new Error("Storage denied"); return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { if (this.failWrite(key, value)) throw new Error("QuotaExceededError"); this.values.set(key, String(value)); }
  removeItem(key: string): void { if (this.failRemove) throw new Error("Storage denied"); this.values.delete(key); }
  parsed(key: string): any { const raw = this.getItem(key); return raw ? JSON.parse(raw) : null; }
}

interface Write {
  snapshot: State;
  requestSuccess(): void;
  complete(): void;
  abort(): void;
  error(): void;
}
class ControlledDb {
  value: State | null;
  writes: Write[] = [];
  unavailable = false;
  transactionThrows = false;
  readFails = false;
  constructor(value: State | null = null) { this.value = value ? copy(value) : null; }
  open = () => {
    const request: any = { result: this, onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
    queueMicrotask(() => this.unavailable ? request.onerror?.() : request.onsuccess?.());
    return request;
  };
  transaction(store: string, mode?: string): any {
    expect(store).toBe("kv");
    if (this.transactionThrows) throw new Error("Database closed");
    if (mode !== "readwrite") return { objectStore: () => ({ get: (key: string) => {
      expect(key).toBe("state");
      const request: any = { result: null, onsuccess: null, onerror: null };
      queueMicrotask(() => { request.result = this.value ? copy(this.value) : null; this.readFails ? request.onerror?.() : request.onsuccess?.(); });
      return request;
    } }) };
    const transaction: any = { oncomplete: null, onabort: null, onerror: null };
    transaction.objectStore = (name: string) => {
      expect(name).toBe("kv");
      return { put: (snapshot: State, key: string) => {
        expect(key).toBe("state");
        const request: any = { onsuccess: null, onerror: null };
        const captured = copy(snapshot); // IDB clones at put, not when the transaction completes.
        this.writes.push({ snapshot: captured,
          requestSuccess: () => request.onsuccess?.(),
          complete: () => { this.value = copy(captured); transaction.oncomplete?.(); },
          abort: () => transaction.onabort?.(),
          error: () => transaction.onerror?.(),
        });
        return request;
      } };
    };
    return transaction;
  }
}

type Store = typeof import("../src/client/store");
let storage: MemoryStorage, database: ControlledDb;
let lifecycle: Map<string, (() => void)[]>;
let doc: { visibilityState: string };
async function boot(): Promise<Store> {
  vi.resetModules();
  lifecycle = new Map(); doc = { visibilityState: "visible" };
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("indexedDB", { open: database.open });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("addEventListener", (event: string, callback: () => void) => { lifecycle.set(event, [...(lifecycle.get(event) || []), callback]); });
  const store = await import("../src/client/store");
  await store.load();
  return store;
}
const leave = (event = "pagehide") => { if (event === "visibilitychange") doc.visibilityState = "hidden"; for (const f of lifecycle.get(event) || []) f(); };
const tick = () => vi.advanceTimersByTimeAsync(250);
const settle = async () => { await Promise.resolve(); await Promise.resolve(); };
const file = (state: State) => new File([JSON.stringify({ app: "open-islamic-education", state })], "progress.json", { type: "application/json" });

beforeEach(() => { vi.useFakeTimers(); storage = new MemoryStorage(); database = new ControlledDb(); });
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("learner record recovery", () => {
  it("journals before repaint listeners, retaining the v1 state and preferences cache", async () => {
    const store = await boot(); let seen: State | null = null;
    store.onChange(() => { seen = storage.parsed(PENDING); });
    store.state.lessons["ISL101/01-01"] = { d: "2026-12-18" }; store.state.prefs.theme = "dark"; store.save();
    expect(seen).toEqual(store.state); expect(storage.parsed(PREFS)).toEqual({ theme: "dark" });
    expect(database.writes).toHaveLength(0);
  });

  it("does not clear recovery on request success; only the completed transaction commits", async () => {
    const store = await boot(); store.state.notes.a = "saved"; store.save(); await tick();
    const write = database.writes[0]; write.requestSuccess(); await settle();
    expect(storage.parsed(PENDING).notes.a).toBe("saved"); expect(database.value).toBeNull();
    write.complete(); await settle();
    expect(storage.getItem(PENDING)).toBeNull(); expect(database.value?.notes.a).toBe("saved");
  });

  it.each(["pagehide", "visibilitychange"])("journals quiet changes during an in-flight transaction on %s", async (event) => {
    const store = await boot(); store.state.notes.a = "first"; store.save(); await tick();
    store.state.notes.a = "latest typing"; store.save(true);
    // Consume the second timer while the first transaction is still open: timer is now zero.
    await tick(); expect(database.writes).toHaveLength(1);
    leave(event); expect(storage.parsed(PENDING).notes.a).toBe("latest typing");
    expect(database.writes[0].snapshot.notes.a).toBe("first");
    database.writes[0].complete(); await settle();
    expect(storage.parsed(PENDING).notes.a).toBe("latest typing");
    await tick(); expect(database.writes[1].snapshot.notes.a).toBe("latest typing");
    database.writes[1].complete(); await settle(); expect(storage.getItem(PENDING)).toBeNull();
  });

  it("batches quiet edits but snapshots them synchronously before leaving", async () => {
    const store = await boot(); store.state.notes.a = "draft"; store.save(true);
    expect(storage.getItem(PENDING)).toBeNull(); leave();
    expect(storage.parsed(PENDING).notes.a).toBe("draft"); expect(database.writes).toHaveLength(1);
  });

  it("replays a valid pending state over stale DB, does not merge old cached prefs, and commits recovery", async () => {
    database.value = record("old", { theme: "light" }); storage.setItem(PREFS, JSON.stringify({ theme: "white", track: "old-track" }));
    const newest = record("new", { theme: "dark" }); storage.setItem(PENDING, JSON.stringify(newest));
    const store = await boot(); expect(store.state).toEqual(newest); await tick();
    database.writes[0].complete(); await settle(); expect(database.value).toEqual(newest); expect(storage.getItem(PENDING)).toBeNull();
  });

  it.each(["{", "null", "[]", JSON.stringify({ ...record("bad"), v: 2 }), JSON.stringify({ ...record("bad"), prefs: [] }), JSON.stringify({ ...record("bad"), lessons: null }), JSON.stringify({ ...record("bad"), plan: {} })])("ignores malformed pending data instead of masking a good DB state (%s)", async raw => {
    database.value = record("good"); storage.setItem(PENDING, raw);
    const store = await boot(); expect(store.state.notes["ISL101/01-01"]).toBe("good");
    expect(database.writes).toHaveLength(0);
  });

  it.each(["abort", "error"] as const)("retains recovery after a transaction %s so stale DB does not beat fallback", async outcome => {
    database.value = record("old"); const store = await boot(); store.state.notes["ISL101/01-01"] = "latest"; store.save(); await tick();
    database.writes[0][outcome](); await settle(); expect(storage.parsed(FALLBACK).notes["ISL101/01-01"]).toBe("latest");
    expect(storage.parsed(PENDING).notes["ISL101/01-01"]).toBe("latest");
    vi.clearAllTimers(); const restored = await boot(); expect(restored.state.notes["ISL101/01-01"]).toBe("latest");
  });

  it("works through fallback when IDB is unavailable or synchronously closed", async () => {
    database.unavailable = true; let store = await boot(); store.state.notes.a = "fallback"; store.save(); await tick();
    expect(storage.parsed(FALLBACK).notes.a).toBe("fallback");
    vi.clearAllTimers(); database.unavailable = false; store = await boot(); database.transactionThrows = true;
    store.state.notes.a = "closed"; store.save(); await tick(); expect(storage.parsed(FALLBACK).notes.a).toBe("closed");
  });

  it("removes a known stale journal when quota blocks replacement, then restores the newest committed DB", async () => {
    database.value = record("old"); storage.setItem(PENDING, JSON.stringify(record("stale")));
    const store = await boot(); storage.failWrite = key => key === PENDING;
    store.state.notes["ISL101/01-01"] = "new"; store.save(); expect(storage.getItem(PENDING)).toBeNull();
    await tick(); database.writes[0].complete(); await settle();
    vi.clearAllTimers(); const restored = await boot(); expect(restored.state.notes["ISL101/01-01"]).toBe("new");
  });

  it("does not clear another tab's distinct recovery snapshot", async () => {
    const store = await boot(); store.state.notes.a = "this tab"; store.save(); await tick();
    const other = record("other tab", { theme: "dark" }); storage.setItem(PENDING, JSON.stringify(other));
    database.writes[0].complete(); await settle(); expect(storage.parsed(PENDING)).toEqual(other);
  });

  it("reset during an in-flight write cannot be undone by that older successful transaction", async () => {
    database.value = { ...record("old", { theme: "dark", size: 23, lang: "ar", track: "old", pace: 8 }), lessons: { "ISL101/01-01": { d: "2026-12-18" } } };
    const store = await boot(); store.save(); await tick(); store.resetAll();
    const expected = record("", { theme: "dark", size: 23, lang: "ar" });
    expect(storage.parsed(PENDING)).toEqual(expected); expect(storage.parsed(PREFS)).toEqual(expected.prefs);
    database.writes[0].complete(); await settle(); expect(storage.parsed(PENDING)).toEqual(expected);
    await tick(); database.writes[1].complete(); await settle();
    vi.clearAllTimers(); const restored = await boot(); expect(restored.state).toEqual(expected);
  });

  it("imports advanced records and writes recovery before returning success while preserving the merge contract", async () => {
    const store = await boot(); store.state.prefs.theme = "dark"; store.state.lessons.keep = { d: "2026-12-17" }; store.state.cards.keep = { b: 4, n: 8, l: 0, due: "2026-12-24" }; store.state.notes.keep = "longer local note"; store.state.plan = ["ISL101"]; store.save(); await tick();
    const incoming: State = { ...record("imported", { theme: "white", track: "track-a" }), lessons: { keep: {}, incoming: { d: "2026-12-18" } }, cards: { keep: { b: 1, n: 2, l: 0, due: "2026-12-19" } }, resp: { a: { t: "answer", c: [1] } }, notes: { keep: "short", incoming: "new note" }, plan: ["ISL101", "QUR101"], days: { "2026-12-18": 300 } };
    expect(await store.importData(file(incoming))).toBe(true);
    const expected = copy(store.state); expect(storage.parsed(PENDING)).toEqual(expected);
    expect(expected.lessons.keep.d).toBe("2026-12-17"); expect(expected.lessons.incoming.d).toBe("2026-12-18"); expect(expected.cards.keep.n).toBe(8); expect(expected.notes.keep).toBe("longer local note"); expect(expected.prefs).toEqual({ theme: "dark", track: "track-a" }); expect(expected.plan).toEqual(["ISL101", "QUR101"]);
    database.writes[0].complete(); await settle(); expect(storage.parsed(PENDING)).toEqual(expected);
    vi.clearAllTimers(); const restored = await boot(); expect(restored.state).toEqual(expected);
  });

  it.each(["{", JSON.stringify({ app: "wrong", state: record() }), JSON.stringify({ app: "open-islamic-education", state: { ...record(), v: 2 } })])("rejects invalid import envelopes without changing the state or journal (%s)", async raw => {
    const store = await boot(); store.state.notes.a = "keep"; store.save(); const before = copy(store.state), journal = storage.getItem(PENDING);
    expect(await store.importData(new File([raw], "bad.json"))).toBe(false); expect(store.state).toEqual(before); expect(storage.getItem(PENDING)).toBe(journal);
  });

  it("keeps the UI callable when storage and IDB are both unavailable, without claiming persistence", async () => {
    storage.failRead = true; storage.failWrite = () => true; storage.failRemove = true; database.unavailable = true;
    const store = await boot(); expect(() => { store.state.notes.a = "in memory"; store.save(); leave(); }).not.toThrow();
    await tick(); expect(store.state.notes.a).toBe("in memory"); expect(storage.values.size).toBe(0);
  });

  it("does not resurrect pre-reset progress from an aborted older write when IDB is unavailable on the next load", async () => {
    database.value = record("must be cleared", { theme: "dark" }); const store = await boot(); store.save(); await tick(); store.resetAll();
    database.writes[0].abort(); await settle(); await tick(); database.writes[1].complete(); await settle();
    vi.clearAllTimers(); database.unavailable = true; const restored = await boot();
    expect(restored.state.notes).toEqual({}); expect(restored.state.lessons).toEqual({});
  });
  it("recovers a successfully written fallback when quota prevents the full journal and the DB transaction aborts", async () => {
    const old = record("a".repeat(1000)), oldJson = JSON.stringify(old);
    database.value = old; storage.setItem(PENDING, oldJson); storage.setItem(FALLBACK, oldJson);
    const maximum = oldJson.length * 2 + 200;
    storage.failWrite = (key, value) => [...storage.values].reduce((n, [k, v]) => n + (k === key ? 0 : v.length), value.length) > maximum;
    const store = await boot(); store.state.notes["ISL101/01-01"] = "b".repeat(1500); store.save(); await tick();
    database.writes[0].abort(); await settle();
    expect(storage.parsed(FALLBACK).notes["ISL101/01-01"]).toBe("b".repeat(1500));
    leave(); // Lifecycle retry must retain a marker for the exact current fallback.
    vi.clearAllTimers(); const restored = await boot();
    expect(restored.state.notes["ISL101/01-01"]).toBe("b".repeat(1500));
  });

  it("resolves a compact recovery marker only through a valid fallback state", async () => {
    database.value = record("stale"); const newest = record("latest", { theme: "dark" });
    storage.setItem(PENDING, JSON.stringify({ recover: FALLBACK })); storage.setItem(FALLBACK, JSON.stringify(newest)); storage.setItem(PREFS, JSON.stringify({ theme: "white", track: "obsolete" }));
    const store = await boot(); expect(store.state).toEqual(newest); await tick(); database.writes[0].complete(); await settle();
    expect(storage.getItem(PENDING)).toBeNull(); expect(database.value).toEqual(newest);
  });

  it.each([null, "{", JSON.stringify({ ...record("bad"), notes: [] })])("ignores a recovery marker whose fallback is invalid (%s)", async fallback => {
    database.value = record("good"); storage.setItem(PENDING, JSON.stringify({ recover: FALLBACK })); if (fallback) storage.setItem(FALLBACK, fallback);
    const store = await boot(); expect(store.state.notes["ISL101/01-01"]).toBe("good");
  });

  it("preserves another tab's marker when its fallback is different from this transaction", async () => {
    const store = await boot(); store.state.notes.a = "this tab"; store.save(); await tick();
    const other = record("other tab"); storage.setItem(FALLBACK, JSON.stringify(other)); storage.setItem(PENDING, JSON.stringify({ recover: FALLBACK }));
    database.writes[0].complete(); await settle(); expect(storage.parsed(PENDING)).toEqual({ recover: FALLBACK }); expect(storage.parsed(FALLBACK)).toEqual(other);
  });

  it("keeps an existing fallback current after a later successful DB commit", async () => {
    database.value = record("older"); storage.setItem(FALLBACK, JSON.stringify(record("older")));
    const store = await boot(); store.state.notes["ISL101/01-01"] = "latest"; store.save(); await tick(); database.writes[0].complete(); await settle();
    vi.clearAllTimers(); database.unavailable = true; const restored = await boot();
    expect(restored.state.notes["ISL101/01-01"]).toBe("latest");
  });

  it("does not overwrite a fallback changed by another tab while the transaction was open", async () => {
    storage.setItem(FALLBACK, JSON.stringify(record("older"))); const store = await boot(); store.state.notes.a = "this tab"; store.save(); await tick();
    const other = record("new other-tab fallback"); storage.setItem(FALLBACK, JSON.stringify(other));
    database.writes[0].complete(); await settle(); expect(storage.parsed(FALLBACK)).toEqual(other);
  });

});


describe("prepaint appearance recovery", () => {
  const template = readFileSync(new URL("../tools/lib/pages.mjs", import.meta.url), "utf8");
  const script = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('localStorage.getItem("oie-prefs")'))!;
  function paint(darkSystem = false): { theme?: string; size?: string } {
    const result: { theme?: string; size?: string } = {};
    const de = { dataset: {}, style: { setProperty: (_key: string, value: string) => { result.size = value; } } };
    runInNewContext(script, { localStorage: storage, document: { documentElement: de }, matchMedia: () => ({ matches: darkSystem }) });
    result.theme = (de.dataset as any).theme; return result;
  }
  it("paints a pending dark preference before hydration despite a stale white cache", () => {
    storage.setItem(PENDING, JSON.stringify(record("latest", { theme: "dark", size: 23 }))); storage.setItem(PREFS, JSON.stringify({ theme: "white", size: 19 }));
    expect(paint()).toEqual({ theme: "dark", size: "23px" });
  });
  it("paints compact-marker recovery preferences and ignores stale cached preferences", () => {
    storage.setItem(PENDING, JSON.stringify({ recover: FALLBACK })); storage.setItem(FALLBACK, JSON.stringify(record("latest", { theme: "dark" }))); storage.setItem(PREFS, JSON.stringify({ theme: "white" }));
    expect(paint()).toEqual({ theme: "dark" });
  });
  it("does not resurrect a cached explicit theme when pending reset preferences are empty", () => {
    storage.setItem(PENDING, JSON.stringify(record())); storage.setItem(PREFS, JSON.stringify({ theme: "white", size: 28 }));
    expect(paint(true)).toEqual({ theme: "dark" });
  });
  it("falls back to cache for corrupt pending data and to device preference for blocked storage", () => {
    storage.setItem(PENDING, "{"); storage.setItem(PREFS, JSON.stringify({ theme: "sepia" })); expect(paint()).toEqual({ theme: "sepia" });
    storage.failRead = true; expect(paint(true)).toEqual({ theme: "dark" });
  });
});
