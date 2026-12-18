// Build-time check; both real CLI builds require every supported language.
import { readFileSync } from 'node:fs';
import { PAGE_TOOL_KEYS } from './render.mjs';
const expected = JSON.parse(readFileSync(new URL('./labels.json', import.meta.url), 'utf8'));
/** @param {Record<string, Record<string, any>>} dictionaries
 * @param {{flat?: boolean, locales?: string[]}} [options] */
export function assertPageToolLabels(dictionaries, { flat = false, locales = ['en', 'ar', 'ur', 'fr', 'es', 'tr', 'id'] } = {}) {
  if (!Array.isArray(locales) || !locales.length || new Set(locales).size !== locales.length)
    throw new Error('Page-tools validation requires an explicit nonempty, unique language set');
  for (const lang of locales) {
    if (!Object.hasOwn(expected, lang)) throw new Error(`Unsupported page-tools language: ${lang}`);
    const dictionary = dictionaries?.[lang];
    if (!dictionary || typeof dictionary !== 'object' || Array.isArray(dictionary) || !Object.keys(dictionary).length)
      throw new Error(`Missing or empty page-tools dictionary: ${lang}`);
    for (const key of PAGE_TOOL_KEYS) {
      const actual = flat ? dictionary[`pageTools.${key}`] : dictionary.pageTools?.[key];
      if (actual !== expected[lang][key]) throw new Error(`Page-tools translation differs from shared approved text: ${lang}.${key}`);
    }
  }
}
