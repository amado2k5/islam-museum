// Records DIVE as a visitor has it, uncut and in its own time: the page's own tab (the sea and what is written over
// it) and the page's own sound, while a script swims a fixed route.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/record.ts <out dir> [--seconds 300] [--q high] [--w 1600] [--h 1024]
//       [--route file.json] [--bits 8000000] [--query "lang=ar"] [--no-film]
//
// --no-film swims the same route with the same pilot and takes no picture and no sound: the frame times are then the
// page's own on this machine, without the cost of capturing and encoding its tab. Nothing but recording.json is written.
//
// What is and is not a visitor's here, so that nobody reads more into the recording than it holds:
//   - The page is the page: no part of it is changed, frozen or set by the tool once it has opened. It opens at the
//     route's first place by the address's own x, y, z, yaw and pitch, and the sea runs in its own time.
//   - The diver is moved by the page's own keys (W A S D, E and C), pressed in short taps by the script, so the
//     diver's body, its glide and what is solid to it are the page's. The view is turned as a held mouse turns it.
//     No hand held either: the turns are smoother and the stops more exact than a person's.
//   - The card of controls, which opens by itself for a visitor's first ten seconds, is opened here by the route
//     with the page's own key (H) as it begins and closed as the diver goes under: the page is opened with
//     ?help=off so that the card's time does not depend on how long the capture took to begin.
//   - The picture is the tab as Chrome shows it, taken by the browser's own capture of the tab; if the browser refuses
//     that, the sea's canvas alone is taken and the report says so (`picture`). The sound is what the page sends to
//     the loudspeakers, tapped before them, and the loudspeakers themselves are muted.
//   - Frame times are the gaps between the page's own frames while it was being recorded, on this machine, with
//     whatever else it was doing (`load`): a measurement of that, and not of the page alone.
//
// Written to <out dir>: recording.webm (as the browser encoded it) and recording.json (the machine, the settings,
// the route as it was swum with the time of each place, the frame times by part of the route, each frame of a tenth
// of a second or more with whether reef was being made then, and the memory of the browser's processes).
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";
import { REVIEW, type Route } from "./route";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: record.ts <out dir> [--seconds n] [--q tier] [--w px] [--h px] [--route file.json] [--bits n] [--query text]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const seconds = Number(opt("seconds", "300"));
// The size of the browser's window. The page is whatever the window shows under the browser's own bars (among them
// the bar that says the tab is shared), and the picture is that page whole: a page made larger than the window shows
// is recorded cut short, which was found out the hard way.
const w = Number(opt("w", "1600"));
const h = Number(opt("h", "1024"));

const film = !args.includes("--no-film");
const route: Route = opt("route", "") ? (JSON.parse(readFileSync(resolve(opt("route", "")), "utf8")) as Route) : REVIEW;

const served = await serveWorkspace();
const browser = await chromium.launch({
  channel: "chrome",
  headless: false,
  args: [
    `--window-size=${w},${h}`,
    "--window-position=0,0",
    "--force-device-scale-factor=1",
    "--enable-unsafe-webgpu",
    "--ignore-gpu-blocklist",
    // the loudspeakers are muted; the page's sound is taken before them
    "--mute-audio",
    // the browser's own capture of this tab, without a person to press "share"
    "--auto-accept-this-tab-capture",
    // a window that another window covers goes on drawing
    "--disable-backgrounding-occluded-windows",
    "--disable-renderer-backgrounding",
    "--enable-precise-memory-info",
  ],
});
// (no size is forced on the page: it takes the window's own)
const page = await (await browser.newContext({ viewport: null })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`);
});
// Before the page runs: whatever it connects to the loudspeakers is also sent to a line the recorder can take.
await page.addInitScript(`
  (() => {
    window.__lines = [];
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...rest) {
      if (to instanceof AudioDestinationNode) {
        const line = this.context.createMediaStreamDestination();
        connect.call(this, line);
        window.__lines.push(line);
      }
      return connect.call(this, to, ...rest);
    };
  })();
`);
const file = resolve(out, "recording.webm");
if (film) writeFileSync(file, "");
let bytes = 0;
await page.exposeFunction("__chunk", (b64: string) => {
  const part = Buffer.from(b64, "base64");
  bytes += part.length;
  appendFileSync(file, part);
});

const s = route.start;
const tier = opt("q", "high");
// (the card of controls does not open by itself here: how long the capture takes to begin is not the same twice,
// so the route opens the card with its own key as it begins, and closes it as the diver goes under)
await page.goto(`${served.base}/games/dive/index.html?q=${tier}&help=off&x=${s.x}&y=${s.y}&z=${s.z}&yaw=${s.yaw}&pitch=${s.pitch}&${opt("query", "")}`);
await page.waitForFunction(() => { const d = (window as unknown as { __DV__?: { ready?: boolean; error?: string } }).__DV__; return d?.ready || d?.error; }, undefined, { timeout: 120000 });
const failed = await page.evaluate(() => (window as unknown as { __DV__?: { error?: string } }).__DV__?.error);
if (failed) {
  console.log(JSON.stringify({ failed, errors }, null, 1));
  await browser.close();
  await served.close();
  process.exit(1);
}
const machine = await page.evaluate(async () => {
  const gpu = (navigator as unknown as { gpu?: { requestAdapter(): Promise<{ info?: Record<string, unknown>; isFallbackAdapter?: boolean } | null> } }).gpu;
  const adapter = gpu ? await gpu.requestAdapter() : null;
  const info = adapter?.info ?? {};
  const canvas = document.getElementById("sea") as HTMLCanvasElement;
  return { webgpu: !!gpu, adapter: adapter ? { vendor: info.vendor, architecture: info.architecture, device: info.device, description: info.description, fallback: adapter.isFallbackAdapter ?? false } : null, devicePixelRatio, canvas: [canvas.width, canvas.height], css: [canvas.clientWidth, canvas.clientHeight], userAgent: navigator.userAgent };
});
// a moment for the place to fill (the reef about the diver, the animals), as a visitor waits before moving
await page.waitForTimeout(4000);
// as a visitor would: the button in the bar turns the sound on (and that press is what lets the tab be captured)
if (film) await page.locator(".hud-button").first().click();
// (given as text: a function with a name in it is rewritten by the tool that runs this file, and the page does not know the helper)
const picture = !film ? ((await page.evaluate(`(() => { window.__began = performance.now(); return { how: "not filmed (--no-film)", type: "", soundLines: 0, video: {} }; })()`)) as { how: string; type: string; soundLines: number; video: Record<string, unknown> }) : (await page.evaluate(`(async (bits) => {
  let video;
  let how = "the tab";
  try {
    const shown = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false, preferCurrentTab: true });
    video = shown.getVideoTracks()[0];
  } catch (e) {
    how = "the sea's canvas alone (the tab could not be captured: " + e + ")";
    video = document.getElementById("sea").captureStream(30).getVideoTracks()[0];
  }
  // The browser brings a bar down to say that the tab is shared, and the page grows shorter by it. The recorder waits
  // until the picture has held one size for a second (six at the most), so that the film is one size from its first
  // frame: a film whose first frame is taller than the rest is stretched to that frame's size by whatever reads it.
  let held = "";
  let since = performance.now();
  const asked = since;
  while (performance.now() - since < 1000 && performance.now() - asked < 6000) {
    await new Promise((r) => setTimeout(r, 100));
    const now = video.getSettings().width + "x" + video.getSettings().height;
    if (now !== held) { held = now; since = performance.now(); }
  }
  const sound = window.__lines.flatMap((l) => l.stream.getAudioTracks());
  const stream = new MediaStream([video, ...sound]);
  const type = ["video/webm;codecs=h264,opus", "video/webm;codecs=avc1,opus", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus"].find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: bits, audioBitsPerSecond: 128000 });
  let chain = Promise.resolve();
  rec.ondataavailable = (e) => {
    chain = chain.then(async () => {
      const b = new Uint8Array(await e.data.arrayBuffer());
      let text = "";
      for (let i = 0; i < b.length; i += 32768) text += String.fromCharCode(...b.subarray(i, i + 32768));
      await window.__chunk(btoa(text));
    });
  };
  window.__stop = () => new Promise((done) => { const size = video.getSettings(); rec.onstop = () => chain.then(() => done({ width: size.width, height: size.height })); rec.stop(); video.stop(); });
  rec.start(2000);
  window.__began = performance.now();
  return { how, type, soundLines: sound.length, video: video.getSettings() };
})(${Number(opt("bits", "8000000"))})`)) as { how: string; type: string; soundLines: number; video: Record<string, unknown> };
const pressed = await page.locator(".hud-button").first().getAttribute("aria-pressed");
// (a moment more for the page to have drawn at its new size)
await page.waitForTimeout(700);
const inner = (await page.evaluate("[innerWidth, innerHeight]")) as [number, number];
// the mouse is pressed on the sea and held, as a visitor holds it to look about
await page.mouse.move(inner[0] / 2, inner[1] / 2);
await page.mouse.down();
const before = loadavg().map((n) => Number(n.toFixed(1)));
// the page's own account of its frames begins with the route (src/view/pace.ts)
await page.evaluate("window.__DV__.pace && window.__DV__.pace(true)");

// The pilot. It runs in the page beside it and touches nothing of it but what a visitor can: keys and a held mouse.
const PILOT = `((route, seconds, at) => new Promise((finish) => {
  const hook = window.__DV__;
  const canvas = document.getElementById("sea");
  const R = Math.PI / 180;
  const CRUISE = 2.4;
  const TOW = 6.5;
  let jumped = -1;
  const TURN = 0.004;
  const wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r2 = (v) => +v.toFixed(2);
  let told = hook.info();
  // What the reef holds, as the page counts it: its standing rocks, its coral colonies and the squares of its crust.
  // A change in it between two askings means that reef was made or let go, and a long frame is set beside it.
  const reefNow = () => (told.reef ? [told.reef.rocks, told.reef.colonies, told.reef.crust ? told.reef.crust.made : 0] : [0, 0, 0]);
  let reefWas = reefNow().join();
  const longs = [], made = [];
  // (the page hands out its own pose, which it goes on changing: what is kept for later is copied)
  let p = { x: told.pose.x, y: told.pose.y, z: told.pose.z, yaw: told.pose.yaw, pitch: told.pose.pitch };
  let x = p.x, y = p.y, z = p.z, yaw = p.yaw, pitch = p.pitch;
  let vx = 0, vy = 0, vz = 0;
  let cx = at[0], cy = at[1];
  const held = {};
  const key = (code, on) => {
    if (on) dispatchEvent(new KeyboardEvent("keydown", { code }));
    else if (held[code]) dispatchEvent(new KeyboardEvent("keyup", { code }));
    held[code] = on;
  };
  // a key is either down or up: a push of part strength is short taps, as many as make that part
  const acc = { f: 0, s: 0, u: 0 };
  const tap = (axis, v, plus, minus) => {
    acc[axis] += v;
    let d = 0;
    if (acc[axis] >= 0.5) { d = 1; acc[axis] -= 1; } else if (acc[axis] <= -0.5) { d = -1; acc[axis] += 1; }
    key(plus, d > 0);
    key(minus, d < 0);
  };
  let t0 = -1;
  let last = 0, sampled = -1, sampleT = 0, asked = 0, askedMs = 0;
  const frames = [];
  const log = [];
  let leg = -1, phase = "", since = 0, part = "", lookYaw = yaw, lookPitch = pitch;
  let ry = 0, rp = 0, best = 1e9, bestAt = 0, lift = 0, late = 0, lifted = 0, from = 0;
  let target = [x, y, z];
  let animal = null, animalAt = -10, animalKind = "";
  const here = () => [r2(x), r2(y), r2(z)];
  const begin = (k, t) => {
    leg = k;
    const L = route.legs[k];
    if (L.part) part = L.part;
    // (a place given without one of its measures keeps the diver's own: "straight up from here")
    if (L.to) target = [L.to[0] === null ? x : L.to[0], L.to[1] === null ? y : L.to[1], L.to[2] === null ? z : L.to[2]];
    phase = L.to ? "go" : "hold";
    since = t;
    from = Math.hypot(target[0] - x, target[1] - y, target[2] - z);
    best = 1e9;
    bestAt = t;
    log.push({ t: r2(t), leg: k, part, phase, at: here() });
    // a stress case: the diver is elsewhere at once, and the sea there is made as it comes
    if (L.jump) {
      window.__DV__.jump({ x: L.jump[0], y: L.jump[1], z: L.jump[2] });
      x = L.jump[0]; y = L.jump[1]; z = L.jump[2]; vx = vy = vz = 0;
      p = { x, y, z, yaw, pitch }; sampled = t; sampleT = t;
      if (!L.to) target = [x, y, z];
      jumped = t;
      log.push({ t: r2(t), leg: k, jumpedTo: here() });
    }
    // a key the visitor taps once as the stretch begins (H: the card of controls)
    if (L.tap) {
      dispatchEvent(new KeyboardEvent("keydown", { code: L.tap }));
      dispatchEvent(new KeyboardEvent("keyup", { code: L.tap }));
      log.push({ t: r2(t), leg: k, tapped: L.tap, cardOfControlsOpen: window.__DV__.info().help });
    }
  };
  const closing = route.legs.findIndex((L) => L.closing);
  const tick = (now) => {
    // (the clock begins with the first frame the pilot sees)
    if (t0 < 0) { t0 = now; last = now; window.__lead = (now - window.__began) / 1000; }
    const dt = Math.min(0.1, (now - last) / 1000);
    frames.push(+(now - last).toFixed(1));
    last = now;
    const t = (now - t0) / 1000;
    // (a frame of a tenth of a second or more is a hitch that a visitor feels: when and where is kept)
    if (frames[frames.length - 1] >= 100) longs.push({ t: r2(t), ms: frames[frames.length - 1], at: here(), part });
    if (t >= seconds) {
      for (const code of Object.keys(held)) key(code, false);
      finish({ frames, log, longs, made, ended: { t: r2(t), leg, part, at: here() }, late, lifted, asked, askedMsEach: asked ? +(askedMs / asked).toFixed(3) : 0, heap: performance.memory ? performance.memory.usedJSHeapSize : null });
      return;
    }
    // where the diver is: asked of the page ten times a second, and carried on between by the speed last seen
    if (t - sampled >= 0.1) {
      const a = performance.now();
      told = hook.info();
      askedMs += performance.now() - a;
      asked++;
      if (reefNow().join() !== reefWas) { reefWas = reefNow().join(); made.push({ t: r2(t), reef: reefNow() }); }
      const q = { x: told.pose.x, y: told.pose.y, z: told.pose.z, yaw: told.pose.yaw, pitch: told.pose.pitch };
      const span = t - sampleT;
      if (span > 0.03) { vx += ((q.x - p.x) / span - vx) * 0.6; vy += ((q.y - p.y) / span - vy) * 0.6; vz += ((q.z - p.z) / span - vz) * 0.6; }
      p = q; sampleT = t; sampled = t;
      x = q.x; y = q.y; z = q.z; yaw = q.yaw; pitch = q.pitch;
    } else { x += vx * dt; y += vy * dt; z += vz * dt; }
    if (leg < 0) begin(0, t);
    // when time is short the route goes to its closing stretch, so that the recording ends where it was meant to
    if (closing > leg && seconds - t < route.closingSeconds) { late = leg; begin(closing, t); }
    let L = route.legs[leg];
    let dx = target[0] - x, dy = target[1] - y, dz = target[2] - z;
    let dist = Math.hypot(dx, dy, dz);
    const next = route.legs[leg + 1];
    const stops = (L.hold || 0) > 0 || !next || !next.to;
    if (phase === "go") {
      const within = L.within || (stops ? 0.45 : 1.0);
      const allowed = Math.max(14, (3.5 * from) / (L.speed || 1));
      if (dist < within || t - since > allowed) {
        if (dist >= within) log.push({ t: r2(t), leg, gaveUp: r2(dist) });
        phase = "hold";
        since = t;
        log.push({ t: r2(t), leg, part, phase, at: here() });
      }
    }
    if (phase === "hold" && t - since >= (L.hold || 0) && leg + 1 < route.legs.length) {
      begin(leg + 1, t);
      L = route.legs[leg];
      dx = target[0] - x; dy = target[1] - y; dz = target[2] - z;
      dist = Math.hypot(dx, dy, dz);
    }
    // ---- where the eye turns
    let look = L.look || (L.to ? "ahead" : null);
    if (look === "life") {
      if (t - animalAt > 2.5) {
        animalAt = t;
        animal = null;
        let nearest = 1e9;
        const kinds = Object.assign({}, (told.life && told.life.species) || {}, (told.life && told.life.wanderers) || {});
        for (const k of Object.keys(kinds)) for (const a of (kinds[k] && kinds[k].at) || []) {
          const d = Math.hypot(a[0] - x, a[1] - y, a[2] - z);
          const bearing = Math.abs(wrap(Math.atan2(a[0] - x, -(a[2] - z)) - yaw));
          if (d > 3.5 && d < 26 && bearing < 1.9 && d < nearest) { nearest = d; animal = a; animalKind = k; }
        }
        log.push(animal ? { t: r2(t), leg, looksAt: animalKind, metres: r2(nearest) } : { t: r2(t), leg, looksAt: "no animal within 26 m ahead" });
      }
      look = animal ? [animal[0], animal[1], animal[2]] : "ahead";
    }
    if (look === "ahead") { if (phase === "go" && dist > 2.5) { lookYaw = Math.atan2(dx, -dz); lookPitch = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.6, 0.6); } }
    else if (Array.isArray(look)) { const ax = look[0] - x, ay = look[1] - y, az = look[2] - z; if (Math.hypot(ax, ay, az) > 0.3) { lookYaw = Math.atan2(ax, -az); lookPitch = clamp(Math.atan2(ay, Math.hypot(ax, az)), -1.3, 1.3); } }
    else if (look) { lookYaw = look.yaw * R; lookPitch = look.pitch * R; }
    const wantY = clamp(wrap(lookYaw - yaw) * 1.5, -0.5, 0.5);
    const wantP = clamp((lookPitch - pitch) * 1.5, -0.36, 0.36);
    ry += (wantY - ry) * Math.min(1, dt / 0.45);
    rp += (wantP - rp) * Math.min(1, dt / 0.45);
    cx += (ry * dt) / TURN;
    cy -= (rp * dt) / TURN;
    canvas.dispatchEvent(new PointerEvent("pointermove", { clientX: cx, clientY: cy, pointerId: 1, bubbles: true }));
    yaw += ry * dt;
    pitch += rp * dt;
    // ---- which way the diver kicks: toward the speed wanted, and against the speed it has beyond that
    let want = 0;
    if (phase === "go") { want = L.speed || 1; if (stops) want = Math.min(want, Math.max(0.12, dist * 0.7)); }
    else want = dist > 0.08 ? Math.min(0.4, dist * 0.6) : 0;
    const k = dist > 0.01 ? want / dist : 0;
    const wx = dx * k, wy = dy * k, wz = dz * k;
    const top = phase === "go" && (L.speed || 1) > CRUISE ? TOW : CRUISE;
    let ax = (wx * 0.55) / top + (wx - vx) * 0.9;
    let ay = (wy * 0.55) / top + (wy - vy) * 0.9;
    let az = (wz * 0.55) / top + (wz - vz) * 0.9;
    const push = Math.hypot(ax, ay, az);
    if (push > 1) { ax /= push; ay /= push; az /= push; }
    let sd = ax * Math.cos(yaw) + az * Math.sin(yaw);
    const fh = ax * Math.sin(yaw) - az * Math.cos(yaw);
    const cp = Math.cos(pitch);
    let f = cp > 0.35 ? fh / cp : fh;
    let u = ay - f * Math.sin(pitch);
    const most = Math.max(1, Math.abs(f), Math.abs(sd), Math.abs(u));
    f /= most; sd /= most; u /= most;
    if (phase === "go") {
      // held up by something: rise for a moment, as a diver does over a rock
      if (dist < best - 0.25) { best = dist; bestAt = t; }
      else if (t - bestAt > 4) { lift = t + 1.4; best = dist; bestAt = t; lifted++; log.push({ t: r2(t), leg, lifted: here() }); }
      if (t < lift) u = 1;
    }
    // (faster than finning: the tow is held, as a visitor holds Shift)
    key("ShiftLeft", phase === "go" && (L.speed || 1) > CRUISE);
    // how long after a jump the sea there was whole
    if (jumped >= 0 && t - jumped > 0.2 && !window.__DV__.making()) { log.push({ t: r2(t), leg, seaWholeAfterSeconds: r2(t - jumped) }); jumped = -1; }
    tap("f", f, "KeyW", "KeyS");
    tap("s", sd, "KeyD", "KeyA");
    tap("u", u, "KeyE", "KeyC");
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}))`;
const flown = (await page.evaluate(`${PILOT}(${JSON.stringify(route)}, ${seconds}, [${inner[0] / 2}, ${inner[1] / 2}])`)) as {
  frames: number[];
  log: { t: number; leg: number; part?: string; phase?: string; at?: number[]; gaveUp?: number; lifted?: number[]; looksAt?: string; metres?: number }[];
  longs: { t: number; ms: number; at: number[]; part: string }[];
  made: { t: number; reef: number[] }[];
  ended: unknown;
  late: number;
  lifted: number;
  asked: number;
  askedMsEach: number;
  heap: number | null;
};
// The size of the page and of the picture as the recording ended, read while the tab is still being captured (the
// browser's bar about the capture goes when the capture stops, and the page grows by it). A page larger than the
// window shows gives a picture cut short of it; a row or a column may go because the picture's sides are even numbers.
const innerAtEnd = (await page.evaluate("[innerWidth, innerHeight]")) as [number, number];
// (the recorder was started a moment before the route: the film is that much longer at its head than the tool's clock)
const lead = Number(((await page.evaluate("window.__lead")) as number).toFixed(2));
// (what the page itself counted through the route: each long frame with the work that filled it)
const pace = await page.evaluate("window.__DV__.pace ? window.__DV__.pace() : null");
// what was drawn, and how the making of the reef kept up, as the page tells it when the route ends
const atEnd = (await page.evaluate("(() => { const d = window.__DV__; const i = d.info(); return { reef: { late: i.reef.late, queue: i.reef.queue, levers: i.reef.levers, crust: i.reef.crust }, seabed: i.seabed, census: d.census ? d.census() : null, graphics: d.graphics ? d.graphics() : null }; })()")) as unknown;
const pictureSize = film ? ((await page.evaluate("window.__stop()")) as { width: number; height: number }) : { width: innerAtEnd[0], height: innerAtEnd[1] };
const whole = picture.how !== "the tab" || (Math.abs(pictureSize.width - innerAtEnd[0]) <= 1 && Math.abs(pictureSize.height - innerAtEnd[1]) <= 1);
await page.mouse.up();
const after = loadavg().map((n) => Number(n.toFixed(1)));
const told = (await page.evaluate(() => (window as unknown as { __DV__: { info(): unknown } }).__DV__.info())) as Record<string, unknown>;
const canvasAtEnd = (await page.evaluate("[document.getElementById('sea').width, document.getElementById('sea').height]")) as [number, number];

// how much memory the browser's processes held as the recording ended (resident, as the system counts it)
let memory: unknown = "not read";
try {
  const cdp = await browser.newBrowserCDPSession();
  const { processInfo } = (await cdp.send("SystemInfo.getProcessInfo")) as { processInfo: { type: string; id: number }[] };
  memory = processInfo.map((pr) => {
    let mb = 0;
    try { mb = Math.round(Number(execFileSync("ps", ["-o", "rss=", "-p", String(pr.id)]).toString().trim()) / 1024); } catch { /* the process has gone */ }
    return { process: pr.type, residentMB: mb };
  });
} catch (e) {
  memory = `not read: ${String(e)}`;
}

// ---- frame times, for the whole and for each part of the route
const stats = (ms: number[]) => {
  if (!ms.length) return null;
  const sorted = [...ms].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
  const total = ms.reduce((a, b) => a + b, 0);
  return { frames: ms.length, seconds: +(total / 1000).toFixed(1), framesPerSecond: +((ms.length * 1000) / total).toFixed(1), medianMs: at(0.5), p95Ms: at(0.95), p99Ms: at(0.99), worstMs: sorted[sorted.length - 1], over33Ms: ms.filter((v) => v > 33.4).length, over50Ms: ms.filter((v) => v > 50).length };
};
// (the first entry is the pilot's first frame, which has no frame before it to be timed from)
const frames = flown.frames.slice(1);
const times: number[] = [];
let clockNow = 0;
for (const v of frames) { clockNow += v / 1000; times.push(clockNow); }
const parts: { part: string; from: number; to: number }[] = [];
for (const m of flown.log) if (m.part && (!parts.length || parts[parts.length - 1]!.part !== m.part)) { if (parts.length) parts[parts.length - 1]!.to = m.t; parts.push({ part: m.part, from: m.t, to: seconds }); }
// how many gaps were of each length, to the nearest millisecond (a screen's refresh shows in them as steps)
const gaps: Record<string, number> = {};
for (const v of frames) { const k = String(Math.round(v)); gaps[k] = (gaps[k] ?? 0) + 1; }
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
// Each frame of a tenth of a second or more, and whether the reef's count of rocks, colonies or squares of crust was
// seen to change at it: the page is asked ten times a second, so a change is seen within a tenth of a second or so
// after the frame in which it was made, and one seen from 0.15 s before the frame's end to 0.3 s after it is counted.
const long = flown.longs.map((l) => ({ at: clock(l.t), t: l.t, ms: l.ms, part: l.part, place: l.at, reefChangedThen: flown.made.some((m) => m.t >= l.t - 0.15 && m.t <= l.t + 0.3) }));
const report = {
  taken: new Date().toISOString(),
  seconds,
  tier,
  window: [w, h],
  size: innerAtEnd,
  picture: { ...picture, size: [pictureSize.width, pictureSize.height], showsTheWholePage: whole, beganSecondsBeforeTheRoute: lead },
  soundOn: pressed,
  bytes,
  load: { before, after },
  machine,
  page: { canvasAfterTheCapture: canvasAtEnd, backend: told.backend, tier: told.tier, pixelRatio: told.pixelRatio, triangles: told.triangles, drawCalls: told.drawCalls, heapMB: flown.heap ? Math.round(flown.heap / 1048576) : null },
  memory,
  frameTimes: { whole: stats(frames), gapsByMs: Object.fromEntries(Object.entries(gaps).sort((a, b) => Number(a[0]) - Number(b[0])).filter(([, n]) => n >= 5)), parts: parts.map((p) => ({ part: p.part, from: clock(p.from), to: clock(p.to), ...stats(frames.filter((_, i) => times[i]! >= p.from && times[i]! < p.to)) })), tenthOfASecondOrMore: { frames: long.length, withTheReefChanging: long.filter((l) => l.reefChangedThen).length, timesTheReefChanged: flown.made.length, each: long } },
  pace,
  atEnd,
  pilot: { askedThePageWhereItIs: flown.asked, eachAskMs: flown.askedMsEach, wentToTheClosingFromLeg: flown.late || null, roseOverSomething: flown.lifted, ended: flown.ended },
  route: { start: route.start, legs: route.legs },
  log: flown.log,
  errors: [...new Set(errors)].slice(0, 40),
};
writeFileSync(resolve(out, "recording.json"), JSON.stringify(report, null, 1));
await browser.close();
await served.close();
console.log(JSON.stringify({ out, bytes, picture: picture.how, type: picture.type, pictureSize: [pictureSize.width, pictureSize.height], showsTheWholePage: whole, sound: pressed, whole: report.frameTimes.whole, parts: report.frameTimes.parts.map((p) => `${p.from} ${p.part}`), pilot: report.pilot, errors: report.errors.slice(0, 8) }, null, 1));
// (a picture cut short is said aloud: the recording is kept, and the tool does not pass)
process.exit(whole ? 0 : 2);
