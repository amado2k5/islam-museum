# 103. Archnet adapter specification

5 December 2026. Codex. `non-impacting`. Design only: no crawler, worker deployment, harvest order or account creation.

## Observed access and URL scope

Known museum source records use `https://www.archnet.org/sites/<numeric-id>` (for example source/archnet-ferhat-pasha-mosque uses `/sites/4024`). Preserve that stable source ID and the fetched canonical URL; discover links from permitted listings rather than enumerating numbers. `https://next.archnet.org/pages/terms` and `/pages/help` are published policy pages. Do not assume that permissions or robots directives on one host apply to another.

On 5 December, direct requests for both `www.archnet.org/robots.txt` and `next.archnet.org/robots.txt` returned HTTP 429. Reading stopped on those hosts. Their current robots directives are **unverified**; the adapter remains disabled. At a future authorized start, save robots response status, final URL, retrieval time, content hash and applicable user-agent rules before requesting records. An unavailable robots response is not permission. Do not rotate hosts, IPs, identities or accounts to evade a refusal.

[Archnet’s terms](https://next.archnet.org/pages/terms) describe a default CC BY-NC 4.0 use basis, with exceptions and separate rights in contributed material. The [help page](https://next.archnet.org/pages/help) describes attribution for site descriptions and metadata. These are not a blanket permission to republish media under the museum’s licences. Record item-level rights; import independently restated, cited facts, not descriptions or photographs by default. Any proposed media use needs the repository licence whitelist and its own recorded rights basis.

## Record contract

Store external numeric ID, canonical/source URL, retrieval timestamp and hash, title and alternate names with language, resource type, city/country as stated, dates with qualifiers, architect/patron names and roles, building type/materials/style when stated, bibliography and visible page/section anchors, rights holder/licence, and evidence for each extracted fact. Missing values remain missing. A web section anchor is not an invented printed page. Downloaded evidence stays outside museum git.

Match `building`, `place`, `person` and `work` against existing IDs. Map only supported forward predicates: building `located_in` → place; person/polity `built` or `commissioned` → building. Do not write an inverse on the building. A location string does not establish a builder or patron. Unresolved identities become explicit unresolved candidates. Arabic prose is original and cited; translations remain for Word.

## Rate, checkpoints and stop rules

Proposed ceiling, not a published Archnet allowance: one session, one outstanding request, at least 5 seconds between record navigations, a maximum 25-record pilot. A stricter robots directive or server instruction wins. Keep a cursor and content hash; never refetch completed evidence unnecessarily. Stop the whole host on 401, 403, 429, login, CAPTCHA, challenge, robots disallow, changed terms, repeated 5xx responses or unexpected response shape; record the reason and require a deliberate later restart. Respect Retry-After without treating its expiry as permission to restart.

Apply the museum’s blocked-content, Qur’an and honorific rules before drafting. Packets contain at most 25 entities, defined sources and locators, provenance and a CANARY manifest entry. Run `npm run check:packet`; only the lander lands content. Acceptance fixtures must cover redirects, missing fields, ambiguous matches, changed rights, 429 and resumed cursors. No implementation is included.
