# Menu languages: what a native reviewer should look at

The six menu dictionaries (`i18n/ar.yaml`, `ur.yaml`, `fr.yaml`, `es.yaml`, `tr.yaml`, `id.yaml`) were
translated with AI help on 16 December 2026. No native speaker has reviewed any of them. Until a
`language-reviewer` approval is recorded for a dictionary (see `docs/reviews/how-to-approve.md`),
the school labels that language as unreviewed wherever it is offered.

What was checked by machine: every dictionary has exactly the English keys, in the same order;
every placeholder such as `{n}` survives in every plural form; each language has the plural
forms its grammar needs. That says nothing about whether the words are right.

Lessons, questions, answers, the podcast script and the print pack are in English and are not
part of this review.

## Choices a reviewer is most likely to change

Format: message key, the wording chosen, an alternative.

### French
- `brand.full`: "École Islam Museum" / "École d'Islam Museum"
- `grade.n`: "Niveau {n}" / "{n}e année"
- `act.hint` and every "hint": "coup de pouce" (so that "clue" can be "indice") / "indice" for both
- `unit.check`: "Bilan de l'unité" / "Contrôle", "Vérification de l'unité"
- `draft.band`, `review.draft` (scholar): "savant" / "spécialiste"
- `home.how2`, `sources.hadith` (report): "récit" / "hadith", "tradition"
- `memory.clear`: "Effacer la mémoire du navigateur" / "Vider ce navigateur"
- `exhibit.modelsHead` (labels): "étiquettes" / "cartels"
- `foot.adults`: "Pour les parents et les enseignants" / a gender-neutral wording
- `state.later`: "Retenu plus tard" / "Rappel réussi plus tard"
- Typography: a no-break space (U+00A0) before `:` and `?` and inside « ».

### Spanish
- `brand.full`: "Escuela Islam Museum" / "Escuela de Islam Museum"
- `grade.n`: "Grado {n}" / "{n}.º curso" (the museum's form, but it clashes with "curso" for course)
- `fb.clues`, `home.how1` (clue): "indicio", with hint as "pista" / "pista" for both
- `unit.check`: "Comprobación de la unidad" / "Control", "Repaso de la unidad"
- `home.refresher`, `bridges.head`: "recordatorio" / "repaso" (kept for "review")
- `draft.band` (scholar): "erudito" / "sabio" (more frequent in the museum dictionary), "especialista"
- `lesson.endHead`, `check.endHead`: "Llegaste…", "¿Terminaste?" / "Has llegado…", "¿Has terminado?" for Spain
- `sources.snapshot`: "aleyas" (the museum's usage) / "versículos"
- `exhibit.modelsHead`: "etiquetas" / "cartelas"
- `check.endText` ("when you are ready"): "cuando te sientas capaz" / "cuando estés listo/a"

### Turkish
- `home.start` and every "case": "vaka" / "olay"
- `fb.clues`, `home.how1` (clue): "kanıt", with hint as "ipucu" / "ipucu" for both
- `nav.course`: "Kurs" (lesson is "ders") / "Ders", "Program"
- `subject.islamic-studies`: "İslam Bilgisi" / "İslami İlimler"
- `unit.check`: "Ünite değerlendirmesi" / "Ünite kontrolü"
- `draft.band` (scholar): "âlim" / "uzman", "ilim insanı"
- `source.arabicCredit`: "Osmani hatlı metin" / "Resm-i Osmani"
- `lesson.stepOf`, `check.itemOf`, `lesson.ofUnit`: "Adım {n}/{total}" style / "{total} adımdan {n}."
- `work.noscript`, `settings.noscript` (scripts): "betikler" / "JavaScript"
- `home.how3`, `lessonHelp.show`: "sana eksi olarak yazılmaz" / "aleyhine sayılmaz"
- Four lead-in labels that are followed by English text (`lesson.goal`, `lesson.endGoal`, `lesson.means`, `source.narratedBy`) end in a colon, because Turkish word order needs it.

### Indonesian
- `brand.family`, `brand.full`: "Museum of Islam", "Sekolah Museum of Islam" (the museum dictionary's `name:`) / "Museum Islam", "Sekolah Museum Islam" (the museum's running text)
- `fb.clues`, `home.how1` (clue): "bukti", with hint as "petunjuk" / "petunjuk" for both
- `nav.work`: "Pekerjaanku" / "Hasil belajarku"
- `practice.quickHead`, `continue.review`: "Ulasan cepat" / "Mengulang cepat"
- `home.refresher`, `bridges.head`: "penyegaran singkat" / "pengingat singkat"
- `draft.band` (scholar): "ulama" / "ahli", "cendekiawan"
- `unit.check`: "Cek unit" / "Uji pemahaman unit"
- `subject.islamic-studies`: "Studi Islam" / "Pendidikan Agama Islam"
- "browser" throughout (the museum's majority usage) / "peramban"
- `time.minutes`: "{n} menit" / "{n} mnt"

### All four
- The search box's example words ("rumour, prayer, Madinah") stay in English, because search runs over the English lessons. Only "Try:" is translated.

### Arabic
- `unit.check`: "تقويم الوحدة" / "اختبار الوحدة", "أسئلة الوحدة"
- `home.how1h`, `exhibit.cases` (case): "قضية" / "حالة", "موقف"
- `home.how1`, `fb.clues` (clues): "أدلة" / "قرائن" ("دليل" also means a scriptural proof)
- `unit.investigation`: "تحقيق" / "استقصاء"
- `home.how2`, `sources.hadith` (report; "Reports (hadith)"): "حديث", "الأحاديث" / "الروايات — الأحاديث"
- `home.refresher`, `bridges.head`: "تذكير سريع", "تذكيرات سريعة" / "تمهيد سريع"
- `nav.explore`, `nav.practice`, `home.start`: verbal nouns "استكشاف", "تدريب", "بدء…" / the museum's imperative style "استكشف", "تدرّب", "ابدأ…"
- `nav.work`: "أعمالي" / "عملي" (can be misread as "practical")
- `summary.handout`: "ورقة عمل" / "نشرة" (the museum's word for a handout)
- `exhibit.places` (object): "مكان أو أثر" / "قطعة أثرية", "شيء"
- `exhibit.modelsHead`, `exhibit.rubricHead` (labels): "بطاقة التعريف" / "بطاقة الشرح"
- `course.perspectiveHead`: "موقف هذا المقرر" / "منظور هذا المقرر"
- `lang.unreviewed` (native speaker): "شخص لغته الأم العربية" / "أحد أهل اللغة"
- `foot.about`: "معلومات" / "حول", "نبذة"
- `offline.failed` (checksum): "رمز التحقق" / "المجموع الاختباري"
- Gender: buttons and headings are verbal nouns or first person; instruction sentences use the masculine imperative as the generic form. A reviewer should decide whether that is acceptable.
- Plurals keep the digit in every form, so 2 reads "2 دقيقتان" and 1 reads "1 دقيقة".
- "scripts" uses the museum's word for JavaScript ("جافاسكربت").

### Urdu
- `brand.name`: "اسکول" / "مدرسہ"
- `unit.check`: "یونٹ کی جانچ" / "یونٹ کا جائزہ", "یونٹ ٹیسٹ"
- `home.how1h`, `exhibit.cases` (case): "کیس" / "معاملہ"
- `unit.investigation`: "تحقیق" / "کھوج"
- `home.refresher`, `bridges.head`: "فوری یاد دہانی" / "مختصر اعادہ"
- `practice.quickHead` (quick review): "فوری دہرائی" / "فوری اعادہ"
- `unit.n`, `grade.n`: "یونٹ", "جماعت {n}" / "باب", "درجہ {n}", "کلاس {n}"
- `case.backToChoices`, `case.how` (choices): "آپشنز" / "اختیارات"
- `home.unitsSub`, `unit.anyOrder` (nothing is locked): "کسی چیز پر تالا نہیں" / "کچھ بھی مقفل نہیں"
- `nav.help`, `settings.head`: "ترتیبات" / "سیٹنگز"
- `exhibit.places` (object): "ایک مقام یا ایک شے" / the museum's "نادر شے", "چیز"
- `lesson.endHead`: "آپ نے سبق پورا کر لیا" (neutral, adds "lesson") / "آپ آخر تک پہنچ گئے"
- `memory.stateLocal`, `memory.ask` (your place): "آپ نے کہاں تک پڑھا ہے" / "آپ کا مقام"
- `sources.hadith`: "روایات — احادیث" / "احادیث"
- `listen.gist` (the idea): "مرکزی خیال:" / "مفہوم:"

### Arabic and Urdu
- The placeholders `{edition}` and `{size}` are wrapped in the invisible isolates U+2066 and U+2069 (five places in each file), so that values such as "2026.12-draft.1" and "1.2 MB" are not reordered inside right-to-left text. Check them on a real page.
- No parenthesis holds Arabic-script text; a dash or comma is used instead. Only the Latin "(CC BY-SA 4.0)" keeps its parentheses.
