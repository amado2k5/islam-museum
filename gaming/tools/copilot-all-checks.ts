import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { startLocalHost } from "./local-host";

type Summary = { runs?: number | unknown[]; problems?: unknown[]; errors?: unknown[]; results?: Array<{ pass: boolean; detail?: unknown }>; failed?: unknown; consoleErrors?: number };
type CheckResult = { game: string; runs: number; problems: number; milliseconds: number; detail?: string };

const gaming = resolve(fileURLToPath(new URL("..", import.meta.url)));
const repo = resolve(gaming, "..");
const date = new Date().toISOString().slice(0, 10);
const out = mkdtempSync(resolve(tmpdir(), "copilot-game-checks-"));
const tsx = resolve(gaming, "node_modules/tsx/dist/cli.mjs");
const results: CheckResult[] = [];

function summaryFromStdout(output: string): Summary | undefined {
  const lines = output.trim().split(/\r?\n/);
  for (let index = lines.length - 1; index >= 0; index--) {
    const line = lines[index]!;
    if (!line.startsWith("{")) continue;
    const candidate = line.trim() === "{" ? lines.slice(index).join("\n") : line;
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Summary;
    } catch {
      // Keep looking for the final top-level JSON object.
    }
  }
  return undefined;
}

function run(name: string, command: string, args: string[], summaryPath?: string, fallbackRuns = 1, childEnv: NodeJS.ProcessEnv = {}): Promise<void> {
  const started = Date.now();
  return new Promise((complete) => {
    const child = spawn(command, args, { cwd: gaming, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...childEnv } });
    const maxOutput = 64 * 1024 * 1024;
    let stdout = "";
    let stderr = "";
    let outputTruncated = false;
    let spawnError: Error | undefined;
    const collect = (current: string, chunk: string): string => {
      const remaining = maxOutput - current.length;
      if (chunk.length > remaining) outputTruncated = true;
      return current + chunk.slice(0, Math.max(0, remaining));
    };
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => { stdout = collect(stdout, chunk); });
    child.stderr.on("data", (chunk: string) => { stderr = collect(stderr, chunk); });
    child.once("error", (error) => { spawnError = error; });
    child.once("close", (status) => {
      let summary: Summary | undefined = summaryFromStdout(stdout);
      let summaryIssue: string | undefined;
      if (summaryPath && !existsSync(summaryPath)) {
        summaryIssue = `Missing summary: ${summaryPath}`;
      } else if (summaryPath) {
        try {
          summary = { ...summary, ...JSON.parse(readFileSync(summaryPath, "utf8")) as Summary };
        } catch (error) {
          results.push({ game: name, runs: 0, problems: 1, milliseconds: Date.now() - started, detail: `Could not parse summary: ${String(error)}` });
          complete();
          return;
        }
      }
      if (!summary) summaryIssue ??= "No JSON summary found";
      if (outputTruncated) summaryIssue ??= `Command output exceeded ${maxOutput} characters`;
      let problems = summaryIssue ? 1 : 0;
      if (summary) {
        problems += summary.problems?.length ?? 0;
        problems += summary.errors?.length ?? 0;
        problems += summary.results?.filter((item) => !item.pass).length ?? 0;
        if (summary.failed) problems++;
        problems += summary.consoleErrors ?? 0;
      }
      if (spawnError || status !== 0) problems = Math.max(1, problems);
      const failures = [
        ...(summary?.problems ?? []),
        ...(summary?.errors ?? []),
        ...(summary?.results?.filter((item) => !item.pass).map((item) => item.detail ?? item) ?? []),
      ].slice(0, 10).map((item) => typeof item === "string" ? item : JSON.stringify(item) ?? String(item));
      const processDetail = spawnError?.message ?? (status !== 0 ? (stderr || stdout).trim().slice(-800) || `Exited with code ${status}` : undefined);
      const detail = [summaryIssue, ...failures, processDetail].filter(Boolean).join("\n") || undefined;
      results.push({
        game: name,
        runs: summary ? Array.isArray(summary.runs) ? summary.runs.length : summary.runs ?? summary.results?.length ?? fallbackRuns : 0,
        problems,
        milliseconds: Date.now() - started,
        ...(detail ? { detail } : {}),
      });
      complete();
    });
  });
}

async function tsxRun(name: string, tool: string, args: string[], summaryFile?: string, fallbackRuns = 1, childEnv: NodeJS.ProcessEnv = {}): Promise<void> {
  const summaryPath = summaryFile ? resolve(out, summaryFile) : undefined;
  await run(name, process.execPath, [tsx, "--tsconfig", "tsconfig.json", `tools/${tool}.ts`, ...args], summaryPath, fallbackRuns, childEnv);
}

const buildStart = Date.now();
const build = spawnSync("npm", ["run", "build:release"], { cwd: gaming, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
results.push({
  game: "release build",
  runs: 1,
  problems: build.error || build.status !== 0 ? 1 : 0,
  milliseconds: Date.now() - buildStart,
  ...((build.error || build.status !== 0) ? { detail: build.error?.message ?? (build.stderr || build.stdout).trim().slice(-800) } : {}),
});

let releaseHost: Awaited<ReturnType<typeof startLocalHost>> | undefined;
try {
  releaseHost = await startLocalHost(resolve(gaming, "dist/release"));
} catch (error) {
  results.push({ game: "local release host", runs: 1, problems: 1, milliseconds: 0, detail: String(error) });
}
const localBase = releaseHost?.base ?? "http://127.0.0.1:1";

await tsxRun("Kalima", "kalima-play", [localBase, out], "kalima-play.json");
await tsxRun("Five Questions", "five-questions-play", [localBase, out], "five-questions-play.json");
await tsxRun("The Thread of Time", "thread-play", [localBase, out], "thread-play.json");
await tsxRun("The Lantern", "lantern-play", [localBase, out], "lantern-play.json");
await tsxRun("The Lamp of the Ages", "lamp-play", [localBase, out], "lamp-play.json");
await tsxRun("Atlas", "atlas-play", [out, "en"]);
await tsxRun("Hudhud play", "hudhud-play", [out, "en"], "en-medium-1920x1080-report.json", 1, { HUDHUD_RELEASE: "1" });
await tsxRun("Hudhud checks", "hudhud-checks", [out], "hudhud-checks.json", 1, { HUDHUD_RELEASE: "1" });
await tsxRun("Daily games", "daily-check", [localBase, out], "daily-check.json");

const rows = results.map((item) => `| ${item.game} | ${item.runs} | ${item.problems} | ${(item.milliseconds / 1000).toFixed(1)} s |`).join("\n");
const report = [
  `# All game checks — ${date}`,
  "",
  "| Game | Runs | Problems | Time taken |",
  "|---|---:|---:|---:|",
  rows,
];
const reportFile = resolve(repo, `docs/gaming/evidence/copilot/all-checks-${date}.md`);
mkdirSync(resolve(reportFile, ".."), { recursive: true });
writeFileSync(reportFile, `${report.join("\n").trimEnd()}\n`, "utf8");
console.log(rows);
for (const item of results.filter((result) => result.detail)) {
  console.error(`\n${item.game}:\n${item.detail}`);
}
releaseHost?.close();
rmSync(out, { recursive: true, force: true });
if (results.some((item) => item.problems > 0)) process.exitCode = 1;
