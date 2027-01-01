import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { blocksCleanup, waitForPublishers } from "./r2-wait.mjs";
import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

function cleanup(scenario: string, bucket = 'islam-museum-search') {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    let clock = Date.now(), previous = 0, blockedUntil = 0, lists = 0, deletes = 0;
    Date.now = () => clock;
    globalThis.setTimeout = (fn, ms) => { clock += Math.ceil(ms); queueMicrotask(fn); };
    const scenario = process.env.SCENARIO;
    const files = Object.fromEntries(Array.from({length: 1001}, (_, i) => [i ? 'live/'+i : 'old/live', 'hash']));
    globalThis.fetch = async (url, {method, headers}) => {
      if (clock - previous < 350 || clock < blockedUntil) process.exit(92);
      previous = clock;
      if (method === 'DELETE') {
        console.log('attempt', url);
        if (!url.includes('/old/')) process.exit(93);
        if (scenario === 'fail') return new Response(null,{status:429});
        if (deletes++ === 0) {
          blockedUntil = clock + 7000;
          return new Response(null,{status:429,headers:{'Retry-After':'7'}});
        }
        return new Response(null,{status:204});
      }
      if (String(url).endsWith('manifest.json')) {
        if (headers['If-None-Match'] && scenario !== 'changed') return new Response(null,{status:304});
        return Response.json({files,partial:scenario === 'partial'}, {headers:{etag:headers['If-None-Match']?'new':'old'}});
      }
      if (!lists++) return new Response(null,{status:503});
      const keys = ['games/x','university/x','dive/x','school/x','ask/x','egypt/x','morocco/x','turkey/x','iraq/x',
        'syria/x','indonesia/x','pakistan/x','yemen/x','sudan/x','algeria/x','lebanon/x','bahrain/x','afghanistan/x',
        '_asset-retention/x','_r2-sync/x','live/1','old/live',
        ...(scenario.startsWith('unknown') ? ['forgotten/x'] : []),...Array.from({length:8},(_,i)=>'old/'+i)];
      return Response.json({result:[{key:'unknown'},{key:'young',uploaded:new Date(clock).toISOString()},
        ...keys.map(key=>({key,size:125,uploaded:'2020-01-01'}))]});
    };
    await import('./scripts/r2-cleanup.mjs');
  `], {encoding:'utf8', env: {
    SCENARIO:scenario, R2_BUCKET:bucket, CLOUDFLARE_ACCOUNT_ID:'mock', CLOUDFLARE_API_TOKEN:'mock',
    CONFIRM:scenario === 'wrong' ? 'wrong' : 'DELETE-'+bucket, DRY_RUN:String(scenario === 'dry' || scenario === 'unknown-dry'),
  }});
  return {status:result.status, output:result.stdout + result.stderr};
}

test.each(['islam-museum-search','islam-museum-uat'])('paces and retries lists and deletes for %s', bucket => {
  const run = cleanup('retry', bucket);
  expect(run.status).toBe(0);
  expect(run.output).toContain('Deleted: 8 objects (0.00 GB, 1000 bytes)');
  expect(run.output.match(/Deleted \{/g)).toHaveLength(8);
  expect(run.output).toContain('DELETE 429');
});
test.each(['wrong','dry','partial','changed'])('no deletion for %s', scenario => {
  const run = cleanup(scenario);
  expect(run.status).toBe(scenario === 'dry' ? 0 : 1);
  expect(run.output).not.toContain('attempt ');
});
test.each(['unknown','unknown-dry'])('a folder that nobody listed stops the cleanup: %s', scenario => {
  const run = cleanup(scenario);
  expect(run.status).toBe(1);
  expect(run.output).toContain('ABORT: unknown top-level folders, nothing deleted: forgotten/ (1 objects)');
  expect(run.output).not.toContain('attempt ');
});
test('persistent throttling stops cleanup and reports only confirmed bytes', () => {
  const run = cleanup('fail');
  expect(run.status).toBe(1);
  expect(run.output).toContain('Deleted: 0 objects (0.00 GB, 0 bytes)');
  expect(run.output).toMatch(/Unattempted: [5-7]/);
});

test("cleanup waits outside independent publisher queues and locks only the museum manifest", () => {
  const dir = join(import.meta.dirname, "..", ".github", "workflows");
  const files = readdirSync(dir).filter(f => f.endsWith(".yml"));
  const workflows = Object.fromEntries(files.map(name => [name, parse(readFileSync(join(dir, name), "utf8"))]));
  const load = (name: string) => workflows[name];
  const locks = { production: "pages", uat: "deploy-uat" };
  const check = (name: string, group: string) => {
    expect(load(name).concurrency, name).toEqual({ group, "cancel-in-progress": false, queue: "max" });
  };
  for (const env of ["production", "uat"] as const) {
    const group = "r2-cleanup-" + (env === "production" ? "prod" : "uat");
    check(group + ".yml", group);
    const { wait, cleanup } = load(group + ".yml").jobs;
    expect(wait.concurrency).toBeUndefined();
    expect(wait.steps.at(-1).run).toBe("node scripts/r2-wait.mjs " + env);
    expect(cleanup.needs).toBe("wait");
    expect(cleanup.concurrency).toEqual({ group: locks[env], "cancel-in-progress": false, queue: "max" });
  }
  check("r2-seed.yml", locks.production);
  for (const name of ["games-media.yml", "dive-media.yml"]) {
    expect(load(name).on.workflow_dispatch.inputs.environment.options.sort()).toEqual(["production", "uat"]);
    const app = name.split("-")[0];
    check(name, app + "-media-${{ inputs.environment }}" + (app === "games" ? "-${{ inputs.kind }}" : ""));
    expect(load(name)["run-name"]).toContain("R2 media [${{ inputs.environment }}]");
  }
  const publishers = new Set<string>();
  for (const name of files) {
    const wf = load(name);
    for (const job of Object.values(wf.jobs ?? {}) as any[]) {
      if (!/\/(?:deploy(?:-lang|-shared|-quick)?|(?:university|games|dive|school)-deploy)-env\.yml$/.test(job.uses ?? "")) continue;
      const env = job.with.environment as keyof typeof locks;
      expect(Object.keys(locks), name).toContain(env);
      const app = /^(university|games|dive|school)-/.exec(name)?.[1];
      check(name, app ? app + "-deploy-" + env : locks[env]);
      expect(wf.on).toHaveProperty("workflow_dispatch");
      const run = { id: 1, path: ".github/workflows/" + name };
      expect(blocksCleanup(run, env), name).toBe(true);
      expect(blocksCleanup(run, env === "uat" ? "production" : "uat"), name).toBe(false);
      publishers.add(name);
      // A second lock in the reusable workflow could deadlock the caller.
      expect(load(job.uses.split("/").pop()).concurrency, job.uses).toBeUndefined();
    }
  }
  expect(publishers.size).toBeGreaterThanOrEqual(30);
});

test("cleanup waits for its publishers and ignores other environments, builds and itself", async () => {
  const run = (path: string, display_title?: string) => ({ id: 1, path, display_title });
  let waits = 0;
  await waitForPublishers("uat", status => {
    if (status === "queued" && waits === 0) return [run("games-deploy-uat.yml")];
    if (status === "in_progress" && waits === 1) return [run("dive-media.yml", "R2 media [uat] dive")];
    if (status === "requested" && waits === 0) return [run("school-deploy.yml")];
    return [run("games-media.yml", "R2 media [production] games music"), run("deploy.yml"),
      run("build-fast.yml"), run("r2-seed.yml"), run("r2-cleanup-uat.yml")];
  }, async ms => {
    expect(ms).toBe(60000);
    expect(++waits).toBeLessThan(3);
  });
  expect(waits).toBe(2);
  expect(blocksCleanup(run("r2-seed.yml"), "production")).toBe(true);
  expect(blocksCleanup(run("games-media.yml"), "uat")).toBe(true);
  expect(blocksCleanup(run("school-deploy.yml"), "production")).toBe(true);
  expect(blocksCleanup(run("school-deploy-uat.yml"), "uat")).toBe(true);
  expect(blocksCleanup(run("school-deploy-uat.yml"), "production")).toBe(false);
  expect(blocksCleanup(run("school-build.yml"), "production")).toBe(false);
  await expect(waitForPublishers("production", () => { throw Error("unavailable"); }, async () => {})).rejects.toThrow("unavailable");
});


test('incomplete publisher listings retry the full check and never authorize cleanup', async () => {
  let calls = 0, pauses = 0;
  await waitForPublishers('production', async () => {
    if (++calls === 1) throw new Error('Incomplete Actions listing for queued');
    return [];
  }, async () => { pauses++; });
  expect(pauses).toBe(1);
  expect(calls).toBe(6);
  let attempts = 0;
  await expect(waitForPublishers('production', async () => {
    attempts++;
    throw new Error('listing unavailable');
  }, async () => {})).rejects.toThrow('listing unavailable');
  expect(attempts).toBe(5);
});
