# GitHub Secure Open Source Fund — application package

**Program:** GitHub Secure Open Source Fund — https://github.com/open-source/github-secure-open-source-fund
**Application form:** Microsoft Form linked from the program README (rolling;
"Applications are open on a rolling basis and will be considered for all Program
Sessions"; one application keeps the project eligible for all future sessions).
**Prepared 4 December 2026. Status: package complete; submission authorized by the
founder 4 Dec 2026 (09:50 EST); live-browser execution pending (see the
submissions log in `programs.md`).**

## What it gives (official README, read 4 Dec 2026)

- **$10,000 per project**: $6,000 during the program, $2,000 at the 6-month
  check-in, $2,000 at the 12-month check-in. Payment runs through GitHub Sponsors.
- 3-week program: 15 hours of instruction, workshops and project-specific security
  milestones, plus 2.5 hours at each check-in (20 hours total), meetings in Pacific
  Time, minimum 80% attendance, camera on.
- GitHub Security Lab office hours; free access and training for GitHub products
  including Copilot and AutoFix; **$10,000 in Azure credits** (a further "up to
  $150,000" via Microsoft for Startups is potential only, not promised);
  certification, bi-annual security health reviews, incident-response support.

## Eligibility — and how this project stands

README: "Anyone who is a current maintainer of an open source project. You can
also apply as a team for a given open source project (**max of 2 people**)." Plus:
18+; active GitHub profile; located in a GitHub Sponsors-supported region; clear
open source licence; "demonstrated community traction and adoption"; clear
governance structure; not a GitHub employee — and the form's attestation adds
**contractor** and "(including Microsoft)", "active and growing set of users **as
determined by GitHub**", a funding plan, and the attendance commitment.

| Criterion | Standing |
|---|---|
| Sole maintainer, individual | ✓ Founder `amado2k5` applies alone |
| Canada (Sponsors-supported region) | ✓ Canada is on the official list |
| Licences | ✓ MIT (code) / CC BY-SA 4.0 (prose) / CC0 (data) — answered as the three-part split, not "MIT" alone |
| Governance | ✓ GOVERNANCE, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, CITATION.cff all in the repo |
| Security willingness | ✓ SECURITY.md, private reporting route, validator pipeline on every change |
| Traction "as determined by GitHub" | ⚠ 5 stars / 1 fork on GitHub; the case rests on off-GitHub adoption (below), stated as such |

## Form caveat — read before pasting

The live Microsoft Form did not render in a text fetch on 4 Dec 2026. The field
list below (~35 items) was reconstructed from the search-indexed copy of the same
form, cross-checked against the earlier Google Forms version of the same
application. **Verify every field against the live form at submission; paste only
into fields that exist.** The drafts cover every substantive free-text field in
any version.

## Paste-ready answers

**Application Type:** General Application
**City / Province / Country:** Oakville / Ontario / Canada
**GitHub handle:** @amado2k5
**Repository URL:** https://github.com/amado2k5/islam-museum

**What is your project?**
> islam.museum is an open-source digital museum of Islamic history — an
> application (a public website and its full underlying dataset), not a library.
> It publishes 91,634 structured records (people, places, events, works, groups
> and concepts across 14 centuries) as 279,675 prose files in 7 languages,
> generated from a single open dataset in this repository. The site opened on
> 11 October 2026 and, per Cloudflare analytics for 25 October–24 November 2026,
> served 12.68 million pageviews and 7.35 million AI-crawler requests; it ranked
> #426,365 on the Tranco list on 3 December 2026. All records are written with AI
> assistance under the founder's direction, and that is disclosed openly on the
> site and in the repository. Code is MIT-licensed, prose is CC BY-SA 4.0, and
> the data is CC0, so anyone can download, run, fork, or reuse the whole project.

**License:** Split by layer: code MIT; prose CC BY-SA 4.0; data CC0 1.0.

**How large is the core team?**
> 1 — a single human maintainer. (Two additional contributor accounts on the
> repository are automated AI-agent accounts working under the maintainer's
> direction; they are not people and are not applying.)

**Other maintainers joining the program:** None. I am applying as the sole maintainer.
**Working in open source full-time?** No.
**Signed up for GitHub Sponsors?** — answer truthfully at the moment of
submission ("Yes" only once the B4 enrolment is live; see `github-sponsors.md`).
**Security Lead or Committee?** No — the maintainer is the security contact; see
SECURITY.md for the reporting route.

**Security training to date:**
> No formal security training to date — this gap is one reason for applying.
> Security practice on the project is currently procedural rather than trained: a
> SECURITY.md, a private vulnerability-reporting route, and an automated
> validator pipeline that runs on every change. [Founder: add any professional
> security training here if applicable at submission.]

**Level of security understanding:** Medium [founder to confirm — "Low" is also
defensible; do not select "High" without a basis].

**Area of security most interested in exploring:**
> Content and data integrity for a large AI-assisted dataset: protecting the
> pipeline that generates, validates, and publishes ~280,000 public files —
> supply-chain security for the build, secret and credential hygiene, dependency
> and GitHub Actions security, and incident-response planning for a one-person
> project whose output is consumed at scale by readers and AI crawlers.

**External impact if this project had a security issue:**
> The project's output is trusted reference content served at scale — 12.68
> million pageviews and 7.35 million AI-crawler requests in a single month
> (25 Oct–24 Nov 2026). The most damaging security issue would not be downtime;
> it would be silent corruption of the record set: if an attacker (or a
> compromised automation account) altered records, inserted extremist or hate
> content, or poisoned citations, the altered content would be published on the
> live site, downloaded under CC0, and ingested by search engines and AI systems
> before a solo maintainer would necessarily notice. That is why the repository
> already runs a validator on every change covering schema, dates, links and
> licences, plus a dedicated extremism-content block, and why the two automated
> contributor accounts are a specific risk I want the program's help to govern
> properly (least-privilege tokens, review gates, audit trails). A conventional
> compromise — leaked credentials leading to defacement or malicious redirects —
> would additionally expose a large, global, largely school-age and general-public
> audience arriving through a domain they have reason to trust.

**Positive impact of security improvements on the broader ecosystem:**
> islam.museum is, to my knowledge, an unusually large fully-open dataset built
> and maintained by one person with AI assistance — 91,634 records, openly
> licensed (CC0 data), and heavily consumed by AI crawlers as well as human
> readers. A documented, audited security posture for this shape of project —
> solo maintainer, AI-agent contributors, generated content at scale,
> integrity-first threat model — would be a reusable worked example for the
> growing number of open knowledge projects built the same way, most of which
> currently have no security model at all. Concretely, I would publish the
> resulting security policies, validator design, and agent-governance controls
> back into this public repository under the same open licences, so other
> maintainers can copy them.

**Reported security issues (CVEs, other vulnerabilities):**
> No CVEs and no reported vulnerabilities to date. The project is a static-site
> and data pipeline rather than a distributed library, so its exposure is
> concentrated in the repository, the build/deployment chain, and the automation
> accounts described above. Known content-integrity limitations, disclosed openly:
> about 6,840 of the 91,634 records are preliminary cards sourced from Wikidata
> that still carry a placeholder citation, and 67.4% of records are marked draft
> status in the data itself — these are accuracy limitations, not security
> incidents, and I am naming them here rather than claiming a completeness the
> data does not have.

**Existing sponsorship or funding strategy:**
> The project is funded personally by the founder and is free for everyone, with
> no ads and no paywall. The funding strategy is: (1) GitHub Sponsors for
> individual and organisational support [once live — see the Sponsors note
> above]; (2) selective applications to open-source and cultural-heritage funding
> programs whose criteria the project genuinely meets; (3) no paid partnerships.
> Sponsorship and grant funds go to running costs and to the security and
> editorial work described in this application.

**Project links:** Website https://islam.museum · Repository
https://github.com/amado2k5/islam-museum · [add documentation/social links
exactly as the live form's sub-fields request]

**Your role in the project:**
> Founder and sole maintainer: I direct all editorial and technical work, review
> and merge every change, and operate the site. Automated AI-agent accounts
> contribute drafts and mechanical changes under my direction and review; all
> responsibility for the project is mine.

**Funding received to date:** None ($0) [founder to confirm at submission date].

**How the funding will help achieve better security outcomes:**
> The funding buys the one thing this project cannot currently give security: the
> maintainer's focused time. Specifically: (1) completing the 3-week program
> (15 hours) and the 6- and 12-month check-ins, and implementing the
> project-specific security milestones agreed with the GitHub Security Lab;
> (2) hardening the automation accounts — scoped tokens, mandatory review, and
> audit logging for the AI-agent contributors; (3) formalising an incident-response
> plan for content-integrity incidents (detection, rollback of the record set,
> public disclosure), where today the response would be improvised by one person;
> (4) a structured review of build and deployment dependencies and GitHub Actions
> workflows. The tranches align naturally: the $6,000 program tranche funds the
> initial implementation time, and the two $2,000 check-in tranches fund the
> follow-through at 6 and 12 months.

## Disclosure paragraph (for any field or interview that asks)

> This project is built with AI assistance, openly. The repository has exactly
> three contributor accounts — me, and two AI-agent bot accounts that work under
> my direction; the bots are automation, not people, and I review and take
> responsibility for what merges. All records are AI-written under my direction
> and disclosed as such; ~6,840 preliminary Wikidata-sourced records still carry
> placeholder citations and 67.4% of records are draft status. I am an individual
> maintainer based in Canada; the project has no nonprofit registration and no
> funding beyond my own.

## Evidence list (source + date, per figure)

| Figure | Source | Date |
|---|---|---|
| 91,634 records; 279,675 prose files; draft 61,812 / published 29,822; 128,275 edges | `docs/coverage.md` on `main`; live API `api.islam.museum/api/v1/meta/counts.json` agrees | 4 Dec 2026 |
| 5 stars / 1 fork / 0 watchers; 30,016 commits; 3 contributor accounts | GitHub API, repo amado2k5/islam-museum | 4 Dec 2026 |
| 12.68M pageviews; 7.35M AI-crawler requests (25 Oct–24 Nov 2026) | Cloudflare analytics, recorded in `site/src/data/traffic.json` on `main` | 4 Dec 2026 |
| Tranco #426,365 | Tranco list dated 3 Dec 2026, via `site/src/data/traffic.json` | 4 Dec 2026 |
| Governance/security files present | Repo root on `main` (GOVERNANCE.md, SECURITY.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md, CITATION.cff) | 4 Dec 2026 |
| ~6,840 preliminary Wikidata cards | `docs/audit/public-claims-audit-2026-11-15.md` | 15 Nov 2026 (still open per dossier A.6) |

Figures move daily — re-check `docs/coverage.md` at paste time.

## Adversarial review — three likeliest rejection reasons

1. **"Demonstrated community traction" reads as GitHub traction, and GitHub-side
   traction is 5 stars.** Mitigation in the draft: the application leads with
   measured off-GitHub adoption (pageviews, AI-crawler requests, Tranco) and
   labels it as traffic, not community. Residual risk: high. Accepted because the
   program is rolling and one application is reconsidered for all sessions —
   applying now does not spend a one-time chance.
2. **The fund's centre of gravity is the software supply chain** ("evaluated upon
   the program and funding ability to impact security"); a content project's
   security-impact case is content integrity, a different shape. Mitigation: the
   draft frames the concrete, transferable risk (silent record corruption ingested
   by AI systems; automation-account governance) and offers the resulting controls
   back to the ecosystem as a worked example. Residual risk: moderate-high.
3. **Solo maintainer, no security lead, no formal training** — a reviewer may read
   capacity risk into the 20-hour, 80%-attendance commitment (Pacific Time, during
   the founder's working day). Mitigation: the commitment is stated plainly and
   the funding answer ties tranches to implementation time. Flagged: the
   attendance commitment is the founder's to confirm at submission — it is not
   softened in the text.
