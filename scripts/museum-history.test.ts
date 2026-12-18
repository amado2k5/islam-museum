import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';

const sequence = ts.transpileModule(readFileSync(new URL('../site/src/scripts/museum-sequence.ts', import.meta.url), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ES2020 },
}).outputText;
const layout = readFileSync(new URL('../site/src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
const prepaintScripts = [...layout.matchAll(/<script is:inline>\s*([\s\S]*?)\s*<\/script>/g)].map(m => m[1]).filter(s => s.includes('museumAtmosphere'));
if (prepaintScripts.length !== 1) throw new Error('Expected one real atmosphere prepaint script');

// Model native hash entries as new null-state entries. Browser suites separately
// prove actual navigation; this fixture executes the production writers, not a copy.
function page(initial: unknown = null, home = true, traversal = false) {
  const entries = [{ state: initial, url: 'https://islam.museum/en/' }];
  const events = new Map<string, (() => void)[]>();
  const view = { subject: 1, story: '/en/person/al-khwarizmi/', explorer: '/en/time-browser/' };
  let denied: 'read' | 'write' | undefined;
  const current = () => entries[entries.length - 1];
  const history = {
    get state() { if (denied === 'read') throw Error('history read denied'); return current().state; },
    get length() { return entries.length; },
    replaceState: vi.fn((state: unknown, _title: string, url?: string) => {
      if (denied === 'write') throw Error('history write denied');
      current().state = structuredClone(state);
      if (url !== undefined) current().url = url;
    }),
    pushState: vi.fn(() => { throw Error('The writer must not add history entries'); }),
  };
  const root = { dataset: {} as Record<string, string>, classList: { add: vi.fn() }, style: {}, setAttribute: vi.fn() };
  const document = { documentElement: root, querySelector(selector: string) {
    if (selector === '.museum-sequence') return home ? {} : null;
    if (selector === '[data-arrival-subject][aria-pressed="true"]') return { getAttribute: () => String(view.subject) };
    if (selector === '[data-discovery-link]') return { getAttribute: () => view.story };
    if (selector === '[data-discovery-explorer]') return { getAttribute: () => view.explorer };
    throw Error('Unexpected DOM dependency: ' + selector);
  } };
  const context = vm.createContext({ document, history,
    addEventListener: (event: string, handler: () => void) => events.set(event, [...events.get(event) ?? [], handler]),
    localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null, setItem: vi.fn() },
    performance: { getEntriesByType: () => [{ type: traversal ? 'back_forward' : 'navigate' }] },
    navigator: { hardwareConcurrency: 4, deviceMemory: 4 }, matchMedia: () => ({ matches: false }),
    location: { pathname: home ? '/en/' : '/en/person/al-khwarizmi/' },
  });
  const emitHash = () => events.get('hashchange')?.forEach(fn => fn());
  return { entries, history, view, root, current, emitHash,
    run: (code = sequence) => vm.runInContext(code, context), deny: (kind: typeof denied) => { denied = kind; },
    nativeHash: (hash: string) => { entries.push({ state: null, url: 'https://islam.museum/en/' + hash }); emitHash(); },
  };
}

describe('native fragment selection continuity', () => {
  it('snapshots the visible selection on each new hash entry, preserving unrelated fields and native URL/count', () => {
    const p = page({ foreign: { keep: true } }); p.run();
    expect(p.current().state).toEqual({ foreign: { keep: true }, museumArrivalSubject: 1, museumDiscovery: { story: p.view.story, explorer: p.view.explorer } });
    expect(p.history.length).toBe(1);
    p.view.subject = 2; p.view.story = '/en/place/cairo/'; p.nativeHash('#museum-discovery');
    expect(p.current().state).toEqual({ museumArrivalSubject: 2, museumDiscovery: { story: p.view.story, explorer: p.view.explorer } });
    expect(p.history.length).toBe(2); expect(p.current().url).toBe('https://islam.museum/en/#museum-discovery');
    expect(p.history.pushState).not.toHaveBeenCalled();
    expect(p.history.replaceState.mock.calls.every(call => call.length === 2)).toBe(true);
  });
  it('keeps saved state when a delayed selection owner has not restored the initial DOM', () => {
    const saved = { foreign: 7, museumArrivalSubject: 0, museumDiscovery: { story: '/en/object/kiswa/', explorer: '/en/graph/' } };
    const p = page(saved); p.run(); p.emitHash();
    expect(p.current().state).toEqual(saved); expect(p.history.replaceState).not.toHaveBeenCalled();
  });
  it('fills an already-created hash entry when this module arrives late, without adding an entry', () => {
    const p = page(); p.nativeHash('#museum-discovery'); p.view.subject = 2; p.run();
    expect(p.current().state).toMatchObject({ museumArrivalSubject: 2, museumDiscovery: { story: p.view.story } });
    expect(p.history.length).toBe(2); expect(p.current().url).toBe('https://islam.museum/en/#museum-discovery');
  });
  it.each([{ state: 'foreign' }, { state: 7 }, { state: ['foreign'] }])('leaves foreign primitive/array state untouched: $state', ({ state }) => {
    const p = page(state); p.run(); p.emitHash();
    expect(p.current().state).toEqual(state); expect(p.history.replaceState).not.toHaveBeenCalled();
  });
  it.each(['read', 'write'] as const)('keeps native entries usable when history %s is denied', denial => {
    const p = page(); p.deny(denial);
    expect(() => { p.run(); p.nativeHash('#museum-discovery'); }).not.toThrow();
    expect(p.history.length).toBe(2); expect(p.current().state).toBeNull(); expect(p.history.pushState).not.toHaveBeenCalled();
  });
  it('does not install homepage selection behavior on inner pages', () => {
    const p = page({ foreign: true }, false); p.run(); p.emitHash();
    expect(p.history.replaceState).not.toHaveBeenCalled(); expect(p.current().state).toEqual({ foreign: true });
  });
});

describe('atmosphere prepaint and inner citation entries', () => {
  it('saves the current atmosphere on a citation hash and restores it after document recreation', () => {
    const p = page({ foreign: true }, false); p.run(prepaintScripts[0]);
    expect(p.current().state).toMatchObject({ foreign: true, museumAtmosphere: p.root.dataset.atmosphere });
    p.root.dataset.atmosphere = 'vault'; p.nativeHash('#note-1');
    expect(p.current().state).toEqual({ museumAtmosphere: 'vault' }); expect(p.history.length).toBe(2);
    const returned = page(p.current().state, false, true); returned.run(prepaintScripts[0]);
    expect(returned.root.dataset.atmosphere).toBe('vault'); expect(returned.history.pushState).not.toHaveBeenCalled();
  });
  it.each([{ state: 'foreign' }, { state: ['foreign'] }])('does not overwrite foreign prepaint state: $state', ({ state }) => {
    const p = page(state, false); p.run(prepaintScripts[0]); p.emitHash();
    expect(p.current().state).toEqual(state); expect(p.history.replaceState).not.toHaveBeenCalled();
  });
  it('tolerates denied atmosphere writes without preventing native hash entries', () => {
    const p = page(null, false); p.deny('write');
    expect(() => { p.run(prepaintScripts[0]); p.nativeHash('#note-1'); }).not.toThrow();
    expect(p.history.length).toBe(2); expect(p.current().state).toBeNull();
  });
});
