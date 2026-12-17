# Optional books on course pages

## Approved scope — 17 December 2026

Founder requested purchase links on ISL101 and QUR101 course pages and directed that every newly published book be linked to its matching course in future. This is a non-impacting, additive course-interface change: no fees, access restrictions, tracking, licence changes, book files or hosting changes.

Implementation: `university/tools/lib/course-books.mjs` holds confirmed-live edition metadata and seven-language interface copy; `pages-course.mjs` renders the optional section next to reading materials. Existing site styles are reused. No cover or manuscript is stored in git. Bibliographic titles remain in their published English.

## Confirmed editions

Publication evidence: founder forwarded Amazon KDP live-notification emails dated 17 December 2026, 12:13 PM for ISL101 and 12:07 PM for QUR101.

| Course | Format | ASIN |
|---|---|---|
| ISL101 | English Kindle ebook | B0HWLMMG5P |
| QUR101 | English Kindle ebook | B0HWLKLYHG |

CA, US and UK links use the same ASIN. Amazon determines regional availability and current price; a country link is not a guarantee that a title is purchasable in every territory. Paperback editions and Apple/Google links are not advertised until confirmed live.

## Standing publishing checklist

1. After each authorized upload, wait for confirmed publication, not merely submission or review. Do not upload or publish books without the founder's current authorization.
2. Record the course, exact title, author, format, language, edition/volume, live storefront URL and confirmation date in the publishing log.
3. Add the confirmed edition to the matching course's optional-book section. Extend the metadata/rendering for additional formats or retailers when needed; do not replace one volume with another or imply a single volume covers a multi-volume course.
4. Keep the free-study/no-purchase-required statement, English-language label, author relationship and royalty disclosure. Do not promise that a static book contains later course corrections.
5. Use direct storefront links without affiliate tags, embedded tracking or manuscript downloads. Let the retailer show prices. Preserve all seven interface languages and readable link labels.
6. Record a new canary note, check the changed rendering and follow the normal repository/deployment workflow. Update or remove unavailable links when discovered.

Translations in the new interface copy are AI-generated and have not been human reviewed. No independent academic endorsement is implied.

## Validation

17 December 2026: JavaScript syntax and whitespace checks passed. Rendered ISL101, QUR101 and unrelated FIQ101 in all seven languages (21 combinations); verified the book section appears only for the two published titles, with three direct regional Amazon links and a page-navigation anchor. Full build/test/CI waits omitted on the founder's standing instruction. Production deployment remains the founder-operated workflow documented in `university/hosting/README.md`.
