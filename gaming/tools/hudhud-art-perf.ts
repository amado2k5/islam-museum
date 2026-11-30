// Measures Hudhud's thirteen rooms with the painted art in, at each quality and each of two window sizes: how long a
// room takes to open, how many textures it uploads and how many bytes they take, and the frame times (p50 and p95) while
// the bird flies the room's width. The numbers come from the game's own test hook (window.__HH__.info()), the same ones
// hudhud-play.ts records; textureBytes is the game's count of uploaded canvas pixels (width * height * 4), the measure the
// engine itself reports, not the driver-level total.
//
// Usage: npx tsx --tsconfig tsconfig.json tools/hudhud-art-perf.ts <out dir> [quality] [width] [height]
// With no quality/size arguments every room is measured at low, medium and high, at 1280x800 and 1920x1080.
// It measures the machine it runs on. A pass here is not a pass on the museum's two reference machines.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { leaveOpening } from "./hudhud-opening";
import { forChecks, serveHudhud } from "./hudhud-serve";

const [outArg, onlyQ, onlyW, onlyH] = process.argv.slice(2);
if (!outArg) throw new Error("usage: hudhud-art-perf.ts <out dir> [quality] [width] [height]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });

/** The journey's rooms in order (content/journey.ts), each with the hook that opens it in free play. The workshop is
 * the flying scene itself: its hook is the Atlas's main button. */
const ROOMS: { name: string; hook: string | null }[] = [
  { name: "workshop", hook: null },
  { name: "tusi", hook: "startTusi" },
  { name: "jazari", hook: "startJazari" },
  { name: "khwarizmi", hook: "startKhwarizmi" },
  { name: "kindi", hook: "startKindi" },
  { name: "idrisi", hook: "startIdrisi" },
  { name: "razi", hook: "startRazi" },
  { name: "karima", hook: "startKarima" },
  { name: "battuta", hook: "startBattuta" },
  { name: "coffee", hook: "startCoffeeRoom" },
  { name: "alhambra", hook: "startAlhambra" },
  { name: "jahiz", hook: "startSortRoom" },
  { name: "samarkand", hook: "startSamarkand" },
];
const QUALITIES = ["low", "medium", "high"] as const;
const SIZES: [number, number][] = [
  [1280, 800],
  [1920, 1080],
];

interface Info {
  textures: number;
  textureBytes: number;
  objects: number;
  drawCalls: number | null;
  frames?: { frames: number; p50Ms: number; p95Ms: number; meanMs: number; over16_7: number };
  painted?: Record<string, unknown>;
}

const served = await serveHudhud();
const browser = forChecks(
  await chromium.launch({
    channel: "chrome",
    headless: false,
    args: ["--force-device-scale-factor=1", "--enable-precise-memory-info", "--js-flags=--expose-gc"],
  }),
);

const hk = <T>(page: Page, body: string): Promise<T> => page.evaluate(`(() => { const h = window.__HH__; ${body} })()`) as Promise<T>;
const heap = (page: Page) => page.evaluate("performance.memory ? performance.memory.usedJSHeapSize : null") as Promise<number | null>;

interface RoomResult {
  room: string;
  openMs: number | null;
  settledMs: number | null;
  textures: number | null;
  textureBytes: number | null;
  textureMB: number | null;
  drawCalls: number | null;
  objects: number | null;
  heapBytes: number | null;
  benchSeconds: number;
  frames: number | null;
  p50Ms: number | null;
  p95Ms: number | null;
  meanMs: number | null;
  over16_7: number | null;
  painted: unknown;
  error?: string;
}

/** Waits until the room's scene is running and its textures have stopped arriving: the count and the byte total are
 * the same on three polls in a row (or the cap is hit). */
async function settle(page: Page, capMs = 20000): Promise<{ whereMs: number | null; settledMs: number | null; info: Info | null }> {
  const t0 = Date.now();
  let whereMs: number | null = null;
  let last = "";
  let same = 0;
  let info: Info | null = null;
  while (Date.now() - t0 < capMs) {
    const w = await hk<boolean>(page, "return h.where() !== null;").catch(() => false);
    if (w && whereMs === null) whereMs = Date.now() - t0;
    const i = await hk<Info | null>(page, "return h.info();").catch(() => null);
    if (i) {
      info = i;
      const sig = `${i.textures}:${i.textureBytes}:${i.objects}`;
      same = sig === last ? same + 1 : 0;
      last = sig;
      if (w && same >= 3) return { whereMs, settledMs: Date.now() - t0, info };
    }
    await page.waitForTimeout(120);
  }
  return { whereMs, settledMs: Date.now() - t0, info };
}

/** Flies the bird the room's width and back for `seconds`, with hops, so the frame record sees the room at work. */
async function fly(page: Page, seconds: number): Promise<void> {
  await hk(page, "h.resetFrames();");
  const end = Date.now() + seconds * 1000;
  let dir = 1;
  let nextFlip = Date.now() + 2000;
  while (Date.now() < end) {
    if (Date.now() >= nextFlip) {
      dir *= -1;
      nextFlip = Date.now() + 2000;
    }
    await page.keyboard.down(dir > 0 ? "ArrowRight" : "ArrowLeft");
    await page.waitForTimeout(420);
    await page.keyboard.up(dir > 0 ? "ArrowRight" : "ArrowLeft");
    await page.keyboard.down("Space");
    await page.waitForTimeout(110);
    await page.keyboard.up("Space");
    await page.waitForTimeout(300);
  }
  await page.keyboard.up("ArrowLeft").catch(() => undefined);
  await page.keyboard.up("ArrowRight").catch(() => undefined);
  await page.waitForTimeout(300);
}

async function measureRoom(page: Page, room: { name: string; hook: string | null }, benchSeconds: number): Promise<RoomResult> {
  const t0 = Date.now();
  try {
    if (room.hook) await hk(page, `h.${room.hook}();`);
    else await page.locator(".hub button.primary").click();
    const s = await settle(page);
    const openMs = s.whereMs;
    const settledMs = s.settledMs;
    await fly(page, benchSeconds);
    const info = await hk<Info>(page, "return h.info();");
    const f = info.frames ?? null;
    return {
      room: room.name,
      openMs,
      settledMs,
      textures: info.textures ?? null,
      textureBytes: info.textureBytes ?? null,
      textureMB: info.textureBytes != null ? Math.round((info.textureBytes / 1048576) * 10) / 10 : null,
      drawCalls: info.drawCalls ?? null,
      objects: info.objects ?? null,
      heapBytes: await heap(page),
      benchSeconds,
      frames: f?.frames ?? null,
      p50Ms: f?.p50Ms ?? null,
      p95Ms: f?.p95Ms ?? null,
      meanMs: f?.meanMs ?? null,
      over16_7: f?.over16_7 ?? null,
      painted: info.painted ?? null,
    };
  } catch (e) {
    return { room: room.name, openMs: null, settledMs: null, textures: null, textureBytes: null, textureMB: null, drawCalls: null, objects: null, heapBytes: null, benchSeconds, frames: null, p50Ms: null, p95Ms: null, meanMs: null, over16_7: null, painted: null, error: String(e) };
  } finally {
    await hk(page, "h.toAtlas();").catch(() => undefined);
    await page.locator(".hub").waitFor({ state: "visible", timeout: 15000 }).catch(() => undefined);
    await page.waitForTimeout(400);
  }
}

const qualities = onlyQ ? ([onlyQ] as const) : QUALITIES;
const sizes = onlyW && onlyH ? ([[Number(onlyW), Number(onlyH)]] as [number, number][]) : SIZES;
const benchSeconds = 8;
const report: Record<string, unknown> = { ran: new Date().toISOString(), machine: `${process.platform} ${process.arch}`, benchSeconds, rooms: ROOMS.map((r) => r.name), results: [] as unknown[] };

for (const q of qualities) {
  for (const [w, h] of sizes) {
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const tag = `${q}-${w}x${h}`;
    console.log(`== ${tag}`);
    await page.goto(`${served.url(`lang=en&q=${q}&style=explorer&music=off&perf=1&fresh=1`)}`);
    await page.waitForFunction("window.__HH__ && (window.__HH__.ready || window.__HH__.error)", undefined, { timeout: 60000 });
    if (await page.locator(".prologue").isVisible()) await leaveOpening(page);
    await page.locator(".hub").waitFor({ state: "visible", timeout: 30000 });
    const rows: RoomResult[] = [];
    for (const room of ROOMS) {
      const r = await measureRoom(page, room, benchSeconds);
      rows.push(r);
      console.log(`   ${room.name}: open ${r.openMs} ms, settled ${r.settledMs} ms, ${r.textures} tex / ${r.textureMB} MB, p50 ${r.p50Ms} p95 ${r.p95Ms}`);
      if (r.error) console.log(`      error: ${r.error}`);
    }
    (report.results as unknown[]).push({ quality: q, viewport: [w, h], rooms: rows, consoleErrors: errors.slice(0, 20) });
    writeFileSync(resolve(out, `hudhud-art-perf-${tag}.json`), JSON.stringify({ quality: q, viewport: [w, h], rooms: rows, consoleErrors: errors }, null, 2));
    await context.close();
  }
}
writeFileSync(resolve(out, "hudhud-art-perf.json"), JSON.stringify(report, null, 2));
await browser.close();
await served.close();
console.log(`wrote ${out}/hudhud-art-perf.json`);
