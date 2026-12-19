// Reuse the compiler already installed by the repository's tsx toolchain.
// This is an authoring command, never a runtime dependency or deploy step.
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { PAGE_TOOL_KEYS } from '../shared/page-tools/render.mjs';
const require = createRequire(import.meta.url);
const { transform } = createRequire(require.resolve('tsx'))('esbuild');
const root = new URL('../', import.meta.url);
export async function compileMuseumShell() {
  const results = [];
  for (const name of ['shell', 'page-tools']) {
    const source = `site/src/shell/${name}.js`;
    const output = `site/public/shell/${name}.js`;
    const code = await readFile(new URL(source, root), 'utf8');
    const compiled = await transform(code, { loader: 'js', target: 'es2020', minify: true, legalComments: 'none' });
    results.push({ source, output, code: `/* Generated from ${source}; run node tools/build-museum-shell.mjs. */\n${compiled.code}` });
  }
  const pageTools = results.find(item => item.source === 'site/src/shell/page-tools.js');
  results.push({ source: pageTools.source, output: 'shared/page-tools/runtime.js', code: pageTools.code });
  results.push({ source: 'site/src/styles/page-tools.css', output: 'shared/page-tools/style.css', code: '/* Generated from site/src/styles/page-tools.css; run node tools/build-museum-shell.mjs. */\n' + await readFile(new URL('site/src/styles/page-tools.css', root), 'utf8') });
  const labels = {};
  for (const lang of ['en', 'ar', 'ur', 'fr', 'es', 'tr', 'id']) {
    const museum = parse(await readFile(new URL(`i18n/${lang}.yaml`, root), 'utf8')).museum;
    labels[lang] = Object.fromEntries(PAGE_TOOL_KEYS.map(key => {
      if (typeof museum[key] !== 'string' || !museum[key].trim()) throw new Error(`Missing page-tools translation: ${lang}.${key}`);
      return [key, museum[key]];
    }));
  }
  results.push({ source: 'i18n/{en,ar,ur,fr,es,tr,id}.yaml', output: 'shared/page-tools/labels.json', code: JSON.stringify(labels, null, 2) + '\n' });
  return results;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const item of await compileMuseumShell()) {
    if (process.argv.includes('--check')) {
      if (await readFile(new URL(item.output, root), 'utf8') !== item.code) {
        console.error(`${item.output} is stale; regenerate the museum shell.`);
        process.exitCode = 1;
      }
    } else await writeFile(new URL(item.output, root), item.code);
  }
}
