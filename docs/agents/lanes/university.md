# Lane `university`: ISLAM.MUSEUM Open Islamic Education

**Scope.** The open-learning programme for `university.islam.museum`: a free, self-paced, non-degree five-year programme of Islamic studies (sixty course places of eighty hours, ten specializations, a capstone, six bridge units). Files: `university/**`, `.github/workflows/university-ci.yml`, the landing-page banner (`site/src/components/UniversityFront.astro`, `university-front.css`, the `universityFront.*` strings in `i18n/*.yaml`), this document and the two files in `docs/delegation/`. The lane reads `data/work/quran-source/` and `data/passage/` and writes nothing under `data/`, `content/` or `site/` beyond the banner.

**Rules.** `AGENTS.md` in full. In addition, `university/README.md` and `university/docs/decisions.md`:

- The programme is named "Open Islamic Education". It is never called a university, and it claims no degree, credit, ijaza or licence.
- Every course text is an AI-written draft until a qualified reviewer signs it. The preview build labels drafts and is not indexed; the release build publishes approved content only.
- Qur'an text is never typed: lessons reference verses and the build inserts the Tanzil text. No honorific formula is typed. No source is invented. Where schools differ, each is reported and none is ranked.
- No agent deploys. The Cloudflare holding page of 9 December 2026 was a single exception on the founder's explicit word (`university/hosting/README.md`).

**How content is written.** To the contracts in `university/docs/authoring/`. A specification counts when `node tools/check-course.mjs <CODE>` passes; a lesson counts when `node tools/check-lesson.mjs <CODE> <MM-LL>` passes. Courses are written in dependency order. Parallel authors own disjoint files.

**Branch / progress.** `university/<topic>-<agent>`; `docs/delegation/university-progress.md`. Honest coverage is generated into `university/docs/coverage.md` by `npm run coverage`.

**Checks.** From `university/`: `npm run check`, `npm run typecheck`, `npm test`, `npm run build`. Changes to the banner also need the museum's own `npm run validate`, `npm test` and `npm run build`.

**Hand-off.** A unit is done when its specification and all its lessons pass the checkers and the preview build shows it. It is published when a reviewer has approved it and the founder has released it. Those are two different states and the progress file reports both.
