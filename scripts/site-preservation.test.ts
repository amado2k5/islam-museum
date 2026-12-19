import { execFileSync } from 'node:child_process';
import { it } from 'vitest';

it('detects lost routes, links, fragments and native semantics without changing the baseline', () => {
  execFileSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/site-audit', '-p', 'test_*.py'], {
    stdio: 'pipe',
    timeout: 60_000,
  });
});
