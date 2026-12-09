# 99. Muqatta‘at Explorer — متصفح الحروف المقطعة وعجيب الألفاظ

_Requested by the founder on 9 December 2026 and approved in chat the same day as a
`submission-impacting` change because the explorer adds `/api/v1/muqattaat.json`.
Lane: `muqattaat`._

## 1. What it is

A static front door over the one graph at `/[lang]/muqattaat/` for the fourteen distinct
disjoined-letter openings of twenty-nine surahs. Each combination has its own page and links
back to its ordinary graph record. The explorer gathers the documented attempts to understand
the openings: restraint before the divine secret, acronym and oath reports, rhetorical
inimitability, grammatical and Qur'anic-sciences explanations, Sufi and esoteric letter
traditions, modern Muslim readings, numerical claims, and Western academic/revisionary
theories. Every position is attributed, labelled and cited; the museum gives no verdict.

## 2. Shape

- No new class and no schema change: combination records are `concept` records under
  `concept/al-muqattaat`, tagged `muqattaat-browser` and `muqattaat-combination`.
- Qur'an wording is never typed into prose. The frozen Tanzil passage records are linked by
  reference. Combination labels are the names of the subjects, not quotations of whole verses.
- The surah occurrence lists are computed from the frozen passage records, checked against the
  fixed fourteen-combination table in `scripts/muqattaat.ts`.
- Index: `/[lang]/muqattaat/`; combination pages: `/[lang]/muqattaat/<slug>/`.
- API: `/api/v1/muqattaat.json` with the combinations, occurrences, linked graph records and
  the attributed interpretation catalog.
- Static and complete without JavaScript; filtering, when added, is progressive enhancement.

## 3. Sources and evidence discipline

Classical positions use the already registered editions of al-Tabari, al-Baghawi, al-Zarkashi,
al-Zamakhshari, al-Qurtubi, Ibn Kathir and Rashid Rida. Modern and academic positions are
added only with defined source records. Abd al-Daim Kaheel's Facebook reels are treated as a
speaker's own claims, never as independent confirmation. AI answers from ChatGPT and Gemini are
research leads only and are never cited as sources.

## 4. First landed scope

The first build lands the fourteen records, Arabic and English prose, the static explorer,
navigation and API. Translation of prose into Urdu, French, Spanish, Turkish and Indonesian is
explicitly reported as translation debt under the founder's 2 December 2026 relaxation. The
research catalog is representative rather than exhaustive; further scholars, page anchors and
Kaheel reels are additive batches in the same lane.
