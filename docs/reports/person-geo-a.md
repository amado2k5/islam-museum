# Person place enrichment — range A (positions 1–100)

Worktree: `.claude/worktrees/devin-person-geo-a`. Scope: the first 100 person IDs
(alphabetical) of the compiled graph — `person/abbas-ibn-abd-al-muttalib` through
`person/asim-ibn-thabit`. Processed in four batches of 25 with `npm run validate`
after each batch.

## Processed ranges

- 1–25 `abbas-ibn-abd-al-muttalib` … `abraha`
- 26–50 `abu-abdallah-al-natili` … `abu-ubayda-ibn-al-jarrah`
- 51–75 `abu-umayya-ibn-al-mughira` … `al-mujadhdhar-ibn-ziyad`
- 76–100 `al-muttalib-ibn-hantab` … `asim-ibn-thabit`

## Existing entities enriched (relations added)

abbas-ibn-abd-al-muttalib, abd-al-muttalib, abd-al-rahman-ibn-awf,
abdullah-ibn-abbas, abdullah-ibn-abi-bakr, abdullah-ibn-abi-hadrad,
abdullah-ibn-abi-rabia, abdullah-ibn-abi-umayya, abdullah-ibn-amr-ibn-haram,
abdullah-ibn-judan, abdullah-ibn-masud, abdullah-ibn-sad-ibn-abi-sarh,
abdullah-ibn-salam, abdullah-ibn-ubayy, abdullah-ibn-urayqit, abraha,
abu-amir-al-ashari, abu-ayyub-al-ansari, abu-bakr, abu-bakra-al-thaqafi,
abu-burayda-al-aslami, abu-dharr-al-ghifari, abu-hurayra, abu-quhafa,
abu-salama, abu-sufyan-ibn-al-harith, abu-sufyan-ibn-harb,
abu-ubayda-ibn-al-jarrah, addas, aisha, al-abbas-ibn-ubada,
al-akhnas-ibn-shariq, al-akhzar-ibn-lut, al-ala-ibn-jariya, al-aqra-ibn-habis,
al-arqam-ibn-abi-al-arqam, al-as-ibn-wail, al-aswad-al-ansi, al-bara-ibn-marur,
al-harith-ibn-hisham, al-huwayrith-ibn-nuqayd, al-miqdad-ibn-amr,
al-nadir-ibn-al-harith-al-thaqafi, al-najashi, ali-ibn-abi-talib,
amina-bint-wahb, amir-ibn-fuhayra, ammar-ibn-yasir, amr-ibn-al-as,
amr-ibn-salim, asad-ibn-zurara (52 files).

## New person entities (former stubs)

abdu-shams-ibn-abd-manaf, abdullah-ibn-abd-al-muttalib, abdullah-ibn-mazun,
abdullah-ibn-muhammad, abdullah-ibn-rawaha, abu-abdallah-al-natili,
abu-al-as-ibn-al-rabi, abu-al-bakhtari-ibn-hisham, abu-aziz-ibn-umayr,
abu-azza-al-jumahi, abu-fakiha, abu-hudhayfa-ibn-utba, abu-lubaba, abu-rafi,
abu-umayya-ibn-al-mughira, al-aswad-ibn-abd-al-asad, al-aswad-ibn-al-muttalib,
al-baraa-ibn-azib, al-farabi, al-ghazali, al-hakam-ibn-abi-al-as,
al-khattab-ibn-nufayl, al-mujadhdhar-ibn-ziyad, al-nahdiyya, al-sakran-ibn-amr,
al-walid-ibn-utba, al-zubayr-ibn-abd-al-muttalib, ala-al-dawla-muhammad,
ali-ibn-umayya, amar-ibn-al-walid, amir-ibn-al-hadrami, aqil-ibn-abi-talib,
aristotle, asim-ibn-thabit (34 files).

## New / upgraded places

Upgraded from stub entries (stub lines removed): place/yemen, place/al-rabadha,
place/yamama, place/nineveh, place/amwas, place/egypt, place/al-abwa.
Newly created: place/najaf, place/tus, place/farab, place/siffin,
place/bir-mauna, place/al-raji, place/athens, place/stageira, place/chalcis.
Approximate coordinates are marked `coordinate_precision: approx` with a
`coordinate_note`.

## New sources

- `source/sep-aristotle` — Stanford Encyclopedia of Philosophy, "Aristotle"
  (secondary, open access), cited for Aristotle's biography and the Greek
  places. All other citations reuse the repository's existing sources
  (Ibn Ishaq/Guillaume, Ibn Hisham/Saqqa, Ibn Sa'd Tabaqat (Bewley + Arabic),
  al-Raheeq al-Makhtum, Watt 1953/1956, Sahih al-Bukhari, Tabari volumes,
  Kaegi 2003, Madelung 1997, Hodgson 1974, Gutas 2014, Gohlman 1974).

## Uncertain claims (flagged with `confidence` and/or `note`)

- Burial places in the Baqi cemetery of Medina are marked `confidence: medium`
  everywhere — a shared tradition rather than individually documented graves.
- Born-in-Mecca/Medina/Ta'if claims inferred from tribal affiliation are
  `confidence: medium` and noted as such.
- abu-quhafa died_in Mecca (`low`); al-haysuman-adjacent low-confidence items
  noted; abu-rafi origin and death year (`low`); al-khattab died_in (`low`);
  al-akhzar lived_in Mecca (`low`); amir-ibn-fuhayra born_in (`low`);
  amr-ibn-al-as buried_in at Muqattam (`low`); abu-fakiha born_in Aksum (`low`);
  abraha died_in Yemen (`medium`), traveled_to Aksum (`low`);
  al-miqdad born_in Yemen (`low`); abdullah-ibn-abi-bakr died_in Taif (`medium`);
  ali buried_in Najaf (`medium`, alternative report noted);
  abu-sufyan-ibn-harb died_in Medina (`medium`, reports vary).

## Unresolved stubs left in place

- `person/abdullah-ibn-judan-freedwoman` — only a single anecdote; no sourced
  label beyond the stub and no place data.
- `person/abdullah-ibn-kaab` — ambiguous identification; left for a
  person-biography pass.
- `person/abu-mabad` — the Khuza'i freedman; insufficient place evidence.
- `person/al-haysuman-al-khuzai`, `person/al-muttalib-ibn-hantab`,
  `person/amr-ibn-nufayl`, `person/amr-ibn-abi-sufyan` — too little sourced
  material for label/summary/place requirements.
- `person/al-as-ibn-hisham` — probable duplicate of the newly written
  `person/abu-al-bakhtari-ibn-hisham` (al-As ibn Hisham, killed at Badr).
  Recommended: merge via alias rather than a second entity.
- `person/abbas-ibn-mirdas` is a full entity but no additional direct place
  relation was substantiated (Bedouin chieftain of Banu Sulaym; no city of
  residence, birth or death place is fixed by the cited sources).

## Validation

- `npm run validate` → 0 errors, 87 warnings (pre-existing prose/warning noise;
  the only new warning resolved was a leftover stub line for
  al-khattab-ibn-nufayl, now removed).
- `npm run graph` → 6977 nodes (6813 entities, 164 stubs; down from 204),
  15888 edges.
- All added/modified entities kept `status.review: draft` and carry
  `generated_by` / `provenance.generated_by` of "Devin person-place enrichment".
