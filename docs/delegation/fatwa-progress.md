# Fatwa lane — progress

Lane: `fatwa` (`docs/agents/lanes.md`; plan `docs/plan/25-fatwa-explorer.md`).

## Batches

- `fatwa-websites-33` (16 Nov 2026, Devin / SWE-2 Medium): 3 new IIFA resolution records —
  `work/fatwa-iifa-267-eating-insects`, `work/fatwa-iifa-263-stunning-before-slaughter`,
  `work/fatwa-iifa-259-loan-increase-third-party-letter-of-guarantee`.
  All three were read on iifa-aifi.org (URLs on the records); each deferred the question for further study,
  and the records say so plainly. Source: `source/iifa` (pointer-only, as on the earlier IIFA records).
  Same batch, later in the run: `work/fatwa-iifa-258-artificial-intelligence`,
  `work/fatwa-iifa-257-istishab`, `work/fatwa-iifa-256-childhood-care` (substantive resolutions,
  read on iifa-aifi.org).
  Then `work/fatwa-iifa-239-education-of-males-and-females`,
  `work/fatwa-iifa-243-prayer-behind-phone-radio-television`,
  `work/fatwa-iifa-240-covid-worship-family-crimes`,
  `work/fatwa-iifa-241-covid-contracts-financial-obligations`,
  `work/fatwa-iifa-242-non-arabic-recitation-in-prayer`,
  `work/fatwa-iifa-244-social-media-rulings` (25th session, Jeddah 1444/2023; read on iifa-aifi.org).
  Batch total: 12 records. YAML self-check passed for all 18 `fatwa-iifa-*` files (id/kind/lang/sources/provenance).
  Then `work/fatwa-iifa-245-foundlings-unknown-lineage`,
  `work/fatwa-iifa-246-street-children-child-labour`,
  `work/fatwa-iifa-247-maqasid-financial-transactions`,
  `work/fatwa-iifa-248-debt-rollover-hybrid-sukuk`,
  `work/fatwa-iifa-249-modern-mental-illness-capacity`,
  `work/fatwa-iifa-250-abortion-after-rape`,
  `work/fatwa-iifa-251-sex-change`,
  `work/fatwa-iifa-252-islamic-social-finance-humanitarian`,
  `work/fatwa-iifa-253-bequests-against-poverty` (25th session 25/7–25/15; read on iifa-aifi.org).
  249, 250 and 253 defer the question for further study; the records say so plainly.
  Batch total so far: 21 new records (27 `fatwa-iifa-*` files in data/work).
  Index page 4 (24th session, Dubai 1441/2019) complete:
  `work/fatwa-iifa-254-ijara-ending-in-ownership`,
  `work/fatwa-iifa-255-letter-of-guarantee-documentary-credit`,
  `work/fatwa-iifa-230-smart-contracts`,
  `work/fatwa-iifa-231-inflation-currency-value`,
  `work/fatwa-iifa-232-fidic-contracts`,
  `work/fatwa-iifa-233-tolerance-in-islam`,
  `work/fatwa-iifa-234-food-water-security`,
  `work/fatwa-iifa-235-human-genome-bioengineering`,
  `work/fatwa-iifa-236-religious-education-peace`.
  254, 255 and 230 defer the ruling pending study; the records say so plainly.
  Batch total: 30 new records, 36 `fatwa-iifa-*` files in data/work, all YAML-validated.
  Index page 5 (23rd session, Medina 1440/2018 + one 24th) complete:
  `work/fatwa-iifa-237-electronic-currencies`,
  `work/fatwa-iifa-238-hedging-islamic-financial-institutions`,
  `work/fatwa-iifa-229-dignified-coexistence-declaration`,
  `work/fatwa-iifa-228-sukuk-committee-proposals`,
  `work/fatwa-iifa-227-marriage-contract-spouses-property`,
  `work/fatwa-iifa-226-predominance-subordination-financial-transactions`,
  `work/fatwa-iifa-225-halal-smiic-queries`,
  `work/fatwa-iifa-224-hedging-controls-rulings`,
  `work/fatwa-iifa-223-physician-liability-medical-errors` (marked a draft resolution on the source page).
  Batch total: 39 new records, 45 `fatwa-iifa-*` files, all YAML-validated.
  Index page 6 (rest of 23rd session + 22nd session, Kuwait 1436/2015) complete:
  `work/fatwa-iifa-222-bank-perks-current-account`,
  `work/fatwa-iifa-221-measures-against-extremism`,
  `work/fatwa-iifa-220-female-circumcision`,
  `work/fatwa-iifa-219-fasting-nullifiers-medicine`,
  `work/fatwa-iifa-218-insolvency-bankruptcy`,
  `work/fatwa-iifa-217-marriage-of-minors`,
  `work/fatwa-iifa-205-shura-democracy`,
  `work/fatwa-iifa-206-smiic-questions`,
  `work/fatwa-iifa-207-jihad-al-talab-wal-daf`.
  206 is a referral back to the secretariat (recorded as such); 223 on page 5 was a draft resolution.
  Batch total: 48 new records, 54 `fatwa-iifa-*` files, all YAML-validated, no typed honorifics.
  Index page 7 (rest of 22nd session, Kuwait 1436/2015) complete:
  `work/fatwa-iifa-208-takfir-of-a-muslim`,
  `work/fatwa-iifa-209-non-muslim-citizens`,
  `work/fatwa-iifa-210-istihala-istihlak-additives`,
  `work/fatwa-iifa-211-women-public-offices`,
  `work/fatwa-iifa-212-bank-guarantee-investment-losses`,
  `work/fatwa-iifa-213-rights-of-disabled`,
  `work/fatwa-iifa-214-predominance-subordination-referral` (referral; continued by 226 (23/10)),
  `work/fatwa-iifa-215-cooperative-insurance-issues`,
  `work/fatwa-iifa-216-visiting-jerusalem`.
  Validation pass over all 63 `fatwa-iifa-*` files: YAML parses, required fields, trilingual
  summaries, all relation targets and sources resolve, no typed honorifics. Bad targets fixed:
  daman→kharaj-bil-daman, talaq-fiqh→talaq, tadakhkhum→al-tadakhkhum, istisna→muamalat,
  mudaraba→qirad, ziyarah/masjid-al-aqsa→ziyarat-al-qubur/place-al-aqsa-mosque,
  rukh-sa→rukhsa-usul.
  Batch total: 57 new records, 63 `fatwa-iifa-*` files.

## Batch 6 — index page 8 (21st session, Riyadh, 15–19 Muharram 1435 / 18–22 Nov 2013)

Source index: `https://iifa-aifi.org/ar/القرارات/page/8` — all 9 resolutions on the page recorded (run `fatwa-websites-33`):

- `fatwa-iifa-195-hedging-deferral` — 195 (21/1) hedging in financial transactions: **deferral** for further research, incl. sharia alternatives to conventional hedges (later taken up in 224 and 238) — ar/2382.
- `fatwa-iifa-196-islamic-sukuk-continued` — 196 (21/2) completing Islamic sukuk: deferral/instalment/advance of rent in liability leases, trading of sukuk before specifying the leased object, mixed-asset issuance under the predominance/subordination rules (predominance & subordination criteria themselves deferred — completed in 214 and 226) — ar/2385.
- `fatwa-iifa-197-driver-criminal-liability` — 197 (21/3) criminal liability of drivers for speeding and recklessness: traffic rules binding, reckless acts prohibited and compensated, ta'zir for the ruler — ar/2388.
- `fatwa-iifa-198-istihala-food-medicine` — 198 (21/4) istihala, istihlak and additives in food and medicine: complete chemical transformation renders impure/forbidden animal-derived additives lawful (blood plasma lawful; blood products without istihala forbidden); istihlak deferred — ar/2392.
- `fatwa-iifa-199-depicting-prophets-companions` — 199 (21/5) depicting prophets and Companions in artworks: **deferral** — ar/2394.
- `fatwa-iifa-200-cooperative-insurance-foundations` — 200 (21/6) cooperative insurance foundations: cooperative vs commercial insurance, 12 differences, 21 governing articles (fund management, wakala/mudaraba, surplus, deficit & qard hasan, reinsurance, sharia supervision, liquidation, subrogation) — ar/2396.
- `fatwa-iifa-201-slaughter-after-electric-stunning` — 201 (21/7) slaughter after electric-shock stunning: reaffirms resolution 95 (10/3), committee for field visits to meat-exporting countries, SMIIC certificate credibility — ar/2410.
- `fatwa-iifa-202-dialogue-among-schools` — 202 (21/8) dialogue among followers of the Islamic schools: definition, courtesies, foundations (agreed reference, accord/dissent boundary, ijtihad questions as the field), 2005 Mecca summit plan adopted; recommendations incl. inviolability of Muslims' blood and no organised cross-school proselytising — ar/2412.
- `fatwa-iifa-203-genetics-human-genome` — 203 (21/9) genetics, genetic engineering and the human genome: genome reading controls, somatic vs germline gene therapy, genetic engineering in humans vs plants/animals, genetic counselling, screening rulings (pre-marital, pre-implantation, prenatal, neonatal) — ar/2416.

Validation after batch: **72 IIFA files, 0 issues** (YAML parse, class/kind, trilingual label+summary, source/iifa, publisher stub, provenance block, about-targets exist, no typed honorifics).

## Batch 7 — 20th session completed (Oran, 26 Shawwal–2 Dhu al-Qada 1433 / 13–18 Sep 2012) + resolution 204

Source: sessions archive `https://iifa-aifi.org/ar/دورات-المجمع` (the public paginated index 404s at page 9). Run `fatwa-websites-33`. With 186–188 written earlier, the full 20th session (186–194) is now covered, plus the last unrecorded 21st-session item:

- `fatwa-iifa-189-maintenance-contracts` — 189 (20/4) maintenance contracts: definition, types (attached/estimated), rulings incl. penalty clauses, warranty overlap — ar/~2345.
- `fatwa-iifa-190-fiqh-academies-role` — 190 (20/5) the role of fiqh academies in guiding Islamic financial institutions: recommendation-style resolution — ar/~2348.
- `fatwa-iifa-191-prisoners-rights` — 191 (20/6) rights of the prisoner in Islamic jurisprudence: dignity, medical care, family contact, religious practice; recommendation-style — ar/2354.
- `fatwa-iifa-192-death-penalty` — 192 (20/7) the death penalty from the Islamic perspective: legitimacy in the three cases (qisas, hudud, ta'zir for egregious crime), strict procedural controls — ar/2358.
- `fatwa-iifa-193-genetics-deferral` — 193 (20/8) genetic engineering and the human genome: **deferral**; completed in resolution 203 (21/9) after the Jeddah medical seminar — ar/2362.
- `fatwa-iifa-194-evidence-presumptions` — 194 (20/9) proof by circumstantial evidence and indicia (new developments): qarina definition, conclusive evidence usable for financial rights and crimes except hudud/qisas, genetic fingerprint as strong evidence for lineage (several laboratories), not to negate lineage nor override li'an — ar/2364.
- `fatwa-iifa-204-infighting-deferral` — 204 (21/10) fighting between Muslims in the name of jihad: **deferral** for further research — ar/2427.

Target fixes this batch: `huqum`→`uquba` (doesn't exist), `qada`/`nasab-fiqh`→`ithbat`/`nasab`, `al-handasa-al-wirathiyya`→`la-darar`.

Validation after batch: **82 IIFA files, 0 issues** (YAML parse, class/kind, trilingual label+summary, source/iifa, publisher stub, provenance block, about-targets exist, no typed honorifics).

IIFA coverage now: resolutions 186–267 contiguous except gaps at 210–216 region filled earlier — full run 186–267 minus any items the Academy did not publish in this numbering (none observed); plus unnumbered recent items from index pages 1–2. Older sessions (19 → 1, pre-186 numbering) remain.

## Batch 8 — 19th session (Sharjah, 1–5 Jumada al-Ula 1430 / 26–30 Apr 2009) — all items

Source: sessions archive `https://iifa-aifi.org/ar/دورات-المجمع`. Run `fatwa-websites-33`. Full session covered: resolutions 175–185 plus the unnumbered session statement.

- `fatwa-iifa-175-religious-freedom` — 175 (19/1) religious freedom in Islamic law: established principle joined to responsibility; no compulsion; doctrinal diversity natural; apostasy/takfir fatwas reserved to scholars with court-supervised istitaba; publicly proclaimed apostasy treated as a punishable danger to social unity (summarised neutrally) — ar/2292.
- `fatwa-iifa-176-freedom-of-expression` — 176 (19/2) freedom of expression: protected right within controls (no injury to honour/reputation, objectivity, lawful means, etiquette of disagreement) — ar/2294.
- `fatwa-iifa-177-sharia-supervision` — 177 (19/3) sharia supervision of Islamic banks: definition, three components (supervisory board ≥3 specialists with binding decisions and GA-secured independence, internal supervision, external sharia audit) — ar/2297.
- `fatwa-iifa-178-islamic-sukuk-securitisation` — 178 (19/4) Islamic sukuk (securitisation): conventional securitisation impermissible; taskik defined; six sukuk properties; no manager undertaking to cover shortfalls; trustee liability only for breach; redemption at market not nominal; tradability per resolution 30 (4/5); no using permissibility to securities debts; contemporary applications — ar/2300.
- `fatwa-iifa-179-tawarruq` — 179 (19/5) tawarruq: classical tawarruq permissible under sale conditions; organised and reverse tawarruq impermissible as collusive riba; qard hasan recommended — ar/2302.
- `fatwa-iifa-180-family-violence` — 180 (19/6) violence within the family: definition and prohibition; the Academy's list of what it does not count as violence; graded conflict sequence (admonition → bed separation → 'non-severe beating' qualified as near-gesture and contrary to the preferable, citing that the Prophet never struck a woman → two arbiters → divorce); recommendations at family/institutional/international levels (summarised neutrally) — ar/2304.
- `fatwa-iifa-181-waqf-shares-sukuk` — 181 (19/7) waqf of shares, sukuk, intangible rights and usufructs: all valid as waqf; retention of endowed shares; substitution rules; usufruct/services/cash waqf; temporisation; cleansing suspect wealth via public-charity waqf — ar/2307.
- `fatwa-iifa-182-bot-contracts` — 182 (19/8) Build–Operate–Transfer (BOT) contracts for developing awqaf and public facilities: novel contract, permissible; further research recommended — ar/2310.
- `fatwa-iifa-183-diabetes-fasting` — 183 (19/9) diabetes and fasting (with the Islamic Organisation for Medical Sciences): diabetes types; four-category patient risk classification; fasting ruling per category — ar/2312.
- `fatwa-iifa-184-emergency-medical-consent` — 184 (19/10) consent for emergency medical procedures (completing 67 (7/5) and 172 (18/10)): emergencies defined; competent patient's consent obligatory, physician may act under necessity; incapacitated patient's guardian's refusal disregarded, consent passes to public authority — ar/2314.
- `fatwa-iifa-185-environment` — 185 (19/11) the environment from an Islamic perspective: prohibition of harmful-waste dumping and of acts upsetting ecological balance; WMD removal; waqf for the environment; Academy environment committee; legislation and criminal penalties recommended — ar/2316.
- `fatwa-iifa-session19-palestine-statement` — unnumbered statement on Palestine, Iraq, Somalia and Sudan (statement, not a resolution; summarised neutrally) — ar/2643.

Validation after batch: **94 IIFA files, 0 issues** (YAML parse, class/kind, trilingual label+summary, source/iifa, publisher stub, provenance block, about-targets exist, no typed honorifics).

IIFA coverage now: sessions 19–26 complete (resolutions 175–267 plus unnumbered items). Older sessions 1–18 remain (resolutions ~1–174).

## Batch 9 — 18th session (Putrajaya, 24–29 Jumada al-Akhira 1428 / 9–14 Jul 2007) — all items

Run `fatwa-websites-33`. Full session covered: resolutions 163–174.

- `fatwa-iifa-163-civilisational-method` — 163 (18/1) outlines of a return to the civilisational method in Islam (programmatic) — ar/2252.
- `fatwa-iifa-164-human-resource-development` — 164 (18/2) human resource development in the Islamic world — ar/2257.
- `fatwa-iifa-165-zakat-poverty` — 165 (18/3) activating zakat against poverty: ijtihad on unlisted wealth, eight-category coverage, disbursement timing, sufficiency standard — ar/2261.
- `fatwa-iifa-166-islamophobia` — 166 (18/4) Islamophobia: strategic response framework (summarised neutrally) — ar/2266.
- `fatwa-iifa-167-maqasid-istinbat` — 167 (18/5) maqasid and their role in deriving rulings: definition, ijtihad functions, human-rights frame, no suspension of texts/ijma' — ar/2268.
- `fatwa-iifa-168-age-of-puberty` — 168 (18/6) age of puberty and taklif: discernment at 7; minors' transactions tripartite; puberty by signs or completion of 15 — ar/2270.
- `fatwa-iifa-169-muslim-woman-rights` — 169 (18/7) rights and duties of the Muslim woman (recommendation-style; summarised neutrally) — ar/2273.
- `fatwa-iifa-170-timesharing` — 170 (18/8) time-sharing ownership contract: definition, full vs usufruct forms, permissibility of buying/leasing undivided shares with time-allocated use — ar/2276.
- `fatwa-iifa-171-easements` — 171 (18/9) easement rights (shurb, masil, passage, elevation): causes, baseline rule (benefits free, harms prohibited), contemporary easements (utilities), private parking — ar/2278.
- `fatwa-iifa-172-emergency-surgery-consent` — 172 (18/10) consent for urgent surgery: three no-consent emergency cases, five intervention conditions; refusals deferred — completed by 184 (19/10) — ar/2281.
- `fatwa-iifa-173-cosmetic-surgery` — 173 (18/11) cosmetic surgery: definition and 8 conditions; necessary/need-level surgery permissible (reconstruction, congenital and acquired defects, disfigurement); beautification altering sound creation impermissible — ar/2283.
- `fatwa-iifa-174-fast-nullifiers-deferral` — 174 (18/12) completing the review of fast-nullifiers (appended to 93 (10/1)): **deferral** — ar/2287.

Validation after batch: **106 IIFA files, 0 issues**.

IIFA coverage now: sessions 18–26 complete (resolutions 163–267 + unnumbered items). Sessions 1–17 remain (~1–162).

## Batch 10 — 17th session (Amman, 28 Jumada al-Ula–2 Jumada al-Akhira 1427 / 24–28 Jun 2006) — all items

Run `fatwa-websites-33`. Full session covered: resolutions 152–162 plus the unnumbered session statement.

- `fatwa-iifa-152-umma-schools` — 152 (17/1) Islam, the one umma and the creedal/juristic schools (Amman Message convergence) — ar/2200.
- `fatwa-iifa-153-ifta-conditions` — 153 (17/2) ifta: conditions and etiquettes — mufti's required sciences, etiquette, warning against unqualified ifta — ar/2203.
- `fatwa-iifa-154-extremism-terrorism` — 154 (17/3) position on excess, extremism and terrorism: all terrorist acts prohibited as hiraba offences; inciters counted; distinguished from resistance to occupation (neutrally summarised) — ar/2206.
- `fatwa-iifa-155-citizenship-minorities` — 155 (17/4) reconciling fixed principles with citizenship for Muslims outside Muslim lands: participation permitted within thawabit; civil-court litigation allowed to recover rights; sharia binding in personal status — ar/2209.
- `fatwa-iifa-156-partnership-sukuk-assets` — 156 (17/5) partnership sukuk asset composition (completing 30 (4/5), 60 (6/11), 137 (15/3)) — ar/2211.
- `fatwa-iifa-157-promise-contracts` — 157 (17/6) mutual promising and collusion in contracts: promises binding in conscience; riba-device promises prohibited; binding promises for future contracts (documentary credit) — ar/2214.
- `fatwa-iifa-158-sale-of-debt` — 158 (17/7) sale of debt: debt-for-debt cancellation expanded; contemporary debt-sale forms, hawala, discounting — ar/2216.
- `fatwa-iifa-159-women-social-role` — 159 (17/8) women and their social role (building on 114 (12/8); neutrally summarised) — ar/2218.
- `fatwa-iifa-160-state-relations-treaties` — 160 (17/9) the Islamic state's relations with other states and international covenants: peace-based relations, war as last resort, no bar to accords not conflicting with sharia — ar/2221.
- `fatwa-iifa-161-biomedical-research` — 161 (17/10) legal controls for biomedical research on humans (adopting the IOMS Cairo guidelines) — ar/2223.
- `fatwa-iifa-162-diabetes-deferral` — 162 (17/11) diabetes and fasting: **deferral**, IOMS committee commissioned — completed by 183 (19/9) — ar/2226.
- `fatwa-iifa-session17-palestine-statement` — unnumbered statement on Palestine/al-Aqsa, Iraq, Somalia (statement; neutrally summarised) — ar/2228.

Validation after batch: **118 IIFA files, 0 issues**.

IIFA coverage now: sessions 17–26 complete (resolutions 152–267 + unnumbered items). Sessions 1–16 remain (~1–151).

## Batch 11 — 16th session (Dubai, 30 Safar–5 Rabi al-Awwal 1426 / 9–14 Apr 2005) — all items

Run `fatwa-websites-33`. Full session covered: resolutions 143–151 plus two unnumbered statements.

- `fatwa-iifa-143-zakat-restricted-accounts` — 143 (16/1) zakat on restricted/investment and current accounts, insurance premiums, cash deposits, end-of-service gratuities — ar/2171.
- `fatwa-iifa-144-working-wife-disputes` — 144 (16/2) husband and employed wife: separate estates, full maintenance unless nushuz, employment controls (neutrally summarised) — ar/2174.
- `fatwa-iifa-145-aqila-diya` — 145 (16/3) the aqila and contemporary bearers of blood-money: no intentional/settlement/confession diya; Islamic insurance, unions, solidarity funds may substitute — ar/2176.
- `fatwa-iifa-146-new-reading-texts` — 146 (16/4) 'new reading' of the Qur'an and religious texts: Academy's rejection where it distorts meaning outside consensus (neutrally summarised) — ar/2178.
- `fatwa-iifa-147-international-commodities` — 147 (16/5) international commodities dealings, reaffirming the four controlled modes of 63 (7/1) — ar/2180.
- `fatwa-iifa-148-commercial-suretyship` — 148 (16/6) commercial kafala (licence lending vs partnership) distinguished from sharia suretyship; concealment prohibited — ar/2182.
- `fatwa-iifa-149-health-insurance` — 149 (16/7) health insurance: direct contracts with treatment institutions permissible under gharar-minimising controls; intermediary and cooperative forms — ar/2184.
- `fatwa-iifa-150-self-and-other` — 150 (16/8) 'us and the other': umma unity, media message, dialogue framework — ar/2188.
- `fatwa-iifa-151-muslim-minorities` — 151 (16/9) care of Muslims outside the Muslim world: abandoning 'minorities/expatriates' labels; identity-preserving integration; research centre — ar/2190.
- `fatwa-iifa-session16-jerusalem-statement` — unnumbered statement on Jerusalem and al-Aqsa (statement; neutrally summarised) — ar/2193.
- `fatwa-iifa-session16-iraq-statement` — unnumbered statement on Iraq (statement; neutrally summarised) — ar/2195.

Validation after batch: **129 IIFA files, 0 issues**.

IIFA coverage now: sessions 16–26 complete (resolutions 143–267 + unnumbered items). Sessions 1–15 remain (~1–142).


## IIFA session 15 (Muscat, March 2004) — added 10 records
- fatwa-iifa-135 (Islamic discourse, features & challenges), 136 (diminishing partnership / musharaka mutanaqisa), 137 (ijara sukuk), 138 (Islamisation of curricula — recommendation), 139 (credit cards — completing resolutions 63 (7/1) and 108 (12/2)), 140 (investing waqf assets & yields), 141 (al-masalih al-mursala), 142 (physician's liability — 8 liability cases, cites 67 (7/5) and 79 (8/10))
- fatwa-iifa-session15-palestine-statement, fatwa-iifa-session15-iraq-statement (unnumbered session items, recorded as statements, neutrally summarised)
- Source: iifa-aifi.org/ar/2144–2166.html. Validation: 139 fatwa-iifa files, 0 issues.
- Coverage now: resolutions 135–267 + unnumbered items; next: sessions 14→1 (oldest material).

## IIFA session 14 (Doha, January 2003) — added 9 records
- fatwa-iifa-127 (competition/sweepstakes cards — unlawful where card value feeds the prize, as gambling), 128 (human rights & international violence — Academy's own definition of terrorism vs jihad, recorded as its text), 129 (muqawala/contracting — istisna' vs hire-of-work, cites 65 (7/3)), 130 (modern companies — joint-stock, limited-by-shares, LLC, holding), 131 (mass-transit driver's liability — deferred on 3 questions), 132 (adhesion contracts), 133 (arrears in Islamic financial institutions — page ar/54153), 134 (globalisation & regional blocs)
- fatwa-iifa-session14-palestine-iraq-statement (unnumbered, eve of Iraq war)
- Source: iifa-aifi.org/ar/2114–54153.html. Validation: 148 fatwa-iifa files, 0 issues.
- Coverage now: resolutions 127–267 + unnumbered items.

## IIFA session 13 (Kuwait, December 2001) — added 8 records
- fatwa-iifa-119 (waqf investment — deferred; later settled in 140 (15/6)), 120 (zakat on agriculture — deduction rules), 121 (zakat on shares held for dividends — completing 28 (4/3)), 122 (diminishing partnership — deferred; later 136 (15/2)), 123 (qirad/joint mudaraba — investment accounts), 124 (health insurance — deferred; later 149 (16/7)), 125 (events in Palestine — post-9/11 text, recorded as the Academy's own), 126 (human rights in Islam — detailed charter)
- Source: iifa-aifi.org/ar/2087–2107.html. Validation: 156 fatwa-iifa files, 0 issues.
- Coverage now: resolutions 119–267 + unnumbered items.

## IIFA session 12 (Riyadh, September 2000) — added 12 records
- fatwa-iifa-107 (supply contracts & tenders — istisna' vs salam classification, cites 65 (7/3), 85 (9/2)), 108 (uncovered credit cards — cites 63 (7/1), 96 (10/4); completed by 139 (15/5)), 109 (penalty clause — lawful except on debts), 110 (hire-purchase/ijara ending in ownership + ijara sukuk — full lawful/prohibited forms), 111 (waqf investment — deferred, five named points), 112 (proof by presumptions — deferred), 113 (children's & elderly rights — cites Kuwait medico-fiqh seminar 1999), 114 (Islamic Declaration on women's role in developing the community — Tehran 1995 seminar), 115 (inflation & currency change — reaffirms 42 (5/4), permits hedging baskets), 116 (Qur'an translation standards — King Fahd Complex working paper), 117 (international Qur'an body — Qatar/Saudi/KFC coordination), 118 (Jerusalem — Academy's own text, neutrally attributed)
- Source: iifa-aifi.org/ar/2053–2081.html. Validation: 168 fatwa-iifa files, 0 issues.
- Coverage now: resolutions 107–267 + unnumbered items.

## IIFA session 11 (Manama, November 1998) — added 9 records
- fatwa-iifa-98 (Islamic unity), 99 (secularism — Academy's position), 100 (Islam vs comprehensive modernity), 101 (sale of debt & bonds — unlawful to third party; reaffirms 60 (6/11), 7/2/64), 102 (currency trading — no forward sale; reaffirms 21 (3/9), 63 (7/1), 53 (6/4)), 103 (maintenance contract — novel independent contract, ijara classification), 104 (benefiting from nawazil/fatwa literature — named classical works), 105 (heredity/genetic engineering/genome — deferred), 106 (women's-role seminar — deferred; settled by 114 (12/8))
- Source: iifa-aifi.org/ar/2024–2046.html. Validation: 177 fatwa-iifa files, 0 issues.
- Coverage now: resolutions 98–267 + unnumbered items; sessions 11–26 complete.

## 2026-11-17 — new-source harvest wave (fatwa-websites-34)

Multi-source expansion of the fatwa lane beyond IIFA.

- **AMJA (amjaonline.org, Arabic):** indexed 5,409 unique fatwas via the category DataTables endpoint across all 20 Arabic categories; background fetcher streaming full question/answer/meta (430+ records captured so far). 7 records written and validated (`fatwa-amja-*`), incl. hijra to non-Muslim lands, citizenship, mosque on mixed funds, saved-sect criteria, jahiliyya remnants, COVID-martyr question. Source `source/amja`, publisher `group/assembly-of-muslim-jurists-america` (stub).
- **FCNA (fiqhcouncil.org):** all 82 WordPress posts captured via the REST API. 12 records written (`fatwa-fcna-*`) covering life insurance, stock options, credit cards, student loans, zakat on sukuk/stocks/retirement funds, fidyah amounts, Ramadan 1447 announcement, backbiting exceptions. Source `source/fcna`, publisher `group/fiqh-council-north-america` (stub). ~50 remaining posts are fatwa-kind; book reviews/obituaries excluded.
- **Dar al-Ifta (dar-alifta.org, Egypt):** 616 fatwa links collected via `/ar/Fatwa/GetPage?pageSize=100`; fetcher has captured 190+ full records (title, question, answer, mufti, category). 8 records written (`fatwa-dar-alifta-eg-*`).
- **Saudi open data (open.data.gov.sa):** portal unreachable from this network — TCP connect to 78.93.109.61:443 hangs; CKAN API also unresponsive. Investigation pending a different route.
- **IIFA:** session 11 (Manama 1998, resolutions 98–106) harvested — 177 `fatwa-iifa-*` files total, sessions 11–26 covered.

Counts: 545 `fatwa-*` work files total; +31 new-source records this wave (19 AMJA+FCNA + 8 Dar + rest); all parse- and schema-checked, all `about` targets resolve, no typed honorifics.

## 17 Nov 2026 — Dar al-Ifta wave 5 (PR #7258 merged)
- 37 more Dar al-Ifta records across two PRs: PR #7257 (16) and PR #7258 (20 + 10 unnumbered wave included in count).
- Standing total: ~695 `fatwa-*` files; Dar al-Ifta batch now ~127 of 616 captured.
- All trilingual, `source/dar-alifta` cited, `about` targets resolve.
- Remaining: ~490 Dar, ~50 FCNA, IIFA sessions 1-10, AMJA long tail (~5,400 fetched, 11 written).

### Wave: Dar al-Ifta deep conversion (runs fatwa-websites-34)
- PR #7267 merged — 877 `fatwa-*` files on main (waves 9-13 added ~118 Dar records this stretch)
- Dar lane: converting captured JSONL oldest→newest; ~250 of 616 written; skipped two records whose answers did not capture (21823, 21750, 21734)
- Remaining: ~360 Dar, ~50 FCNA, IIFA sessions 1-10, AMJA ~5,398

## 17 Nov 2026 — IIFA oldest-first lane complete (sessions 1–10)

Sessions 1–10 (1984–1997) fully converted from the official Arabic archive — ~96 records: session 1 (Mecca 1984, resolutions 1–4 + two founding instruments), session 2 (Kuwait 1985, 12), session 3 (Amman 1986, 13), session 4 (Jeddah 1988, 13), session 5 (Kuwait 1988, 10), session 6 (Jeddah 1990, 13), session 7 (Mecca 1992, 7), session 8 (Brunei 1993, 14), session 9 (Abu Dhabi 1995, 9), session 10 (Jul 1997, 5). Deferrals recorded as deferrals with forward references; sensitive resolutions attributed neutrally to the Academy. Merged PRs #7300, #7302–#7310. Fatwa files on main: 1,280. Remaining lanes: AMJA long tail (~5,400 captured, 11 written); Saudi open data still unreachable from this network.

## AMJA long tail — waves 69–75 (continued session)
- PRs #7331–#7337 merged. Corpus now 1,456 fatwa files; AMJA lane at 187 records.
- Window covered this stretch: Aug 2008 – Feb 2009 IDs ~76981–77894 (batches 18–24), plus earlier 2009–2012 items.
- Last batch ended at captured ID 76981 (Nov 2008); next unconverted window continues from IDs below ~76980 descending, plus remaining 2009–2012 stragglers (86502, 84392, 80543, 80516, 80434, 79020, 78687 still pending).
- ~5,220 captured AMJA items remain unconverted. All records trilingual, source/amja + provenance, about-targets validated per batch.

## AMJA long tail — waves 76–79
- PRs #7340–#7343 merged. Corpus now 1,482 fatwa files; AMJA lane ~205 records.
- Window covered: Jul–Aug 2007 (IDs ~2644–21865) plus stragglers 2011–2012 (84392, 86502, 80434).
- Known duplicate AMJA ID pairs (second ID skipped): 3981=21873, 3828=21872, 21869=3636, 3553=21867, 3551=21866, 3440=21863, 3347=21862, 3309=21861, 3539=21865, 3263=21860, 21859=3262, 3194=21857, 3242=21858, 2943=21855.
- Skipped: 80543 ("previously answered" stub). Still pending: 80516, 80543 (no answer), plus everything below ID ~2644 not yet reviewed.
- ~5,200 captured AMJA items remain unconverted.

## AMJA long tail — waves 80–81
- PRs #7345–#7346 merged. Corpus now 1,497 fatwa files; AMJA lane ~219 records.
- Window covered: Jul–Dec 2006 (IDs ~1873–21855) plus stragglers 2009–2012 (80516, 84392).
- Additional dup pairs noted (second ID skipped): 21848=2085, 2190=21849, 2019=21847, 1901=21846, 1893=21845, 21844=1873, 21854=2644, 21853=2573, 21851=2194, 21850=2126.
- Skipped: 80543, 21844 (dup), plus previously logged skips. Next unconverted window: IDs below ~1873 (mid-2006 and earlier) + remaining stragglers.
- ~5,190 captured AMJA items remain unconverted.

## AMJA waves 83–88 (17 Nov 2026, continued non-stop)
- **Batch 32** (PR #7349): reasoning out rulings 21835, suitor testimony 21833, iman defined 21834, return to prayer 21831, Book-women marriage 21830, practising law 902, resisted inclination 792, darura vs mashaqqa 619 (Feb 2005–Feb 2006).
- **Batch 33** (PR #7350): why jurists differ 21826, sorcery plea vs adultery 21825, obligatory-knowledge outline 527, religious vs worldly sciences 360, unlawful relations 309 (2004–2005; AMJA collective answers).
- **Batch 34** (PR #7351): AMJA-committee guide dogs 87778 (2025), alcohol sanitizer 87745, wine as disinfectant 87742 (COVID 2020); al-Sawi 2011–12 purity set 86977, 86339, 86032, 85958, 85907, 85787, 85549.
- **Batch 35** (PR #7352): purity set 2011 — dog purity 85513, junub prayer 85472, sea water 85328, miscarriage 84578, istijmar 84295, post-menses ghusl 84269, unwashed prayers 83983, khuff doubt 83918, doubtful discharge 83917.
- **Batch 36** (PR #7353): purity/tayammum set 2010–11 — surgical emission 83805, chronic excuse 83747, tayammum-ill 83696, head-wiping 83508, tayammum-sand 83287, spousal awra 82833, kissing wudu 82559, madhy-fast 82461, madhy drops 82447, paint barrier 82348, wind incontinence 82151.
- **Batch 37** (PR #7354): menstrual/purity set 2010 — menses pause 82054, istinja number 82017, unintended touch 81929, soap-mixed water 81847, purity signs 81731, istibra 81726, post-surgery tayammum 81595, pre-ghusl intercourse 81452.
- **Skips:** 81517 (unclear-question stub); 21827=619, 603=21825, 582/395/359/275/302/255 (older dup IDs of already-written records), 85774/85652/85466/85208/84904/84594 (earlier-window dups/pending).
- **Totals:** 1,554 fatwa files on main. AMJA ≈ 260 unique records of 5,409 captured (~5,150 remain).
- **Resume:** continue scanning /tmp/amja-out.jsonl for unconverted IDs; next candidates below 81452 (May 2010) and high IDs 85513+ categories beyond طهارة.

## AMJA waves 89–90 (17 Nov 2026, continued)
- **Batch 38** (PR #7358): menses Qur'an 81415, no istinja for wind 81337, khimar wiping 81296, infant awra 81182, member touch 81056, post-ghusl fluid 80970, prostate madhy 80865, climax no intercourse 80851, wife's discharge 80837, covered limbs 80747, tayammum materials 80692.
- **Batch 39** (PR #7359): died junub 80552, Maliki incontinence 80544, waiting out excuse 80496, outer contact 80361, left-hand cleansing 80297, colitis guarding 80245, emission 80134, mustahada 80070, janaba+fasting 80012, khuff wiping 79985, incontinence states 79982.
- **Skips added:** 81517 (unclear), 81813/81739 (follow-up threads on 81782/81731 — same items).
- **Totals:** 1,576 fatwa files on main. AMJA ≈ 282 unique records of 5,409 captured (~5,125 remain).
- **Resume:** unconverted IDs below ~79982 (Aug 2009) plus high-ID categories beyond طهارة; skip/dup map above.
- **Automation:** ~/bin/fatwa-loop.sh (15-min loop of `devin -p` sessions) awaiting `devin auth login` once.

## AMJA wave 91 (17 Nov 2026)
- **Batch 40** (PR #7366): 10 records May–Sep 2009 — 79922, 79887, 79811, 79669, 79623, 79176, 79164, 79095, 79072, 78797.
- **Totals:** 1,586 fatwa files on main. AMJA ≈ 292 unique records of 5,409.
- **Resume:** unconverted IDs below ~78797 (Apr–May 2009) plus high-ID non-طهارة categories.

## AMJA wave 92 (17 Nov 2026)
- **Batch 41**: 10 records Mar–May 2009 — 78757, 78680, 78638, 78613, 78605, 78563, 78366, 78365, 78210, 78137.
- **Totals:** 1,596 fatwa files on main. AMJA ≈ 302/5,409.
- **Resume:** IDs below ~78137 (Feb–Mar 2009) plus non-purity categories.

## Wave 96–101 stretch (batches 45–50) — merged to main

- **W96 / batch 45** — 6 records (Jul–Oct 2007): IUD habit change, istibra, Qur'an tapes, knife-on-pork, illness tayammum, camel-meat ikhtilaf. Dups deduped: 3655/3284/3274/3191/3206.
- **W97 / batch 46** — 8 records (2006–2007): net Qur'an reading, urine on clothes, wind certainty, blood donation, grooming while menstruating, excuse-holder timing, istihala, tayammum stone. Dups: 21952/2987/3126/3884/3880/3124/3762/2523/2030/1571.
- **W98 / batch 47** — 8 records (2005–2006): joining prayers for incontinent, sock-wiping, hair gel, ihtilam ghusl, armless wudu, purity presumption, shower ghusl, pen ink. Dups: 1478/1461/1311/921/816/786/1064/1087/1501/1322.
- **W99 / batch 48** — 8 records: the 2020 COVID set (Eid cars/home, mosque reopening, tarawih, absentee funeral, qunut, joining) + Eid-Friday dispensation. `salat-al-idayn`→`practice/eid-al-fitr`.
- **W100 / batch 49** — 11 records (Oct 2012 prayer block): adhkar, Eid delay, seated/car prayer, prison adhan/Jumu'a, nafl intentions, mass dua, shoes, multiple Jumu'as, mat line, Fajr qunut. Skipped 21988 (stub). Resolved: al-maslaha-al-mursala, rukn-fiqh.
- **W101 / batch 50** — 10 records (Oct 2012 prisoners block + adjacent): second jama'a, prison imam, cell prayer, qasr, qibla, intent reward, cellmate rights, non-Arabic prayer, Maliki Jumu'a end, no-two-witrs. Resolved: huquq-al-insan, madhhab.
- **Resume point:** IDs below ~87276 (Aug 2012) plus remaining unscanned non-purity windows. Purity window (طهارة category) now effectively exhausted — every remaining low ID in it is a dup of an already-written higher twin.
- **Totals:** 1,677 fatwa files on main. AMJA ≈ 353 / 5,409 captured.
- ## AboutIslam wave 1 (13 December 2026, packet fatwa-aboutislam-1)
- - Nineteen index records (work/fatwa-aboutislam-*) from aboutislam.net Ask the Scholar, plus source/aboutislam and listing/aboutislam-net. Answerers: Kutty 7, Siddiqi 3 (one joint with Ibn Baz), Mustafa Umar 3, MUIS 2, Islam Q&A 1, Permanent Committee 1, Dar al-Ifta 1, Jordan Iftaa 1.
- - Held for the founder: answers by Monzer Kahf (affiliation not established from a defined source), by Kifah Mustapha and by Faysal Mawlawi (pending the founder's ruling); the marriage-by-WhatsApp answer (the question narrates a particular couple); Fiqh Council organ-donation answer skipped as already held.
- - Method: page lists from the counselling sitemaps; each chosen page opened and read; summaries give the subject only. Resume: about 3,000 Ask the Scholar URLs in the sitemaps remain unread.
- 2026-12-13 | fatwa-aboutislam-1 exclusion proposal | Answers by Monzer Kahf (zakat on salaries, inventories, land, shares and mutual funds, pensions, cryptocurrency, car insurance, affiliate marketing, stock splits, house purchase by instalments) | No defined source for his Sunni affiliation was found; held pending a source.
- 2026-12-13 | fatwa-aboutislam-1 exclusion proposal | Answer by Sheikh Faysal Mawlawi on inheritance from a non-Muslim relative | Not cleared against the content-safety rule from a defined source; held for the founder's ruling.
- 2026-12-13 | fatwa-aboutislam-1 exclusion proposal | Answers by Sheikh Kifah Mustapha (missed first tashahhud; passing before a latecomer) | No Sunni basis from a defined source, and not cleared against the content-safety rule; held for the founder.
- 2026-12-13 | fatwa-aboutislam-1 exclusion proposal | AboutIslam answer by Sheikh Ahmad Kutty on a marriage contract made by WhatsApp voice messages (family/is-marriage-contract-via-whatsapp-valid) | The question narrates a particular couple's ceremony and private plans; same ground as the telephone-marriage exclusion. Proposal held for the founder.
- 2026-12-13 | fatwa-aboutislam-1 exclusion proposal | Fiqh Council of North America answer on organ donation by Jamal Badawi and Jasser Auda | The museum already holds the Council's own organ-donation records.
- 2026-12-13 | fatwa-aboutislam-1 exclusion proposal | Answer on wiping over cloth socks | The page byline and the answerer named in the body differ.
- 2026-12-13 | fatwa-aboutislam-1 exclusion proposal | Questions turning on the asker's own circumstances (wrong qibla, marriage by telephone, a loan from a lender who died, a bank transfer in Tripoli, dental treatment, insulin for a parent) | Outside the brief: no questions about an asker's private circumstances.
- ## AboutIslam wave 2, packet fatwa-aboutislam-2 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), prayer and purity. Answerers: Kutty 6, Islam Q&A centre 4, Dar al-Ifta 3, Jordan Iftaa 2, Siddiqi 2, al-Munajjid 2, Permanent Committee 2, Ibn Baz 2, Mustafa Umar 1, al-Uthaymin 1.
- - Method: candidate slugs from the counselling sitemaps; each chosen page fetched and its question, opening and closing of the answer, byline, credit line, shown date and metadata date read; subject only in the summaries.
- ## AboutIslam wave 2, packet fatwa-aboutislam-3 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), fasting. Answerers: Kutty 12, al-Munajjid 3, Dar al-Ifta 2, Jordan Iftaa 2, Islam Q&A centre 2, Permanent Committee 1, Ibn Baz 1, al-Uthaymin 1, Siddiqi 1.
- - Method: candidate slugs from the counselling sitemaps; each chosen page fetched and its question, opening and closing of the answer, byline, credit line, shown date and metadata date read; subject only in the summaries.
- ## AboutIslam wave 2, packet fatwa-aboutislam-4 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), zakat and pilgrimage. Answerers: Kutty 11, Jordan Iftaa 2, al-Uthaymin 2, Ibn Baz 2, al-Munajjid 2, Siddiqi 1, Permanent Committee 1, Islam Q&A centre 1, al-Uthaymin with Permanent Committee 1, Mustafa Umar 1, Dar al-Ifta 1.
- - Method: candidate slugs from the counselling sitemaps; each chosen page fetched and its question, opening and closing of the answer, byline, credit line, shown date and metadata date read; subject only in the summaries.
- ## AboutIslam wave 2, packet fatwa-aboutislam-5 (13 December 2026)
- - 24 index records (work/fatwa-aboutislam-*), money, food, family and funerals. Answerers: Kutty 7, Jordan Iftaa 5, Islam Q&A centre 3, Mustafa Umar 3, Dar al-Ifta 1, al-Munajjid 2, Siddiqi 2, Ibn Baz 1.
- - Method: candidate slugs from the counselling sitemaps; each chosen page fetched and its question, opening and closing of the answer, byline, credit line, shown date and metadata date read; subject only in the summaries.
- 2026-12-13 | fatwa-aboutislam-2 exclusion proposal | Answers by Monzer Kahf met in this wave (most of the finance pages, several zakat pages) | Held from wave 1: no defined source for his Sunni affiliation.
- 2026-12-13 | fatwa-aboutislam-2 exclusion proposal | Answers by Kifah Mustapha and Faysal Mawlawi, including joint pages (for example shariah-view-insurance) | Held from wave 1 pending the founder.
- 2026-12-13 | fatwa-aboutislam-2 exclusion proposal | Pages by answerers not yet cleared for this index, among them Sayyid Sabiq, Atiyya Saqr, Jasser Auda, Wael Shehab, Muhammad Salama, Muhammad ibn Adam al-Kawthari, the European Council for Fatwa and Research, Husam al-Din Afana and others | Not needed to fill this wave; affiliation and content-safety screening not done, so no finding either way.
- 2026-12-13 | fatwa-aboutislam-2 exclusion proposal | Pages bylined only to the Ask the Scholar editor, or whose byline and the answerer named in the text differ (wiping over a headscarf, women slaughtering animals, sprinkling water on graves and others) | Answerer not clear enough for an index record.
- 2026-12-13 | fatwa-aboutislam-2 exclusion proposal | Questions turning on the asker or a relative (a brother who lost his money, a widow already on pilgrimage, a rented field, a wedding quarrel between families, pocket money from a father, a wet dream in ihram, a photo studio with intimate considerations and others) | Outside the brief: private or intimate circumstances.
- 2026-12-13 | fatwa-aboutislam-2 exclusion proposal | Jordan pages on expired food and on umrah for a sick father | The museum already holds the Department own records of the same subject (work/fatwa-aliftaa-jo-selling-spoiled-or-expired-goods, work/fatwa-aliftaa-jo-umra-on-behalf-of-a-sick-father).
- 2026-12-13 | fatwa-aboutislam-2 exclusion proposal | Dar al-Ifta pages on breaking the fast on a plane and on zakat for patients | The museum already holds close Dar al-Ifta records (work/fatwa-dar-alifta-eg-iftar-at-airport-sun-visible, work/fatwa-dar-alifta-eg-zakat-for-patients-healthcare).
- 2026-12-13 | fatwa-aboutislam-2 exclusion proposal | A page on animal-derived medicine and pages on menstruation, adoption, newborn naming and aqiqa | Attribution unclear, or about intimate matters or children.
- 2026-12-13 | fatwa-aboutislam-5 exclusion proposal | AboutIslam answer by Dar al-Ifta al-Misriyya on equal inheritance shares for men and women (inheritance/can-men-and-women-receive-equal-inheritance-shares) | Proposal held for the founder by the verifier: a contested subject on women and inheritance (plan 25 lists women and minorities as sensitive), which an index card with one answer and no perspectives block does not cover.
- ## AboutIslam wave 3, packet fatwa-aboutislam-6 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), prayer, purity and supplication. Answerers: Islam Q&A centre 7, Kutty 5, Jordan Iftaa 2, al-Uthaymin 2, al-Munajjid 2, Ibn Baz 2, Siddiqi 2, Dar al-Ifta 1, Permanent Committee 1, Mustafa Umar 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): asking-others-to-pray-for-oneself.
- ## AboutIslam wave 3, packet fatwa-aboutislam-7 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), fasting, zakat and worship. Answerers: Kutty 9, al-Munajjid 4, Islam Q&A centre 4, Mustafa Umar 3, Dar al-Ifta 3, al-Uthaymin 1, Permanent Committee 1.
- ## AboutIslam wave 3, packet fatwa-aboutislam-8 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), pilgrimage, sacrifice and food. Answerers: Kutty 9, Mustafa Umar 4, Dar al-Ifta 4, al-Uthaymin 3, al-Munajjid 2, Islam Q&A centre 1, Siddiqi 1, Jordan Iftaa 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): giving-sacrificial-meat-to-non-muslims, eating-prasad-offered-at-a-temple (added at verification).
- ## AboutIslam wave 3, packet fatwa-aboutislam-9 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), money, work and family. Answerers: Kutty 9, Jordan Iftaa 5, Dar al-Ifta 3, Islam Q&A centre 2, al-Munajjid 2, Ibn Baz 2, al-Uthaymin 1, Mustafa Umar 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): the-reward-of-freeing-slaves-after-slavery-ended, when-a-marriage-is-void, household-work-between-spouses, the-remarriage-of-widows-and-divorced-women, whether-the-face-veil-is-obligatory, a-working-wifes-share-in-household-expenses, the-report-on-womens-reason-and-religion, equal-inheritance-shares-for-men-and-women, denying-women-their-share-of-inheritance.
- 2026-12-13 | fatwa-aboutislam-6 exclusion proposal | Pages bylined only to the Ask the Scholar editor or to a date, and pages with a joint byline or a quoted answerer not cleared for this index (Atiyya Saqr, Salih al-Fawzan, Abdullah ibn Jibrin as answerer, Wael Shehab, Hatem al-Haj, Islamweb, AMJA and others) | Answerer not on the accepted list or not clear enough; no affiliation or content-safety finding was made.
- 2026-12-13 | fatwa-aboutislam-6 exclusion proposal | Questions turning on the asker or a relative (a husband and a wife's earnings for her mother, paying a mother's umrah, a father who does not pay zakat, moving a father's grave, a refunded bank transfer and others) | Outside the brief: private individuals or personal circumstances.
- 2026-12-13 | fatwa-aboutislam-6 exclusion proposal | Questions on intimate matters or about children | Outside the brief.
- 2026-12-13 | fatwa-aboutislam-6 exclusion proposal | AboutIslam page on reciting divine names a set number of times (dhikr-supplication/using-99-names-allah-certain-numbers-combinations-ok) | The answer body passes judgement on a religious group; kept out of the index.
- 2026-12-13 | fatwa-aboutislam-6 exclusion proposal | AboutIslam page on a stitched money belt in ihram (hajj/wearing-a-stitched-money-belt-during-ihram-ok) | The answer body cites a person not cleared against the content-safety rule; held for the founder.
- 2026-12-13 | fatwa-aboutislam-6 exclusion proposal | AboutIslam answer by Sheikh Ahmad Kutty on which moon sighting Muslims in the West should follow (fasting/what-moon-sighting-for-ramadan-should-muslims-in-the-west-follow) | Close to the same answerer's view already indexed (work/fatwa-aboutislam-moon-sighting-or-calculation-for-ramadan).
- ## AboutIslam, packet fatwa-aboutislam-10 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), prayer, purity, fasting and pilgrimage. Answerers: Islam Q&A centre 11, al-Munajjid 5, al-Uthaymin 3, Dar al-Ifta 2, Permanent Committee 1, Ibn Baz 1, Jordan Iftaa 1, Singapore council 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): passing-in-front-of-a-worshipper-and-in-the-sacred-mosque, breaking-the-ramadan-fast-without-an-excuse.
- - The printed answer also quotes other scholars: entering-the-toilet-with-a-phone-showing-gods-name, ablution-with-water-endowed-for-drinking, metal-rings-other-than-gold-or-silver-for-women, fasting-on-the-days-of-tashriq, combing-the-hair-while-in-ihram, good-deeds-and-restraints-in-the-first-ten-days-of-dhul-hijjah, praying-witr-in-the-form-of-the-sunset-prayer, zakat-al-fitr-in-the-name-of-the-dead, breaking-the-ramadan-fast-without-an-excuse, tasting-coffee-at-work-while-fasting, fasting-after-the-middle-of-shaban.
- ## AboutIslam, packet fatwa-aboutislam-11 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), work, trade and money. Answerers: Islam Q&A centre 8, Jordan Iftaa 8, Siddiqi 4, Dar al-Ifta 2, Singapore council 1, al-Uthaymin 1, Mustafa Umar 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): necessity-and-a-mortgage-for-a-home, serving-alcohol-in-a-non-muslim-country, taking-disputes-to-non-muslim-courts.
- ## AboutIslam, packet fatwa-aboutislam-12 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), medicine, health, the body and the environment. Answerers: Singapore council 6, Islam Q&A centre 5, Mustafa Umar 5, Jordan Iftaa 3, Dar al-Ifta 2, Permanent Committee 2, Siddiqi 1, al-Munajjid 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): withdrawing-life-support-from-the-terminally-ill, stopping-ventilation-when-the-brain-has-ceased, covid-vaccines-and-ingredients-of-animal-or-fetal-origin, medical-research-on-embryos-eggs-and-sperm, mercy-killing-and-stopping-treatment, medicines-made-from-animal-products.
- - The printed answer also quotes other scholars: smoking-cannabis-and-hashish, contouring-make-up, a-permanent-dental-implant-with-a-ceramic-crown, medicines-made-from-animal-products.
- ## AboutIslam, packet fatwa-aboutislam-13 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), belief, worship and life among others. Answerers: Siddiqi 12, Jordan Iftaa 6, Mustafa Umar 3, Islam Q&A centre 2, al-Munajjid 1, Dar al-Ifta 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): muslims-and-halloween, calling-ya-muhammad-for-help, god-as-distinct-from-creation, whether-women-are-inferior-to-men, texts-that-seem-to-liken-god-to-creation, justice-as-the-way-to-peace-and-security, whether-the-dead-hear-visitors-at-the-grave, celebrating-birthdays-and-anniversaries, moving-graves-for-public-works, christmas-customs-in-muslim-homes, using-a-weak-hadith-to-support-an-opinion, obeying-the-laws-of-a-non-muslim-country, what-counts-as-a-religious-innovation, sharing-jokes-that-mock-religion-online.
- - The printed answer also quotes other scholars: wearing-an-amulet-for-protection.
- 2026-12-13 | fatwa-aboutislam-10 exclusion proposal | AboutIslam pages answered by Abd Allah ibn Jibrin or Salih al-Fawzan (keeping up good deeds after Ramadan, sending zakat al-fitr abroad, a vow to fast three months) | Answerer not on the accepted list; no affiliation or content-safety finding was made.
- 2026-12-13 | fatwa-aboutislam-10 exclusion proposal | AboutIslam page on a hadith about seeking forgiveness in Rajab | The answer body passes judgement on a religious group; kept out of the index.
- 2026-12-13 | fatwa-aboutislam-10 exclusion proposal | AboutIslam page on delaying make-up fasts owed because of menstruation | Intimate matter; outside the brief.
- 2026-12-13 | fatwa-aboutislam-10 exclusion proposal | AboutIslam page by Jordan on nicotine patches while fasting | Repost of the issuer's answer on a subject the museum already holds from that issuer (work/fatwa-aliftaa-jo-appetite-and-nicotine-patches-while-fasting).
- 2026-12-13 | fatwa-aboutislam-11 exclusion proposal | AboutIslam page by Jordan on income from YouTube advertisements | Repost on a subject the museum already holds from that issuer (work/fatwa-aliftaa-jo-youtube-advertising-income).
- 2026-12-13 | fatwa-aboutislam-11 exclusion proposal | AboutIslam page on a charge added to a village loan (byline Monzer Kahf, text attributed to Jordan) | Byline is a person never used in this index and differs from the answerer named in the text.
- 2026-12-13 | fatwa-aboutislam-11 exclusion proposal | Pages turning on the asker or a relative (a bank transfer in Tripoli, a promotion obtained by bribe, a photo studio, hajj paid from a spouse's earnings, a sister's interest loan, selling expired food already held) | Private circumstances, earlier held pages, or already held from the original issuer.
- 2026-12-13 | fatwa-aboutislam-12 exclusion proposal | AboutIslam answer on ptosis surgery (health-science/is-ptosis-surgery-haram) | The asker is a child describing a personal condition; outside the brief.
- 2026-12-13 | fatwa-aboutislam-13 exclusion proposal | AboutIslam pages on girls wearing hijab at sports in mixed schools and on suicide under extreme pain or threat | Children or acutely personal subjects; outside the brief.
- 2026-12-13 | fatwa-aboutislam-13 exclusion proposal | AboutIslam answer on dealing with Jewish neighbours (muslim-and-non-muslim-relations/muslim-deal-jewish-neighbors) | The answer body turns to a live political conflict; proposal held for the founder.
- ## AboutIslam, packet fatwa-aboutislam-14 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), prayer and ablution. Answerers: Islam Q&A centre 3, Siddiqi 3, Dar al-Ifta 3, Kutty 3, Permanent Committee 2, al-Munajjid 2, Ibn Baz 2, Mustafa Umar 2, al-Uthaymin 2, Ibn Jibrin 2, Jordan Iftaa 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): group-supplication-after-the-obligatory-prayers, choosing-one-sura-for-the-dawn-prayer, saying-taqabbal-allah-after-prayer.
- ## AboutIslam, packet fatwa-aboutislam-15 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), pilgrimage, fasting, sacrifice and prayer. Answerers: Kutty 9, al-Munajjid 6, Ibn Baz 3, al-Uthaymin 2, Siddiqi 1, Jordan Iftaa 1, Islam Q&A centre 1, Permanent Committee 1, Dar al-Ifta 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): whether-an-umra-in-shawwal-makes-a-sacrifice-due, selling-farmland-to-pay-for-hajj, the-time-limit-for-tawaf-al-ifada, friday-prayer-in-a-workplace-prayer-room.
- ## AboutIslam, packet fatwa-aboutislam-16 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), work, family, society and daily conduct. Answerers: Kutty 14, Mustafa Umar 6, Dar al-Ifta 2, Siddiqi 1, Permanent Committee 1, Jordan Iftaa 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): video-games-in-which-players-are-killed, social-gatherings-at-a-community-centre-beside-a-mosque, reading-romantic-novels, the-sanctity-of-al-aqsa-mosque, whether-dogs-are-ritually-impure, selling-watches-including-gold-ones, three-dimensional-avatars-in-online-games, friendship-with-non-muslims, taking-part-in-thanksgiving, entering-a-church-for-a-wedding-blessing, kissing-the-hands-of-elders, ear-and-body-piercing-for-men, moving-to-another-country-for-a-better-living, wishing-harm-on-people-of-other-faiths, saying-we-belong-to-god-at-a-non-muslims-death.
- ## AboutIslam, packet fatwa-aboutislam-17 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), belief, the Qur'an, the Prophet and knowledge. Answerers: Kutty 9, al-Munajjid 5, Siddiqi 5, Islam Q&A centre 3, Jordan Iftaa 1, al-Fawzan 1, Ibn Baz and al-Uthaymin jointly 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): knowing-what-must-be-affirmed-of-god, forgetting-what-was-memorised-of-the-quran, the-five-daily-prayers-and-the-quran, the-salat-al-raghaib-of-rajab, the-meaning-of-i-become-his-hearing, belief-in-muhammad-and-being-muslim, the-sealing-of-hearts-and-accountability, whether-everyone-at-home-must-listen-to-a-quran-lesson, the-difference-between-a-prophet-and-a-messenger, the-historicity-of-khawla-bint-al-azwar, studying-philosophy-and-psychology, the-year-hajj-became-obligatory.
- 2026-12-13 | fatwa-aboutislam-14 exclusion proposal | AboutIslam pages repeating subjects already indexed (reading from a mushaf in tahajjud, praying on a chair or seated, praying in shoes, breaking off tawaf for a prayer) | Already in the index; not repeated.
- 2026-12-13 | fatwa-aboutislam-14 exclusion proposal | AboutIslam page on a school that forbids Friday prayer (prayer/school-preventing-friday-prayer-what-should-we-do) and on wiping over a headscarf (byline differs from the answerer named in the text) | A student describing personal circumstances; answerer not clear.
- 2026-12-13 | fatwa-aboutislam-15 exclusion proposal | AboutIslam page by the Islam Q&A centre on a surgeon delaying the breaking of the fast (fasting/can-doctor-delay-breaking-fast-due-surgery) | The answer body remarks on the practice of a religious group; proposal held for the founder.
- 2026-12-13 | fatwa-aboutislam-15 exclusion proposal | AboutIslam page on the ninth and tenth of Muharram with a joint byline (Siddiqi and Sayyid Sabiq) and pages answered by answerers not on the accepted list | Joint or uncleared answerer; no finding made.
- 2026-12-13 | fatwa-aboutislam-15 exclusion proposal | AboutIslam answer by Muzammil Siddiqi on the time and household share of the Eid sacrifice (hajj/what-are-the-rules-and-significance-of-udhiyah) | The answer body remarks that other communities have left the tradition; proposal held for the founder.
- 2026-12-13 | fatwa-aboutislam-16 exclusion proposal | AboutIslam answer on greeting non-Muslims (muslim-creed/greeting-non-muslims-allowed), on care of the elderly (morals-manners/how-does-islam-care-for-the-elderly), on chat rooms (morals-manners/muslims-visiting-chat-rooms-any-advice) and on settling in a non-Muslim country (muslim-affairs/living-in-a-non-muslim-country-seeking-a-better-life-permissible) | The answer body generalises about a religious group or about other societies; proposals held for the founder.
- 2026-12-13 | fatwa-aboutislam-16 exclusion proposal | Pages on intimate matters, same-sex relations, sexual temptation, or a young person's or family's own circumstances | Outside the brief: intimate matters, children and private circumstances.
- 2026-12-13 | fatwa-aboutislam-17 exclusion proposal | AboutIslam answer by Muzammil Siddiqi on baptism (muslim-creed/how-does-islam-view-baptism) | The answer body passes judgement on the doctrine of another religious group; proposal held for the founder.
- 2026-12-13 | fatwa-aboutislam-17 exclusion proposal | AboutIslam page on the difference of triple divorce and pages with a joint byline including an uncleared answerer (Sayyid Sabiq, Atiyya Saqr, ash-Shinqiti and others) | Joint byline with an answerer not cleared for this index.
- 2026-12-13 | fatwa-aboutislam-17 exclusion proposal | AboutIslam page on cooking with wine answered by Muhammad Zubayr Siddiqi (food-slaughter/can-eat-food-cooked-wine) | Not Muzammil Siddiqi; this answerer has not been cleared. No finding made.
- ## AboutIslam, packet fatwa-aboutislam-18 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), the pilgrimage, the sacrifice and prayer. Answerers: Kutty 9, Ibn Baz 4, Islam Q&A centre 4, al-Munajjid 3, al-Uthaymin 2, Siddiqi 1, Permanent Committee 1, Dar al-Ifta 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): a-mother-travelling-to-hajj-without-a-mahram, going-to-hajj-without-a-husbands-consent, travelling-to-medina-between-umra-and-hajj-in-tamattu, hajj-with-the-price-of-a-car-bought-on-interest, reciting-the-talbiya-in-unison.
- ## AboutIslam, packet fatwa-aboutislam-19 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), prayer, purity and slaughter. Answerers: Islam Q&A centre 6, Mustafa Umar 4, Siddiqi 4, Ibn Baz 3, Kutty 3, Permanent Committee 2, al-Munajjid 2, Dar al-Ifta 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): wiping-over-thin-see-through-socks, the-hour-of-answered-supplication-on-friday, attending-the-funeral-of-a-non-muslim-relative, a-visitor-of-another-faith-joining-the-prayer-line, stepping-over-seated-worshippers-on-friday, the-number-of-units-in-the-duha-prayer.
- ## AboutIslam, packet fatwa-aboutislam-20 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), worship, fasting, zakat and belief. Answerers: Kutty 14, Siddiqi 5, al-Munajjid and al-Uthaymin jointly 1, al-Uthaymin 1, Dar al-Ifta 1, Mustafa Umar 1, Ibn Baz 1, Islam Q&A centre 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): whether-jinn-can-take-control-of-a-person, god-creating-adam-in-his-image, angels-and-a-house-where-pictures-hang, marking-the-night-of-mid-shaban, repentance-after-associating-partners-with-god, using-zakat-to-settle-a-fathers-debts, a-wife-giving-zakat-to-her-husband.
- ## AboutIslam, packet fatwa-aboutislam-21 (13 December 2026)
- - 25 index records (work/fatwa-aboutislam-*), family, food, money and daily life. Answerers: Siddiqi 6, Jordan Iftaa 3, Ibn Baz 3, Islam Q&A centre 2, Permanent Committee 2, Kutty 2, al-Munajjid 2, Mustafa Umar 1, Ibn Baz and al-Uthaymin jointly 1, al-Fawzan 1, al-Uthaymin 1, Dar al-Ifta 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): swearing-an-oath-by-the-quran, keeping-figurines-and-three-dimensional-souvenirs, a-civil-divorce-and-the-religious-marriage, kissing-the-hand-and-bowing-in-greeting, a-marriage-contract-made-by-telephone, marrying-during-the-month-of-muharram, a-pigs-vein-used-in-heart-surgery, a-wifes-salary-and-household-expenses, dyeing-the-hair-black.
- 2026-12-13 | fatwa-aboutislam-18 exclusion proposal | AboutIslam pages by Muzammil Siddiqi on engaged couples meeting and on the second coming of Jesus, and by Ahmad Kutty on Jesus and incarnation | The answer body generalises about people of another faith or judges another religion's doctrine; proposal held for the founder.
- 2026-12-13 | fatwa-aboutislam-18 exclusion proposal | AboutIslam pages on kissing the Black Stone (al-Uthaymin), attending a Catholic school (Ibn Jibrin), working in the film industry (Siddiqi) and hanging dream catchers (Kutty) | The answer body speaks against a religious group or its practice; proposal held for the founder.
- 2026-12-13 | fatwa-aboutislam-18 exclusion proposal | AboutIslam page on praying in a church or synagogue (prayer/can-muslim-pray-church-synagogue) and on marrying cousins | Joint byline with an answerer not cleared for this index, or an unnamed third answer.
- 2026-12-13 | fatwa-aboutislam-18 exclusion proposal | AboutIslam page on caring for an ageing mother (family/take-care-old-mother) | Byline reads Muhammad Zubayr Siddiqi while the text names Muzammil Siddiqi; answerer not clear.
- 2026-12-13 | fatwa-aboutislam-18 exclusion proposal | Pages turning on intimate matters, abortion, contraception, sterilisation, marriage annulment for sexual defects, children, or the asker own private circumstances | Outside the brief.
- 2026-12-13 | fatwa-aboutislam-18 exclusion proposal | Pages repeating a subject already indexed (fasting after mid-Shaban, organ donation, nail polish and ablution, praying in a car, wiping over socks in summer) | Already in the index; not repeated.
- ## AboutIslam, packet fatwa-aboutislam-22 (13 December 2026)
- - 22 index records (work/fatwa-aboutislam-*), prayer and purity. Answerers: Kutty 6, Islam Q&A centre 5, al-Munajjid 3, Siddiqi 3, al-Uthaymin 2, Jordan Iftaa 2, Mustafa Umar 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): the-iqama-when-women-pray-together, a-screen-showing-the-imam-in-the-womens-prayer-room, partitions-between-men-and-women-in-the-mosque, moving-the-forefinger-in-the-tashahhud, the-standing-of-salat-al-tasbih, praying-in-a-mosque-on-wrongly-taken-land.
- - The printed answer also quotes other scholars: moving-the-forefinger-in-the-tashahhud.
- ## AboutIslam, packet fatwa-aboutislam-23 (13 December 2026)
- - 21 index records (work/fatwa-aboutislam-*), fasting, the pilgrimage, zakat and giving. Answerers: Kutty 7, Islam Q&A centre 6, Dar al-Ifta 1, Ibn Jibrin 1, Siddiqi 1, Ibn Baz 1, Mustafa Umar 1, al-Munajjid 1, al-Uthaymin 1, Jordan Iftaa 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): entrusting-zakat-al-fitr-to-a-charity-early, why-the-day-of-ashura-is-fasted, cutting-hair-and-nails-before-offering-the-sacrifice, starting-the-fast-on-moon-reports-from-other-countries, the-intention-for-fasting-ramadan, group-supplication-on-the-day-of-arafa, whether-the-prophet-fasted-the-first-nine-days-of-dhul-hijja.
- - The printed answer also quotes other scholars: the-intention-for-the-ashura-fast-formed-during-the-day, jogging-in-tawaf-and-sai-while-accompanying-a-woman, whether-a-husband-must-pay-for-his-wifes-hajj, receiving-a-blood-transfusion.
- ## AboutIslam, packet fatwa-aboutislam-24 (13 December 2026)
- - 24 index records (work/fatwa-aboutislam-*), family, dress, money and food. Answerers: Kutty 11, al-Munajjid 6, Siddiqi 3, Mustafa Umar 2, Ibn Jibrin 1, Islam Q&A centre 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): men-teaching-women-who-have-newly-embraced-islam, divorce-pronounced-under-the-effect-of-sorcery, the-procedure-of-divorce-and-three-pronouncements-at-once, a-married-daughters-duties-to-her-parents, silver-rings-and-chains-worn-by-men, women-working-as-sports-journalists, women-travelling-without-a-close-male-relative, make-up-at-a-gathering-of-women, whether-a-womans-dress-must-be-black, parents-who-object-to-a-sons-beard, divorcing-without-a-valid-reason, gemstones-in-mens-rings, growing-a-beard, a-womans-voice-and-womens-singing, women-driving, stunning-an-animal-before-slaughter.
- - The printed answer also quotes other scholars: whether-a-womans-dress-must-be-black.
- ## AboutIslam, packet fatwa-aboutislam-25 (13 December 2026)
- - 23 index records (work/fatwa-aboutislam-*), belief, knowledge and daily life. Answerers: Kutty 16, Siddiqi 4, al-Munajjid 2, Ibn Jibrin 1.
- - Contested subjects indexed with sensitivity: contested (founder rule of 13 December 2026): mixing-with-non-muslims-to-invite-them-to-islam, the-reward-of-women-in-paradise, drawing-people-and-animals, editing-photographs, following-the-easier-ruling-of-another-school, eating-shrimp-and-lobster, whether-doubting-a-hadith-takes-one-out-of-islam, understanding-hadiths-that-seem-harsh, a-pig-heart-transplanted-into-a-patient, repentance-after-deliberate-killing, professional-boxing.
- - The printed answer also quotes other scholars: holding-to-the-sunna-when-people-have-gone-astray, the-reward-of-women-in-paradise.
- 2026-12-13 | fatwa-aboutislam-22 exclusion proposal | AboutIslam pages on wiping over a headscarf (held in an earlier wave), a Tripoli bank transfer (held earlier), expired food and the Friday bath for women (subjects already held from the Jordan issuer) and breaking the fast on a plane (subject already held from Dar al-Ifta) | Held earlier or already held from the original issuer.
- 2026-12-13 | fatwa-aboutislam-22 exclusion proposal | AboutIslam pages with a joint byline or a quoted second answerer not cleared for this index (Atiyya Saqr, Rifat Fawzi, Abd al-Majid Subh, Ad-Darsh, Sayyid Sabiq, al-Hanooti, al-Sharawi, Husam al-Din Afana, Hatem al-Haj) | Answerer not on the accepted list; no affiliation or content-safety finding was made.
- 2026-12-13 | fatwa-aboutislam-22 exclusion proposal | AboutIslam pages whose answerer is AMJA, the European Council for Fatwa and Research, Abd al-Fattah Idris, Abd al-Rahman al-Barrak or Abd al-Karim al-Khudayr | Held: answerer not yet accepted for this index (gemini lines for al-Barrak and al-Khudayr).
- 2026-12-13 | fatwa-aboutislam-22 exclusion proposal | AboutIslam pages that generalise about a religious group or society (welcoming Ramadan, elderly care, chat rooms, Muslim reform, udhiya rules by Siddiqi, the duty of dawah, evaporated alcohol, respect for other religions) | The answer body generalises about a religious or ethnic group; proposal held for the founder.
- 2026-12-13 | fatwa-aboutislam-22 exclusion proposal | AboutIslam pages on martyrs bodies and on Airbnb listings | The question turns on a live political conflict; held for the founder.
- 2026-12-13 | fatwa-aboutislam-22 exclusion proposal | Pages turning on the asker own circumstances, intimate matters or children, and pages repeating a subject already indexed | Outside the brief or already held.
- ## SeekersGuidance Answers, trial packet fatwa-seekersguidance-1 (13 December 2026)
- - 20 index records (work/fatwa-seekersguidance-*) and source/seekersguidance-answers. 9 Hanafi, 11 Shafi'i. Answerers: Muhammad Carr 5, Faraz Rabbani 4, Muhammad Abu Bakr Badhib 4, Yusuf Weltch 3, Abdullah Anik Misra 1, Muhammad ibn Adam 1, Jamir Meah 1, Abdurragmaan Khan 1.
- - The site's terms of 9 June 2026 forbid derivative works without permission; the records hold facts and a brief statement of the position in words of the museum's own. docs/delegation/four-sites-harvest-proposal.md still records that SeekersGuidance answers wait for written permission: confirm before landing. Relayed by the coordinating session on 13 December 2026: the founder asked for this trial to be added in the museum's own words; no written permission from SeekersGuidance is on record.
- - Held: answerers whose Sunni affiliation is not established from a defined source in the pages read (see the packet exclusions).
- ## web-seekersguidance-books-1 (13 December 2026)
- - concept/mubtilat-al-salah: section from al-Hidaya vol. 1 pp. 508-520 (ar, en); written from the book only. Other language pages of this record are behind.
- 2026-12-13 | fatwa-seekersguidance-1 exclusion proposal | Whole packet: the written-permission condition | The approved proposal on main says SeekersGuidance answers wait for written permission. Relayed by the coordinating session on 13 December 2026: the founder asked for this trial to be added in the museum's own words; no written permission from SeekersGuidance is on record.
- 2026-12-13 | fatwa-seekersguidance-1 exclusion proposal | Answers by Shazia Ahmad, Salman Younas, Tabraze Azam, Faraz A. Khan, Ilyas Patel, Shuaib Ally, Irshaad Sedick, Arsalan Haque, Bassem Itani, Mohammad Fayez Awad, Omar Qureshi, Abdul-Rahim Reasat and Waseem Hussain | Held: no defined source read that states a school or Sunni formation clearly enough (Shazia Ahmad's museum record says unknown).
- 2026-12-13 | fatwa-seekersguidance-1 exclusion proposal | Video-only answers (for example the recent Faraz Rabbani video answers) | No written position to report; videos not opened.
- 2026-12-13 | fatwa-seekersguidance-1 exclusion proposal | Questions that turn on the asker's own transaction or means (gold bracelet exchange, zakat on a dower paid in instalments, zakat on money set aside to buy a business, interest income of a particular firm) | Private circumstances.
