# Year 2: points to check against printed editions (12 December 2026)

All twelve Year 2 courses now have their 48 English lessons, written as AI drafts (`review: draft`) and checked by
`tools/check-lesson.mjs` (structure only). While writing, the drafting agents flagged the points below: wording or
facts they took from memory, readings that differ between editions, and defects they found in museum records or in
earlier courses. Nothing here has been checked by a person. Work through it before these courses are released.

## 1. Errors found in courses already released (not edited)

Released lessons were left unchanged, so that nothing already published changes without a decision.

| Course and lesson | Problem | Suggested fix |
|---|---|---|
| QUR201 5.4 | Says Ibn al-Jazari "sets out three positions" on the 'Uthmanic copies and the seven ahruf; the *Nashr* gives two, with al-Tabari's "one harf" view as an answer to the first (QUR202 lesson 9.1 explains this) | Reword the heading, the paragraph at line 162, the review card, the summary and the question to "two positions" |
| THE101 (10.3 and others) | Parts of verses are quoted in Pickthall's English inside the prose (for example 20:14), against the rule that Qur'an text is never typed in any language | Replace each quoted phrase with a description and a `[[quran:S:A]]` reference |
| QUR201 course.yaml, module 5 summary | Says "about fifteen years"; the sources give about thirteen | Correct the figure |

## 2. Defects in museum records

| Record | Problem |
|---|---|
| `data/passage/muslim-0008.yaml` | Labelled Muslim no. 8 ('Umar's Jibril hadith), but its text is Abu Hurayra's version (Muslim 9 / al-Bukhari 50), elided. No university lesson cites it. |
| `data/passage/muslim-api-6837.yaml` | Broken honorific fragment in the text. Avoided. |
| `data/passage/bukhari-api-1012.yaml` | Text breaks off mid-sentence. HAD202 7.2 says so where it quotes it. |
| `data/passage/tirmidhi-api-1566.yaml` | Ends with a sentence (al-Bukhari on al-Hubuli hearing from Abu Ayyub) that the Shakir edition does not print at no. 1566. HAD202 10.2 reports the difference. |
| `data/passage/bukhari-4986.yaml` | May hold the wording of no. 4679. |
| `data/passage/muslim-2533.yaml` | Labelled no. 2533 but carries 'Imran ibn Husayn's version (probably no. 2535). HAD202 3.1 cites it without a number. |
| `data/passage/muwatta-api-1077.yaml` | An excerpt that stops mid-sentence (FIQ202 9). |
| `person/hammad-ibn-salama` | Death 160 (from al-Mas'udi); al-Mizzi and the course give 167. |
| `person/al-waqidi` | Death 209 (al-Mas'udi); the Taqrib gives 207, which HAD202 5.2 uses. |
| Abu Dawud 3167, al-Bukhari 3842, `riyad-171`, `riyad-20` | Garbled text or a wrong vowel (noted during ARB202). |

## 3. Wording typed from memory (check against a printed edition)

- **ARB202:** the Arabic in lessons 2.4 (Abu Shuja'), 3.4 (al-Quduri) and 5.4 (Ajurrumiyya).
- **FIQ202:**
  - 5.2: the *Risala* phrase on *istihsan*.
  - 8.3: the preface of al-Nawawi's *Minhaj*.
  - 8.4: the *Minhaj* phrases "and in one view, two" (crescent) and "and it is said thirteen" (witr). The worked example and the last exercise depend on them.
  - 12.2: the Hanbali position on intention, "to be checked in *al-Iqna'* and the *Muntaha*".
- **HAD202:**
  - Every *Taqrib* line is a paraphrase from memory, because the museum's Taqrib records are unusable OCR. Check them first: 1.3's symbols for Ibn Lahi'a and Ibn Ishaq, Qatada's and Ibn 'Uyayna's generation lines, and Abu al-Yaman's note.
  - 2.x: Hafsa bint Sirin as Umm al-Hudhayl, Umm 'Atiyya's name.
  - 3.x: Ibn 'Uyayna's birth year (107), the last Companion's death (100–110), al-Ash'ath ibn Qays as Ibn Hajar's example.
  - 4.3: al-Dhahabi's example names for severe, moderate and lenient critics.
  - 4.4: the outline of Muslim's introduction.
- **HIS202:**
  - 1.4: al-Muqaddasi's lists of goods (Samarqand, Khwarazm).
  - 2.2: the *Siyasatnama* chapter 5 paraphrase.
  - 7.2: Barani on the market measures (check against Elliot and Dowson).
  - 5.x: Hulegu's letter to Louis IX (200,000 dead), Ghazan's conversion date.
- **QUR202:**
  - 1.2: facts on Shah Wali Allah (Jalbani's translation, dates 1143/1731, 1151/1739).
  - 2.x: the death dates of al-Khuwayyi, Mujahid and al-Kalbi.
  - 4.1: al-Dhahabi's three regional schools of tafsir (from memory).
  - 9.x: Ibn Miqsam d. 354/965.
  - 11.4: the outline summary of Nasser (2013), which was not read.

## 4. Citations to make consistent

- Abu Dawud's letter to the people of Makka: HAD201 11.2 cites al-Sabbagh, al-Maktab al-Islami, 1974; HAD202 10.1 cites Dar al-'Arabiyya, Beirut (the OpenITI header).
- Al-Qurtubi: QUR202 8.4 cites the Bardduni edition (Dar al-Kutub al-Misriyya), QUR202 12 cites Dar al-Sha'b, Cairo, for the same digital text.
- Ibn Hisham's death: 218 in the course, 213 in Shamela.
- Al-Tabari at 49:6 (QUR202 12.2): the al-Turki edition gives "the readers of Madina" for *fa-tathabbatu*, against the *Taysir* and the *Nashr*. Recorded as printed.

## 5. Corrections already made in Year 2 (for the record)

- HAD202 5.4: al-Mizzi gives chains for only some statements (from his own preface).
- HAD202 7.1: comparing chains is module 11, not 10. HAD202 4.4: the debate on "from" is HAD201 3.4, not 7.1.
- THE201 2.1–2.4: about thirty page numbers to *Sharh al-usul al-khamsa* moved up one (an OpenITI page marker closes its page).
- THE201 3.4: al-Ash'ari "usually counted a Shafi'i", pointing to the other claims in 6.4.
- THE201 6.1: the *Wasiyya*'s three elements of faith.
- QUR201 11.4: the itqan types for the connection of verses and the virtues of the Qur'an.
