import { nodes } from "./graph";
import type { Lang } from "./i18n";

export interface QuoteText { text: string; lang: string; original: boolean; license?: string; translator?: string }
const pickLang = (v: any, lang: Lang) => v?.[lang] ?? v?.en ?? v?.ar ?? Object.values(v ?? {}).find((x) => typeof x === "string") ?? "";
export const localizedQuoteText = pickLang;

/** The wording shown for a quote: original when it is already in the visitor's language, otherwise that language's
 * translation, then English/Arabic fallback, then the original itself so nothing is hidden. */
export function quoteText(q: any, lang: Lang): QuoteText {
  const o = q?.data?.text?.original ?? {};
  if (o.lang === lang) return { text: o.text ?? "", lang: o.lang, original: true };
  const tr = q?.data?.text?.translations ?? {};
  const t = tr[lang] ?? tr.en ?? tr.ar;
  if (t?.text) return { text: t.text, lang: tr[lang] ? lang : (tr.en ? "en" : "ar"), original: false, license: t.license, translator: t.translator };
  return { text: o.text ?? "", lang: o.lang ?? lang, original: true };
}

const standingOrder: Record<string, number> = { established: 0, traditional: 1, disputed: 2, unknown: 3, misattributed: 4 };
/** Quotes attributed to a person, sorted for the person's page by the quote's rank on that attribution. */
export function quotesForPerson(personId: string): { quote: any; attribution: any }[] {
  return nodes
    .filter((n: any) => n.class === "quote" && !n.stub)
    .flatMap((quote: any) => (quote.data?.attributions ?? [])
      .filter((a: any) => a.entity === personId)
      .map((attribution: any) => ({ quote, attribution })))
    .sort((x, y) =>
      (x.attribution.rank ?? 999) - (y.attribution.rank ?? 999) ||
      (standingOrder[x.attribution.standing] ?? 9) - (standingOrder[y.attribution.standing] ?? 9) ||
      String(x.quote.id).localeCompare(String(y.quote.id)));
}
