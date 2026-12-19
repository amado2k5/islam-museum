import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { compileMuseumShell } from '../tools/build-museum-shell.mjs';

// The site deliberately serves stable plain files, not Vite entry points. A
// stale generated file would silently ship different behavior from the source.
test('served museum scripts match their reviewed source', async () => {
  for (const item of await compileMuseumShell()) {
    expect(await readFile(new URL(`../${item.output}`, import.meta.url), 'utf8'), item.output).toBe(item.code);
  }
});
