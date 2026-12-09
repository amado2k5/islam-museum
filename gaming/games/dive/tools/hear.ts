// Listens to DIVE in real Chrome: turns the page's sound on as a visitor would, measures that something sounds,
// and keeps a recording of what the page itself played.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/hear.ts <out dir> [--seconds 14] [--pose "x,y,z,yawDeg,pitchDeg"] [--query "lang=ar"]
//
// Nothing is made by this tool: it taps what the page sends to the loudspeakers, writes it to <out dir>/sound.webm
// and writes the loudness it measured, second by second, to <out dir>/sound.json.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: hear.ts <out dir> [--seconds n] [--pose x,y,z,yaw,pitch] [--query text]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const seconds = Number(opt("seconds", "14"));
const deg = Math.PI / 180;

const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--window-size=1000,700", "--window-position=0,0", "--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
// Before the page runs: whatever it connects to the loudspeakers is also sent to a meter and to a recorder.
await page.addInitScript(`
  (() => {
    const taps = [];
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...rest) {
      if (to instanceof AudioDestinationNode) {
        const ctx = this.context;
        const meter = ctx.createAnalyser();
        meter.fftSize = 8192;
        const line = ctx.createMediaStreamDestination();
        connect.call(this, meter);
        connect.call(this, line);
        const recorder = new MediaRecorder(line.stream, { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 128000 });
        const parts = [];
        recorder.ondataavailable = (e) => parts.push(e.data);
        recorder.start();
        taps.push({ ctx, meter, recorder, parts });
      }
      return connect.call(this, to, ...rest);
    };
    window.__heard = () => taps.map((t) => {
      const d = new Float32Array(t.meter.fftSize);
      t.meter.getFloatTimeDomainData(d);
      let s = 0, peak = 0;
      for (const v of d) { s += v * v; peak = Math.max(peak, Math.abs(v)); }
      return { state: t.ctx.state, rms: Math.sqrt(s / d.length), peak };
    });
    window.__recording = () => Promise.all(taps.map((t) => new Promise((done) => {
      t.recorder.onstop = async () => {
        const bytes = new Uint8Array(await new Blob(t.parts).arrayBuffer());
        let text = "";
        for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
        done(btoa(text));
      };
      t.recorder.stop();
    })));
  })();
`);
await page.goto(`${served.base}/games/dive/index.html?q=high&${opt("query", "")}`);
await page.waitForFunction(() => { const d = (window as unknown as { __DV__?: { ready?: boolean; error?: string } }).__DV__; return d?.ready || d?.error; }, undefined, { timeout: 120000 });
const pose = opt("pose", "");
if (pose) {
  const [x, y, z, yaw, pitch] = pose.split(",").map(Number);
  await page.evaluate((p) => (window as unknown as { __DV__: { setPose(p: unknown): unknown } }).__DV__.setPose(p), { x, y, z, yaw: (yaw ?? 0) * deg, pitch: (pitch ?? 0) * deg });
}
// as a visitor would: the button in the bar
await page.locator(".hud-button").first().click();
const heard: unknown[] = [];
for (let s = 0; s < seconds; s++) {
  await page.waitForTimeout(1000);
  heard.push(await page.evaluate(() => (window as unknown as { __heard(): unknown }).__heard()));
}
const pressed = await page.locator(".hud-button").first().getAttribute("aria-pressed");
const recordings = (await page.evaluate(() => (window as unknown as { __recording(): Promise<string[]> }).__recording())) as string[];
recordings.forEach((b64, k) => writeFileSync(resolve(out, k ? `sound-${k}.webm` : "sound.webm"), Buffer.from(b64, "base64")));
const report = { taken: new Date().toISOString(), seconds, pose: pose || "the arrival", pressed, heard, recordings: recordings.map((r) => Math.round((r.length * 3) / 4)), errors };
writeFileSync(resolve(out, "sound.json"), JSON.stringify(report, null, 1));
console.log(JSON.stringify({ out, pressed, recordings: report.recordings, last: heard[heard.length - 1], errors }, null, 1));
await browser.close();
await served.close();
process.exit(errors.length ? 1 : 0);
