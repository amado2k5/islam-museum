# OpenAI Codex for Open Source — application package

**Program:** Codex for Open Source — https://developers.openai.com/community/codex-for-oss
**Form:** https://openai.com/form/codex-for-oss/ · **Terms:**
https://developers.openai.com/codex/codex-for-oss-terms
**Prepared 4 December 2026. Status: SUBMITTED 4 Dec 2026, 10:17 a.m. EST (see the
submissions log in `programs.md` and the live-form finding below).**

## What it gives (official page, read 4 Dec 2026)

> "Open-source maintainers can apply for API credits, six months of ChatGPT Pro
> with Codex, and Codex Security."

- Six months of **ChatGPT Pro with Codex** for maintainer workflows.
- **API credits** through the "Codex Open Source Fund ($1 million)" — the $1M is
  the **total fund**; **no per-project amount is published**. (The "$25,000"
  figure in secondary coverage belongs to an older, separate form; do not quote
  it as a current entitlement.)
- **Codex Security**: conditional, reviewed case by case, for core maintainers
  with write access.
- Terms caveats: approved applicants receive "**one or more**" benefits "as
  determined by OpenAI in its sole discretion"; benefits are personal,
  non-transferable, no cash value; the program may be modified or discontinued at
  any time; **application materials are not confidential** — do not put anything
  in the form that is not public.

## Eligibility — and how this project stands

> "If you're a core maintainer or run a widely used public project, apply. If your
> project doesn't fit the criteria but it plays an important role in the ecosystem,
> **apply anyway and explain why**."

Terms factors: "repository usage, ecosystem importance, evidence of active
maintenance, role or permissions, and Program capacity." **No numeric minimum** is
published on any official page (a ~1,000-star figure in secondary coverage is
unofficial and is not relied on). Individuals qualify — the applicant is a person
with a valid ChatGPT account; no nonprofit or organization is required. Rolling;
no deadline; the only cap is the fund itself.

Standing: primary maintainer ✓; active maintenance ✓ (30,016 commits); "widely
used" ✗ on GitHub metrics (5 stars, no downstream dependents — none may be
invented); the application is filed on the explicit "apply anyway" track.

## Form caveat

The live form is JavaScript-driven; a text fetch on 4 Dec 2026 returned only the
page's introductory text. The field list below is corroborated by OSS.Fund
(verified 2026-10-27) and recorded walkthroughs of the form, and is consistent
between them — **re-check in the live form at filing**.

## Live-form finding (4 Dec 2026)

The live form at filing contained only six fields — first name, last name, email,
GitHub username, repository URL and role. It has **no Organization ID field, no
benefits-selection field and no free-text fields**, so the corroborated field list
above (from OSS.Fund and walkthroughs) does not describe the live form, and the
paste-ready narrative answers in this package could not be entered anywhere. The
application was submitted with the six fields only: Ahmed / Abdel Aal /
ahamdy@gmail.com / amado2k5 / https://github.com/amado2k5/islam-museum / Primary
maintainer. The form's Cloudflare Turnstile rejected the cloud browser on every
attempt; the submission succeeded from the founder's own Mac Chrome. Confirmation
shown: "Thanks for your submission! We'll be reviewing entries and will reach out
if you're selected. We appreciate your interest." No reference number was issued;
selected applicants are notified by email.

## Paste-ready answers

**First / last name:** Ahmed / Abdel Aal
**Email:** the email of the founder's ChatGPT account [founder confirms which —
the form asks for the ChatGPT account email specifically]
**GitHub username:** amado2k5
**Repository URL:** https://github.com/amado2k5/islam-museum
**Role:** Primary maintainer
**Benefits interested in:** ChatGPT Pro with Codex; API credits for my project;
Codex Security.
**OpenAI Organization ID:** [founder supplies from his OpenAI account — not
recorded here]

**Why the repository qualifies / evidence of importance:**
> I am the sole founder and primary maintainer of islam.museum, a free, public
> digital museum of Islamic history published from this repository
> (github.com/amado2k5/islam-museum). The repo holds 91,634 structured records —
> people, places, events, works and concepts across 14 centuries — published as a
> live multilingual website (Arabic-first, in seven languages). It is actively
> maintained at unusual intensity for a one-person project: over 30,000 commits,
> with daily content, validation and release work. Code is MIT-licensed, prose
> CC BY-SA 4.0, data CC0, so the dataset is freely reusable by anyone. I know this
> project does not meet the typical profile for this program — it has very few
> GitHub stars and no downstream package dependents, because its users are
> readers, teachers and researchers rather than developers. I am applying under
> your "apply anyway" invitation because the maintenance burden the program
> targets — pull-request review, triage, release and data-quality workflows at
> volume — is exactly the burden this repository carries, and it is carried by
> one person.

**How I will use API credits (maintainer workflow):**
> The repository runs a continuous pipeline of small, review-heavy changes: new
> and corrected records arrive as pull requests that must pass schema validation
> and citation checks before merge, and other automated agents also open PRs
> against it. I would use Codex for (1) PR review assistance — summarising diffs
> across large data-file changes and flagging schema/citation inconsistencies
> before I review; (2) maintainer automation via the API — triage and labelling
> of issues and PRs, and drafting release notes from merged changes; and (3)
> day-to-day maintenance coding in the site/tooling codebase (validation scripts,
> data-pipeline fixes, test repairs). This is additive tooling: the project has
> historically been built with several AI tools, and I am applying for Codex
> specifically for these review and automation workflows.

**Why Codex Security is needed:**
> The repository contains the full build and deployment tooling for a high-traffic
> public website, plus data-processing scripts that ingest third-party source
> material. A security scan of the codebase I own and administer would help me —
> a solo maintainer with no security team — catch vulnerabilities in the site code
> and CI configuration before they reach production.

**Anything else we should know:**
> Full disclosure: this project is built with AI assistance, openly. The
> repository has exactly three contributor accounts — me, and two AI-agent bot
> accounts that work under my direction; the bots are automation, not people, and
> I review and take responsibility for what merges. 67.4% of records are
> currently labelled draft, which the site discloses publicly. I am an individual
> maintainer based in Canada; the project has no nonprofit registration and no
> funding beyond my own. I already use ChatGPT in my personal workflow and would
> genuinely use Pro + Codex for the maintainer workflows described above.

## Disclosure paragraph

> This project is built with AI assistance, openly, and primarily with other
> vendors' tools to date; Codex is applied for as additive tooling for PR review,
> triage automation and security scanning — the application does not recast the
> project's history as Codex-built. Contributor accounts are the founder plus two
> AI-agent bots, disclosed as bots. Nothing in the application claims dependents,
> downloads, or GitHub popularity the repository does not have.

## Evidence list

| Figure | Source | Date |
|---|---|---|
| 91,634 records; 279,675 prose files; 67.4% draft | `docs/coverage.md` on `main`; live API counts.json agrees | 4 Dec 2026 |
| 30,016 commits; 5 stars / 1 fork; 3 contributor accounts | GitHub API | 4 Dec 2026 |
| Program benefits, eligibility wording, terms factors | developers.openai.com/community/codex-for-oss; Codex for OSS Terms | 4 Dec 2026 |
| Field list | OSS.Fund entry (verified 2026-10-27) + form walkthroughs — corroboration only, re-check live | 4 Dec 2026 |

## Adversarial review — three likeliest rejection reasons

1. **Repository usage is the first named factor, and on GitHub metrics the repo is
   invisible** (5 stars, no dependents). Mitigation: the application concedes this
   in its first paragraph and argues the "important role / apply anyway" track on
   maintenance burden instead. Residual risk: high — this is a long shot and is
   priced as one (one short form).
2. **A reviewer may read "AI-built museum" as content production, not maintainer
   workflow** — and the Terms limit credits to maintainer workflows. Mitigation:
   the credit-use answer names only genuine repo work (PR review, triage, release
   automation, tooling code) and does not pitch content generation; the founder's
   ChatGPT use for images is not offered as a qualifying use.
3. **Program capacity / discretion**: benefits are "one or more", discretionary,
   and the fund can pause. No mitigation available; the cost of applying is ~30
   minutes, and a silent non-response is the expected downside.
