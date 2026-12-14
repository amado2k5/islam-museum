import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

function cleanup(scenario: string, bucket = 'islam-museum-search') {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    let clock = Date.now(), previous = 0, blockedUntil = 0, lists = 0, deletes = 0;
    Date.now = () => clock;
    globalThis.setTimeout = (fn, ms) => { clock += Math.ceil(ms); queueMicrotask(fn); };
    const scenario = process.env.SCENARIO;
    const files = Object.fromEntries(Array.from({length: 1001}, (_, i) => ['live/'+i, 'hash']));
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
      const keys = ['games/x','university/x','dive/x','_r2-sync/x','live/0',...Array.from({length:8},(_,i)=>'old/'+i)];
      return Response.json({result:[{key:'unknown'},{key:'young',uploaded:new Date(clock).toISOString()},
        ...keys.map(key=>({key,size:125,uploaded:'2020-01-01'}))]});
    };
    await import('./scripts/r2-cleanup.mjs');
  `], {encoding:'utf8', env: {
    SCENARIO:scenario, R2_BUCKET:bucket, CLOUDFLARE_ACCOUNT_ID:'mock', CLOUDFLARE_API_TOKEN:'mock',
    CONFIRM:scenario === 'wrong' ? 'wrong' : 'DELETE-'+bucket, DRY_RUN:String(scenario === 'dry'),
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
test('persistent throttling stops cleanup and reports only confirmed bytes', () => {
  const run = cleanup('fail');
  expect(run.status).toBe(1);
  expect(run.output).toContain('Deleted: 0 objects (0.00 GB, 0 bytes)');
  expect(run.output).toMatch(/Unattempted: [5-7]/);
});
