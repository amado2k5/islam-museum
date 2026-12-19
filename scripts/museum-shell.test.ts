import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { expect, test } from 'vitest';
import { compileMuseumShell } from '../tools/build-museum-shell.mjs';

// The site deliberately serves stable plain files, not Vite entry points. A
// stale generated file would silently ship different behavior from the source.
test('served museum scripts match their reviewed source', async () => {
  for (const item of await compileMuseumShell()) {
    expect(await readFile(new URL(`../${item.output}`, import.meta.url), 'utf8'), item.output).toBe(item.code);
  }
});

// The museum's appearance goes with a link to the School or the University (founder's request, 19 December
// 2026): they are sites of their own and cannot read the museum's choice. It may ride only in the fragment,
// which no server receives, and only while the link is followed. The block is run here against a stand-in page.
test('a link to the School or the University carries the appearance in its fragment, only while it is followed', async () => {
  const source = await readFile(new URL('../site/src/shell/shell.js', import.meta.url), 'utf8');
  const at = source.indexOf("const HOSTS = ['school.islam.museum', 'university.islam.museum', 'uat-school.islam.museum', 'uat-university.islam.museum']");
  expect(at, 'the block is in the shell').toBeGreaterThan(-1);
  const block = source.slice(source.lastIndexOf('(function () {', at), source.indexOf('})();', at) + 5);
  expect(block, 'nothing but the fragment: no query, cookie, storage, request or referrer').not.toMatch(/\.search\b|searchParams|cookie|Storage|Preference\(|fetch\(|sendBeacon|referrer/);

  const handlers: Record<string, (event: unknown) => void> = {};
  const timers: (() => void)[] = [];
  const root = { dataset: {} as Record<string, string> };
  runInNewContext(block, { document: { documentElement: root, addEventListener: (type: string, fn: (event: unknown) => void, capture: boolean) => { expect(capture).toBe(true); handlers[type] = fn; } }, setTimeout: (fn: () => void) => { timers.push(fn); } });
  expect(Object.keys(handlers).sort()).toEqual(['auxclick', 'click']);

  const follow = (href: string, dataset: Record<string, string>, event: Record<string, unknown> = { type: 'click' }) => {
    const url = new URL(href);
    const set: [string, string][] = [];
    const link = { protocol: url.protocol, hostname: url.hostname, hash: url.hash, getAttribute: () => href, setAttribute: (name: string, value: string) => { set.push([name, value]); } };
    root.dataset = dataset; timers.length = 0;
    handlers[event.type as string]!({ ...event, target: { closest: (selector: string) => (selector === 'a[href]' ? link : null) } });
    const during = link.hash;
    for (const run of timers) run();
    return { during, restored: set };
  };
  const SCHOOL = 'https://school.islam.museum/', UNIVERSITY = 'https://university.islam.museum/ar/';
  // Each of the museum's four choices, as the page holds them.
  expect(follow(SCHOOL, {})).toEqual({ during: 'theme=system', restored: [['href', SCHOOL]] });
  expect(follow(SCHOOL, { theme: 'light' })).toEqual({ during: 'theme=light', restored: [['href', SCHOOL]] });
  expect(follow(UNIVERSITY, { theme: 'dark' })).toEqual({ during: 'theme=dark', restored: [['href', UNIVERSITY]] });
  expect(follow(UNIVERSITY, { theme: 'light', surface: 'white' })).toEqual({ during: 'theme=white', restored: [['href', UNIVERSITY]] });
  expect(follow(SCHOOL, { theme: 'neon' }), 'a value the museum does not have is not passed on').toEqual({ during: 'theme=system', restored: [['href', SCHOOL]] });
  // The museum's test copy (UAT) links to the two sites' test hosts: the same file serves it.
  expect(follow('https://uat-school.islam.museum/', { theme: 'light' }).during).toBe('theme=light');
  expect(follow('https://uat-university.islam.museum/en/', { theme: 'dark' }).during).toBe('theme=dark');
  // A middle click opens a tab and carries it; any other extra button follows nothing.
  expect(follow(SCHOOL, { theme: 'dark' }, { type: 'auxclick', button: 1 }).during).toBe('theme=dark');
  expect(follow(SCHOOL, { theme: 'dark' }, { type: 'auxclick', button: 2 })).toEqual({ during: '', restored: [] });
  // Left alone: any other site, the museum itself, a look-alike host, plain http, and a link with a place of its own.
  for (const other of ['https://islam.museum/en/', 'https://example.org/', 'https://school.islam.museum.example.org/', 'https://xschool.islam.museum/', 'http://school.islam.museum/', 'https://games.islam.museum/'])
    expect(follow(other, { theme: 'dark' }), other).toEqual({ during: '', restored: [] });
  expect(follow('https://university.islam.museum/en/about/#status', { theme: 'dark' })).toEqual({ during: '#status', restored: [] });
});
