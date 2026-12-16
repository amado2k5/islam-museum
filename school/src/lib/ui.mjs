// Interface text at build time. The HTML is written with the English message and a
// `data-i18n` key; the browser replaces the text when another menu language is active.
// A key that is not in i18n/en.yaml stops the build.
import { esc } from "./util.mjs";
import { flatten } from "./schema.mjs";

export function makeUi(i18n) {
  const en = flatten(i18n.en ?? {});
  const used = new Set();
  /** English text of a message, with {name} placeholders filled. Plurals use the English rule. */
  function text(key, args = {}) {
    if (!(key in en)) throw new Error(`Interface message "${key}" is not in i18n/en.yaml`);
    used.add(key);
    let msg = en[key];
    if (typeof msg === "object") msg = (args.n === 1 && msg.one) || msg.other;
    return String(msg).replace(/\{([a-z]+)\}/g, (_, k) => (k in args ? String(args[k]) : `{${k}}`));
  }
  const argAttr = (args) => (args && Object.keys(args).length ? ` data-i18n-args="${esc(JSON.stringify(args))}"` : "");
  /** <span data-i18n="key">English</span> (or another tag). */
  function U(key, args, tag = "span", attrs = "") {
    return `<${tag} data-i18n="${key}"${argAttr(args)}${attrs ? ` ${attrs}` : ""}>${esc(text(key, args))}</${tag}>`;
  }
  /** Attributes: an English value plus the key the browser translates it from. */
  function A(attr, key, args) {
    return `${attr}="${esc(text(key, args))}" data-i18n-${attr}="${key}"${argAttr(args)}`;
  }
  return { U, A, text, used, keys: () => Object.keys(en) };
}
