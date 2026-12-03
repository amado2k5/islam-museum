# Lane `gh-harvest`: public GitHub repositories of the IslamHouse family and of the Muflihin Pro app

Opened 2 December 2026 on the founder's request. Worker: Claude subagent `gh-harvest` (claude-sonnet-5-5), verified by a different agent, landed by the lander. Progress: [`../../delegation/gh-harvest-progress.md`](../../delegation/gh-harvest-progress.md). Rules: [`../../../AGENTS.md`](../../../AGENTS.md), [`../pipeline.md`](../pipeline.md), [`../publication-standard.md`](../publication-standard.md), [`../content-safety.md`](../content-safety.md), [`../source-families.md`](../source-families.md), [`../../sources-policy.md`](../../sources-policy.md).

## Scope

Clone the public repositories of `github.com/Younes12345698` (7), `github.com/IslamHouse-API` (30), `github.com/islamhouse-dev` (2) into `<harvest-root>/sources/github/<owner>/<repo>`, outside git, read everything, and turn what is original and licensed for use into sourced records and sourced prose. `github.com/AbdelatefElshafei/Islamenc-Demo` (no licence) is read for understanding only and nothing is ingested. Cloned code is never run and its dependencies never installed; data is read with `python3 -I` from another folder.

## What each family gave (2 December 2026; the long form is in `gh-harvest/inventory/` on the harvest root)

- `hadeethenc-mirror`: an unchanged copy of HadeethEnc.com (3,582 Arabic hadith, 72 languages, Arabic edition 1.8.0). Registered as `source/hadeethenc`; the only family this lane cites. Terms confirmed on hadeethenc.com itself.
- `hadith-books-data`: a copy of `fawazahmed0/hadith-api`, already registered (`source/hadith-api-fawazahmed0`); only its grade-by-named-scholar table is new to the museum.
- `adhkar-audio-data`, `nearby-places-data`, `pro-muslim-mushaf`, `pro-muslim-models`, `pro-muslim-questions`, the 30 IslamHouse-API repos (documentation only) and the two islamhouse-dev repos: nothing ingested; reasons in the inventories.

## Rules specific to this lane

- Cite the upstream, never the mirror: `{cite:hadeethenc <id> v<version>}`. Keep HadeethEnc's version number and credit in the source record.
- HadeethEnc text is never republished (its terms forbid modification); the museum writes its own words and quotes at most 40 words. Hadith wording comes from the registered hadith sources.
- A museum hadith passage is linked to a HadeethEnc hadith only where the wording agrees; hadith numbers alone do not link (Sahih Muslim numbers differ between numbering systems).
- The grade and takhrij line are the encyclopedia's and are attributed to it.
- `pro-muslim-questions` is all rights reserved: not used. Question-and-answer and ruling content is held for the founder.
