# DPGA application GID0094424 — follow-up package

**`submission-impacting`** (this file concerns a filed submission: the Digital Public
Goods Alliance application GID0094424, filed 17 October 2026, Open Content).
Prepared 4 December 2026. Nothing in this file has been sent. The founder sends.

## 1. Status, verified 4 December 2026

Checked in the founder's own account at app.digitalpublicgoods.net on 4 December 2026:

- Status: **"UNDER REVIEW — We are reviewing your application."**
- Created 17-10-2026 12:14 UTC; submitted 17-10-2026 12:53 UTC.
- Date Reviewed: blank. No reviewer comments anywhere in the full application view.
  No action requested from the applicant. It is the only application on the account.
- The submission guide (digitalpublicgoods.net/digital-public-goods/submission-guide,
  read 4 December 2026) says the DPGA tries to review within 30 days but that this
  varies with volume. The application is at day 48. No follow-up is owed by the DPGA
  yet; the corrections below are the museum's own obligation, because the filed text
  no longer matches the repository in four places.

## 2. The corrections note — ready to send

**Send route:** email to support@digitalpublicgoods.net (the contact named in the
DPGA submission guide, read 4 December 2026), or as a reply when the reviewer writes
to discover@islam.museum. **Risk rating: `submission-impacting`** — it corrects a
filed submission; the founder sends it himself.

> Subject: Corrections to application GID0094424 (islam.museum, Open Content, filed 17 October 2026)
>
> Dear DPGA review team,
>
> I am the founder and authorised representative of islam.museum (application
> GID0094424, submitted 17 October 2026). Four statements in my application no
> longer match the project as it now stands, and I am writing to correct them
> before your review reaches them.
>
> **1. Hosting (indicators 4 and 6).** The application says the site is hosted on
> "GitHub Pages behind Cloudflare". That was true on the day of filing and stopped
> being true the next day. Since 18 October 2026 the site has been hosted on
> Cloudflare: Cloudflare Pages holds the code and logic, and Cloudflare R2 holds
> the pages, data, maps, images, media and API files, served by the site's Worker.
> Since 13 November 2026 there is also no live fallback mirror: the public git
> repository is the durable copy, and the site is rebuilt from it if the host is
> ever lost. The substance of the original answer is unchanged — the museum is
> static files only, with no server code, no database and no hosting lock-in, and
> the built site is served unchanged by any static file host.
>
> **2. API address (indicator 6).** The API links in the application
> (islam.museum/api/v1/…) now answer with a 301 redirect to the same files at
> https://api.islam.museum/api/v1/, which is the address to cite.
>
> **3. V&A photographs (indicator 2).** 187 photographs from the Victoria and
> Albert Museum are embedded by URL from the V&A's own servers and are never
> copied by the museum. They sit under the V&A's non-commercial terms (recorded
> as VAM-NC on every media record) and are third-party content: they are not part
> of the CC0 data or the CC BY-SA prose the museum offers for reuse.
>
> **4. Ownership and legal status (indicator 3).** The application, following my
> governance file at the time, describes incorporation of a Canadian
> not-for-profit as "in progress". The correct position — stated in GOVERNANCE.md
> since 21 October 2026, and confirmed today — is that no legal entity exists and
> no filing has been made. The project is owned and operated by me personally.
> Incorporation is an intention only, and no entity name should be read into the
> application.
>
> Two updates that strengthen rather than correct the application: the museum now
> publishes in seven languages (Arabic, English, Urdu, French, Spanish, Turkish
> and Indonesian — the form understated this), and the dataset has been archived
> on Zenodo under a concept DOI, 10.5281/zenodo.23692511. The record counts in
> the form were stated as of 17 October 2026 and have grown since, as the form
> anticipated; the current generated count is in docs/coverage.md in the
> repository (91,634 records on 4 December 2026).
>
> I am happy to answer questions on any indicator.
>
> Ahmed Abdel Aal
> Founder, islam.museum — discover@islam.museum
> https://github.com/amado2k5/islam-museum

## 3. Evidence map — is `docs/outreach/dpga-evidence-map.md` still true of `main`?

Spot-checked against current `main` on 4 December 2026. The evidence map is in the
no-go registry (`docs/ai-change-gates.md` §8): it is **not edited by this package**.
Where it has gone stale, the correction note above (for the DPGA) and this section
(for the record) carry the update; the founder edits the map itself, or signs off
the edit, under the submission-impacting label.

| Map claim | State on `main`, 4 Dec 2026 | Verdict |
|---|---|---|
| Licences: code MIT (`LICENSE`), content CC BY-SA 4.0 and data CC0 1.0 (`LICENSE-CONTENT.md`) | Both files present at repo root on `main`; GOVERNANCE.md restates the same three licences | **True** |
| API at `https://api.islam.museum/api/v1/`, old addresses 301 | Live API `/api/v1/meta/counts.json` answered 4 Dec 2026 with 91,634 entities | **True** |
| Record counts and classes | `docs/coverage.md` on `main` (read 4 Dec 2026): 91,634 entities, 1,868 wanted stubs, 128,275 edges, 26 classes; draft 61,812 / published 29,822; prose 279,675 files (Arabic 51,753; English 38,114; Urdu 38,036; French 37,875; Spanish 37,944; Turkish 38,057; Indonesian 37,896) | **True, grown** — the map's figures are dated as filed and say they grow |
| Indicator 3 gap: "incorporation as a Canadian not-for-profit is in progress" | GOVERNANCE.md (read on `main`, 4 Dec 2026) now says: "Legal entity: none exists and no filing has been made (21 October 2026)… agreements are made with the founder personally." Founder confirmed 4 Dec 2026: he operates as an individual, no fiscal sponsor | **Map text stale; repo true** — correction #4 in the note covers the filed answer |
| Indicator 6: "a citable release with a DOI (planned)" | Zenodo concept DOI 10.5281/zenodo.23692511 is declared in CITATION.cff and .zenodo.json on `main`; GitHub releases feed Zenodo archiving | **Superseded (stronger)** — update, not a falsehood |
| Indicators 7, 9a, 9c: no PII, no accounts/cookies/forms, privacy page live | No change recorded in the map's own change log after filing that alters the privacy posture; embed pages (26 Oct) noted there as posture-neutral | **True as far as the map's own log records** |
| Publication model described to DPGA | Map's change log records the 24 Oct 2026 publication standard (records publish on citation + provenance; no review required) and the authenticity gate (25 Oct) | **True, and already logged in the map** |
| Preliminary Wikidata cards (~6,840, placeholder citation) | Still an open founder decision in `docs/outreach/unesco-nomination-dossier.md` A.6 and `docs/status.md` | **Open** — the note does not raise it; if the reviewer asks about sourcing, the honest answer is the dossier's: they are preliminary cards, described as such |

## 4. What only the founder does

1. Send the corrections note (section 2) — 5 minutes, by email.
2. Decide the preliminary-cards question (dossier A.6) before the reviewer reaches
   indicators 8/9b — it is the one open item that could draw a reviewer question.
