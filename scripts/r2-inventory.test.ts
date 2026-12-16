import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

test.each(['test_r2_inventory.py', 'test_r2_s3_cleanup.py'])('R2 inventory and cleanup safety: %s', file => {
  const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'scripts', '-p', file], { encoding: 'utf8' });
  expect(result.status, result.stdout + result.stderr).toBe(0);
});

import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

test.each(['prod', 'uat'])('scheduled %s inventories cannot enter deletion jobs or steps', short => {
  const workflow = parse(readFileSync(`.github/workflows/r2-cleanup-${short}.yml`, 'utf8'));
  expect(workflow.on.schedule).toHaveLength(1);
  expect(workflow.jobs.release_cleanup.if).toContain("github.event_name != 'schedule'");
  expect(workflow.jobs.release_cleanup.concurrency.group).toBe('${{ inputs.cleanup_scope }}-deploy-' + (short === 'prod' ? 'production' : 'uat'));
  const steps = workflow.jobs.cleanup.steps;
  for (const step of steps.filter((s: any) => s.run?.includes('scripts/r2_s3_cleanup.py') || s.run?.includes('node scripts/r2-cleanup.mjs'))) {
    expect(step.if).toContain("github.event_name != 'schedule'");
  }
  expect(steps.find((s: any) => s.run?.includes('scripts/r2_inventory.py')).if).toContain("github.event_name == 'schedule'");
});
