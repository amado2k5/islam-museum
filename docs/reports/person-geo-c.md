# Person-place enrichment — range C (positions 201–282)

Session: Devin, worktree `.claude/worktrees/devin-person-geo-c`. Scope: compiled graph
person IDs sorted alphabetically, positions 201–282 (82 persons). All edits
`status.review: draft`; nothing committed.

## Processed ranges

- 201–225 (sad-ibn-muadh → sumayya-bint-khayyat)
- 226–250 (suraqa-ibn-al-harith → umm-ayman)
- 251–275 (umm-habiba → zayd-ibn-amr)
- 276–282 (zayd-ibn-haritha → zuhayr-ibn-abi-umayya)

## Persons enriched in place (existing files, relations added)

sad-ibn-muadh, safiyya-bint-huyayy, safwan-ibn-umayya, said-ibn-said-ibn-al-as,
said-ibn-zayd, sajah, salama-ibn-al-mayla, salman-al-farisi, sara-al-mawla,
sawad-ibn-ghaziyya, sawda-bint-zama, shayba-ibn-uthman, subay-ibn-al-harith,
suhayb-ibn-sinan (+ alias person/suhayb-al-rumi), suhayl-ibn-amr,
sumayya-bint-khayyat, suraqa-ibn-al-harith, suraqa-ibn-malik (+ alias
person/saraqa-ibn-malik), suwayd-ibn-samit, talha-ibn-ubaydullah,
tamim-ibn-asad, thabit-ibn-al-jid, thuwayba, tufayl-ibn-amr-al-dawsi,
tulayha-ibn-khuwaylid, ubada-ibn-al-samit, ubayda-ibn-al-harith,
umar-ibn-al-khattab (incl. ruler_of polity/rashidun-caliphate),
umayr-ibn-al-humam, umayya-ibn-khalaf, umm-ayman, umm-habiba-bint-abi-sufyan,
umm-jamil, umm-mabad, umm-salama, uqba-ibn-abi-muayt, usayd-ibn-hudayr,
utba-ibn-rabia, uthman-ibn-affan (incl. ruler_of polity/rashidun-caliphate),
uthman-ibn-mazun, uyayna-ibn-hisn, wahshi-ibn-harb, waraqa-ibn-nawfal,
yasir-ibn-amir, yazid-ibn-zamaa, zayd-ibn-amr, zayd-ibn-haritha,
zayd-ibn-thabit, zaynab-bint-ali, zubayr-ibn-al-awwam, zuhayr-ibn-abi-umayya.

## Stubs resolved to full files (24)

sad-ibn-ubada, safiyya-bint-abd-al-muttalib (alias person/saffiyya-bint-abd-al-muttalib),
shayba-ibn-rabia, thomas-aquinas, tuayma-ibn-adi, ubayy-ibn-khalaf,
ukkasha-ibn-mihsan, umayr-ibn-wahb, umayya-ibn-abd-shams, umayya-ibn-abi-al-salt,
umm-al-fadl, umm-anmar, umm-hakim-bint-al-harith, umm-kulthum-bint-muhammad,
umm-ubays, uqba-ibn-amir-ibn-nabi, urwa-ibn-al-zubayr, usama-ibn-zayd,
utayba-ibn-abi-lahab, utba-ibn-abi-lahab, wahb-ibn-abd-manaf,
zamaa-ibn-al-aswad, zaynab-bint-muhammad, zinnira.

## New sources

- source/sep-aquinas — Stump, "Saint Thomas Aquinas", Stanford Encyclopedia of
  Philosophy (tertiary, open access) for the Aquinas entity and its places.

## New/upgraded places (21)

New files (all `provenance.layer: own-research`, `status.review: draft`):
al-baqi, al-madain, hawran, zarqa, homs, karbala, qadisiyya, al-safra, yemen,
egypt, wadi-al-qura, sarif, amwas, roccasecca, paris, cologne, naples,
fossanova, toulouse, yamama (id `place/yamama`, matching existing references).

Stub entries removed accordingly from `data/_stubs.yaml` and
`data/_stubs.d/devin-people.yaml` for every upgraded place and every resolved
person listed above.

## Uncertain / contested claims (flagged with confidence/note)

- person/sad-ibn-ubada: died_in place/hawran — sources say only "al-Sham";
  Hawran report kept at confidence low.
- person/ubada-ibn-al-samit: died_in place/jerusalem — sources say Palestine;
  burial reported at al-Ramla or Jerusalem; kept at confidence low (Ramla not
  yet founded in 654 CE, noted).
- person/sajah: lived_in basra — later-life reports differ (Jazira vs Basra); low.
- person/tulayha-ibn-khuwaylid: traveled_to qadisiyya — tradition reports his
  fighting there after returning Muslim; low.
- person/usama-ibn-zayd: born_in mecca — birthplace debated (Mecca/Medina); low.
- person/utayba-ibn-abi-lahab: died_in place/zarqa — the lion story is
  legend-coloured; died.date marked status legend, relation low.
- person/wahb-ibn-abd-manaf: died_in medina — Yathrib-death report only; low.
- person/zaynab-bint-ali: died_in medina — reports differ between Medina,
  Damascus and Cairo (Cairo anachronistic for 682 CE); low, note records dispute.
- person/zayd-ibn-amr: died_in taif — one account only; low.
- person/zayd-ibn-haritha: buried_in mutah; wahshi-ibn-harb lived_in/died_in
  homs; several buried_in place/al-baqi — all tradition reports, medium/low.
- person/uqba-ibn-abi-muayt: pre-existing `died_in place/badr` left unchanged;
  sources actually place the execution at al-Safra on the return march —
  flagged for review rather than silently corrected.

## Unresolved stubs (left in data/_stubs.yaml)

- person/salama-ibn-salama — identity/attestation too thin for a sourced entity.
- person/salma-al-dili — appears only incidentally in the al-Watir narrative.
- person/sayfi-ibn-abi-rifaa — Badr casualty lists uncertain.
- person/uday-ibn-abi-al-zaghba — Juhayna affiliations uncertain.

## Validation

- `npm run validate`: validated 6807 entities, 313 prose files: 0 errors,
  83 warnings (all warnings pre-existing prose-file headings, unrelated).
- `npm run graph`: 6976 nodes (6807 entities, 169 stubs), 15822 edges.
