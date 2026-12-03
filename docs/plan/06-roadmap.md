# 06 · Roadmap and seed content

> **The governing goal — in the museum's three languages** (Founder's Charter, Article 0,
> 8 November 2026; the founder's direction of the same day is that the goal, vision and
> strategy be written in Arabic, English and Urdu):
>
> **English.** Islam — with all its contents, its figures, its events, its places, everything
> about it — available to everyone, in an easy, simplified form readable by the old and the
> young, by Arab and non-Arab, by Muslim and non-Muslim; and anyone free to reshape the
> information and the knowledge graph in any way, in any form, in any application that suits
> their own users — above all schools, universities and study circles. Knowledge that once
> demanded many books and a lifetime is now nearly unreachable for the new generations; the
> knowledge graph is the bridge: a revival of the religious sciences for this age and the
> future. This roadmap is the working strategy in service of that goal.
>
> **العربية.** الإسلام بكل محتوياته وشخصياته وأحداثه وأماكنه وكل شيء عنه متاحًا للجميع،
> في صورة سهلة مبسّطة يقرؤها الكبير والصغير والعربي وغير العربي والمسلم وغير المسلم؛ وأن
> يقدر أي أحد أن يشكّل المعلومات والرسم المعرفي بأي طريقة وفي أي شكل وفي أي تطبيق يناسب
> مستخدميه — وبالذات المدارس والجامعة وحلقات العلم. فثمة معلومات ما كانت تُنال إلا بقراءة
> كتب كثيرة وبذل وقت ومجهود كبيرين، وقد صار ذلك شبه مستحيل على الأجيال الجديدة؛ فالرسم
> المعرفي هو الكوبري: إحياء لعلوم الدين لهذا العصر وللمستقبل. وهذه الخطة هي استراتيجية
> العمل في خدمة هذا الهدف.
>
> **اردو.** اسلام — اپنے تمام محتوا، اپنی شخصیات، اپنے واقعات، اپنے مقامات، غرض اس کے بارے
> میں ہر چیز کے ساتھ — ہر ایک کے لیے دستیاب ہو، آسان اور سادہ صورت میں، جو بڑا اور چھوٹا،
> عرب اور غیر عرب، مسلم اور غیر مسلم پڑھ سکے؛ اور ہر کوئی معلومات اور نالج گراف کو کسی بھی
> صورت، کسی بھی شکل اور کسی بھی ایپلیکیشن میں ڈھال سکے جو اس کے اپنے صارفین کے لیے موزوں
> ہو — سب سے بڑھ کر اسکول، جامعات اور حلقاتِ علم۔ وہ علم جو کبھی بہت سی کتابیں اور عمر بھر
> کی محنت مانگتا تھا، نئی نسلوں کے لیے اب تقریباً ناقابلِ رسائی ہے؛ نالج گراف ہی وہ پل ہے:
> اس عہد اور مستقبل کے لیے علومِ دین کا احیاء۔ یہ روڈ میپ اسی مقصد کی خدمت میں عملی
> حکمتِ عملی ہے۔
>
> The full Charter stands in Arabic, English and Urdu (`00-founders-charter-ar.md`,
> `00-founders-charter.md`, `00-founders-charter-ur.md`); a full Urdu rendering of this
> roadmap is the recorded next step.

## What comes next (living — updated 2026-11-03)

The phases below are the founding plan, kept for the record. The museum's maintained
"what comes next" is the changelog's coming-next section (`/{lang}/changelog/`, rendered
from `CANARY.md`); this list mirrors it so the plan docs answer the same question:

- **Festival theme pages** (founder's request, 30 Nov 2026): the Festivities and Themes Browser is live with its first theme (the International Day of Solidarity with the Palestinian People, kuffiyeh); next come themes and pages for Ramadan, Eid al-Fitr, Eid al-Adha, the Prophet's Mawlid, Ashura and other occasions, each switched on for a few days around its date (`docs/site/festivities.md`).
- **The Sacred Places Browser** (plan 49, requested 11 Nov 2026): «متصفح الأماكن المقدسة والهامة وذات القيمة في الإسلام» — every place of sanctity, importance and value in Islam at `/[lang]/places/` with subject pages and `/api/v1/places.json`; `place`/`building` members via `places-browser` tags ∪ `mentioned_in` edges so future harvested books enter automatically; next is the `mentions` edge enrichment waves, full trilingual prose for every member, and a human read of the draft records.
- **The Ghayb Browser** (plan 33, requested in chat 9 Nov 2026): «متصفح ما وراء الطبيعة» — the unseen topics (jinn and angels, the soul, divine time measures, the Ascent, the greatest creations, the barzakh, the signs of the Hour) as tagged records over the one graph at `/[lang]/ghayb/` with `/api/v1/ghayb.json`; next is a human read of the draft records and curated section prose.
- **The Dream Browser** (plan 35, requested 10 Nov 2026): «متصفح الأحلام» — every dream mentioned and written in the Qur'an, the Sunnah, the seerah and every harvested book at `/[lang]/dreams/` with `/api/v1/dreams.json`; passages are detected at build time so future harvested books enter automatically; next is the seerah section as seerah passages are harvested and a human read of the draft records.
- **The Sayyi'at Browser** (plan 44, requested 11 Nov 2026): «متصفح السيئات» — every mention of the sayyi'at and the sins theme in the Qur'an, the Sunnah, the seerah, Companion and Tabi'i reports and every harvested book at `/[lang]/sayyiat/` with `/api/v1/sayyiat.json`; passages are detected at build time by a guarded lexicon so future harvested books enter automatically; next is the seerah section as sira-genre passages are harvested, targeted books (Riyad al-Salihin, Targhib wa Tarhib, Mishkat, Bulugh al-Maram), and a human read of the draft records.
- **The Hudud Allah and Kaba'ir Browser** (plan 52, requested 11 Nov 2026): «متصفح حدود الله والكبائر» — every mention of the limits of God, the fixed penalties (stoning, flogging, the amputated hand, ta'zir and their crimes) and the major sins in the Qur'an, the Sunnah, the seerah, Companion and Tabi'i reports and every harvested book at `/[lang]/hudud/` with `/api/v1/hudud.json`; passages are detected at build time by a guarded lexicon so future harvested books enter automatically; next is the seerah section as sira-genre passages are harvested, the fiqh chapters of harvested books, and a human read of the draft records.
- **The Halal and Haram Browser** (plan 58, requested 14 Nov 2026): «متصفح الحلال والحرام» — every mention of the lawful and the unlawful in the Qur'an, the Sunnah, the seerah, Companion and Tabi'i reports and every harvested book at `/[lang]/halal/` with `/api/v1/halal.json`; passages are detected at build time by a guarded lexicon so future harvested books enter automatically; 1,871 items — 57 Qur'an ayahs, 1,132 Sunnah reports, 132 seerah excerpts, 519 excerpts from other books and 31 curated records; next is a human read of the draft records, higher OCR caps, and the fiqh and tafsir books left out of the first harvest.
- **The Du'a Browser** (plan 43, requested 11 Nov 2026): «متصفح الأدعية» — every supplication mentioned or written in the Qur'an, the Sunnah, the seerah, Companion and Tabi'i reports and every harvested book at `/[lang]/dua/` with `/api/v1/duas.json`; passages are detected at build time by a guarded lexicon so future harvested books enter automatically; next is the seerah and books sections as those corpora are harvested, supplication-themed books (al-Adhkar and the like), and a human read of the draft records.
- **The Islamic Economy Browser** (plan 47, requested 11 Nov 2026): «متصفح العملات والصكوك والوقف الإسلامي» — everything mentioned about money and Islamic economics, deeds/instruments/covenants, and endowments across the Qur'an, the Sunnah, the seerah, Companion and Tabi'i reports and every harvested book at `/[lang]/islamic-economy/` with `/api/v1/islamic-economy.json`; passages are detected at build time by a gated lexicon so future harvested books enter automatically, with money/sukuk/waqf topic chips over five corpus sections; next is the seerah and books sections as those corpora are harvested, economics and fiqh-book passages, and a human read of the tagged records.
- **The Trade Browser** (plan 63, requested 16 Nov 2026): «متصفح قافلة الشتاء والصيف وطريق الحرير وتجارة المسلمين» — everything mentioned about the Quraysh winter and summer caravans, the Silk Road and Muslim trade across the Qur'an, the Sunnah, the seerah, Companion and Tabi'i reports and every harvested book at `/[lang]/trade/` with `/api/v1/trade.json`; passages are detected at build time by a gated lexicon so future harvested books enter automatically, with caravans/silk-road/trade topic chips over five corpus sections and the «الطرق الثلاثة» schematic-roads signature view; next is the seerah and books sections as those corpora are harvested and a human read of the tagged records.
- **The Hasanat Browser** (plan 45, requested 11 Nov 2026): «متصفح الحسنات» — every mention of the good deeds (الحسنات) in the Qur'an, the Sunnah, the seerah, Companion and Tabi'i reports and every harvested book at `/[lang]/hasanat/` with `/api/v1/hasanats.json`; passages are detected at build time by a guarded lexicon so future harvested books enter automatically; next is the seerah section as seerah passages are harvested, good-deeds-themed books (Riyad al-Salihin chapters, Ibn Rajab's commentary, al-Ghazali's Ihya'), and a human read of the draft records.
- **The Hasanat and Sayyi'at Ledger, Calculator and Counter** (plan 50, requested 11 Nov 2026): «قائمة وآلة حاسبة وعدّاد الحسنات والسيئات» at `/[lang]/hisab/` with `/api/v1/hisab.json` — phase 1 built (detector, 538 harvested reports, 24 calculator rows, counter); next: the human read, row-level prose, and Companion and Tabi'i reports from the books of merits and renunciation as they are harvested.
- **The Mukatabat Browser** (plan 46, requested 18 Nov 2026): «متصفح المكاتبات» — every mention of correspondence in the Qur'an, the Sunnah, the seerah, Companion and Tabi'i reports and every harvested book at `/[lang]/mukatabat/` with `/api/v1/mukatabat.json`; the letters the Prophet, kings and caliphs sent and the letters, replies and reports received; passages are detected at build time by a guarded detector so future harvested books enter automatically; next is the seerah section as seerah passages are harvested, correspondence-themed books (Rasa'il collections, diwan al-insha' manuals, Subh al-Asha' chancery chapters), and a human read of the draft records.
- **The Four Madhhabs Browser** (plan 39, requested 10 Nov 2026): «متصفح المذاهب الأربعة» — the four imams and schools, other schools, the salaf forebears, the books, the concepts and every mention of the madhhabs in the Sunni corpus at `/[lang]/madhahib/` with `/api/v1/madhahib.json`; membership is tag- and `mentions`-edge-driven so future harvested books enter automatically; next is the tabi'in quote/story waves and a human read of the draft records.
- **The Signs of the Hour Browser** (plan 42, requested 11 Nov 2026): «متصفح علامات الساعة» — every mention of the signs of the Hour and all eschatology in the Qur'an, Sunnah, seerah and every harvested book at `/[lang]/signs/` with `/api/v1/eschatology.json`; passages are detected at build time by a guarded lexicon so future harvested books enter automatically; next is the hadith-api fitan/hereafter import wave, the seerah section as seerah passages are harvested, and a human read of the draft records.
- **The Magic and Magicians Browser** (plan 38): «متصفح السحر والسحرة» — every mention of magic and the magicians in the Qur'an, Sunnah, seerah and every harvested book at `/[lang]/magic/` with `/api/v1/magic.json`; passages are detected at build time by a guarded lexicon so future harvested books enter automatically; next is the seerah section as seerah passages are harvested, deeper Companion/Tabi'in anecdote mining, and a human read of the draft records.
- **The Cosmos Browser** (plan 59): «متصفح الكائنات الفضائية والأمم السابقة لبني البشر وأسرار الكون» at `/[lang]/cosmos/` with `/api/v1/cosmos.json`; next is the seerah section as seerah passages are harvested and more hadith as the Hadith Library lands.
- **The Rulings Browser** (plan 73, requested 20 Nov 2026): «متصفح الفروض والواجبات والطاعات والمستحبات والمكروهات والمحرمات وصغائر الذنوب» at `/[lang]/ahkam/` with `/api/v1/ahkam.json`; ten themes on the scale of the five rulings, Qur'an verses by a reviewed table and other passages by a guarded lexicon at build time, so future harvested books enter automatically; next is a person's read of the translations and OCR excerpts, al-Waraqat, Rawdat al-Nazir and al-Amidi's al-Ihkam when acquired, and a perspectives block on fard and wajib.
- **The Pillars and Branches of Faith Browser** (plan 61, requested 16 Nov 2026): «متصفح أركان الإسلام وأركان الإيمان وشعب الإيمان وخصال المؤمن» at `/[lang]/arkan/` with `/api/v1/arkan.json`; Qur'an verses by a reviewed table and other passages by a guarded lexicon at build time, so future harvested books enter automatically; next is a person's read of the translations and OCR excerpts, al-Halimi's Minhaj and volume 1 of al-Bayhaqi's Shu'ab al-Iman when acquired, and a record per branch where the sources allow.
- **The Qur'an Readings, Orthography, Scripts and Dotting Browser** (plan 60, requested 15 Nov 2026): «متصفح قراءات القرآن والرسم الإملائي والخطوط والتنقيط» at `/[lang]/qiraat/` with `/api/v1/qiraat.json`; passages are detected at build time by a reviewed verse table and a guarded lexicon so future harvested books enter automatically; next is the full farsh wave (every verse in which the ten readers differ), the acquisition list in plan 60 §8, and a human read of the records.
- **The Testaments Browser** (plan 62, requested 16 Nov 2026): «متصفح وصايا الأنبياء والمرسلين والصالحين والأئمة والتابعين والخلفاء والصحابة قبل وفاتهم ومورثاتهم وأثرهم ومراقدهم» at `/[lang]/wasaya/` with `/api/v1/wasaya.json`; passages are detected at build time by a reviewed verse table and a guarded lexicon so future harvested books enter automatically; next are the waves in plan 62 §8 (work records for Siyar A'lam al-Nubala' and Tadhkirat al-Huffaz so their passages can be mined, the books of the dying and of testaments not yet on the harvest drive, more Companions and scholars) and a human read of the records.
- **The Messengers and Prophets Browser** (plan 41): «متصفح الرسل والأنبياء» — every mention of the messengers and prophets in the Qur'an, Sunnah, seerah and every harvested book at `/[lang]/messengers/` with `/api/v1/messengers.json`; passages are detected at build time and joined to canonical `mentions` edges so future harvested books enter automatically; next is the seerah section as seerah passages are harvested, deeper Companion/Tabi'in anecdote mining, and a human read of the draft records.
- **The Household of the Prophet Browser** (plan 40): «متصفح بيت النبوة وآل النبي» — everything mentioned about the Prophet's household and family in the Qur'an, Sunnah, seerah and every harvested book at `/[lang]/bayt/` with `/api/v1/bayt.json`; passages are detected at build time by a guarded lexicon so future harvested books enter automatically; next is the bounded al-Waqidi *Kitab al-Maghazi* family-chapter harvest (`docs/delegation/library/maghazi-waqidi.md`), mentions-edge enrichment, and a human read of the draft records.
- **The Hadith Qudsi Browser** (plan 32, requested in chat 9 Nov 2026): every hadith qudsi of the six books and the Muwatta, 117 hadiths in 350 narrations, at `/[lang]/qudsi/` with its API file and search; next is a human read of the draft records and a page-level check against a printed Qudsi collection.
- **The Tafsir Browser** (plan 27, approved in chat 6 Nov 2026): a separate wing of Qur'an commentaries, live at `/[lang]/tafsir/` — verse-first index, surah and volume pages, and a tafsir block on every verse page. Covered today: the sixteen Shakir-edition volumes of Jami' al-Bayan for 1:1–14:27 (read from the printed pages) and the altafsir.com web text `work/jami-al-bayan-altafsir-web` for 14:28–114:6 (URL-cited summaries, not page-verified); `/api/v1/tafsir.json` serves commentary and volume rows with their about-edge coverage. Next: the other commentaries in the source records (Ibn Kathir, Qurtubi, Manar and the rest).
- **The Modern Islam Browser** (plan 26, approved 6 Nov 2026): Phase 1 (the `award` class, the
  honours, footprint, reach and horizon blocks, derived sections, the reach index, `/api/v1/modern/*`)
  is in the repository; next is the pilot (one sourced record in each of the nineteen sections, the
  browser pages, a landing card, the first deploy), then incremental waves per section toward 13,000
  and 50,000 subjects, browser-first research on the founder's Mac.
- **The browsers already open keep growing** (register: `docs/site/browsers.md`): the Inventions
  Browser by waves of 100; the Job Browser from 19 to the 184-job taxonomy with `occupations:` on
  every person; the Fatwa Explorer's collections catalogue and chain views; the Khutab and Durus
  Explorer from the recording lanes; the Time Browser by approved subject batches; the poetry
  anthology; the Screening Room's discovery in thirty languages. Each ships its own API export
  (`/api/v1/jobs.json`, `fatwa.json`, `khutab.json`, `poetry.json`, `screens.json`,
  `time-browser/index.json`) and a searchable landing page.
- **Occupations woven into the graph.** The `job` taxonomy (19 crafts and professions)
  is served as records; people still carry occupations inside their own records. Derive
  `person → job` edges so crafts become walkable connections ("every calligrapher of the
  ninth century").
- **Query by Wikidata ID.** A published QID index over the 16,232 records that carry a
  Wikidata identifier, with a lookup address per QID (the Phase 5 reconciliation line).
- **Formal API documentation and library exports.** An OpenAPI document for the v1 API,
  and OAI-PMH / MARC / Dublin Core exports for library harvesters.
- **The unharvested corpora.** The DİA encyclopaedia as a programme, Nadwi's dictionary
  of the women hadith scholars, the rijal (narrator) graph, and the regional sweeps
  (Southeast Asia, Africa, China, the Americas) — see the coverage-expansion programme.
- **New language editions.** Indonesian, Turkish and French, after the Arabic/English/Urdu
  three (Phase 4).

Strategy: **build the spine first, then grow the body.** The spine is a small, deeply connected core (the Prophet's life, the first century, the major polities, ~150 people, ~60 places) in two languages, with every hall working on it. Breadth comes after the mechanics are proven, by import, by community and by AI-assisted drafting with human review.

## Phase 0 · Foundation (weeks 1–2)

Deliverables:
- Repo scaffold per `03-architecture.md`: licenses, CONTRIBUTING, CODE_OF_CONDUCT, GOVERNANCE, CLAUDE.md, style guide, editorial policy.
- `schema/` v0.1: base + 22 classes (including `listing` and `screen`), predicates registry, enums (including `themes` and `story-roles`), external-id patterns; 10 example entities validate.
- Local harvest workstation on the founder's Mac per `15-local-harvest.md`: workspace, source registry, the Qur'an text downloaded, verified and frozen, Wikidata seed sets, first-ring Wikipedia dumps. Runs without Claude.
- Scaffold additions from documents 12–14 (the scaffold itself is in place as of 11 October 2026): `screen` schema, template and page layout; `themes` and `story-roles` enums; `themes[]`, `story_roles[]`, `faith[]`, `labelled[]`, `tensions[]` and `basis[]` fields; the added kinds and predicates; the one-sided-conflict warning, the tension lint and the licence-layer check in the validator; Screening Room and theme hub page layouts.
- `scripts/`: validate, build-graph, derive, export-api, hijri convert (with anchor tests), coverage report.
- `site/`: Astro + Tailwind + i18n (ar default; en later) + entity page layout + hall placeholders + search (Pagefind) + JSON-LD + sitemaps + API export.
- CI: validate on PR; deploy on main to GitHub Pages; Cloudflare cache purge.
- DNS: `islam.museum` proxied via Cloudflare → GitHub Pages, HTTPS, `www` redirect, Cloudflare Web Analytics.
- A real landing page: the vision, the nine wings, "opening soon", links to GitHub and Discussions.

Exit criteria: `npm run validate && npm run build` green; https://islam.museum serves the landing page and `/en/person/ibn-sina`; Lighthouse ≥ 95/100.

## Phase 1 · The Spine (weeks 3–10)

Content targets (Arabic only in Phase 1, per `docs/language.md`; `reviewed` status):

| Class | Count | Notes |
|---|---|---|
| period | 12 | Pre-Islamic Arabia · Prophetic era (Meccan, Medinan) · Rashidun · Umayyad · Abbasid (early, fragmentation) · Fatimid/Buyid/Seljuk era · Crusades & Ayyubid/Mamluk · Mongol & post-Mongol · Gunpowder empires (Ottoman, Safavid, Mughal) · Colonial era · Modern · Contemporary |
| event | 200 | ~90 in the Prophet's life (see list), 40 Rashidun & Umayyad, 40 Abbasid–1500, 30 since 1500 |
| person | 150 + 100 | see list, plus 100 figures from every side of the story (`13-figures.md` §3): the complete Prophetic-era cast including opponents, protectors and those who changed sides, and 40 from later lanes |
| place | 60 | see list |
| polity | 30 | see list |
| building | 25 | Kaaba · Prophet's Mosque · Dome of the Rock · Umayyad Mosque · Great Mosque of Córdoba · Ibn Tulun · al-Azhar · al-Qarawiyyin · Qarawiyyin Library · Alhambra · Great Mosque of Kairouan · Great Mosque of Samarra · Taj Mahal · Süleymaniye · Hagia Sophia · Registan · Djinguereber (Timbuktu) · Great Mosque of Djenné · Shah Mosque Isfahan · Great Mosque of Xi'an · Bibi-Khanym · Qutb Minar · Sultan Hassan · Masjid al-Haram expansions · Sankoré |
| object | 30 | Blue Qur'an folio (Met) · Birmingham Qur'an · Topkapı/Samarkand Uthman Qur'an · astrolabes (Met CC0) · al-Jazari manuscript folio · Pyxis of al-Mughira · Ardabil carpet · Mamluk glass lamp (Met) · Iznik dish (Met) · Umayyad dinar of Abd al-Malik · Mansa Musa in Catalan Atlas · Maqamat al-Hariri folio · Kitab al-Diryaq · Baptistère de Saint Louis · Freer canteen · Hunting carpet · Shahnama folios … |
| work | 40 | Qur'an · six hadith collections · Sira of Ibn Ishaq · Muqaddima · Canon of Medicine · al-Jabr · Kitab al-Manazir · Ihya · Shifa · Tahafut · Fasl al-Maqal · Masnavi · Shahnama · Diwan of Hafez · Travels of Ibn Battuta · Kitab al-Hayawan · Fihrist · Tarikh al-Rusul · Rihla of Ibn Jubayr · Hayy ibn Yaqzan · Muwatta · Risala of al-Shafii · Kitab al-Tawhid (Maturidi) · Mathnawi · Divan of Yunus Emre · Hikam · Epistles of the Brethren of Purity … |
| concept | 60 | tawhid · iman · ihsan · islam (the word) · five pillars · shahada · salah · zakat · sawm · hajj · Qur'an · sunnah · hadith · sharia · fiqh · madhhab · ijtihad · ijma · qiyas · kalam · falsafa · tasawwuf · adab · ilm · waqf · ummah · khilafa · imama · jihad (full semantic range) · da'wa · dhikr · barakah · halal/haram · nikah · hijab · ribat · madrasa · bimaristan · bayt al-hikma · tafsir · isnad · qira'at · tajwid · arabesque · girih · muqarnas · mihrab · minaret · calligraphy scripts (kufic, naskh, thuluth, nastaliq) · algebra · algorithm · zero · astrolabe · hijri calendar · mawlid · ashura · ghadir … |
| practice | 25 | the five pillars as practices · wudu · Friday prayer · Eid al-Fitr · Eid al-Adha · Ramadan iftar · Laylat al-Qadr · Ashura · Mawlid · aqiqah · nikah · janazah · henna · dhikr/sama · Qur'an recitation · hospitality/adab of guests · halal food · dress traditions · greeting (salam) · the Hajj rites in detail · Umrah · Islamic New Year · Isra & Mi'raj night · Sufi mawlids |
| language | 12 | Arabic · Persian · Ottoman Turkish · Turkish · Urdu · Bengali · Malay/Indonesian · Swahili · Hausa · Bosnian (Arebica) · Chinese (Xiao'erjing) · Wolof (Wolofal) |
| journey | 10 | Hijra · Isra and Mi'raj (as tradition) · Expedition to Tabuk · Ibn Battuta · Ibn Fadlan · Ibn Jubayr · Mansa Musa's Hajj · Zheng He's voyages · Evliya Çelebi · Malcolm X's Hajj |
| group | 25 | Quraysh · Banu Hashim · Ansar · Muhajirun · Ahl al-Bayt · the four madhhabs · Twelver Shia · Ismailis · Zaydis · Ibadis · Mu'tazila · Ash'aris · Maturidis · Qadiriyya · Naqshbandiyya · Mevlevi · Chishti · Tijaniyya · Mamluks · Janissaries · Brethren of Purity · Banu Musa · Hui · Moriscos … |
| question | 60 → about 220 | see list, plus ten starter questions for each of the 16 theme hubs |
| exhibit | 8 | "Islam in 30 minutes" tour · The Life of the Prophet · The House of Wisdom · Al-Andalus · Women who shaped Islam · Timbuktu and the Sahel · Islam in China · The Islamic Year (Living) |
| source | 120 | critical editions and scholarship for the above |
| dataset | 3 | Muslim population by country (Pew) · Hajj attendance by year · UNESCO World Heritage sites of Islamic civilization |
| media | 150 + ~650 | CC0/PD images with Arabic alt text, plus ~650 approved AI-assisted illustrations generated locally per `10-image-generation.md` (wings, periods, regions, places, events, person still-lifes, concepts, practices, journeys, questions) and programmatic name tiles for every person |
| listing | 100 | Made wing seed across 20 countries and all categories, plus a Library shelf of 100 books by living Muslim authors (`11-made-directory.md`) |
| screen | 300 | Films, series, documentaries and programmes about Islam across at least 25 languages, each linked to what it is about; the verified seed list of `12-screen-index.md` §9 first |
| theme hubs | 16 | One hub per theme family opened to the minimum set, all spine entities theme-tagged, 20 tension cards, every ghazwa and sariyya as an event with both sides (`14-themes-atlas.md` §9) |
| pathways | catalogue of 300 + 10 written | **Planning-phase task (`19-tour-learn.md`):** AI proposes the top 300 guided pathways (eras, personalities, event groups, ideas, places, texts, art, living culture, hard questions, starter paths), reviewed and ordered by people, with each pathway's missing entities fed back to the harvest queue; the first 10 are written by hand on the `exhibit` class (kinds `tour`, `lesson`, `trail`) from what already exists |

Features: entity pages for all classes; the Tour / Learn tab (live as a placeholder, player in Phase 2); Screening Room with "On screen" panels; theme hubs and theme filter; "Place in the story" roles on people; Made hall with map and shelves; Time hall (timeline, eras, snapshot year, today); Place hall (map with time slider, journeys); People gallery + ego network; glossary; Questions; 8 exhibits; search; depth dial; honorifics toggle; API; coverage page.

The Prophetic era is mined first from الرحيق المختوم per `17-raheeq-makhtum.md`, which supplies about 1,000 entities (events with sub-events, journeys, places, people, groups, works, sources) with page-level citations to the classical sources. Its endgame (7–11 AH) is then deepened from the primary text itself — juz' 4 of سيرة ابن هشام in the al-Saqqa/al-Abyari/Shalabi edition — per `18-sira-ibn-hisham.md`, which supplies the Abyssinian roster, the delegation year, the retrospective sariyas and the Saqifa narrative that الرحيق does not narrate.

### Seed list · events in the Prophet's life (~90, each an `event`)
Year of the Elephant and birth (c. 570) · death of Amina · care of Abd al-Muttalib then Abu Talib · journey to Syria with Abu Talib · Harb al-Fijar · Hilf al-Fudul · trade for Khadija · marriage to Khadija (c. 595) · rebuilding of the Kaaba and the Black Stone arbitration (c. 605) · retreats on Hira · first revelation (c. 610) · Khadija, Ali, Zayd, Abu Bakr accept Islam · public preaching (c. 613) · persecution of early Muslims · Bilal's ordeal · conversion of Hamza and of Umar (c. 616) · first migration to Abyssinia (615) · second migration to Abyssinia · boycott of Banu Hashim (c. 616–619) · Year of Sorrow: deaths of Khadija and Abu Talib (619) · journey to Ta'if · Isra and Mi'raj (tradition) · first and second pledges of Aqaba (620–622) · plot of Dar al-Nadwa · Hijra (622) · Masjid Quba · arrival at Medina · building the Prophet's Mosque · Constitution of Medina · brotherhood of Muhajirun and Ansar · change of qibla (624) · fasting of Ramadan prescribed · Battle of Badr (624) · marriage of Fatima and Ali · Banu Qaynuqa · Battle of Uhud (625) · Hamza's death · Banu Nadir · Battle of the Trench (627) · Banu Qurayza · marriage to Zaynab bint Jahsh · incident of the slander · Treaty of Hudaybiyya (628) · Khaybar (628) · letters to rulers · Umrah of Qada (629) · Battle of Mu'tah (629) · Conquest of Mecca (630) · cleansing of the Kaaba · Battle of Hunayn · siege of Ta'if · Expedition to Tabuk (630) · Year of Delegations (631) · death of Ibrahim · Hajj led by Abu Bakr · Farewell Pilgrimage and Sermon (632) · Ghadir Khumm (632, perspectives) · final illness · death of the Prophet (8 June 632 / 12 Rabi' I 11 AH) · Saqifa (perspectives) · burial. Plus births/deaths of key figures and the revelation of key surahs as `event`s linked to `passage`s.

### Seed list · 150 people (by lane)
**Prophets and family**: Muhammad · Khadija · Aisha · Fatima · Ali · Hasan · Husayn · Zaynab bint Ali · Hamza · Abbas · Abu Talib · Halima · Zayd ibn Haritha · Umm Salama · Hafsa · Safiyya · Ibrahim, Musa, Isa, Maryam (as Qur'anic figures)
**Companions**: Abu Bakr · Umar · Uthman · Bilal · Salman al-Farisi · Abu Dharr · Khalid ibn al-Walid · Sa'd ibn Abi Waqqas · Abu Hurayra · Ibn Abbas · Ibn Mas'ud · Mu'adh ibn Jabal · Umm Ayman · Nusayba (Umm Umara) · Sumayya · Ja'far ibn Abi Talib · Abu Ubayda · Amr ibn al-As · Zayd ibn Thabit · Mus'ab ibn Umayr
**Successors and early scholars**: Hasan al-Basri · Umm al-Darda · Ja'far al-Sadiq · Abu Hanifa · Malik · al-Shafii · Ahmad ibn Hanbal · al-Bukhari · Muslim · Ibn Ishaq · al-Tabari · Rabi'a al-Adawiyya · al-Hallaj · al-Ash'ari · al-Maturidi · Ibn Sa'd · Abu Yusuf · al-Awza'i · Sufyan al-Thawri · Ibn al-Mubarak · Amra bint Abd al-Rahman
**Rulers**: Mu'awiya · Abd al-Malik · Umar II · Harun al-Rashid · al-Ma'mun · Abd al-Rahman I · Abd al-Rahman III · Saladin · Baybars · Shajar al-Durr · Mahmud of Ghazni · Nizam al-Mulk · al-Mu'izz · Alp Arslan · Mehmed II · Suleiman · Akbar · Shah Abbas · Mansa Musa · Askia Muhammad · Razia Sultan · Sultan Hasan · Timur · Ulugh Beg · Osman I · Tariq ibn Ziyad · Yusuf ibn Tashfin · Abd al-Qadir al-Jaza'iri · Muhammad Ali Pasha · Atatürk
**Scientists and physicians**: al-Khwarizmi · al-Kindi · al-Razi (Rhazes) · Ibn Sina · al-Biruni · Ibn al-Haytham · al-Zahrawi · Ibn al-Nafis · al-Jazari · Jabir ibn Hayyan · al-Battani · Omar Khayyam · Nasir al-Din al-Tusi · Ibn al-Shatir · al-Idrisi · Banu Musa · Maryam al-Ijliya (al-Astrulabi) · Taqi al-Din · Ibn Bajja · al-Farghani · Abbas ibn Firnas
**Philosophers and theologians**: al-Farabi · al-Ghazali · Ibn Rushd · Ibn Tufayl · Ibn Arabi · Fakhr al-Din al-Razi · Ibn Taymiyya · Ibn Khaldun · Mulla Sadra · Shah Waliullah · Muhammad Abduh · Iqbal · Fatima al-Samarqandi · Ibn Hazm · al-Juwayni · Nasir Khusraw · Suhrawardi
**Sufis, poets, artists**: Rumi · Hafez · Saadi · Attar · Yunus Emre · Amir Khusrau · al-Mutanabbi · Abu Nuwas · al-Ma'arri · Ibn Zaydun · Wallada · al-Khansa · Ibn Muqla · Ibn al-Bawwab · Yaqut al-Musta'simi · Sinan · Bihzad · Abd al-Qadir al-Jilani · Moinuddin Chishti · Ahmad Baba al-Timbukti · Nana Asma'u · Shaykh Amadou Bamba · Sheikh Mohammed al-Jazuli
**Travelers, founders, institutions**: Ibn Battuta · Ibn Fadlan · Ibn Jubayr · Evliya Çelebi · Fatima al-Fihri · Zubayda bint Ja'far · Zheng He · Leo Africanus · Enrique of Malacca
**Modern**: Malcolm X · Muhammad Ali · Abdus Salam · Ahmed Zewail · Malala Yousafzai · Mahathir Mohamad · Rashid Rida · Jamal al-Din al-Afghani · Fatima Mernissi · Naguib Mahfouz · Umm Kulthum · Nusrat Fateh Ali Khan · Zaha Hadid · Benazir Bhutto · Shirin Ebadi · Ibrahim Abouleish · Hamka · Sayyid Qutb (perspectives) · Ruhollah Khomeini (perspectives) · Tawakkol Karman

### Seed list · 60 places
Mecca · Medina · Ta'if · Jerusalem · Damascus · Kufa · Basra · Baghdad · Samarra · Cairo (Fustat, al-Qahira) · Alexandria · Kairouan · Fez · Marrakesh · Tlemcen · Córdoba · Seville · Granada · Toledo · Palermo · Istanbul/Constantinople · Bursa · Konya · Edirne · Sarajevo · Jeddah · Yanbu · Sana'a · Zabid · Muscat · Aden · Mosul · Aleppo · Hama · Isfahan · Shiraz · Nishapur · Rayy · Hamadan · Tabriz · Merv · Bukhara · Samarkand · Khiva · Kashgar · Xi'an · Quanzhou · Delhi · Agra · Lahore · Multan · Dhaka · Malacca · Aceh · Zanzibar · Kilwa · Mogadishu · Harar · Timbuktu · Gao · Kano · Cordoba's Madinat al-Zahra · Qayrawan's Raqqada

### Seed list · 30 polities
Rashidun Caliphate · Umayyad Caliphate · Abbasid Caliphate · Umayyads of Córdoba · Idrisids · Aghlabids · Tulunids · Samanids · Buyids · Fatimids · Ghaznavids · Seljuks · Almoravids · Almohads · Ayyubids · Delhi Sultanate · Mamluk Sultanate · Nasrids of Granada · Mali Empire · Ilkhanate · Timurids · Ottoman Empire · Safavids · Mughal Empire · Songhai · Sokoto Caliphate · Aceh Sultanate · Sultanate of Malacca · Kanem-Bornu · Kilwa Sultanate · modern: Saudi Arabia, Turkey, Egypt, Iran, Pakistan, Indonesia, Nigeria (as `polity` with `kind: nation`).

### Seed list · 60 questions (newcomer door)
What is Islam? · Who was Muhammad? · What is the Qur'an? · What do Muslims believe? · What are the five pillars? · Why do Muslims pray five times a day? · Why do Muslims fast in Ramadan? · What is Hajj? · What is the difference between Sunni and Shia? · What is Sharia? · Is Sharia the law of Muslim countries? · What is jihad? · What is a fatwa? · What is a mosque and what happens inside? · Why do some Muslim women cover their hair? · What does "Allah" mean and is it the same God? · What do Muslims believe about Jesus, Moses and Abraham? · What is a hadith? · What is Sufism? · What is halal? · Why don't Muslims eat pork or drink alcohol? · How many Muslims are there and where do they live? · Are all Muslims Arabs? Do all Arabs speak Arabic? · What is the Islamic calendar? · What is Eid? · Why do Muslims face Mecca? · Why is Jerusalem important to Muslims? · What happened in the "Islamic Golden Age"? · What did Muslims contribute to science? · Why is there no image of the Prophet? · What is Islamic art? Why so much geometry? · What is a caliph? Is there one today? · What is a madrasa? · What is an imam? · How do Muslims view other religions? · What does Islam say about women? · What is the status of slavery in Islamic history? · Why do Muslims say "peace be upon him"? · What is the Kaaba? · How did Islam spread so fast? · Was Islam spread by the sword? · What is Islamic finance? · What is zakat? · What is the Arabic language's role in Islam? · What is Ramadan like for a family? · What happens at a Muslim wedding or funeral? · What is the Mahdi? · What is the "ummah"? · What is Wahhabism/Salafism? · What is the Nation of Islam and is it the same as Islam? · How is the Qur'an organised and how do I start reading it? · Who decides what is Islamic? · What is tafsir? · What are the main Muslim holidays? · What is the Hijra and why does the calendar start there? · What is a dervish? · What is Islamic architecture? · What is the Muslim view of the afterlife? · What can I visit to learn about Islamic heritage near me?

## Phase 2 · The halls complete (months 3–4)

Network hall full (teacher–student, isnad, families, dynasties, path finder) · the Tour / Learn player (step-by-step and see-it-all views, goal chooser, local progress, printable handouts) with 60 pathways (`19-tour-learn.md`) · snapshot year with map · Hijri calendar app · "What was here" · compare · bookmarks/My tour · kid mode · print mode · OpenGraph cards · PWA offline · coverage page · RSS. Content: +500 entities via Wikidata-assisted import (people, places, polities) drafted with AI and reviewed; listing harvest pipeline to 1,000 verified Made entries; long-tail illustration batches. The full local harvest (`15`) running weekly on the Mac; Screen index to 2,000 verified titles with all Wikipedia category trees walked and the first give-back to Wikidata (`12`); +250 figures from the remaining lanes, the "Stance over time" strip and People hall facets (`13`); 60 theme hubs, the family tree of movements, the conflict explorer, "religion or custom?" on 30 practices, 100 tension cards (`14`).

## Phase 3 · Words and objects (months 5–7)

Qur'an browser (Tanzil text; permitted translations; links to events/people/places) · hadith browser with isnad mini-graphs and sunnah.com deep links · poetry anthology · IIIF viewer with QDL/Bodleian/Gallica manuscripts and Met/Smithsonian/Walters CC0 objects imported (≥ 500 objects) · per-version license registry · Objects hall full · media repo live.

## Phase 4 · Community and languages (months 6–9)

English is translated from the finished Arabic first (UI, then spine, then the rest), followed by Urdu, Indonesian, Turkish and French (`docs/language.md`).

Contributor program; wing editors; issue forms; translation workflow; languages: ur, id, tr, fr; educator kits (printable exhibits, lesson plans as `exhibit kind: lesson`); first outreach to universities and museums; Wikipedia citations of islam.museum; monthly data release with DOI.

## Phase 5 · Data product and precomputed answers (months 9–12)

API docs; Wikidata reconciliation and round-trip bot (propose Hijri dates as qualifiers/notes); Linked Art/CIDOC-CRM JSON-LD export; `llms.txt` and structured facts for external assistants that read the site; the Questions wing grown from zero-result searches and visitor questions (answers drafted with AI at build time, reviewed, published as static pages); search synonyms and transliteration variants; datasets wing; Today wing filled. No runtime AI: see `03-architecture.md` §13.

## Phase 6 · Year 2 and beyond

IIIF partnerships (Aga Khan Museum, MIA Doha, IAMM, David Collection); 3D scans and AR of buildings; audio tours; oral histories ("Living voices") as a new class; recipes and music as classes; regional rooms for 30 countries; editorial board; non-profit; alignment with the Islamic History Atlas, al-Thurayya and World Historical Gazetteer; 10 languages; 10,000+ entities.

## Browsers and explorers (living — updated 2026-11-06)

The front doors over the one graph, with their status, what each has and what it will have, are kept in one register, [`docs/site/browsers.md`](../site/browsers.md), updated in the same commit as any change to one of them. The standing rule (`AGENTS.md`): every browser, explorer, class or feature is **graph, API and search**: its records are classes and kinds in the graph, exported in `/api/v1/`, indexed by Pagefind, and documented in the register, this roadmap, the plan index, the lanes registry and `docs/status.md`.

| Feature | Status (6 Nov 2026) | Next |
|---|---|---|
| Time Browser (Timeline Explorer) | live, 425 subjects | approved subject batches, backdrops, subject index API |
| Time Machine, Hijri calendar, landing explorers (plan 21) | live | snapshot-year map, observances as events, waypointed journeys |
| Screening Room | live, 315 titles | discovery in thirty languages, honours, `screens.json` |
| Words readers (Qur'an, hadith, poetry) | live | the poetry anthology grows, `poetry.json` |
| Fatwa Explorer | live, 340 fatwas | collections catalogue, chain and timeline views, `fatwa.json` |
| Khutab and Durus Explorer | live, 25 sermons and 38 series | the recording lanes' output, `khutab.json` |
| Job Browser | live, 19 jobs | the 184-job taxonomy, occupations on every person, `jobs.json` |
| Inventions Browser | live, 58 inventions | waves of 100, chains and maps |
| Modern Islam Browser | Phase 1 done | pilot and first deploy, then waves (plan 26 §6) |
| Companions Browser | live pages, 606 Companions (plan 29) | sourced enrichment from the Companion dictionaries, batches of 25 |
| The Living Archive (graph workbench, ADR 0003) | built 3 Dec 2026; waits on the founder's deploy of the graph service | the record-page chip and the perspectives link once the service is live; more teacher-student relations from the tabaqat books (689 on record) |
| Views of the graph (3D, generations timeline, relation grid, shape, whole graph, tools; `docs/engineering/93` section 13) | built 3 Dec 2026; waits on the founder's deploy of the graph service and on translation of its strings into five languages | |
| Genealogies, Peoples, Butun and Prophets' Tree Browser | built 19 Nov 2026, draft records | human read of drafts; mentions edges on the strongest passages; more tribes/butun waves |
| Education | E1 live | E2 to E5 on approval |

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Scope swallows the project | Spine first; coverage page makes gaps visible, not shameful; new classes only when a wing needs them |
| Neutrality disputes | Perspectives in schema; editorial policy; two-reviewer rule; board |
| Licensing mistakes | Whitelist validation; per-version registry; link-don't-copy default; no ads ever |
| Founder burnout | AI-assisted drafting with review; templates; contributors; everything documented |
| GitHub Pages size | Text-only main repo; media repo/R2; Cloudflare caching |
| Arabic typography and RTL bugs | Build RTL first in Phase 0; test with Arabic content from day one |
| Hijri date errors | Store source Hijri; derived values flagged; anchor tests; uncertainty shown |
| AI hallucinations in content | Draft label; two-source rule; citations required; validation that cited sources exist |
| Static limits for interactivity | Islands with compact indexes; Workers upgrade path documented |
| "Everything" as a goal that cannot be finished | A four-axis coverage grid (period × region × class × theme) with public empty cells; minimum sets per theme hub; curated core plus imported long tail |
| Including opponents, critics and hard questions draws fire from every side | Charter principle 11; identical page anatomy for all; attribution of every judgement; tension cards with all voices; Tier A review |
| Local models hallucinate during the harvest | Quote-span rule, second-family judge, rules, gold sets, human review; the Qur'an text is never written by a model and is checked byte for byte at build |
| Licence contamination from harvested sources | Licence layers on disk and a validator wall on `provenance.layer` |

## Metrics dashboard (public, from `api/v1/meta/coverage.json`)
Entities by class/wing/period/region/theme/language · screen titles by language and country · role families per grid cell · theme hubs at minimum set · review status mix · sources per entity · women share · broken links · build time · site size · visitors by wing (Cloudflare) · zero-result searches.
