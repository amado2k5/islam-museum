// Read-only admission check for active and queued publishers.
// GitHub serializes the actual cleanup job with museum manifest writers separately.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

export function blocksCleanup(run, environment) {
  const name = run.path.split('/').pop().split('@')[0];
  if (/^(games|dive)-media\.yml$/.test(name)) {
    // Older media runs have no environment label. Wait for them in either environment.
    const label = /^R2 media \[(production|uat)\]/.exec(run.display_title);
    return !label || label[1] === environment;
  }
  if (name === 'r2-seed.yml') return environment === 'production';
  if (/^deploy(?:-(?:exp|fast))?(?:-uat)?(?:-all-parts|-shared|-quick|-lang-[a-z]+)?\.yml$/.test(name)) {
    return (name.includes('-uat') ? 'uat' : 'production') === environment;
  }
  const app = /^(games|dive|university|school)-deploy(-uat)?\.yml$/.exec(name);
  return !!app && (app[2] ? 'uat' : 'production') === environment;
}

export async function waitForPublishers(environment, list, pause = sleep) {
  if (!['production', 'uat'].includes(environment)) throw new Error('Unknown R2 environment');
  let listingFailures = 0;
  for (;;) {
    const busy = new Set();
    try {
      for (const status of ['requested', 'waiting', 'pending', 'queued', 'in_progress']) {
        for (const run of await list(status)) {
          if (blocksCleanup(run, environment)) busy.add(run.id);
        }
      }
      listingFailures = 0;
    } catch (error) {
      // Runs can change status between paginated requests. An incomplete list
      // never authorizes cleanup: retry the entire admission check instead.
      if (++listingFailures >= 5) throw error;
      console.log('Publisher listing unavailable; retrying without starting cleanup:', error.message);
      await pause(60000);
      continue;
    }
    if (!busy.size) return;
    console.log('Waiting for', environment, 'publisher runs', [...busy].join(', '));
    await pause(60000);
  }
}

function listRuns(status) {
  const url = 'repos/{owner}/{repo}/actions/runs?event=workflow_dispatch&per_page=100&status=' + status;
  const runs = [];
  for (let page = 1; page <= 10; page++) {
    const data = JSON.parse(execFileSync('gh', ['api', url + '&page=' + page], {
      encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    }));
    runs.push(...data.workflow_runs);
    if (runs.length >= data.total_count) return runs;
    if (!data.workflow_runs.length) break;
  }
  throw new Error('Incomplete Actions listing for ' + status);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await waitForPublishers(process.argv[2], listRuns);
}
