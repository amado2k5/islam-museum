# Person–place enrichment, lane B (graph positions 101–200)

Run in worktree `.claude/worktrees/devin-person-geo-b`. Scope: compiled graph `person` IDs, alphabetical positions 101–200 (100 persons), processed in four batches of 25. `npm run validate` was run after each batch; each batch ended at 0 errors. Final `npm run validate`: **0 errors** (6819 entities, 312 prose files; ~101 warnings, all pre-existing prose/completeness warnings). Final `npm run graph`: 6975 nodes, 15938 edges.

Nothing was committed; everything added or modified stays `status.review: draft` with `generated_by` noting "Devin person-place enrichment".

## Ranges

- 101–125: asma-bint-abi-bakr … hamza
- 126–150: harb-ibn-umayya … jaria-banu-muammal
- 151–175: jubayr-ibn-mutim … muawwidh-ibn-afra
- 176–200: muhammad … saad-ibn-al-numan

## New person entities (38; stub entries removed from `data/_stubs.yaml` / `data/_stubs.d/devin-people.yaml`)

attab-ibn-usayd, awf-ibn-al-harith, baqum, bisbas-ibn-amr, damdam-ibn-amr, dhuayb-al-dili, fatima-bint-asad, fayruz-al-daylami, hakim-ibn-hizam, hashim-ibn-abd-manaf, hisham-ibn-al-mughira, huyayy-ibn-akhtab, ibn-amir-al-hadrami, ibn-hisham, ibn-ishaq, ibn-rushd, ibn-umm-maktum, jabir-ibn-abdullah-ibn-riab, jaria-banu-muammal, jubayr-ibn-mutim, khuwaylid-ibn-asad, kulthum-al-dili, malik-ibn-nuwayra, mansur-ibn-ikrima, marthad-ibn-abi-marthad, muawiya-ibn-abi-sufyan, munabbih-ibn-al-hajjaj, muqatil-ibn-sulayman, nuaym-ibn-abdullah, nubayh-ibn-al-hajjaj, qays-ibn-abi-sasaa, qudama-ibn-mazun, quss-ibn-saida, qutba-ibn-amir, rafi-ibn-malik, rafi-mawla-khuzaa, ruqayya-bint-muhammad, saad-ibn-al-numan.

## Existing person files enriched with place relations (~60)

born_in/died_in/buried_in/lived_in/traveled_to/ruler_of/ruled_over added per evidence. Notable: bilal (Damascus/Medina debate flagged), hasan (brief caliphate in Kufa), heraclius (Constantinople via `place/istanbul`, Jerusalem), husayn (lived_in Medina, traveled_to Karbala), ibn-sina (Hamadan, Rayy), jafar (lived_in Aksum), muhammad (Mecca/Medina residency, Ta'if and Busra journeys), qudama (Bahrayn governorship, Abyssinia), saad-ibn-abi-waqqas (burial at al-Baqi'), the six Aqaba men and the Badr martyrs (Medina ↔ Badr/Mecca/Arafa/al-Raji').

## Duplicates merged

- `person/muthim-ibn-adi` and `person/mutim-ibn-adi` were the same man (Mut'im ibn Adi). `person/mutim-ibn-adi` kept as canonical (richer file); `person/muthim-ibn-adi` deleted and added as `aliases: [person/muthim-ibn-adi]`; event references in `event/boycott-of-banu-hashim` and `event/journey-to-taif` repointed; muthim's Arabic prose folded into `content/ar/person/mutim-ibn-adi.md`.
- `person/habbab-ibn-al-aratt` stub removed; added as alias of the existing `person/khabbab-ibn-al-aratt` file.

## New places (18)

New (not previously stubbed): arafa, bilad-banu-sad (was a stub), busra (stub→real), gaza, nakhla, najran, fustat, bahrayn, balkh, al-raji, ctesiphon.
Upgraded stubs: karbala, qadisiyya, yarmuk, homs, amwas, yemen, yamama (stub lines removed).
All carry `status.review: draft`, `provenance.layer: own-research`, Arabic label+summary, regions, coordinates with `coordinate_precision`/`coordinate_note` (approx where the site is not precisely fixed, e.g. nakhla, al-raji, yamama, bahrayn).

## New sources (2)

- `source/ibn-khallikan-wafayat` — Ibn Khallikan's biographical dictionary; cited for Ibn Ishaq, Ibn Hisham, Muqatil ibn Sulayman.
- `source/fakhry-2001` — Fakhry's *Averroes: His Life, Works and Influence*; cited for Ibn Rushd (with existing `hodgson-1974` as second source on his death date).

## Uncertain claims (flagged with `confidence`/`status`/`note`)

- bilal death place: Damascus vs Medina (confidence medium; a second, traditional tomb attribution is flagged low).
- ikrima death: Yarmuk vs Ajnadayn (pre-existing note kept).
- khalid death: Homs vs Medina (pre-existing debate preserved; homs residency added).
- fartana as the killed singer vs Sara (medium).
- hind died_in Medina (low), hisham-ibn-amr died_in Medina (low).
- qudama death place Medina (medium; year 36 AH vs 56 noted).
- fayruz death circumstances/date (debated).
- muqatil birth in Balkh, Baghdad residence, and 150 AH death are single-sourced (ibn-khallikan) — flagged medium.
- rafi-ibn-malik death at al-Raji' — reported, but the party's name lists vary (medium).
- ibn-hisham birth at Basra and death at al-Fustat, and the 213 vs 218 AH year (medium/debated).
- awf-ibn-al-harith at the Aqaba pledges — authorities differ (medium).
- hubayb… (see unresolved).
- ayman-ibn-ubayd birth in Abyssinia (medium).
- Approximate coordinates flagged `approx` on nakhla, al-raji, yamama, bahrayn, bilad-banu-sad, yarmuk, yemen.

## Unresolved stubs (left in stub lists)

- `person/hubayb-ibn-abdullah-al-alam` — Hudhali poet known only through verse fragments on the conquest; no verifiable place facts beyond general Hudhayl territory around Mecca. Insufficient for a sourced entity.
- `person/munabbih` — ambiguous identity (distinct stub from munabbih-ibn-al-hajjaj, which was written; likely a separate figure in the Ibn Hisham batch, but the reference could not be pinned to a person with place evidence). Left stubbed.

## Validation

- After batch 1 (101–125): 0 errors, 88 warnings.
- After batch 2 (126–150): 0 errors, 94 warnings.
- After batch 3 (151–175): 0 errors, 98 warnings.
- Final (batch 4, 176–200): `validated 6819 entities, 312 prose files: 0 errors, 101 warnings` — warnings are prose/completeness notices (no Arabic prose yet for new draft entities, which is expected at `completeness` ≥ 1–2 and warns only at ≥ 2).
- `npm run graph`: 6975 nodes (6819 entities, 156 stubs — down from 204), 15938 edges.
