import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { startLocalHost } from "./local-host";

type Registry = { games: Array<{ id: string; page: string | null }> };
export type GameSize = {
  game: string;
  firstPageBytes: number;
  firstMoveBytes: number;
  firstMoveGzipBytes: number;
  largestSingleFileBytes: number;
};

const gaming = resolve(fileURLToPath(new URL("..", import.meta.url)));
const repo = resolve(gaming, "..");

export async function measureReleaseSizes(): Promise<GameSize[]> {
  const registry = JSON.parse(readFileSync(resolve(gaming, "games/registry.json"), "utf8")) as Registry;
  const host = await startLocalHost(resolve(gaming, "dist/release"));
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--mute-audio"] });
  const measurements: GameSize[] = [];

  try {
    for (const game of registry.games.filter((entry) => entry.page)) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
      const localOrigin = new URL(host.base).origin;
      await context.route("**/*", (route) => new URL(route.request().url()).origin === localOrigin
        ? route.continue()
        : route.abort("blockedbyclient"));
      const page = await context.newPage();

      const response = await page.goto(`${host.base}/${game.id}/?lang=en&fresh=1&music=off`, { waitUntil: "networkidle" });
      if (!response) throw new Error(`${game.id}: page navigation had no response`);
      if (new URL(page.url()).origin !== localOrigin) {
        throw new Error(`${game.id}: navigation left the local release host`);
      }
      await page.waitForTimeout(600);
      await page.waitForLoadState("networkidle");
      const { firstPageBytes, assets } = await page.evaluate(async () => {
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
        const urls = [...new Set(performance.getEntriesByType("resource")
          .map((entry) => entry as PerformanceResourceTiming)
          .filter((entry) => entry.name.startsWith(location.origin) && (entry.initiatorType === "script" || /\.(?:m?js|json)(?:[?#]|$)/i.test(entry.name)))
          .map((entry) => entry.name))];
        const encoded = await Promise.all(urls.map(async (url) => {
          const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
          let binary = "";
          for (let offset = 0; offset < bytes.length; offset += 0x8000) {
            binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
          }
          return btoa(binary);
        }));
        return { firstPageBytes: nav?.decodedBodySize ?? 0, assets: encoded };
      });
      const files = assets.map((asset) => Buffer.from(asset, "base64"));
      if (!firstPageBytes) throw new Error(`${game.id}: browser timing did not report the first-page byte size`);
      if (!files.length) throw new Error(`${game.id}: no JavaScript or JSON was loaded before the first move`);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await page.waitForTimeout(300);
      const firstMoveBytes = files.reduce((total, file) => total + file.byteLength, 0);
      measurements.push({
        game: game.id,
        firstPageBytes,
        firstMoveBytes,
        firstMoveGzipBytes: files.reduce((total, file) => total + gzipSync(file).byteLength, 0),
        largestSingleFileBytes: Math.max(...files.map((file) => file.byteLength)),
      });
      await context.close();
    }
  } finally {
    await browser.close();
    host.close();
  }
  return measurements;
}

function runBuild(): void {
  const result = spawnSync("npm", ["run", "build:release"], { cwd: gaming, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.error || result.status !== 0) throw new Error(`release build failed:\n${result.error?.message ?? result.stderr ?? result.stdout}`);
}

const direct = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direct) {
  runBuild();
  const measurements = await measureReleaseSizes();
  const date = new Date().toISOString().slice(0, 10);
  const report = [
    `# Game release sizes — ${date}`,
    "",
    "| Game | First page (bytes) | JS + JSON before first move (raw) | JS + JSON before first move (gzip) | Largest single JS/JSON file |",
    "|---|---:|---:|---:|---:|",
    ...measurements.map((item) => `| ${item.game} | ${item.firstPageBytes} | ${item.firstMoveBytes} | ${item.firstMoveGzipBytes} | ${item.largestSingleFileBytes} |`),
    "",
    "Measurements come from each game's local release page in Chrome at 1440×900. The HTML figure is the first page response; the JS/JSON totals include files requested through the first keyboard interaction. Gzip bytes are summed per file.",
  ];
  const baselinePath = resolve(gaming, "tools/copilot-sizes-baseline.json");
  writeFileSync(baselinePath, `${JSON.stringify({ measuredOn: date, games: measurements }, null, 2)}\n`, "utf8");
  const reportPath = resolve(repo, `docs/gaming/evidence/copilot/sizes-${date}.md`);
  mkdirSync(resolve(reportPath, ".."), { recursive: true });
  writeFileSync(reportPath, `${report.join("\n")}\n`, "utf8");
  console.log(JSON.stringify({ report: `docs/gaming/evidence/copilot/sizes-${date}.md`, baseline: "gaming/tools/copilot-sizes-baseline.json", games: measurements.length }, null, 2));
}

export function sizeGrowthFailures(baseline: GameSize[], current: GameSize[], maxGrowth = 0.1): string[] {
  const now = new Map(current.map((item) => [item.game, item]));
  const failures: string[] = [];
  const recordedGames = new Set(baseline.map((item) => item.game));
  for (const recorded of baseline) {
    const measured = now.get(recorded.game);
    if (!measured) {
      failures.push(`${recorded.game}: no current measurement`);
    } else if (measured.firstMoveBytes > recorded.firstMoveBytes * (1 + maxGrowth)) {
      failures.push(`${recorded.game}: ${measured.firstMoveBytes} bytes exceeds ${recorded.firstMoveBytes} bytes by more than ${(maxGrowth * 100).toFixed(0)}%`);
    }
  }
  for (const measured of current) {
    if (!recordedGames.has(measured.game)) failures.push(`${measured.game}: no recorded baseline`);
  }
  return failures;
}

export function loadSizeBaseline(): GameSize[] {
  const baselinePath = resolve(gaming, "tools/copilot-sizes-baseline.json");
  if (!existsSync(baselinePath)) throw new Error(`missing size baseline: ${baselinePath}`);
  return (JSON.parse(readFileSync(baselinePath, "utf8")) as { games: GameSize[] }).games;
}
