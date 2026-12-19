// Films DIVE a frame at a time, in real Chrome on this machine's GPU: the shots of tools/film-shots.ts, each a
// camera path through the sea as it stands.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/film.ts <out dir> [--only a,b] [--fps 30] [--w 1920] [--h 1080] [--scale 2]
//       [--q ultra] [--lang en] [--plan plan.json] [--stills 6] [--crf 10] [--headed] [--shots file.ts]
//
// The page's own hook draws each frame (window.__DV__.film): the sea's time goes on by exactly one frame's length
// and the camera stands where the shot's path says, so a film does not depend on how fast this machine draws. A
// frame is the picture a visitor's browser would draw from that place at that setting; nothing is drawn by this
// tool, graded or added. What a film made this way does not show is how smoothly the page runs on anyone's
// machine: that is measured by tools/record.ts, in the page's own time.
//
// --scale 2 on a 1920 by 1080 page is 3840 by 2160 at the `ultra` setting (its picture is two pixels to the point).
// --stills N keeps N pictures of each shot instead of a film, for judging a path before it is filmed.
// --plan gives each shot's length in seconds, {"arcade": 6.4, ...}: the film is cut to its narration.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";
import { fastest, poseAt, type Pose, type Shot } from "./film-path";
import { pathToFileURL } from "node:url";
import { SHOTS as FILM } from "./film-shots";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: film.ts <out dir> [--only a,b] [--fps 30] [--w px] [--h px] [--scale 2] [--q tier] [--lang en] [--plan file] [--stills N] [--crf 10] [--headed]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const fps = Number(opt("fps", "30"));
const w = Number(opt("w", "1920"));
const h = Number(opt("h", "1080"));
const scale = Number(opt("scale", "2"));
const tier = opt("q", "ultra");
const lang = opt("lang", "en");
const stills = Number(opt("stills", "0"));
const crf = opt("crf", "10");
const only = opt("only", "").split(",").filter(Boolean);
const plan: Record<string, number> = args.includes("--plan") ? (JSON.parse(readFileSync(resolve(opt("plan", "")), "utf8")) as Record<string, number>) : {};
// --shots file: another list of shots than the promotional film's (tools/tour-shots.ts, the tour of the seven places)
const SHOTS: Shot[] = args.includes("--shots") ? ((await import(pathToFileURL(resolve(opt("shots", ""))).href)) as { SHOTS: Shot[] }).SHOTS : FILM;
const shots = SHOTS.filter((s) => !only.length || only.includes(s.name));
for (const name of only) if (!SHOTS.some((s) => s.name === name)) throw new Error(`no shot named ${name}`);
const DEG = Math.PI / 180;

type Hook = {
  ready?: boolean;
  error?: string;
  setPose(p: unknown): Promise<void> | void;
  film(p: unknown, dt?: number, at?: number, quiet?: boolean): void;
  beside(kind: string, metres: number, nth?: number): Promise<{ animal: number[]; pose: number[] } | null>;
  info(): Record<string, unknown>;
};

const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: !args.includes("--headed"), args: [`--window-size=${w},${h + 90}`, "--window-position=0,0", "--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] });
const errors: string[] = [];
const report: Record<string, unknown> = {};

/** One page of the sea: with the visitor's interface over it, or bare. */
async function open(hud: boolean): Promise<Page> {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale })).newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`${m.type()}: ${m.text()}`);
  });
  await page.goto(`${served.base}/games/dive/index.html?q=${tier}&lang=${lang}&help=off${hud ? "" : "&hud=off"}`);
  await page.waitForFunction(() => { const d = (window as unknown as { __DV__?: { ready?: boolean; error?: string } }).__DV__; return d?.ready || d?.error; }, undefined, { timeout: 180000 });
  const failed = await page.evaluate(() => (window as unknown as { __DV__?: { error?: string } }).__DV__?.error);
  if (failed) throw new Error(failed);
  return page;
}

/** One frame: the sea goes on by `dt` (or stands at `at`), the camera stands at `p`, and the picture has reached the screen. */
const draw = (page: Page, p: Pose & { above?: number }, dt: number, at?: number): Promise<void> =>
  page.evaluate(
    ([pose, step, time]) => {
      (window as unknown as { __DV__: Hook }).__DV__.film(pose, step as number, (time ?? undefined) as number | undefined);
      return new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
    },
    [p, dt, at ?? null] as const,
  );

/** Where the nearest animal of a kind is from a viewpoint, at each of a run of sea times (for choosing a shot's hour). */
async function whenIs(page: Page, kind: string, from: [number, number, number, number, number], times: number[]): Promise<void> {
  const pose = { x: from[0], y: from[1], z: from[2], yaw: from[3] * DEG, pitch: from[4] * DEG };
  await page.evaluate((p) => (window as unknown as { __DV__: Hook }).__DV__.setPose(p), pose);
  for (const t of times) {
    const a = await page.evaluate(
      ([p, at, k]) => {
        const dv = (window as unknown as { __DV__: Hook }).__DV__;
        dv.film(p, 0, (at as number) - 20, true);
        for (let i = 0; i < 600; i++) dv.film(p, 1 / 30, undefined, true);
        const told = (dv.info() as { life?: { species?: Record<string, { at?: number[][] }>; wanderers?: Record<string, { at?: number[][] }> } }).life;
        return (told?.species?.[k as string]?.at ?? told?.wanderers?.[k as string]?.at ?? []).slice(0, 2);
      },
      [pose, t, kind] as const,
    );
    console.log(`${kind} at sea time ${t}: ${JSON.stringify(a.map((v) => v.map((n) => +n.toFixed(1))))}`);
  }
}

async function film(page: Page, shot: Shot): Promise<void> {
  const seconds = plan[shot.name] ?? shot.seconds;
  const frames = Math.max(2, Math.round(seconds * fps));
  const dt = 1 / fps;
  // where the camera is at each frame: the path's own, or measured from where an animal was found
  let origin: Pose | null = null;
  const at = (i: number): Pose & { above?: number } => {
    const p = poseAt(shot, frames > 1 ? i / (frames - 1) : 0);
    const q = origin ? { x: origin.x + p.x, y: origin.y + p.y, z: origin.z + p.z, yaw: origin.yaw + p.yaw, pitch: origin.pitch + p.pitch } : p;
    return shot.above ? { ...q, above: q.y } : q;
  };
  // the way is gone over once first, so that every stretch of reef and floor the shot passes is made and loaded
  if (shot.beside) {
    const f = shot.beside.from;
    await page.evaluate((p) => (window as unknown as { __DV__: Hook }).__DV__.setPose(p), { x: f[0], y: f[1], z: f[2], yaw: f[3] * DEG, pitch: f[4] * DEG });
  } else {
    for (let k = 0; k <= 8; k++) {
      await page.evaluate((p) => (window as unknown as { __DV__: Hook }).__DV__.setPose(p), at(Math.round((k / 8) * (frames - 1))));
      await page.waitForTimeout(120);
    }
    await page.evaluate((p) => (window as unknown as { __DV__: Hook }).__DV__.setPose(p), at(0));
  }
  await page.waitForTimeout(400);
  // the sea runs a while where the shot begins before a frame is kept: the animals of the place arrive, the eye settles
  const sea = shot.sea ?? 12;
  const warmed = shot.warm ?? 20;
  const first = shot.beside ? { x: shot.beside.from[0], y: shot.beside.from[1], z: shot.beside.from[2], yaw: shot.beside.from[3] * DEG, pitch: shot.beside.from[4] * DEG } : at(0);
  // (those seconds are gone through unseen, a thirtieth at a time, and only the last of them is drawn: an animal on
  // its round is where the hour puts it, whatever the page was shown before, and the exposure has come to rest)
  const eased = Math.round(0.4 * fps);
  await page.evaluate(
    ([pose, from, steps]) => {
      const dv = (window as unknown as { __DV__: Hook }).__DV__;
      dv.film(pose, 0, from as number, true);
      for (let i = 0; i < (steps as number); i++) dv.film(pose, 1 / 30, undefined, true);
    },
    [first, sea - warmed - eased * dt, Math.round(warmed * 30)] as const,
  );
  for (let i = 0; i < eased; i++) await draw(page, first, dt);
  let found: unknown;
  if (shot.beside) {
    const b = shot.beside;
    const met = await page.evaluate((x) => (window as unknown as { __DV__: Hook }).__DV__.beside(x.kind, x.metres, x.nth ?? 0), b);
    if (!met) throw new Error(`${shot.name}: no ${b.kind} with open water beside it near ${b.from.join(", ")}`);
    origin = { x: met.pose[0]!, y: met.pose[1]!, z: met.pose[2]!, yaw: met.pose[3]! * DEG, pitch: met.pose[4]! * DEG };
    found = met;
  }
  const cdp = await page.context().newCDPSession(page);
  // (without a clip this Chrome hands back the window as it stands, at one pixel to a CSS pixel; the clip's scale is
  // what brings out every pixel the page drew, as Playwright's own screenshot does)
  const picture = async (): Promise<Buffer> => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, captureBeyondViewport: false, clip: { x: 0, y: 0, width: w, height: h, scale } })).data, "base64");
  const kept = new Set<number>();
  if (stills) for (let k = 0; k < stills; k++) kept.add(Math.round((k / Math.max(1, stills - 1)) * (frames - 1)));
  const file = resolve(out, `${shot.name}${shot.hud ? `.${lang}` : ""}.mp4`);
  const encoder = stills
    ? null
    : spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-", "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", crf, "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart", file], { stdio: ["pipe", "inherit", "inherit"] });
  const began = Date.now();
  let info0: Record<string, unknown> | undefined;
  // (a shot that follows its animal keeps the eye on it: the camera stays where it was set down and turns with it)
  const follow = shot.follow ?? null;
  let aim: { yaw: number; pitch: number } | null = null;
  let seen: [number, number, number] | null = null;
  const followed: number[][] = [];
  for (let i = 0; i < frames; i++) {
    let p = at(i);
    if (follow) {
      const a: number[] | null = await page.evaluate(([kind, nth, near]) => {
        const told = ((window as unknown as { __DV__: Hook }).__DV__.info() as { life?: { species?: Record<string, { at?: number[][] }>; wanderers?: Record<string, { at?: number[][] }> } }).life;
        // (the page lists them in no order: the one followed is the nth nearest to where it was last seen, or at
        // first to the camera)
        const all = [...(told?.species?.[kind as string]?.at ?? told?.wanderers?.[kind as string]?.at ?? [])];
        const [cx, cy, cz] = near as [number, number, number];
        all.sort((u, v) => Math.hypot(u[0]! - cx, u[1]! - cy, u[2]! - cz) - Math.hypot(v[0]! - cx, v[1]! - cy, v[2]! - cz));
        return all[nth as number] ?? null;
      }, [follow.kind, seen ? 0 : (follow.nth ?? 0), seen ?? [p.x, p.y, p.z]] as const);
      if (a) seen = [a[0]!, a[1]!, a[2]!];
      if (a && i === 0) followed.push(a.map((n) => +n.toFixed(2)));
      if (a && i === frames - 1) followed.push(a.map((n) => +n.toFixed(2)));
      if (a) {
        const yaw = Math.atan2(a[0]! - p.x, -(a[2]! - p.z));
        const pitch = Math.atan2(a[1]! - p.y, Math.hypot(a[0]! - p.x, a[2]! - p.z)) + (follow.tilt ?? 0) * DEG;
        // (eased, so the animal's own small turns do not shake the picture)
        const was: { yaw: number; pitch: number } = aim ?? { yaw, pitch };
        const ease = 1 - Math.exp(-dt * 2.5);
        aim = { yaw: was.yaw + Math.atan2(Math.sin(yaw - was.yaw), Math.cos(yaw - was.yaw)) * ease, pitch: was.pitch + (pitch - was.pitch) * ease };
        p = { ...p, yaw: aim.yaw, pitch: aim.pitch };
      }
    }
    await draw(page, p, i === 0 ? 0 : dt);
    if (i === 0) info0 = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
    if (encoder) {
      const png = await picture();
      if (!encoder.stdin.write(png)) await new Promise<void>((done) => encoder.stdin.once("drain", () => done()));
    } else if (kept.has(i)) {
      writeFileSync(resolve(out, `${shot.name}.${String([...kept].sort((a, b) => a - b).indexOf(i) + 1).padStart(2, "0")}.png`), await picture());
    }
  }
  if (encoder) {
    encoder.stdin.end();
    const code = await new Promise<number>((done) => encoder.on("close", (c) => done(c ?? 1)));
    if (code !== 0) throw new Error(`${shot.name}: the encoder stopped with ${code}`);
  }
  await cdp.detach();
  const a = at(0);
  const z = at(frames - 1);
  const round = (p: Pose): number[] => [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +(p.yaw / DEG).toFixed(1), +(p.pitch / DEG).toFixed(1)];
  const speed = fastest(shot, seconds);
  report[shot.name] = {
    says: shot.says,
    seconds,
    frames,
    seaTime: [sea, +(sea + (frames - 1) * dt).toFixed(2)],
    from: round(a),
    to: round(z),
    fastestMetresASecond: +speed.metres.toFixed(2),
    fastestDegreesASecond: +speed.degrees.toFixed(1),
    interface: shot.hud ? lang : "off",
    beside: found ?? undefined,
    followed: followed.length ? followed : undefined,
    msAFrame: Math.round((Date.now() - began) / frames),
    file: encoder ? file : undefined,
    page: info0 ? { tier: info0.tier, size: info0.size, pixelRatio: info0.pixelRatio, backend: info0.backend, triangles: info0.triangles, drawCalls: info0.drawCalls } : undefined,
  };
  console.log(`${shot.name}: ${frames} frames, ${((Date.now() - began) / 1000).toFixed(0)} s`);
}

let failed = "";
try {
  for (const hud of [false, true]) {
    const group = shots.filter((s) => (s.hud === true) === hud);
    if (!group.length) continue;
    let page = await open(hud);
    // --when kind: instead of filming, say where the nearest of that kind is at each sea time (from each chosen
    // shot's `beside.from`, or its first camera position)
    const when = opt("when", "");
    if (when) {
      for (const shot of group) {
        const k0 = shot.keys[0]!;
        await whenIs(page, when, shot.beside?.from ?? [k0.p[0], k0.p[1], k0.p[2], 0, 0], Array.from({ length: 41 }, (_, i) => i * 8));
      }
      await page.context().close();
      continue;
    }
    let filmed = 0;
    for (const shot of group) {
      // a shot that needs the turtle on its round is filmed on a page of its own (film-path.ts, `fresh`)
      if (shot.fresh && filmed) {
        await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.film(null));
        await page.context().close();
        page = await open(hud);
      }
      await film(page, shot);
      filmed++;
    }
    await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.film(null));
    await page.context().close();
  }
} catch (e) {
  failed = e instanceof Error ? `${e.message}\n${e.stack ?? ""}` : String(e);
}
writeFileSync(
  resolve(out, `film${only.length ? `-${only.join("-")}` : ""}.json`),
  `${JSON.stringify({ taken: new Date().toISOString(), tier, picture: [w * scale, h * scale], framesASecond: fps, language: lang, kept: stills ? `${stills} pictures of each shot` : "a film of each shot", load: loadavg().map((n) => Number(n.toFixed(1))), shots: report, failed: failed || undefined, errors: [...new Set(errors)].slice(0, 40) }, null, 1)}\n`,
);
await browser.close();
await served.close();
console.log(JSON.stringify({ out, shots: Object.keys(report).length, failed: failed || undefined, errors: [...new Set(errors)].slice(0, 8) }, null, 1));
if (failed) process.exit(1);
