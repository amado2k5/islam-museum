# Proposal: ISLAM.MUSEUM Open Islamic Education

Lane: `university`. Label: **non-impacting**. No submission document and no shell file is touched; the landing-page banner ships switched off, and the museum's build does not read `university/`.

## What is proposed

A free, self-paced, non-degree programme of Islamic studies at `university.islam.museum`, built and released apart from the museum's site:

- Sixty course places of eighty hours (4,800 hours, ten semesters), in ten strands that run across the five years, with prerequisites stated for every course.
- Ten specializations of four courses each in years four and five, a two-part capstone, and six optional bridge units.
- Every lesson on the site itself: teaching text, primary-source passages in Arabic and English, eight kinds of interactive exercise with feedback, review cards on a spaced schedule, and the lesson's sources.
- An explorer that draws all sixty places and their dependencies on one screen; pathways (whole programme, specialization, single subject, à la carte) with a plan that orders itself; percentages and mastery states everywhere.
- Labs: instruments that run in the browser (calendar and timeline, Arabic script, logic, inheritance shares, history of science so far).
- A learner's record kept only in the learner's browser. No accounts, fees, cookies or analytics.

## What it does not do

- It is not called a university and grants no degree, credit, ijaza or licence.
- It does not rule on religious questions, grade hadith on its own authority, or rank the schools.
- It publishes nothing that a qualified reviewer has not approved. Until then only a labelled, unindexed preview can be built.

## What needs the founder

1. **Review.** Name the reviewers and the form of a sign-off. Without it the release build stays empty by design.
2. **Release.** No agent deploys. A release workflow that only the founder runs is still to be written, on the founder's word, and the founder decides whether the labelled preview may be shown at the address before review is complete.
3. **The banner.** It is merged switched off (`UNIVERSITY_IS_LIVE = false` in `site/src/components/Landing.astro`). Turning it on is a one-line change for the day the site is released.
4. **Licences.** Course texts are marked CC BY-SA 4.0 and code MIT, to match the museum. Confirm or change.
5. **Honorifics.** The museum's renderer adds them; this site does not yet. Decide whether it should and by what rule.
6. **The host name.** `university.islam.museum` carries a programme that does not call itself a university. Keep or change before release.
7. **Museum workflows.** The museum's build and deploy workflows are not edited by this lane. Adding `paths-ignore: university/**` to them would stop a lesson commit from starting a museum build; that is a change to deploy workflows and is left to the founder.

## Evidence so far

`docs/delegation/university-progress.md`, `university/docs/coverage.md`, `university/docs/decisions.md`, `university/docs/research/`.
