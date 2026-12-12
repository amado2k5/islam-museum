# Evidence registry

The registry the fifth independent review asks for in section B3: a dependency graph of works, editions, locators,
translations, rights, evidence, claims, activities, assets and reviews, kept per lesson as one **packet**. It answers
three questions separately, and a packet is release-eligible only when all three are yes:

1. **Is it well formed?** The strict schema and every graph edge.
2. **Are its technical dependencies closed?** Every required byte object is present and matches its digest, every
   cited range is in those bytes, every rights record is cleared, every claim is supported at its stated scope.
3. **Has a qualified human approved it?** Only a review signed with a key the founder enrolled in the approvals trust
   root counts (`approvals/trust.yaml`, the same root as `tools/approvals.mjs`). An AI check goes in
   `machine_checks` and never counts.

A packet marked `synthetic_test_fixture: true` is never eligible, whatever it holds. The validator only reads: it never
changes a packet, a source byte or the frozen Qur'an records.

## Files

| Path | What it is |
|---|---|
| `registry/schema/packet.schema.json` | The schema (JSON Schema 2020-12 keywords, a strict subset). Every object is closed, enums are typed, digests are 64 lower-case hex characters, dates are real days, paths and sizes are bounded. |
| `registry/packets/*.yaml` | The packets. One per lesson claim set. |
| `registry/objects/<sha256>` | The byte store, content-addressed. **Not in git**: source files stay out of the repository (`AGENTS.md`, licences). Whoever acquires a source puts it here under its SHA-256. |
| `tools/lib/registry.mjs` | Schema interpreter, graph checks, eligibility, review verification. |
| `tools/registry.mjs` | The command line (below). |
| `tools/registry-recount-qac.mjs` | Recount of a root in a locally acquired Quranic Arabic Corpus morphology file. |
| `test/registry.test.ts` | The B3.3 acceptance cases, on neutral synthetic fixtures labelled test-only. |

## Commands

Run from `university/`.

```
npm run registry                      # check every packet: schema, graph, and what blocks eligibility
npm run registry:eligibility -- registry/packets/<packet>.yaml   # exit 0 only if release-eligible (3 if not)
node tools/registry.mjs digest registry/packets/<packet>.yaml <id>   # the digests a reviewer signs
```

Options: `--objects <dir>` (byte store), `--trust <file>` (trust root; default `approvals/trust.yaml` or
`$OIE_TRUST_ROOT`), `--json`.

## The schema interpreter

The schema is read by a small interpreter in `tools/lib/registry.mjs`, not by a general library, so that nothing in
it can be silently ignored: it supports exactly `type`, `properties`, `required`, `additionalProperties` (which must be
`false` on every object), `enum`, `const`, `pattern`, `minLength`, `maxLength`, `minimum`, `maximum`, `items`,
`minItems`, `maxItems`, `uniqueItems`, `oneOf`, `format` (`date`, `uri`) and `$ref` to `$defs`, and refuses any other
keyword when it loads. Types are never coerced: `"41"` is not an integer, an unquoted YAML `0.4` is a number and not
the string `"0.4"`. Packets are read as YAML core schema with repeated keys and aliases refused, at most 1 MiB.

Where the review allows `null` "only in draft states with an explicit missing reason", the schema uses an explicit
form instead of `null`: `{ state: missing, missing_reason: ... }`. It is valid in a draft and always fails
eligibility.

## Mapping to the review (B3.1)

| Review record | Here | Notes |
|---|---|---|
| `work` | `works[]` | `title`, `languages`, `responsible` (person, institution, project or unknown), `authorship_uncertainty`, `type`, `discovery_urls`, `original_public_domain` (status, jurisdiction, basis), `related_works` (typed research relations: the only edges allowed to form cycles). |
| `edition` | `editions[]` | `work_id`, `version` and `version_kind` (a `live_web_page` is told apart from an `identified_release`), `editors`, `publisher`, `year`, `language`, `acquisition` (url, date, mode), `source_format`, `candidate` (an identified release not yet proved equal), `artifact` (SHA-256, length, media type, or missing with reason), `provenance`, `completeness`, `transcription_status`. |
| `locator` | `locators[]` | `edition_id`; `target` is one of `line_range` (checked against the bytes), `page`, `entry`, `dataset_query` (each needs a reproduced recount or collation against the edition's exact digest) or `quran_verse` (resolved against the frozen Tanzil records, read only); `numbering_system`, `method`, `comparison_witness`, `canonical_reference`, `canonical_text` (origin `manual` is flagged), `observed` values, `verification`. |
| `translation` | `translations[]` | Either `not_applicable` with a reason, or `present`: source locators, translator, version, language, type, artifact, verification. Its rights are separate `rights` records. A quotation in another language than its claim needs a present translation. |
| `rights` | `rights[]` | `applies_to` (type and id) and `scope`, `licence` (identifier, whether the version is stated, link), `evidence` (url, date, copy as an artifact), `jurisdiction`, `persons_dates`, `requirements` (hosting, adaptation, commercial, attribution, share-alike), `allowed_use`, `not_authorised`, `status` (unknown, pending, cleared, restricted, withdrawn). Rights on a work or edition reach every translation and asset derived from it. The human decision is a signed `rights` review. |
| `evidence` | `evidence[]` | `locator_ids`, `type`, `language`, `extract` (none, or a limited quotation of at most 40 words, counted and hashed, never stored here), `fidelity_check`, `independence` (typed dependence on other evidence), `uncertainty`. |
| `claim` | `claims[]` | Exact `text`, `lesson` (id and revision digest), `language`, `source_claim_id` and `locale_status` for a claim in another locale, `class`, `risk`, `evidence_links` (supports, partially_supports, contradicts, context, insufficient, each with a rationale), `independent_witnesses_required`, `translation_ids`, `limitations`, `disposition` (core, optional, remove, pending), `author`, `status`. Only `supports` authorises a statement; `contradicts` blocks it until resolved. |
| `activity` | `activities[]` | `lesson`, `locale`, `outcome_ids` (checked against the course specification), `required` and `optional` claim, evidence, rights and asset ids, `assessment` (linked item and rubric ids, or missing with reason), `duration_minutes`, `offline_required`, `accessible_alternative`, `status`. |
| (assets) | `assets[]` | HTML, JSON, JS, CSS, translation files, thumbnails, images, fonts, service worker and offline bundles that a required activity needs, each with its bytes and `derived_from`. |
| `review` | `reviews[]` | `subject`, `role` (subject, pedagogy, rights; fixed by the subject's type), `scope` (course), `content_sha256` (the subject record) and `dependency_sha256` (everything it depends on, transitively), `reviewer` (an id in the trust root), `decision`, `rationale`, `policy`, `date`, Ed25519 `signature`. A review is current only while both digests still match. |
| (AI checks) | `machine_checks[]` | What a program or an AI model checked, for audit. Never a review. |

## What eligibility checks

* **Bytes.** Each required edition, translation, asset and cleared licence evidence has its object in the store, of
  the stated length and SHA-256. A changed byte fails every claim and activity that depends on it; once the record is
  updated to the new digest, every review of those dependants is stale.
* **Ranges.** A line range must be inside the edition's bytes; any other locator needs a recount or collation made
  against the edition's exact digest. A Qur'an locator must resolve in the frozen records. Canonical text typed by
  hand is flagged for review, and the source is left as it is.
* **Rights.** Every edition, translation and asset needs a rights record of its own; any rights record on it or on
  what it derives from that is not `cleared` (unknown, pending, restricted, withdrawn) excludes it.
* **Claims.** At least one `supports` link with closed evidence; no unresolved `contradicts`; as many independent
  witnesses as required, where two pieces of evidence are dependent if one depends on the other, they share an
  edition or a work, or their works are related by derivation, translation, abridgement, commentary or distribution.
  A claim translated from another stays pending until its translation is checked by a person.
* **Activities.** Required claims in the activity's own locale; required rights cleared; an assessment linked.
* **Reviews.** Each activity (pedagogy), each required claim and its translations (subject), each required asset
  (subject), and each rights record the required material depends on (rights) needs a current, approved review signed
  by a reviewer enrolled for that role and course, within the enrolment dates, not revoked.

## The first real packet

`registry/packets/isl101-01-01.qac-slm-counts.v1.yaml` turns the review's worked example (B3.2) into a draft: the
Quranic Arabic Corpus counts for the root s-l-m (22 form IV verb, 8 form IV verbal noun). It is valid and not
eligible. What blocks it, and who can unblock it:

* The version 0.4 morphology file is offered only after a contact e-mail address is entered on the download page;
  an agent may not submit personal data. Someone the founder names acquires it, stores it under
  `registry/objects/<sha256>`, records the digest, runs `node tools/registry-recount-qac.mjs <file>` and records the
  recount against that digest.
* The licence's version and reach (the morphological data, the live dictionary pages) need the rights reviewer and the
  founder's decision F6.
* No unseen assessment item tests the claim yet (the pilot item bank is a separate workstream).
* No qualified reviewer is enrolled, so no review can be made.
