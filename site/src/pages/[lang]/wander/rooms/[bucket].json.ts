import type { APIRoute } from "astro";
import { LANGS, type Lang } from "../../../../lib/i18n";
import { JOURNEY_BUCKETS, journeyBucket } from "../../../../lib/museum-journey";
export function getStaticPaths() {
  return LANGS.flatMap(lang => Array.from({ length: JOURNEY_BUCKETS }, (_, bucket) => ({ params: { lang, bucket: String(bucket) }, props: { lang, bucket } })));
}
export const GET: APIRoute = ({ props }) => {
  const { lang, bucket } = props as { lang: Lang; bucket: number };
  return new Response(JSON.stringify({ version: 1, records: journeyBucket(lang, bucket) }), { headers: { "content-type": "application/json; charset=utf-8" } });
};
