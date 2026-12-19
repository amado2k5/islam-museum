import type { APIRoute } from "astro";
import { LANGS, type Lang } from "../../../lib/i18n";
import { explorerIndex } from "../../../lib/home-data";

export function getStaticPaths() {
  return LANGS.map((lang) => ({ params: { lang }, props: { lang } }));
}
export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(explorerIndex((props as { lang: Lang }).lang)), { headers: { "content-type": "application/json; charset=utf-8" } });
