# 104. EAMENA adapter specification

5 December 2026. Codex. `non-impacting`. Design only; automated database harvesting is disabled.

## Verified entry points and policy

The [database root](https://database.eamena.org/) redirects to `/en/`, displays EAMENA Database v5 and asks the guest to sign in. No registration or login was attempted. The [project database page](https://eamena.org/database) documents Arches 7, resource categories and a CC BY 4.0 statement for images and datasets. Its public self-registration procedure is not authorization for this agent to create an account. The older [open-access policy](https://eamena.org/node/2391861) distinguishes guest viewing from research access and excludes public downloads. Resolve the permission for the intended dataset before enabling export; a licence statement does not itself grant access.

The [citation tutorial](https://eamena.org/database-and-dataset-citation) documents `/search?...`, `/api/search/export_results?...format=geojson...`, and `/citations/`, plus published Zenodo deposits. These are documented patterns, not an invitation to call restricted endpoints. Do not generate queries, resource UUIDs or identifiers by guessing. A stable per-record report URL must be captured from an authorized result or supplied export; its current pattern was not verified. Prefer a specifically licensed, published dataset over a live export. The tutorial’s export and citation-publishing workflow is outside this task.

On 5 December, `https://eamena.org/robots.txt` returned 200, with exclusions including search, administration, account and internal paths; `https://database.eamena.org/robots.txt` returned 404. The project host’s rules do not apply to the database host. A 404 provides no affirmative grant to download restricted records. Save robots and terms checks separately for each origin at any future start.

## Data contract and mapping

The [v3 introduction, printed p.7](https://eamena.org/sites/default/files/eamena/documents/media/0_-_eamena_v3_db_general_introduction.pdf) distinguishes Heritage Place, Built Component, Information Resource and other resource types; it is background documentation, not a current v5 schema contract. Obtain an example of the authorized export and map its actual fields before implementation.

Proposed envelope: resource UUID and visible identifier; model/type; canonical report URL; dataset DOI/version; retrieval date and checksum; names/languages; administrative location as released; period/date and uncertainty; component relationships; bibliography and evidence locators; creator/attribution; item licence; access tier and redaction flags. Keep unpublished condition data and restricted coordinates out of the packet. Never reconstruct hidden precision from map tiles or join restricted fields from another access tier.

Map explicitly identified buildings to `building`, broader sites to `place`, and bibliographic resources to defined `source` records. Do not turn every resource into a building. Preserve an existing ID before proposing a new one; create `located_in` or `part_of` only where the export explicitly supports the relationship and the registry permits both classes. Cited evidence, Arabic prose, provenance, translation debt and packet checks follow the museum pipeline.

## Rate and stop contract

While access remains unresolved: zero record/export requests. Once a specific public deposit or approved subset is authorized, proposed ceiling is one request at a time, at least 5 seconds apart, maximum 25 records in a pilot; the provider’s stricter terms or Retry-After wins. No mass map traversal, guessed API calls or automatic account actions.

Stop on login/permission changes, CAPTCHA, 401/403/429, robot exclusion, changed terms, repeated 5xx responses, schema drift, unexpected personal data or fields outside the authorized subset. Store a cursor and hashes outside git, report the reason, and resume only through a deliberate authorized restart. No crawler or downloader is implemented in this note.
