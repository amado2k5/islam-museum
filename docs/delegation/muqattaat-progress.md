# Muqattaat lane progress

First slice merged in PR #10078 on 9 December 2026: data records, Arabic/English prose, browser,
navigation, i18n, API export, lane registration, validation and the API expectation test.

Founder approval: chat answer on 9 December 2026 approving the scope in `docs/plan/99-muqattaat-browser.md`
as submission-impacting because of `/api/v1/muqattaat.json`.

Research notes held outside git: Facebook reel 1108489528212393 («سر كهيعص في كلام المسيح عليه السلام»,
about 10:22) and the Qaf reel (about 6:50) were downloaded/transcribed locally. The Kaf-Ha-Ya-Ain-Sad reel
claims 33 words in Jesus' speech at Maryam 19:30–33, 33 recurrences of its five opening letters in that
speech, agreement with Jesus' age of 33 and verse number 33; the Qaf reel claims 57 qaf recurrences in
al-Shura and 57 in Qaf (114 together), 57 = 19×3, 95 = 19×5 for surah number plus verse count in both
surahs, and qaf as nineteenth in abjad order. These are speaker-claim leads, not museum facts. Gemini
returned a useful chronological catalog; ChatGPT's first attempt stopped and was retried without success.
Neither AI answer is a source.

Second slice ready for review: the catalogue now holds 56 attributed interpretation entries mined chiefly
from Koç 2021 and Nguyen 2012 across early reports, classical exegesis, Sufi readings, modern Muslim positions,
academic/revisionist hypotheses and numerical claims. Combination pages filter combination-specific reports
first and then show the general chronological catalogue in fixed frames; `/api/v1/muqattaat.json` exports the
same entry list per combination. Bibliographic details were verified for Koç (Journal of Ilahiyat Researches
56, 2021, pp. 31–46, DOI 10.29288/ilted.888508), Nguyen (Journal of Qur'anic Studies 14.2, 2012, pp. 1–28,
DOI 10.3366/jqs.2012.0053) and Bellamy (JAOS 93/3, 1973, pp. 267–285, DOI 10.2307/599460). Kaheel's two
countable claims are pinned to explicit conventions and checked mechanically against the frozen Tanzil passage
records: qaf is 57+57, while the Jesus-speech count is 33 words and 33 letter recurrences only when the
narrator's qal is excluded, final aleph-maqsura is counted with ya and taa marbuta with ha. The miracle
inference remains Kaheel's claim, not a museum verdict. Validation passes with 0 errors; `features-api` and the
new `muqattaat` tests pass. Remaining translation debt: Urdu, French, Spanish, Turkish and Indonesian prose;
remaining editorial debt: richer combination-specific prose for alif-lam-mim, alif-lam-mim-sad, ha-mim,
ain-sin-qaf, ta-sin and ya-sin, plus finer page anchors for individual reports.
Reconstruction note, 10 December 2026: the uncommitted follow-up worktree in /tmp was lost when temporary storage disappeared after the hotfix. The follow-up was reconstructed from main on devin/muqattaat-catalog-2: 69 attributed entries, combination-specific prose for the six openings that lacked it, fixed frame ordering, and the same honest limits (translation debt in Urdu, French, Spanish, Turkish and Indonesian; finer page anchors remain). PR #10097 repaired the Nguyen YAML regression and is merged; its remaining build failure was an unrelated 0.2 KB weight-budget overflow on /ar/modern/.
