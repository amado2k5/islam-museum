import { existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { startLocalHost } from "./local-host";

type Registry = { games: Array<{ id: string; page: string | null }> };

type AxeNode = { target: string[]; html: string; failureSummary?: string };
type AxeViolation = { id: string; impact: string | null; help: string; nodes: AxeNode[] };

type Finding = {
  game: string;
  language: string;
  size: string;
  state: string;
  rule: string;
  impact: string | null;
  element: string;
  html: string;
  summary: string;
};

const date = new Date().toISOString().slice(0, 10);
const gaming = resolve(import.meta.dirname, "..");
const repo = resolve(gaming, "..");
const registry = JSON.parse(readFileSync(resolve(repo, "gaming/games/registry.json"), "utf8")) as Registry;
const axePath = resolve(gaming, "node_modules/axe-core/axe.min.js");
if (!existsSync(axePath)) throw new Error("axe-core is missing; run npm --prefix gaming install --save-dev axe-core");
const axe = readFileSync(axePath, "utf8");
const phoneGames = new Set(["kalima", "five-questions", "thread", "lantern", "lamp"]);

async function scan(page: Page, game: string, language: string, size: string, state: string, findings: Finding[]): Promise<void> {
  if (!(await page.evaluate("Boolean(window.axe)"))) {
    throw new Error(`${game}: axe-core was not installed in the browser context`);
  }
  const result = await page.evaluate(`window.axe.run(document, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
    resultTypes: ["violations"]
  })`) as { violations: AxeViolation[] };
  for (const violation of result.violations) {
    for (const node of violation.nodes) {
      findings.push({
        game,
        language,
        size,
        state,
        rule: violation.id,
        impact: violation.impact,
        element: node.target.join(" "),
        html: node.html.slice(0, 220),
        summary: (node.failureSummary ?? "").replace(/\s+/g, " ").slice(0, 260),
      });
    }
  }
}

async function makeMove(page: Page): Promise<void> {
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
}

const host = await startLocalHost(resolve(repo, "gaming/dist/release"));
const browser = await chromium.launch({
  channel: "chrome",
  headless: false,
  args: ["--mute-audio", "--window-size=1440,990", "--window-position=0,0", "--force-device-scale-factor=1"],
});
const findings: Finding[] = [];
const scanned: Array<{ game: string; language: string; size: string; state: string }> = [];

try {
  for (const game of registry.games.filter((entry) => entry.page)) {
    const sizes = [{ name: "1440x900", width: 1440, height: 900 }];
    if (phoneGames.has(game.id)) sizes.push({ name: "375x812", width: 375, height: 812 });
    for (const language of ["ar", "en"]) {
      for (const size of sizes) {
        const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, reducedMotion: "reduce" });
        await context.addInitScript({ content: axe });
        const localOrigin = new URL(host.base).origin;
        await context.route("**/*", (route) => new URL(route.request().url()).origin === localOrigin
          ? route.continue()
          : route.abort("blockedbyclient"));
        const page = await context.newPage();
        await page.goto(`${host.base}/${game.id}/?lang=${language}&fresh=1&music=off`, { waitUntil: "networkidle" });
        if (new URL(page.url()).origin !== localOrigin) {
          throw new Error(`${game.id}: navigation left the local release host`);
        }
        await page.waitForTimeout(800);
        scanned.push({ game: game.id, language, size: size.name, state: "first screen" });
        await scan(page, game.id, language, size.name, "first screen", findings);
        await makeMove(page);
        scanned.push({ game: game.id, language, size: size.name, state: "after one move" });
        await scan(page, game.id, language, size.name, "after one move", findings);
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  host.close();
}

const report: string[] = [
  `# Copilot games accessibility scan — ${date}`,
  "",
  "Machine scan of the locally built release. Chrome, axe-core WCAG 2 A/AA tags (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`).",
  "",
  `Scans: ${scanned.length}. Violations: ${findings.length}.`,
  "",
];
if (!findings.length) {
  report.push("## Violations", "", "- None.");
} else {
  report.push("## Violations", "");
  for (const finding of findings) {
    report.push(`### ${finding.game} — ${finding.language} — ${finding.size} — ${finding.state}`, "");
    report.push(`- **Rule:** \`${finding.rule}\` (${finding.impact ?? "impact unknown"})`);
    report.push(`- **Element:** \`${finding.element}\``);
    report.push(`- **HTML:** ${finding.html}`);
    report.push(`- **Summary:** ${finding.summary}`);
    report.push("");
  }
}
const reportFile = resolve(repo, `docs/gaming/evidence/copilot/axe-${date}.md`);
mkdirSync(resolve(reportFile, ".."), { recursive: true });
writeFileSync(reportFile, `${report.join("\n").trimEnd()}\n`, "utf8");
console.log(JSON.stringify({ scanned: scanned.length, violations: findings.length, report: `docs/gaming/evidence/copilot/axe-${date}.md` }, null, 2));
