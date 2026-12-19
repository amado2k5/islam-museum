import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

describe('immutable assets survive release and rollback', () => {
  it('passes archive, transaction and rollback tests without any service credentials', () => {
    execFileSync('python3', ['tools/deploy/retain-astro.test.py'], { stdio: 'pipe', timeout: 30_000 });
  });
  for (const name of ['deploy-env.yml', 'deploy-shared-env.yml']) {
    it(`${name} gates Worker publication on a durable union and serializes both paths`, () => {
      const job = parse(readFileSync(`.github/workflows/${name}`, 'utf8')).jobs.deploy;
      expect(job.concurrency).toEqual({ group: 'museum-immutable-assets-${{ inputs.environment }}', 'cancel-in-progress': false });
      const steps = job.steps;
      const retention = steps.findIndex((s: { id?: string }) => s.id === 'retained_assets');
      const firstDeploy = steps.findIndex((s: { name?: string }) => s.name?.startsWith('Deploy R2 sync Workers'));
      const compatibility = steps.find((s: { name?: string }) => s.name === 'Checkout release compatibility tooling from the workflow revision');
      expect(retention).toBeGreaterThan(0);
      expect(retention).toBeLessThan(firstDeploy);
      expect(steps[retention]['continue-on-error']).toBeUndefined();
      expect(steps[retention].run).toContain('--persist-r2');
      expect(steps[retention].run).toContain('--bridge-manifest .asset-retention-tooling/tools/deploy/compatibility-bridge.json');
      expect(steps[retention].env.BRIDGE_SHA).toBe('${{ github.workflow_sha }}');
      expect(compatibility.with.ref).toBe('${{ github.workflow_sha }}');
      expect(compatibility.with.path).toBe('.asset-retention-tooling');
      const bridge = JSON.parse(readFileSync('tools/deploy/compatibility-bridge.json', 'utf8'));
      const sparse = compatibility.with['sparse-checkout'].trim().split(/\r?\n/).map((line: string) => line.trim());
      expect(compatibility.with['sparse-checkout-cone-mode']).toBe(false);
      expect(sparse.length).toBe(new Set(sparse).size);
      expect(new Set(sparse)).toEqual(new Set([
        'tools/deploy/retain-astro.py', 'tools/deploy/retained-astro-bootstrap.zip',
        'tools/deploy/compatibility-bridge.json',
        ...Object.values(bridge.files).map(entry => (entry as { source: string }).source),
      ]));
      expect(steps[retention].env.BUCKET).toBe('${{ steps.env.outputs.bucket }}');
    });
  }
});
