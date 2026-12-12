import { describe, expect, it } from "vitest";
import type { Compiled, Node } from "./build-graph.js";
import { featureApiData } from "./export-api.js";
import { duaKindOf, duaSignalsOf } from "./dua.js";
import { ibadatKindOf, ibadatSignalsOf, ibadatTopicsOf } from "./ibadat.js";
import { sayyiatKindOf, sayyiatSignalsOf } from "./sayyiat.js";
import { halalKindOf, halalSignalsOf, halalSubjectsOf, halalSubjectsOfText, halalFold, HALAL_SUBJECTS } from "./halal.js";
import { hududKindOf, hududSignalsOf } from "./hudud.js";
import { arkanHitsOfText, arkanFold, arkanSignalsOf, arkanTopicsOf, ARKAN_QURAN } from "./arkan.js";
import { ahkamHitsOfText, ahkamFold, ahkamSignalsOf, ahkamTopicsOf, AHKAM_QURAN, AHKAM_SCALE, AHKAM_TOPICS } from "./ahkam.js";
import { hasanatKindOf, hasanatSignalsOf } from "./hasanat.js";
import { hisabFold, hisabKindsOfSignals, hisabSignalsOfText } from "./hisab.js";
import { mukatabatKindOf, mukatabatSenderOf, mukatabatSignalsOf } from "./mukatabat.js";
import { nuzulKindOf, nuzulNarratorOf, nuzulSignalsOf } from "./nuzul.js";
import { juhaKindOf, juhaSignalsOf } from "./juha.js";
import { rithaKindOf, rithaSignalsOf } from "./ritha.js";
import { munazaratKindOf, munazaratOpponentOf, munazaratSignalsOf } from "./munazarat.js";
import { narKindOf, narSignalsOf } from "./nar.js";
import { jannaKindOf, jannaSignalsOf } from "./janna.js";
import { qiyamaKindOf, qiyamaSignalsOf } from "./qiyama.js";
import { akhlaqKindOf, akhlaqSignalsOf, akhlaqTopicsOf, akhlaqTracksOf } from "./akhlaq.js";

const makeNode = (id: string, cls: string, data: Record<string, any> = {}, prose: Record<string, any> = {}): Node => ({
  id, class: cls, slug: id.split("/")[1], label: { ar: id, en: id, ur: id }, summary: { ar: "", en: "", ur: "" }, stub: false,
  wings: [], regions: [], periods: [], tags: [], aliases: [], themes: [], data, prose, degree: 0, contemporaries: [], updated: "2026-11-06",
});
const coverage: Compiled["coverage"] = {
  entities: 0, stubs: 0, byClass: {}, byWing: {}, byPeriod: {}, byRegion: {}, byTheme: {}, emptyThemes: [],
  byReview: {}, proseByLang: {}, avgSourcesPerEntity: 0, womenShare: null, wanted: [],
};

describe("one API export per browser or explorer (AGENTS.md: every feature is graph, API and search)", () => {
  const job = makeNode("job/scribe", "job", { kind: "office", domain: "court-administration", hirfa: false }, { ar: {} });
  const holder = makeNode("person/katib", "person", { occupations: [{ job: "job/scribe", kind: "primary", sources: ["source/x"] }] });
  const fatwa = makeNode("work/fatwa-x", "work", { kind: "fatwa", publisher: "group/dar-al-ifta", url: "https://example.org" });
  const sermon = makeNode("work/khutba-x", "work", { kind: "sermon", delivered: { by: "person/khatib" }, order: 2 });
  const poem = makeNode("work/poem-x", "work", { kind: "poem", authors: ["person/poet"], metre: "tawil" });
  const film = makeNode("screen/film-x", "screen", { format: "film", relevance: "primary", released: { edtf: "1976" }, countries: ["lb"] });
  const book = makeNode("work/book-x", "work", { kind: "book" });
  const qudsi = { ...makeNode("passage/muslim-2577", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "2577", text: "يا عبادي" }), tags: ["hadith-qudsi", "qudsi-zulm"], themes: ["ethics-and-character"] };
  const plainHadith = makeNode("passage/muslim-0001", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "1" });
  const dreamHadith = makeNode("passage/bukhari-3681", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "3681", text: "رأيت كأني أشرب لبناً" });
  const dreamAyah = makeNode("passage/quran-12-4", "passage", { unit: "ayah", work: "work/quran", sura: 12, aya: 4, text: "إذ قال يوسف لأبيه يا أبت إني رأيت أحد عشر كوكباً", translations: { en: { text: "I saw in a dream eleven planets" } } });
  const dreamConcept = { ...makeNode("concept/ahlam", "concept", { kind: "term" }), tags: ["dream-browser", "dream-concepts"] };
  const eschAyah = makeNode("passage/quran-75-1", "passage", { unit: "ayah", work: "work/quran", sura: 75, aya: 1, text: "لا أقسم بيوم القيامة" });
  const eschHadith = makeNode("passage/muslim-9998", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9998", text: "أشراط الساعة" });
  const eschConcept = { ...makeNode("concept/yaum-al-qiyama", "concept", { kind: "belief" }), tags: ["eschatology-browser", "eschatology-hereafter", "eschatology-qiyama"] };
  const eschFp = makeNode("passage/muwatta-9998", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9998", text: "اشتريت ساعة من السوق" });
  const sighting = makeNode("passage/bukhari-0002", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "2", text: "أرى في نافذة بيت أخي" });
  const expression = makeNode("passage/muwatta-1-187", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "1.187", text: "ما أعرف شيئاً مما أدركت عليه الناس إلا النداء بالصلاة", text_search: "بقي على حاله إلا النداء بالصلاة، تعبيراً عما رآه من تغير أحوال الناس." });
  const madhhabBook = makeNode("work/mughni-x", "work", { kind: "book" });
  const madhhabFaqih = { ...makeNode("person/faqih-x", "person"), tags: ["madhahib-browser", "mh-salaf", "mh-hanafi"] };
  const baytHadith = makeNode("passage/muslim-2408x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "2408x", text: "إني تارك فيكم ثقلين أحدهما كتاب الله والآخر أهل بيتي" });
  const baytAyah = makeNode("passage/quran-33-33x", "passage", { unit: "ayah", work: "work/quran", sura: 33, aya: 33, text: "إنما يريد الله ليذهب عنكم الرجس أهل البيت", translations: { en: { text: "Allah intends only to remove from you the impurity, O people of the house" } } });
  const baytExtra = makeNode("passage/quran-33-28", "passage", { unit: "ayah", work: "work/quran", sura: 33, aya: 28, text: "يا أيها النبي قل لأزواجك إن كنتن تردن الحياة" });
  const baytPerson = { ...makeNode("person/fatima-x", "person", { kind: "companion" }), tags: ["bayt-browser", "bayt-ahl"] };
  const baytEvent = { ...makeNode("event/ghadir-khumm-x", "event", { kind: "event" }), tags: ["bayt-browser", "bayt-mawaqif"] };
  const notBaytPharaoh = makeNode("passage/quran-2-49x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 49, text: "ونجيناكم من آل فرعون يسومونكم سوء العذاب وأغرقنا آل فرعون" });
  const notBaytAhlKitab = makeNode("passage/quran-5-15x", "passage", { unit: "ayah", work: "work/quran", sura: 5, aya: 15, text: "يا أهل الكتاب قد جاءكم رسولنا يبين لكم" });
  const notBaytQasim = makeNode("passage/muwatta-1-012x", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "1.012x", text: "بلغ مالكا أن القاسم بن محمد وسالم بن عبد الله كانوا يقولون" });
  const notBaytAhlBaytihi = makeNode("passage/muslim-1829x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "1829x", text: "والرجل راع على أهل بيته وهو مسؤول عنهم" });
  const compiled: Compiled = {
    generated: "2026-11-06T00:00:00Z", commit: null, coverage,
    nodes: [job, holder, fatwa, sermon, poem, film, book, qudsi, plainHadith, dreamHadith, dreamAyah, dreamConcept, eschAyah, eschHadith, eschConcept, eschFp, sighting, expression, madhhabBook, madhhabFaqih, baytHadith, baytAyah, baytExtra, baytPerson, baytEvent, notBaytPharaoh, notBaytAhlKitab, notBaytQasim, notBaytAhlBaytihi, makeNode("work/quran", "work", { genre: ["scripture"] }), makeNode("work/sahih-bukhari", "work", { genre: ["hadith"] }), makeNode("work/sahih-muslim", "work", { genre: ["hadith"] }), makeNode("work/muwatta-malik", "work", { genre: ["hadith"] })],
    edges: [
      { from: "work/fatwa-x", to: "person/mufti", type: "issued_by", inverse: true },
      { from: "work/mughni-x", to: "group/hanbali-madhhab", type: "mentions", inverse: false },
      { from: "group/hanbali-madhhab", to: "work/mughni-x", type: "mentioned_in", inverse: true },
    ],
  };

  it("writes jobs, fatwa, khutab, poetry and screens with their fields, edges, prose languages and job holders", () => {
    const data = featureApiData(compiled);
    expect(Object.keys(data).sort()).toEqual(["aayad.json", "ahkam.json", "akhlaq.json", "angels.json", "ansab.json", "arabiyya.json", "arkan.json", "asma.json", "atfal.json", "battles.json", "bayt.json", "bunuwwa.json", "collection.json", "companions.json", "cosmos.json", "dreams.json", "duas.json", "dukhul.json", "eschatology.json", "fatwa.json", "festivities.json", "funun.json", "ghayb.json", "halal.json", "hasanats.json", "heroes.json", "himam.json", "hisab.json", "hudud.json", "hukm.json", "ibadat.json", "imara.json", "islamic-economy.json", "itq.json", "jannas.json", "jinn-devils.json", "jobs.json", "juha.json", "kalam.json", "khulafa.json", "khutab.json", "maadin.json", "maahid.json", "maajim-sihah.json", "maajim.json", "madhahib.json", "magic.json", "masakin.json", "mawt.json", "messengers.json", "miracles.json", "muamalat.json", "mukatabat.json", "munazarat.json", "muqattaat.json", "nar.json", "nature.json", "nisa.json", "nubuwat.json", "numbers.json", "nuzul.json", "places.json", "poetry.json", "qiraat.json", "qiyama.json", "qudsi.json", "qurun.json", "ritha.json", "sayyiat.json", "screens.json", "sport.json", "tafsir.json", "tajwid.json", "tanmiya.json", "tasawwuf.json", "tibb.json", "trade.json", "ubuwwa.json", "uhud.json", "ukhuwwa.json", "ulama.json", "ulum.json", "umam.json", "umuma.json", "usra.json", "wasaya.json", "zakat.json"]);
    expect(data["qudsi.json"].items.map((i) => i.id)).toEqual(["passage/muslim-2577"]);
    expect(data["qudsi.json"].items[0]).toMatchObject({ work: "work/sahih-muslim", ref: "2577", hadith: "zulm", themes: ["ethics-and-character"] });
    expect(data["qudsi.json"].feature).toBe("hadith-qudsi-browser");
    expect(data["jobs.json"].items[0]).toMatchObject({ id: "job/scribe", domain: "court-administration", hirfa: false, holders: ["person/katib"], prose: ["ar"] });
    expect(data["fatwa.json"].items[0]).toMatchObject({ id: "work/fatwa-x", publisher: "group/dar-al-ifta", connections: [{ type: "issued_by", to: "person/mufti", inverse: true }] });
    expect(data["khutab.json"].items[0]).toMatchObject({ id: "work/khutba-x", delivered: { by: "person/khatib" }, order: 2 });
    expect(data["poetry.json"].items[0]).toMatchObject({ id: "work/poem-x", metre: "tawil", authors: ["person/poet"] });
    expect(data["screens.json"].items[0]).toMatchObject({ id: "screen/film-x", format: "film", countries: ["lb"] });
    expect(data["poetry.json"].items.map((i) => i.id)).not.toContain("work/book-x");
    expect(data["jobs.json"].feature).toBe("job-browser");
  });

  it("exports dreams: detected passages by corpus, tagged concepts by section tag, no sighting false positives", () => {
    const items = featureApiData(compiled)["dreams.json"].items;
    const ids = items.map((i) => i.id).sort();
    expect(ids).toEqual(["concept/ahlam", "passage/bukhari-3681", "passage/quran-12-4"]);
    expect(ids).not.toContain("passage/muwatta-1-187"); // «تعبيراً عما رآه» = "expression", not a dream
    expect(items.find((i) => i.id === "passage/bukhari-3681")).toMatchObject({ section: "sunnah", work: "work/sahih-bukhari" });
    expect(items.find((i) => i.id === "passage/quran-12-4")).toMatchObject({ section: "quran", sura: 12, aya: 4 });
    expect(items.find((i) => i.id === "concept/ahlam")).toMatchObject({ section: "concepts" });
  });

  it("exports duas: detected passages by corpus and kind, gated false positives, future-book inclusion", () => {
    const duaHadith = makeNode("passage/muslim-9997", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9997", text: "كان يقول: اللهم إني أعوذ بك من العجز والكسل" });
    const duaAyah = makeNode("passage/quran-40-60x", "passage", { unit: "ayah", work: "work/quran", sura: 40, aya: 60, text: "وقال ربكم ادعوني أستجب لكم" });
    const duaMention = makeNode("passage/muwatta-9997", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9997", text: "أفضل الدعاء دعاء يوم عرفة" });
    const callFp = makeNode("passage/quran-16-125x", "passage", { unit: "ayah", work: "work/quran", sura: 16, aya: 125, text: "ادع إلى سبيل ربك بالحكمة والموعظة الحسنة" });
    const falseGod = makeNode("passage/quran-7-195x", "passage", { unit: "ayah", work: "work/quran", sura: 7, aya: 195, text: "قل ادعوا شركاءكم ثم كيدون فلا تنظرون" });
    const summonFp = makeNode("passage/muwatta-9998", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9998", text: "فدعا له بسوط فأتي بسوط مكسور" });
    const claimFp = makeNode("passage/muwatta-9999", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9999", text: "ادعى الرجل أنه من الصالحين" });
    const futureBook = makeNode("passage/futurebook-1", "passage", { unit: "hadith", work: "work/future-tahdhib", ref: "1", text: "قال الشيخ: كان يدعو في سجوده اللهم لك الحمد" });
    const duaConcept = { ...makeNode("practice/dua", "practice", { kind: "practice" }), tags: ["dua-browser"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, duaHadith, duaAyah, duaMention, callFp, falseGod, summonFp, claimFp, futureBook, duaConcept] });
    const items = data["duas.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/muslim-9997");
    expect(ids).toContain("passage/quran-40-60x");
    expect(ids).toContain("passage/muwatta-9997");
    expect(ids).toContain("practice/dua");
    expect(ids).toContain("passage/futurebook-1"); // a book harvested later lands automatically
    expect(ids).not.toContain("passage/quran-16-125x"); // «ادع إلى» is da'wa preaching, not supplication
    expect(ids).not.toContain("passage/quran-7-195x"); // «ادعوا شركاءكم» calls false gods
    expect(ids).not.toContain("passage/muwatta-9998"); // «دعا له بسوط» is a summons, not a supplication
    expect(ids).not.toContain("passage/muwatta-9999"); // «ادعى» is "claimed", not supplicated
    expect(items.find((i) => i.id === "passage/muslim-9997")).toMatchObject({ section: "sunnah", dua_kind: "formula" });
    expect(items.find((i) => i.id === "passage/quran-40-60x")).toMatchObject({ section: "quran", dua_kind: "mention" });
    expect(items.find((i) => i.id === "passage/muwatta-9997")).toMatchObject({ section: "sunnah", dua_kind: "mention" });
    expect(items.find((i) => i.id === "practice/dua")).toMatchObject({ section: "curated", dua_kind: null });
    expect(featureApiData(compiled)["duas.json"].feature).toBe("dua-browser");
    expect(duaKindOf(duaHadith as any)).toBe("formula");
    expect(duaSignalsOf(callFp as any)).toEqual([]);
  });

  it("exports ibadat: detected passages by corpus and kind, worship topics, false-god and argument gates, du'a inherited", () => {
    const salatAyah = makeNode("passage/quran-2-43x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 43, text: "وأقيموا الصلاة وآتوا الزكاة واركعوا مع الراكعين" });
    const iyyakaAyah = makeNode("passage/quran-1-5x", "passage", { unit: "ayah", work: "work/quran", sura: 1, aya: 5, text: "إياك نعبد وإياك نستعين" });
    const dhikrHadith = makeNode("passage/muslim-9996", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9996", text: "كان يقول سبحان الله وبحمده مائة مرة" });
    const duaPassage = makeNode("passage/muslim-9997", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9997", text: "كان يقول: اللهم إني أعوذ بك من العجز والكسل" });
    const idolsFp = makeNode("passage/quran-7-70x", "passage", { unit: "ayah", work: "work/quran", sura: 7, aya: 70, text: "أتعبدون الأصنام وتتركون ربكم" });
    const argueFp = makeNode("passage/quran-2-258x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 258, text: "احتج على إبراهيم في ربه" });
    const futureBook = makeNode("passage/futurebook-2", "passage", { unit: "hadith", work: "work/future-adhkar", ref: "2", text: "قال الشيخ: من قال لا إله إلا الله وحده لا شريك له" });
    const ibadatPractice = { ...makeNode("practice/salah", "practice", { kind: "practice" }), tags: ["ibadat-browser"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, salatAyah, iyyakaAyah, dhikrHadith, duaPassage, idolsFp, argueFp, futureBook, ibadatPractice] });
    const items = data["ibadat.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-2-43x");
    expect(ids).toContain("passage/quran-1-5x");
    expect(ids).toContain("passage/muslim-9996");
    expect(ids).toContain("passage/muslim-9997"); // du'a inherited from the Du'a detector
    expect(ids).toContain("practice/salah");
    expect(ids).toContain("passage/futurebook-2"); // a book harvested later lands automatically
    expect(ids).not.toContain("passage/quran-7-70x"); // worship of idols is out of scope
    expect(ids).not.toContain("passage/quran-2-258x"); // احتجّ is argument, not hajj
    expect(items.find((i) => i.id === "passage/quran-2-43x")).toMatchObject({ section: "quran", ibadat_kind: "act" });
    expect(items.find((i) => i.id === "passage/quran-1-5x")).toMatchObject({ section: "quran", ibadat_kind: "act" });
    expect(items.find((i) => i.id === "practice/salah")).toMatchObject({ section: "curated", ibadat_kind: null });
    expect(ibadatTopicsOf(salatAyah as any)).toEqual(expect.arrayContaining(["salah", "zakat"]));
    expect(ibadatTopicsOf(duaPassage as any)).toContain("dua");
    expect(featureApiData(compiled)["ibadat.json"].feature).toBe("ibadat-browser");
    expect(ibadatKindOf(iyyakaAyah as any)).toBe("act");
    expect(ibadatSignalsOf(argueFp as any)).toEqual([]);
  });

  it("exports akhlaq: detected passages by corpus, track, kind and topic; ambiguity gates; curated records; future-book inclusion", () => {
    const ribaAyah = makeNode("passage/quran-2-275x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 275, text: "وأحل الله البيع وحرم الربا" });
    const uqudAyah = makeNode("passage/quran-5-1x", "passage", { unit: "ayah", work: "work/quran", sura: 5, aya: 1, text: "يا أيها الذين آمنوا أوفوا بالعقود" });
    const ghibaAyah = makeNode("passage/quran-49-12x", "passage", { unit: "ayah", work: "work/quran", sura: 49, aya: 12, text: "يا أيها الذين آمنوا اجتنبوا كثيراً من الظن ولا تجسسوا ولا يغتب بعضكم بعضاً" });
    const nifaqHadith = makeNode("passage/muslim-59x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "59x", text: "آية المنافق ثلاث إذا حدث كذب وإذا عاهد أخلف وإذا اؤتمن خان" });
    const mutaffifAyah = makeNode("passage/quran-83-1x", "passage", { unit: "ayah", work: "work/quran", sura: 83, aya: 1, text: "ويل للمطففين الذين إذا اكتالوا على الناس يستوفون" });
    const rabaFp = makeNode("passage/quran-23-50x", "passage", { unit: "ayah", work: "work/quran", sura: 23, aya: 50, text: "فربا واستوى على قرار ذي ماء" });
    const bayahFp = makeNode("passage/muwatta-9990", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9990", text: "بايعوا النبي تحت الشجرة بيعة الرضوان" });
    const iddaFp = makeNode("passage/muwatta-9991", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9991", text: "ما تعدونها في عدة أيام" });
    const futureBook = makeNode("passage/adober-1", "passage", { work: "work/al-adab-al-mufrad", ref: "1", text: "قال أبو هريرة: من كان يؤمن بالله واليوم الآخر فليكرم جاره" });
    const akhlaqConcept = { ...makeNode("concept/akhlaq", "concept", { kind: "ethical" }), tags: ["akhlaq-browser", "akhlaq-akhlaq"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, ribaAyah, uqudAyah, ghibaAyah, nifaqHadith, mutaffifAyah, rabaFp, bayahFp, iddaFp, futureBook, akhlaqConcept] });
    const items = data["akhlaq.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-2-275x");
    expect(ids).toContain("passage/muslim-59x");
    expect(ids).toContain("passage/adober-1");
    expect(ids).toContain("concept/akhlaq");
    expect(items.find((i) => i.id === "passage/quran-2-275x")).toMatchObject({ section: "quran", akhlaq_kind: "dealing" });
    expect(items.find((i) => i.id === "passage/muslim-59x")).toMatchObject({ section: "sunnah" });
    expect(items.find((i) => i.id === "passage/adober-1")).toMatchObject({ section: "books" });
    expect(items.find((i) => i.id === "concept/akhlaq")).toMatchObject({ section: "curated", akhlaq_kind: null });
    expect(featureApiData(compiled)["akhlaq.json"].feature).toBe("akhlaq-browser");
    expect(akhlaqTopicsOf(ribaAyah as any)).toEqual(expect.arrayContaining(["riba", "bay"]));
    expect(akhlaqTracksOf(ribaAyah as any)).toContain("muamalat");
    expect(akhlaqTopicsOf(ghibaAyah as any)).toContain("ghiba");
    expect(akhlaqTopicsOf(mutaffifAyah as any)).toContain("mizan");
    expect(akhlaqKindOf(nifaqHadith as any)).toBe("vice");
    expect(akhlaqSignalsOf(rabaFp as any)).toEqual([]);
    expect(akhlaqSignalsOf(bayahFp as any)).toEqual([]);
    expect(akhlaqSignalsOf(iddaFp as any)).toEqual([]);
  });

  it("exports nar: hellfire names, gated nar lexeme, worldly-fire shelf, curated records, future-book inclusion", () => {
    const hellAyah = makeNode("passage/quran-2-24x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 24, text: "فاتقوا النار التي وقودها الناس والحجارة أعدت للكافرين" });
    const nameAyah = makeNode("passage/quran-74-26x", "passage", { unit: "ayah", work: "work/quran", sura: 74, aya: 26, text: "سأصليه سقر" });
    const ittaquHadith = makeNode("passage/muslim-2299", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "2299", text: "اتقوا النار ولو بشق تمرة" });
    const ibrahimAyah = makeNode("passage/quran-21-69x", "passage", { unit: "ayah", work: "work/quran", sura: 21, aya: 69, text: "قلنا يا نار كوني بردا وسلاما على إبراهيم" });
    const dinarFp = makeNode("passage/muwatta-2299", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "2299", text: "اشترى الثوب بدينارين من السوق" });
    const minarFp = makeNode("passage/muwatta-2300", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "2300", text: "وقف على منار المسجد فأنار المصابيح" });
    const futureBook = makeNode("passage/takhwif-1", "passage", { work: "work/takhwif-min-al-nar", ref: "1", text: "قال ابن رجب: جهنم دار عذاب أعدها الله للكافرين" });
    const narConcept = { ...makeNode("concept/jahannam", "concept", { kind: "belief" }), tags: ["nar-browser", "nar-doctrine"] };
    const dunyaConcept = { ...makeNode("concept/fire", "concept", { kind: "natural" }), tags: ["nar-browser", "nar-dunya"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, hellAyah, nameAyah, ittaquHadith, ibrahimAyah, dinarFp, minarFp, futureBook, narConcept, dunyaConcept] });
    const items = data["nar.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-2-24x");
    expect(ids).toContain("passage/quran-74-26x");
    expect(ids).toContain("passage/muslim-2299");
    expect(ids).toContain("passage/quran-21-69x");
    expect(ids).toContain("passage/takhwif-1"); // a hellfire book harvested later lands automatically
    expect(ids).toContain("concept/jahannam");
    expect(ids).toContain("concept/fire");
    expect(ids).not.toContain("passage/muwatta-2299"); // دينار is a coin, not a fire
    expect(ids).not.toContain("passage/muwatta-2300"); // منار/أنار are not the «نار» lexeme
    expect(items.find((i) => i.id === "passage/quran-2-24x")).toMatchObject({ section: "quran", nar_kind: "hellfire" });
    expect(items.find((i) => i.id === "passage/muslim-2299")).toMatchObject({ section: "sunnah", nar_kind: "hellfire" });
    expect(items.find((i) => i.id === "passage/quran-21-69x")).toMatchObject({ section: "dunya", nar_kind: "worldly" });
    expect(items.find((i) => i.id === "passage/takhwif-1")).toMatchObject({ section: "books", nar_kind: "hellfire" });
    expect(items.find((i) => i.id === "concept/jahannam")).toMatchObject({ section: "curated", nar_kind: null });
    expect(items.find((i) => i.id === "concept/fire")).toMatchObject({ section: "dunya", nar_kind: null });
    expect(featureApiData(compiled)["nar.json"].feature).toBe("nar-browser");
    expect(narKindOf(hellAyah as any)).toBe("hellfire");
    expect(narKindOf(ibrahimAyah as any)).toBe("worldly");
    expect(narSignalsOf(dinarFp as any)).toEqual([]);
    expect(narSignalsOf(minarFp as any)).toEqual([]);
  });

  it("exports nubuwat: detected passages by corpus and topic, tagged records, ambiguous-form gates", () => {
    const prophecyHadith = makeNode("passage/muslim-8877", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8877", text: "ليأتين عليكم من بعدي اشياء" });
    const miracleHadith = makeNode("passage/bukhari-8877", "passage", { unit: "hadith", work: "work/sahih-al-bukhari", ref: "8877", text: "انشق القمر نصفين" });
    const genericFp = makeNode("passage/muwatta-8877", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "8877", text: "كان ياتي بالليل فيصلي" });
    const nubConcept = { ...makeNode("concept/dalail-al-nubuwwa", "concept", { kind: "term" }), tags: ["nubuwat-browser", "nubuwat-nubuwwa"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, prophecyHadith, miracleHadith, genericFp, nubConcept], edges: compiled.edges });
    const items = data["nubuwat.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/muslim-8877");
    expect(ids).toContain("passage/bukhari-8877");
    expect(ids).toContain("concept/dalail-al-nubuwwa");
    expect(ids).not.toContain("passage/muwatta-8877"); // «ياتي» without a prophecy collocation is not a prediction
    expect(items.find((i) => i.id === "passage/muslim-8877")).toMatchObject({ section: "sunnah", topics: ["nubuwat"] });
    expect(items.find((i) => i.id === "passage/bukhari-8877")).toMatchObject({ section: "sunnah", topics: ["muajizat"] });
    expect(items.find((i) => i.id === "concept/dalail-al-nubuwwa")).toMatchObject({ section: "curated", topics: ["nubuwwa"] });
    expect(featureApiData(compiled)["nubuwat.json"].feature).toBe("nubuwat-browser");
  });

  it("exports sayyiat: the full sins theme by corpus and kind, gated ambiguous forms, exclusions, future-book inclusion", () => {
    const sayyiHadith = makeNode("passage/muslim-9996", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9996", text: "إن الله كتب الحسنات والسيئات" });
    const sayyiAyah = makeNode("passage/quran-11-114x", "passage", { unit: "ayah", work: "work/quran", sura: 11, aya: 114, text: "إن الحسنات يذهبن السيئات" });
    const ithmMention = makeNode("passage/muwatta-9996", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9996", text: "البر حسن الخلق والإثم ما حاك في نفسك" });
    const asaHadith = makeNode("passage/bukhari-9996", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "9996", text: "يبسط يده بالليل ليتوب مسيء النهار" });
    const nisaFp = makeNode("passage/muwatta-9997", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9997", text: "خرج النبي إلى النساء في المساجد" });
    const masaFp = makeNode("passage/muwatta-9998", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9998", text: "كان رسول الله يصلي صلاة المساء" });
    const asasFp = makeNode("passage/quran-2-214x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 214, text: "ألم يأن للذين آمنوا أن تخشع قلوبهم لذكر الله لما نزل من الحق" });
    const kohlFp = makeNode("passage/poem-x-ithmid", "passage", { unit: "verse", work: "work/poem-x", ref: "2", text: "لا تكحلن العين بعدي إثمد" });
    const braceletFp = makeNode("passage/poem-x-misam", "passage", { unit: "verse", work: "work/poem-x", ref: "3", text: "وشم في نواشر معصم" });
    const kabiraOnly = makeNode("passage/muwatta-9999", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9999", text: "سكن في دار كبيرة من الدور" });
    const pairGated = makeNode("passage/quran-18-49x", "passage", { unit: "ayah", work: "work/quran", sura: 18, aya: 49, text: "لا يغادر صغيرة ولا كبيرة إلا أحصاها وترى المجرمين مشفقين" });
    const waterskinFp = makeNode("passage/muwatta-1-166", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "1.166", text: "أمر رسول الله بذنوب من ماء فصب على ذلك المكان" });
    const futureBook = makeNode("passage/futurebook-2", "passage", { unit: "hadith", work: "work/future-targhib", ref: "1", text: "ومن هم بسيئة لم تكتب عليه" });
    const sayyiatConcept = { ...makeNode("concept/al-sayyiat", "concept", { kind: "ethical" }), tags: ["sayyiat-browser"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, sayyiHadith, sayyiAyah, ithmMention, asaHadith, nisaFp, masaFp, asasFp, kohlFp, braceletFp, kabiraOnly, pairGated, waterskinFp, futureBook, sayyiatConcept] });
    const items = data["sayyiat.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/muslim-9996");
    expect(ids).toContain("passage/quran-11-114x");
    expect(ids).toContain("passage/muwatta-9996");
    expect(ids).toContain("passage/bukhari-9996");
    expect(ids).toContain("passage/quran-18-49x");
    expect(ids).toContain("passage/futurebook-2"); // a book harvested later lands automatically
    expect(ids).toContain("concept/al-sayyiat");
    expect(ids).not.toContain("passage/muwatta-9997"); // «النساء» hides «ساء» inside it
    expect(ids).not.toContain("passage/muwatta-9998"); // «مساء» is evening, not evil
    expect(ids).not.toContain("passage/quran-2-214x"); // «البأساء» is hardship
    expect(ids).not.toContain("passage/poem-x-ithmid"); // «إثمد» is kohl
    expect(ids).not.toContain("passage/poem-x-misam"); // «معصم» is a bracelet
    expect(ids).not.toContain("passage/muwatta-9999"); // «كبيرة» = "big" without a sin signal
    expect(ids).not.toContain("passage/muwatta-1-166"); // «ذنوب» waterskins — id-level exclusion
    expect(items.find((i) => i.id === "passage/muslim-9996")).toMatchObject({ section: "sunnah", sayyiat_kind: "sayyi" });
    expect(items.find((i) => i.id === "passage/quran-11-114x")).toMatchObject({ section: "quran", sayyiat_kind: "sayyi" });
    expect(items.find((i) => i.id === "passage/muwatta-9996")).toMatchObject({ section: "sunnah", sayyiat_kind: "related" });
    expect(items.find((i) => i.id === "passage/bukhari-9996")).toMatchObject({ section: "sunnah", sayyiat_kind: "related" });
    expect(items.find((i) => i.id === "passage/quran-18-49x")).toMatchObject({ section: "quran" });
    expect(items.find((i) => i.id === "concept/al-sayyiat")).toMatchObject({ section: "curated", sayyiat_kind: null });
    expect(featureApiData(compiled)["sayyiat.json"].feature).toBe("sayyiat-browser");
    expect(sayyiatKindOf(sayyiHadith as any)).toBe("sayyi");
    expect(sayyiatKindOf(ithmMention as any)).toBe("related");
    expect(sayyiatSignalsOf(nisaFp as any)).toEqual([]);
    expect(sayyiatSignalsOf(kohlFp as any)).toEqual([]);
    expect(sayyiatSignalsOf(braceletFp as any)).toEqual([]);
    expect(sayyiatSignalsOf(kabiraOnly as any)).toEqual([]);
    expect(sayyiatSignalsOf(pairGated as any)).toEqual(expect.arrayContaining(["kabira", "saghiira", "ijrim"]));
  });

  it("exports ahkam: the degrees of obligation by corpus and topic, the Qur'an table, gated weak signals, blanked senses, future-book inclusion", () => {
    const mk = (id: string, work: string, text: string, extra: Record<string, unknown> = {}) => makeNode(id, "passage", { unit: work === "work/quran" ? "ayah" : "hadith", work, text, ...extra });
    // Qur'an verses enter by the reviewed table only: 2:183 is listed under fard; a verse outside the table is not picked
    const tableAyah = mk("passage/quran-2-183", "work/quran", "نص الآية من سجلها", { sura: 2, aya: 183 });
    const offTableAyah = mk("passage/quran-2-8", "work/quran", "نص آية خارج الجدول فيه كلمة واجب", { sura: 2, aya: 8 });
    const qudsi = mk("passage/bukhari-6502x", "work/sahih-bukhari", "وما تقرب إلي عبدي بشيء أحب إلي مما افترضت عليه وما يزال عبدي يتقرب إلي بالنوافل حتى أحبه");
    const ghusl = mk("passage/bukhari-879x", "work/sahih-bukhari", "غسل يوم الجمعة واجب على كل محتلم");
    const siwak = mk("passage/bukhari-887x", "work/sahih-bukhari", "لولا أن أشق على أمتي لأمرتهم بالسواك مع كل صلاة");
    const qila = mk("passage/bukhari-1477x", "work/sahih-bukhari", "إن الله كره لكم ثلاثا قيل وقال وإضاعة المال وكثرة السؤال");
    const muhaqqarat = mk("passage/ahmad-x", "work/musnad-ahmad", "إياكم ومحقرات الذنوب");
    const rukhsa = mk("passage/ahmad-y", "work/musnad-ahmad", "إن الله يحب أن تؤتى رخصه كما يحب أن تؤتى عزائمه");
    const taa = mk("passage/bukhari-7137x", "work/sahih-bukhari", "من أطاعني فقد أطاع الله ومن عصاني فقد عصى الله");
    const haram = mk("passage/muslim-1579x", "work/sahih-muslim", "إن الذي حرم شربها حرم بيعها");
    const futureBook = mk("passage/futurebook-ahkam-1", "work/future-book", "وصلاة الجنازة فرض كفاية إذا قام به البعض سقط عن الباقين", { unit: "chapter", ref: "1" });
    // false positives: the shares of inheritance, a stipend, a reward falling due, the horse, a purpose clause, a single weak signal
    const inheritFp = mk("passage/fp-1", "work/future-book", "ألحقوا الفرائض بأهلها فما بقي فلأولى رجل ذكر", { unit: "chapter" });
    const stipendFp = mk("passage/fp-2", "work/future-book", "وكان عمر قد فرض له في ألفين من العطاء", { unit: "chapter" });
    const rewardFp = mk("passage/fp-3", "work/future-book", "من فعل ذلك وجبت له الجنة", { unit: "chapter" });
    const horseFp = mk("passage/fp-4", "work/future-book", "فركب فرسا لأبي طلحة يقال له المندوب", { unit: "chapter" });
    const purposeFp = mk("passage/fp-5", "work/future-book", "كان يتخولنا بالموعظة كراهية السآمة علينا", { unit: "chapter" });
    const weakOnly = mk("passage/fp-6", "work/future-book", "دبر كل صلاة مكتوبة", { unit: "chapter" });
    const concept = { ...makeNode("concept/fard-kifaya", "concept", { kind: "legal" }), tags: ["ahkam-browser", "ahkam-fard-kifaya"] };
    const compiled = { nodes: [tableAyah, offTableAyah, qudsi, ghusl, siwak, qila, muhaqqarat, rukhsa, taa, haram, futureBook, inheritFp, stipendFp, rewardFp, horseFp, purposeFp, weakOnly, concept, makeNode("work/quran", "work", { genre: ["scripture"] }), makeNode("work/sahih-bukhari", "work", { genre: ["hadith"] }), makeNode("work/sahih-muslim", "work", { genre: ["hadith"] }), makeNode("work/musnad-ahmad", "work", { genre: ["hadith"] }), makeNode("work/future-book", "work", { genre: ["fiqh"] })], edges: [] } as any;
    const data = featureApiData(compiled);
    const items = data["ahkam.json"].items;
    const ids = items.map((i) => i.id);
    for (const id of ["passage/quran-2-183", "passage/bukhari-6502x", "passage/bukhari-879x", "passage/bukhari-887x", "passage/bukhari-1477x", "passage/ahmad-x", "passage/ahmad-y", "passage/bukhari-7137x", "passage/muslim-1579x", "passage/futurebook-ahkam-1", "concept/fard-kifaya"]) expect(ids).toContain(id);
    for (const id of ["passage/quran-2-8", "passage/fp-1", "passage/fp-2", "passage/fp-3", "passage/fp-4", "passage/fp-5", "passage/fp-6"]) expect(ids).not.toContain(id);
    expect(items.find((i) => i.id === "passage/quran-2-183")).toMatchObject({ section: "quran", topics: ["fard"], signals: ["fard:quran-table"] });
    expect(items.find((i) => i.id === "passage/bukhari-6502x")).toMatchObject({ section: "sunnah", topics: ["fard", "mustahabb"] });
    expect(items.find((i) => i.id === "passage/bukhari-879x")!.topics).toEqual(expect.arrayContaining(["fard-ayn", "wajib"]));
    expect(items.find((i) => i.id === "passage/bukhari-887x")).toMatchObject({ topics: ["mustahabb"] });
    expect(items.find((i) => i.id === "passage/bukhari-1477x")).toMatchObject({ topics: ["makruh"] });
    expect(items.find((i) => i.id === "passage/ahmad-x")).toMatchObject({ topics: ["saghair"] });
    expect(items.find((i) => i.id === "passage/ahmad-y")).toMatchObject({ topics: ["mubah"] });
    expect(items.find((i) => i.id === "passage/bukhari-7137x")).toMatchObject({ topics: ["taat"] });
    expect(items.find((i) => i.id === "passage/muslim-1579x")).toMatchObject({ topics: ["haram"] });
    expect(items.find((i) => i.id === "passage/futurebook-ahkam-1")).toMatchObject({ section: "books" });
    expect(items.find((i) => i.id === "passage/futurebook-ahkam-1")!.topics).toEqual(expect.arrayContaining(["fard", "fard-kifaya"]));
    expect(items.find((i) => i.id === "concept/fard-kifaya")).toMatchObject({ section: "curated", topics: ["fard-kifaya"] });
    expect(data["ahkam.json"].feature).toBe("ahkam-browser");
    expect(ahkamSignalsOf(weakOnly as any)).toEqual([]);
    expect(ahkamTopicsOf(qila as any)).toEqual(["makruh"]);
    // the harvest gate: weak signals never admit
    expect(ahkamHitsOfText(ahkamFold("دبر كل صلاة مكتوبة والسمع والطاعة"), true)).toEqual([]);
    expect(ahkamHitsOfText(ahkamFold("دبر كل صلاة مكتوبة والسمع والطاعة")).length).toBe(3);
    // every theme of the scale is a theme of the browser, and the table names only real themes
    for (const d of AHKAM_SCALE) for (const t of d.topics) expect(AHKAM_TOPICS).toContain(t);
    for (const topics of AHKAM_QURAN.values()) for (const t of topics) expect(AHKAM_TOPICS).toContain(t);
    expect(AHKAM_QURAN.get("passage/quran-9-122")).toEqual(["fard-kifaya"]);
  });

  it("exports arkan: the pillars of Islam and of faith, the branches of faith and the traits of the believer by corpus and topic, the Qur'an table, gated weak signals, future-book inclusion", () => {
    const mk = (id: string, work: string, text: string, extra: Record<string, unknown> = {}) => makeNode(id, "passage", { unit: work === "work/quran" ? "ayah" : "hadith", work, text, ...extra });
    // Qur'an verses enter by the reviewed table only, never by the lexicon: 2:177 is listed under three themes; a verse outside the table is not picked
    const tableAyah = mk("passage/quran-2-177", "work/quran", "نص الآية من سجلها", { sura: 2, aya: 177 });
    const offTableAyah = mk("passage/quran-2-8", "work/quran", "ومن الناس من يقول آمنا بالله وباليوم الآخر", { sura: 2, aya: 8 });
    const buniya = mk("passage/bukhari-8x", "work/sahih-bukhari", "بني الإسلام على خمس شهادة أن لا إله إلا الله وأن محمدا رسول الله وإقام الصلاة وإيتاء الزكاة والحج وصوم رمضان");
    const jibril = mk("passage/muslim-8x", "work/sahih-muslim", "قال فأخبرني عن الإيمان قال أن تؤمن بالله وملائكته وكتبه ورسله واليوم الآخر وتؤمن بالقدر خيره وشره");
    const shuab = mk("passage/muslim-35x", "work/sahih-muslim", "الإيمان بضع وسبعون شعبة والحياء شعبة من الإيمان");
    const mathal = mk("passage/muslim-2586x", "work/sahih-muslim", "مثل المؤمنين في توادهم وتراحمهم وتعاطفهم مثل الجسد");
    const futureBook = mk("passage/futurebook-arkan-1", "work/future-book", "وذكر أن أركان الإسلام خمسة لا يتم الدين إلا بها", { unit: "chapter", ref: "1" });
    // false positives: a footnote citing the book's title, a mountain pass, a single weak signal
    const titleFp = mk("passage/footnote-x", "work/future-book", "أخرجه البيهقي في شعب الإيمان عن أنس", { unit: "chapter" });
    const passFp = mk("passage/sira-x", "work/future-book", "فنزلوا في شعب من شعاب مكة", { unit: "chapter" });
    const weakOnly = mk("passage/weak-x", "work/future-book", "والناس يتكلمون في زيادة الإيمان", { unit: "chapter" });
    const leaveFp = mk("passage/leave-x", "work/future-book", "ويخرج الرجل من الإيمان إلى الإسلام", { unit: "chapter" });
    const concept = { ...makeNode("concept/shuab-al-iman", "concept", { kind: "doctrine" }), tags: ["arkan-browser", "arkan-shuab"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, tableAyah, offTableAyah, buniya, jibril, shuab, mathal, futureBook, titleFp, passFp, weakOnly, leaveFp, concept] });
    const items = data["arkan.json"].items;
    const ids = items.map((i) => i.id);
    for (const id of ["passage/quran-2-177", "passage/bukhari-8x", "passage/muslim-8x", "passage/muslim-35x", "passage/muslim-2586x", "passage/futurebook-arkan-1", "concept/shuab-al-iman"]) expect(ids).toContain(id);
    for (const id of ["passage/quran-2-8", "passage/footnote-x", "passage/sira-x", "passage/weak-x", "passage/leave-x"]) expect(ids).not.toContain(id);
    expect(items.find((i) => i.id === "passage/quran-2-177")).toMatchObject({ section: "quran", topics: ["islam", "iman", "shuab"] });
    expect(items.find((i) => i.id === "passage/bukhari-8x")).toMatchObject({ section: "sunnah", topics: ["islam"] });
    expect(items.find((i) => i.id === "passage/muslim-8x")).toMatchObject({ section: "sunnah", topics: ["iman"] });
    expect(items.find((i) => i.id === "passage/muslim-35x")).toMatchObject({ section: "sunnah", topics: ["shuab"] });
    expect(items.find((i) => i.id === "passage/muslim-2586x")).toMatchObject({ section: "sunnah", topics: ["khisal"] });
    expect(items.find((i) => i.id === "passage/futurebook-arkan-1")).toMatchObject({ section: "books", topics: ["islam"] });
    expect(items.find((i) => i.id === "concept/shuab-al-iman")).toMatchObject({ section: "curated", topics: ["shuab"], signals: [] });
    expect(featureApiData(compiled)["arkan.json"].feature).toBe("arkan-browser");
    expect(arkanSignalsOf(buniya as any)).toEqual(expect.arrayContaining(["islam:buniya", "islam:khams"]));
    expect(arkanTopicsOf(jibril as any)).toEqual(["iman"]);
    expect(arkanSignalsOf(weakOnly as any)).toEqual([]);
    // the harvest gate: weak signals never admit a text, a strong one carries them
    expect(arkanHitsOfText(arkanFold("الإيمان بالملائكة والإيمان يزيد وينقص"), true)).toEqual([]);
    expect(arkanHitsOfText(arkanFold("الإيمان بالملائكة والإيمان يزيد وينقص")).length).toBe(2);
    // every verse of the table names a real sura:aya shape and at least one theme
    for (const [id, topics] of ARKAN_QURAN) { expect(id).toMatch(/^passage\/quran-\d+-\d+$/); expect(topics.length).toBeGreaterThan(0); }
  });

  it("exports hudud: limits, penalties and major sins by corpus and kind, gated weak signals, exclusions, future-book inclusion", () => {
    const hududAyah = makeNode("passage/quran-2-229x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 229, text: "تلك حدود الله فلا تعتدوها" });
    const zinaAyah = makeNode("passage/quran-24-2x", "passage", { unit: "ayah", work: "work/quran", sura: 24, aya: 2, text: "الزانية والزاني فاجلدوا كل واحد منهما مائة جلدة" });
    const qatAyah = makeNode("passage/quran-5-38x", "passage", { unit: "ayah", work: "work/quran", sura: 5, aya: 38, text: "والسارق والسارقة فاقطعوا أيديهما" });
    const mubiqatHadith = makeNode("passage/muslim-0089x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "89x", text: "قال رسول الله اجتنبوا السبع الموبقات" });
    const densityPassage = makeNode("passage/tirmidhi-2625x", "passage", { unit: "hadith", work: "work/jami-al-tirmidhi", ref: "2625x", text: "في الزنا والسرقة من أصاب من ذلك شيئا فأقيم فيه الحد" });
    const tarjumaFp = makeNode("passage/musnad-9991", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9991", text: "وذكره في ترجمة أبي بكر رضي الله عنه" });
    const swordsFp = makeNode("passage/bukhari-4265x", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "4265x", text: "انقطعت في يدي يوم مؤتة تسعة أسياف" });
    const tazirFp = makeNode("passage/quran-48-9x", "passage", { unit: "ayah", work: "work/quran", sura: 48, aya: 9, text: "لتؤمنوا بالله ورسوله وتعزروه وتوقروه" });
    const guessFp = makeNode("passage/quran-18-22", "passage", { unit: "ayah", work: "work/quran", sura: 18, aya: 22, text: "سيقولون ثلاثة رابعهم كلبهم ويقولون خمسة سادسهم كلبهم رجما بالغيب" });
    const weakOnly = makeNode("passage/muwatta-9995", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9995", text: "وسار بين حدود المدينة" });
    const futureBook = makeNode("passage/futurefiqh-1", "passage", { unit: "hadith", work: "work/future-hidaya", ref: "1", text: "ويجب عليه الرجم إذا زنى" });
    const hududConcept = { ...makeNode("concept/hudud-allah-wal-kabair", "concept", { kind: "legal" }), tags: ["hudud-browser"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, hududAyah, zinaAyah, qatAyah, mubiqatHadith, densityPassage, tarjumaFp, swordsFp, tazirFp, guessFp, weakOnly, futureBook, hududConcept] });
    const items = data["hudud.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-2-229x");        // «حدود الله»
    expect(ids).toContain("passage/quran-24-2x");         // «فاجلدوا» punishment flogging
    expect(ids).toContain("passage/quran-5-38x");         // «فاقطعوا أيديهما» the amputated hand
    expect(ids).toContain("passage/muslim-0089x");        // «السبع الموبقات»
    expect(ids).toContain("passage/tirmidhi-2625x");      // «الحد»+«الزنا»+«السرقة» density admission
    expect(ids).toContain("passage/futurefiqh-1");        // a book harvested later lands automatically
    expect(ids).toContain("concept/hudud-allah-wal-kabair");
    expect(ids).not.toContain("passage/musnad-9991");     // «ترجمة» biography, not stoning
    expect(ids).not.toContain("passage/bukhari-4265x");   // «انقطعت» broke, not «قطع»
    expect(ids).not.toContain("passage/quran-48-9x");     // «تعزّروه» honour, not «تعزير»
    expect(ids).not.toContain("passage/quran-18-22");     // «رجما بالغيب» guessing — id-level exclusion
    expect(ids).not.toContain("passage/muwatta-9995");    // lone weak «حدود» (borders)
    expect(items.find((i) => i.id === "passage/quran-2-229x")).toMatchObject({ section: "quran", hudud_kind: "hudud" });
    expect(items.find((i) => i.id === "passage/muslim-0089x")).toMatchObject({ section: "sunnah", hudud_kind: "kabair" });
    expect(items.find((i) => i.id === "passage/tirmidhi-2625x")).toMatchObject({ section: "sunnah", hudud_kind: "hudud" });
    expect(items.find((i) => i.id === "concept/hudud-allah-wal-kabair")).toMatchObject({ section: "curated", hudud_kind: null });
    expect(featureApiData(compiled)["hudud.json"].feature).toBe("hudud-browser");
    expect(hududKindOf(mubiqatHadith as any)).toBe("kabair");
    expect(hududSignalsOf(tarjumaFp as any)).toEqual([]);
    expect(hududSignalsOf(swordsFp as any)).toEqual([]);
    expect(hududSignalsOf(tazirFp as any)).toEqual([]);
    expect(hududSignalsOf(weakOnly as any)).toEqual([]);
  });

  it("exports halal: the lawful and the unlawful by corpus and kind, scope exclusions, gated weak signals, future-book inclusion", () => {
    const mk = (id: string, work: string, text: string, extra: Record<string, unknown> = {}) => makeNode(id, "passage", { unit: work === "work/quran" ? "ayah" : "hadith", work, text, ...extra });
    const haramAyah = mk("passage/quran-5-3x", "work/quran", "حرمت عليكم الميتة والدم ولحم الخنزير", { sura: 5, aya: 3 });
    const bothAyah = mk("passage/quran-16-116x", "work/quran", "ولا تقولوا لما تصف ألسنتكم الكذب هذا حلال وهذا حرام", { sura: 16, aya: 116 });
    const halalAyah = mk("passage/quran-5-5x", "work/quran", "اليوم أحل لكم الطيبات", { sura: 5, aya: 5 });
    const numanHadith = mk("passage/bukhari-52x", "work/sahih-al-bukhari", "الحلال بين والحرام بين وبينهما مشتبهات", { ref: "52x" });
    const laYahill = mk("passage/muslim-2560x", "work/sahih-muslim", "لا يحل لمسلم أن يهجر أخاه فوق ثلاث", { ref: "2560x" });
    const pairGated = mk("passage/tabari-9-37x", "work/future-tafsir", "يحلونه عاما ويحرمونه عاما", { ref: "1" });
    const futureBook = mk("passage/futurefiqh-halal-1", "work/future-hidaya", "وكل مسكر حرام عند الجمهور", { ref: "1" });
    const sanctuaryFp = mk("passage/quran-17-1x", "work/quran", "سبحان الذي أسرى بعبده ليلا من المسجد الحرام إلى المسجد الأقصى", { sura: 17, aya: 1 });
    const nameFp = mk("passage/bukhari-2788x", "work/sahih-al-bukhari", "كان يدخل على أم حرام بنت ملحان فتطعمه", { ref: "2788x" });
    const ihramFp = mk("passage/abudawud-1837x", "work/sunan-abi-dawud", "احتجم وهو محرم على ظهر القدم من وجع كان به", { ref: "1837x" });
    const fireFp = mk("passage/muslim-29x", "work/sahih-muslim", "من شهد أن لا إله إلا الله حرمه الله على النار", { ref: "29x" });
    const oathFp = mk("passage/quran-9-56x", "work/quran", "ويحلفون بالله إنهم لمنكم", { sura: 9, aya: 56 });
    const untieFp = mk("passage/abudawud-3732x", "work/sunan-abi-dawud", "فإن الشيطان لا يفتح بابا غلقا ولا يحل وكاء", { ref: "3732x" });
    const weakOnly = mk("passage/muslim-2592x", "work/sahih-muslim", "من يحرم الرفق يحرم الخير", { ref: "2592x" });
    const halalConcept = { ...makeNode("concept/halal-haram", "concept", { kind: "legal" }), tags: ["halal-haram-browser"] };
    // An ayah that uses neither root, placed in the browser by its tag (the wine verses): no kind is claimed for it.
    const taggedAyah = { ...mk("passage/quran-5-90x", "work/quran", "ذكر الخمر في هذه الآية", { sura: 5, aya: 90 }), tags: ["halal-haram-browser"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, haramAyah, bothAyah, halalAyah, numanHadith, laYahill, pairGated, futureBook, sanctuaryFp, nameFp, ihramFp, fireFp, oathFp, untieFp, weakOnly, halalConcept, taggedAyah] });
    const items = data["halal.json"].items;
    const ids = items.map((i) => i.id);
    for (const id of ["passage/quran-5-3x", "passage/quran-16-116x", "passage/quran-5-5x", "passage/bukhari-52x", "passage/muslim-2560x", "passage/tabari-9-37x", "passage/futurefiqh-halal-1", "concept/halal-haram"]) expect(ids).toContain(id);
    expect(ids).not.toContain("passage/quran-17-1x");      // «المسجد الحرام» the sanctuary
    expect(ids).not.toContain("passage/bukhari-2788x");    // «أم حرام» a name
    expect(ids).not.toContain("passage/abudawud-1837x");   // «وهو محرم» in ihram
    expect(ids).not.toContain("passage/muslim-29x");       // «حرمه الله على النار» a reward wording
    expect(ids).not.toContain("passage/quran-9-56x");      // «يحلفون» they swear
    expect(ids).not.toContain("passage/abudawud-3732x");   // «لا يحل وكاء» does not untie
    expect(ids).not.toContain("passage/muslim-2592x");     // «يحرم الرفق» deprived, a lone bare verb
    expect(items.find((i) => i.id === "passage/quran-5-3x")).toMatchObject({ section: "quran", halal_kind: "haram" });
    expect(items.find((i) => i.id === "passage/quran-16-116x")).toMatchObject({ section: "quran", halal_kind: "both" });
    expect(items.find((i) => i.id === "passage/quran-5-5x")).toMatchObject({ section: "quran", halal_kind: "halal" });
    expect(items.find((i) => i.id === "passage/bukhari-52x")).toMatchObject({ section: "sunnah", halal_kind: "both" });
    expect(items.find((i) => i.id === "passage/futurefiqh-halal-1")).toMatchObject({ halal_kind: "haram" });
    expect(items.find((i) => i.id === "passage/muslim-2560x")).toMatchObject({ section: "sunnah", halal_kind: "haram" }); // «لا يحل» is a prohibition
    expect(items.find((i) => i.id === "concept/halal-haram")).toMatchObject({ section: "curated", halal_kind: null });
    expect(featureApiData(compiled)["halal.json"].feature).toBe("halal-haram-browser");
    expect(halalKindOf(pairGated as any)).toBe("both");
    expect(halalSignalsOf(bothAyah as any)).toEqual(expect.arrayContaining(["halal", "haram"]));
    expect(halalSignalsOf(sanctuaryFp as any)).toEqual([]);
    expect(halalSignalsOf(weakOnly as any)).toEqual([]);
    // Senses measured on the admitted records on 14 November 2026: deprivation, the prayer's
    // opening, the month in a date, the sanctuary as a place, leaving ihram, a debt falling due.
    for (const [i, t] of [
      "من حرمها فقد حرم الخير كله",
      "ومن حرم حظه من الرفق فقد حرم حظه من الخير",
      "أن تحريم الصلاة التكبير",
      "لعشر خلون من المحرم على رأس سبعة وأربعين شهرا",
      "يبعث نبي من الحرم على صفته",
      "ما شأن الناس حلوا ولم تحل من عمرتك قال فلا أحل حتى أحل من الحج",
      "يطوف الرجل بالبيت ما كان حلالا حتى يهل بالحج",
      "وقال مالك أكره للحلال والحرام أن يحتش في الحرم",
      "وقلنا لا يحل الدين بالفلس",
    ].entries()) expect(halalSignalsOf(mk(`passage/sensefp-${i}`, "work/tabari", t, { ref: String(i) }) as any)).toEqual([]);
    // The same words in a ruling still count.
    expect(halalSignalsOf(mk("passage/sense-keep-1", "work/tabari", "لا يحل لامرأة أن تسافر إلا مع ذي محرم", { ref: "k1" }) as any)).toEqual(expect.arrayContaining(["la-yahill"]));
    expect(halalSignalsOf(mk("passage/sense-keep-3", "work/tabari", "هذا بيان للحلال والحرام في البيوع", { ref: "k3" }) as any)).toEqual(["halal", "haram"]);
    expect(halalSignalsOf(mk("passage/sense-keep-2", "work/tabari", "خمس قتلهن حلال في الحرم", { ref: "k2" }) as any)).toEqual(["halal"]);
    // Subjects: what the lawful or unlawful is about, read from the passage's own text; several may apply; `other` when none.
    expect(items.find((i) => i.id === "passage/quran-5-90x")).toMatchObject({ section: "quran", halal_kind: null, signals: [], subjects: ["drink"] });
    expect(items.find((i) => i.id === "passage/quran-5-3x")!.subjects).toEqual(["food"]);
    expect(items.find((i) => i.id === "passage/quran-16-116x")!.subjects).toEqual(["principles"]);
    expect(items.find((i) => i.id === "passage/bukhari-52x")!.subjects).toEqual(["principles"]);
    expect(items.find((i) => i.id === "passage/muslim-2560x")!.subjects).toEqual(["conduct"]);
    expect(items.find((i) => i.id === "passage/futurefiqh-halal-1")!.subjects).toEqual(["drink"]); // a book harvested later gets its subject with no tagging
    expect(items.find((i) => i.id === "passage/tabari-9-37x")!.subjects).toEqual(["other"]);
    expect(items.find((i) => i.id === "concept/halal-haram")!.subjects).toEqual(["other"]); // a curated record takes its subjects from tags only
    const tagged = { ...makeNode("concept/khamr-x", "concept", { kind: "legal" }), tags: ["halal-haram-browser", "halal-subject-drink", "halal-subject-nonsense"] };
    expect(halalSubjectsOf(tagged as any)).toEqual(["drink"]);
    const subjectOf = (t: string) => halalSubjectsOfText(halalFold(t));
    expect(subjectOf("إن الله ورسوله حرم بيع الخمر والميتة والخنزير والأصنام")).toEqual(["food", "drink", "earnings"]);
    expect(subjectOf("أحل الله البيع وحرم الربا")).toEqual(["earnings"]);
    expect(subjectOf("حرمت عليكم أمهاتكم وبناتكم")).toEqual(["marriage-family"]);
    expect(subjectOf("حرام على ذكور أمتي الحرير والذهب")).toEqual(["dress"]);
    expect(subjectOf("لا يحل دم امرئ مسلم إلا بإحدى ثلاث")).toEqual(["life-honour"]);
    expect(subjectOf("أحل لكم صيد البحر وطعامه")).toEqual(["food", "hunting-slaughter"]);
    expect(subjectOf("لا تحل الصدقة لغني")).toEqual(["worship"]);
    expect(subjectOf("إن الله حرم مكة فلم تحل لأحد قبلي ولا يعضد شجرها")).toEqual(["sanctuary"]);
    expect(subjectOf("ثم ذهب بعد ذلك إلى أهله")).toEqual([]); // «ذهب» the verb is not gold, «بعد» is not a sale
    expect(new Set(items.flatMap((i) => i.subjects as string[])).size).toBeGreaterThan(3);
    for (const i of items) for (const s of i.subjects as string[]) expect(HALAL_SUBJECTS as readonly string[]).toContain(s);
  });

  it("exports hasanats: detected passages by corpus and kind, gated false positives, future-book inclusion", () => {
    const hasanatAyah = makeNode("passage/quran-11-114x", "passage", { unit: "ayah", work: "work/quran", sura: 11, aya: 114, text: "إن الحسنات يذهبن السيئات" });
    const hasanaHadith = makeNode("passage/muslim-9996", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9996", text: "كل عمل ابن آدم يضاعف الحسنة بعشر أمثالها" });
    const husnaAyah = makeNode("passage/quran-18-88x", "passage", { unit: "ayah", work: "work/quran", sura: 18, aya: 88, text: "فله جزاء الحسنى" });
    const qardHadith = makeNode("passage/muwatta-9996", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9996", text: "أقرضوا الله قرضا حسنا يضاعف لكم" });
    const badalAyah = makeNode("passage/quran-27-11x", "passage", { unit: "ayah", work: "work/quran", sura: 27, aya: 11, text: "إلا من ظلم ثم بدل حسنا بعد سوء" });
    const adjFp = makeNode("passage/quran-33-21x", "passage", { unit: "ayah", work: "work/quran", sura: 33, aya: 21, text: "لقد كان لكم في رسول الله أسوة حسنة" });
    const namesFp = makeNode("passage/quran-7-180x", "passage", { unit: "ayah", work: "work/quran", sura: 7, aya: 180, text: "ولله الأسماء الحسنى فادعوه بها" });
    const nameFp = makeNode("passage/muslim-9995", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9995", text: "روى الحسن بن علي عن النبي" });
    const gradeFp = makeNode("passage/muwatta-9995", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9995", text: "وهذا الحديث حسن صحيح" });
    const adverbFp = makeNode("passage/muslim-9994", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9994", text: "ففعل الرجل حسنا حين تصدق" });
    const futureBook = makeNode("passage/futurefiqh-1", "passage", { unit: "chapter", work: "work/future-fiqh", ref: "1", text: "قال المصنف: من همّ بحسنة لم يعملها كتبت له حسنة" });
    const futureWork = makeNode("work/future-fiqh", "work", { genre: ["fiqh"] });
    const hasanatConcept = { ...makeNode("concept/al-hasanat", "concept", { kind: "ethical" }), tags: ["hasanat-browser", "hasanat-concepts"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, hasanatAyah, hasanaHadith, husnaAyah, qardHadith, badalAyah, adjFp, namesFp, nameFp, gradeFp, adverbFp, futureBook, futureWork, hasanatConcept] });
    const items = data["hasanats.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-11-114x");
    expect(ids).toContain("passage/muslim-9996");
    expect(ids).toContain("passage/quran-18-88x");
    expect(ids).toContain("passage/muwatta-9996");
    expect(ids).toContain("passage/quran-27-11x");
    expect(ids).toContain("passage/futurefiqh-1"); // a book harvested later lands automatically
    expect(ids).toContain("concept/al-hasanat");
    expect(ids).not.toContain("passage/quran-33-21x"); // «أسوة حسنة» is the adjective, not a deed
    expect(ids).not.toContain("passage/quran-7-180x"); // «الأسماء الحسنى» is the divine names
    expect(ids).not.toContain("passage/muslim-9995"); // «الحسن بن علي» is a person's name
    expect(ids).not.toContain("passage/muwatta-9995"); // «حديث حسن» is the hadith grade
    expect(ids).not.toContain("passage/muslim-9994"); // «حسنا» the adverb is out of scope
    expect(items.find((i) => i.id === "passage/quran-11-114x")).toMatchObject({ section: "quran", hasanat_kind: "hasanat" });
    expect(items.find((i) => i.id === "passage/muslim-9996")).toMatchObject({ section: "sunnah", hasanat_kind: "hasana" });
    expect(items.find((i) => i.id === "passage/quran-18-88x")).toMatchObject({ section: "quran", hasanat_kind: "husna" });
    expect(items.find((i) => i.id === "passage/futurefiqh-1")).toMatchObject({ section: "books", hasanat_kind: "hasana" });
    expect(items.find((i) => i.id === "concept/al-hasanat")).toMatchObject({ section: "curated", hasanat_kind: null });
    expect(featureApiData(compiled)["hasanats.json"].feature).toBe("hasanat-browser");
    expect(hasanatKindOf(hasanatAyah as any)).toBe("hasanat");
    expect(hasanatSignalsOf(hasanaHadith as any)).toContain("hasana");
    expect(hasanatSignalsOf(qardHadith as any)).toContain("qard-hasan");
    expect(hasanatSignalsOf(adjFp as any)).toEqual([]);
    expect(hasanatSignalsOf(namesFp as any)).toEqual([]);
  });


  it("exports jannas: detected passages by corpus and kind, gated false positives, future-book inclusion", () => {
    const firdawsAyah = makeNode("passage/quran-23-11x", "passage", { unit: "ayah", work: "work/quran", sura: 23, aya: 11, text: "الذين يرثون الفردوس هم فيها خالدون" });
    const gateHadith = makeNode("passage/bukhari-1897x", "passage", { unit: "hadith", work: "work/sahih-al-bukhari", ref: "1897x", text: "في الجنة باب يقال له الريان يدخل منه الصائمون يوم القيامة" });
    const gatedAyah = makeNode("passage/quran-2-35x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 35, text: "يا آدم اسكن أنت وزوجك الجنة وكلا منها رغدا حيث شئتما" });
    const siraPassage = makeNode("passage/sira-1x", "passage", { unit: "chapter", work: "work/sira-ibn-hisham", ref: "1", text: "فبشره النبي بالجنة والفردوس" });
    const siraWork = makeNode("work/sira-ibn-hisham", "work", { genre: ["sira"] });
    const orchardAyah = makeNode("passage/quran-18-33x", "passage", { unit: "ayah", work: "work/quran", sura: 18, aya: 33, text: "كلا الجنتين آتت أكلها ولم تظلم منه شيئا وفجرنا خلالهما نهرا" });
    const shieldHadith = makeNode("passage/muslim-1151x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "1151x", text: "الصيام جنة فلا يرفث ولا يجهل" });
    const jinnAyah = makeNode("passage/quran-72-1x", "passage", { unit: "ayah", work: "work/quran", sura: 72, aya: 1, text: "أوحي إلي أنه استمع نفر من الجن فقالوا إنا سمعنا قرآنا عجبا" });
    const futureBook = makeNode("passage/futurebook-1", "passage", { unit: "chapter", work: "work/future-book", ref: "1", text: "وسئل عن الفردوس الأعلى فقال: هي أعلى الجنة" });
    const futureWork = makeNode("work/future-book", "work", { genre: ["fiqh"] });
    const jannaConcept = { ...makeNode("concept/firdaws", "concept", { kind: "belief" }), tags: ["janna-browser"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, firdawsAyah, gateHadith, gatedAyah, siraPassage, siraWork, orchardAyah, shieldHadith, jinnAyah, futureBook, futureWork, jannaConcept] });
    const items = data["jannas.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-23-11x");
    expect(ids).toContain("passage/bukhari-1897x");
    expect(ids).toContain("passage/sira-1x");
    expect(ids).toContain("passage/futurebook-1"); // a book harvested later lands automatically
    expect(ids).toContain("concept/firdaws");
    expect(ids).not.toContain("passage/quran-2-35x"); // worldly garden of Adam's command context — no Paradise collocation
    expect(ids).not.toContain("passage/muslim-1151x"); // «الصيام جنة» is the shield matn
    expect(ids).not.toContain("passage/quran-72-1x"); // «الجن» is the jinn, never جنة
    expect(items.find((i) => i.id === "passage/quran-23-11x")).toMatchObject({ section: "quran", janna_kind: "description" });
    expect(items.find((i) => i.id === "passage/bukhari-1897x")).toMatchObject({ section: "sunnah" });
    expect(items.find((i) => i.id === "passage/sira-1x")).toMatchObject({ section: "seerah" });
    expect(items.find((i) => i.id === "passage/futurebook-1")).toMatchObject({ section: "books" });
    expect(items.find((i) => i.id === "concept/firdaws")).toMatchObject({ section: "curated", janna_kind: null });
    expect(featureApiData(compiled)["jannas.json"].feature).toBe("janna-browser");
    expect(jannaKindOf(firdawsAyah as any)).toBe("description");
    expect(jannaSignalsOf(firdawsAyah as any)).toContain("firdaws");
    expect(jannaSignalsOf(jinnAyah as any)).toEqual([]);
    expect(jannaSignalsOf(shieldHadith as any)).toEqual([]);
  });

  it("exports mukatabat: detected correspondence by corpus, kind and sender, gated false positives, future-book inclusion", () => {
    const propheticLetter = makeNode("passage/muslim-7541x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "7541x", text: "أرسل النبي إلى هرقل كتابا مختوما فيه من محمد إلى هرقل رسول الله" });
    const caliphalLetter = makeNode("passage/muwatta-9997", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9997", text: "فكتب عمر إلى معاوية كتابا فيه الأمر بكذا من أمره" });
    const royalReply = makeNode("passage/bukhari-9997", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "9997", text: "فكتب هرقل إلى النبي جوابه: من هرقل إلى محمد رسول الله" });
    const sulaymanAyah = makeNode("passage/quran-27-30x", "passage", { unit: "ayah", work: "work/quran", sura: 27, aya: 30, text: "إنه من سليمان وإنه بسم الله الرحمن الرحيم إنه علي أن أشكركم" });
    const baridMention = makeNode("passage/muwatta-9998", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9998", text: "كان صاحب البريد يتولى المكاتبات بين أقاليم الخلافة" });
    const fiqhFp = makeNode("passage/muwatta-9999", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9999", text: "بيعت جاريته بمكاتبة على ألف درهم" });
    const divineFp = makeNode("passage/muslim-9998", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9998", text: "لما خلق الله الخلق كتب في كتابه ما هو كائن إلى يوم القيامة" });
    const bookRefFp = makeNode("passage/muslim-9997", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9997", text: "روي في كتاب مسلم عن النبي" });
    const futureBook = makeNode("passage/futurebook-3", "passage", { unit: "chapter", work: "work/future-rasaail", ref: "1", text: "قال المؤلف: بعث الملك إلى السلطان كتابا بخطابه" });
    const futureWork = makeNode("work/future-rasaail", "work", { genre: ["adab"] });
    const curatedEvent = { ...makeNode("event/letters-to-rulers", "event", { kind: "other" }), tags: ["mukatabat-browser", "mukatabat-prophetic"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, propheticLetter, caliphalLetter, royalReply, sulaymanAyah, baridMention, fiqhFp, divineFp, bookRefFp, futureBook, futureWork, curatedEvent] });
    const items = data["mukatabat.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/muslim-7541x");
    expect(ids).toContain("passage/muwatta-9997");
    expect(ids).toContain("passage/bukhari-9997");
    expect(ids).toContain("passage/quran-27-30x");
    expect(ids).toContain("passage/muwatta-9998");
    expect(ids).toContain("passage/futurebook-3"); // a book harvested later lands automatically
    expect(ids).toContain("event/letters-to-rulers");
    expect(ids).not.toContain("passage/muwatta-9999"); // fiqh mukataba self-purchase, not correspondence
    expect(ids).not.toContain("passage/muslim-9998"); // «كتب في كتابه» is the divine register
    expect(ids).not.toContain("passage/muslim-9997"); // «في كتاب مسلم» names the book, not a letter
    expect(items.find((i) => i.id === "passage/muslim-7541x")).toMatchObject({ section: "sunnah", mukatabat_kind: "letter", sender: "prophetic" });
    expect(items.find((i) => i.id === "passage/muwatta-9997")).toMatchObject({ section: "sunnah", mukatabat_kind: "letter", sender: "caliphal" });
    expect(items.find((i) => i.id === "passage/bukhari-9997")).toMatchObject({ section: "sunnah", mukatabat_kind: "letter", sender: "royal" });
    expect(items.find((i) => i.id === "passage/quran-27-30x")).toMatchObject({ section: "quran", mukatabat_kind: "letter" });
    expect(items.find((i) => i.id === "passage/muwatta-9998")).toMatchObject({ section: "sunnah", mukatabat_kind: "mention", sender: "caliphal" });
    expect(items.find((i) => i.id === "passage/futurebook-3")).toMatchObject({ section: "books", mukatabat_kind: "letter", sender: "royal" });
    expect(items.find((i) => i.id === "event/letters-to-rulers")).toMatchObject({ section: "curated", mukatabat_kind: null, sender: "prophetic" });
    expect(featureApiData(compiled)["mukatabat.json"].feature).toBe("mukatabat-browser");
    expect(mukatabatKindOf(propheticLetter as any)).toBe("letter");
    expect(mukatabatKindOf(baridMention as any)).toBe("mention");
    expect(mukatabatSenderOf(propheticLetter as any)).toBe("prophetic");
    expect(mukatabatSenderOf(royalReply as any)).toBe("royal");
    expect(mukatabatSenderOf(baridMention as any)).toBe("caliphal"); // صاحب البريد is a caliphal office
    expect(mukatabatSignalsOf(fiqhFp as any)).toEqual([]);
    expect(mukatabatSignalsOf(divineFp as any)).toEqual([]);
    expect(mukatabatSignalsOf(bookRefFp as any)).toEqual([]);
  });

  it("exports nuzul: detected occasions by corpus, kind and narrator generation, gated false positives, future-book inclusion", () => {
    const occasionHadith = makeNode("passage/bukhari-7770x", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "7770x", text: "قالت خولة بنت ثعلبة: والله لقد أنزل الله في صدر سورة المجادلة، قالت: كنت عند عثمان بن مظعون فنزلت فيها هذه الآية" });
    const sababPassage = makeNode("passage/wahidi-999x", "passage", { unit: "chapter", work: "work/asbab-al-nuzul-wahidi", ref: "9", text: "قوله تعالى: اليوم أكملت لكم دينكم، قال عكرمة عن ابن عباس: نزلت هذه الآية يوم عرفة في حجة الوداع، وهذا سبب نزولها" });
    const scienceMention = makeNode("passage/uloom-999x", "passage", { unit: "chapter", work: "work/al-itqan", ref: "1", text: "ومن أمهات هذا الفن كتاب أسباب النزول للواحدي، وفيه روايات معرفة أسباب النزول" });
    const futureBook = makeNode("passage/future-nuzul-1", "passage", { unit: "chapter", work: "work/future-tafsir", ref: "1", text: "وسألوا النبي عن ذلك فنزل جبريل بهذه الآية يبينها" });
    const futureWork = makeNode("work/future-tafsir", "work", { genre: ["tafsir"] });
    const rainFp = makeNode("passage/muslim-8881x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8881x", text: "فنزل المطر فابلغوا الناس" });
    const guestFp = makeNode("passage/muwatta-8882x", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "8882x", text: "نزل الضيف بأهله فأكرموه" });
    const isaFp = makeNode("passage/bukhari-8883x", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "8883x", text: "وينزل عيسى بن مريم فيقول أميركم منكم" });
    const curatedEvent = { ...makeNode("event/first-revelation-hira", "event", { kind: "other" }), tags: ["nuzul-browser", "nuzul-prophetic"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, occasionHadith, sababPassage, scienceMention, futureBook, futureWork, rainFp, guestFp, isaFp, curatedEvent] });
    const items = data["nuzul.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/bukhari-7770x");
    expect(ids).toContain("passage/wahidi-999x");
    expect(ids).toContain("passage/uloom-999x");
    expect(ids).toContain("passage/future-nuzul-1"); // a book harvested later lands automatically
    expect(ids).toContain("event/first-revelation-hira");
    expect(ids).not.toContain("passage/muslim-8881x"); // نزل المطر is weather, not revelation
    expect(ids).not.toContain("passage/muwatta-8882x"); // نزل الضيف is the guest sense
    expect(ids).not.toContain("passage/bukhari-8883x"); // نزول عيسى is eschatology
    expect(items.find((i) => i.id === "passage/bukhari-7770x")).toMatchObject({ section: "sunnah", nuzul_kind: "occasion" });
    expect(items.find((i) => i.id === "passage/wahidi-999x")).toMatchObject({ section: "books", nuzul_kind: "occasion" });
    expect(items.find((i) => i.id === "passage/uloom-999x")).toMatchObject({ nuzul_kind: "mention" });
    expect(items.find((i) => i.id === "passage/future-nuzul-1")).toMatchObject({ section: "books", nuzul_kind: "occasion" });
    expect(items.find((i) => i.id === "event/first-revelation-hira")).toMatchObject({ section: "curated", narrator: "prophetic" });
    expect(featureApiData(compiled)["nuzul.json"].feature).toBe("nuzul-browser");
    expect(nuzulKindOf(occasionHadith as any)).toBe("occasion");
    expect(nuzulKindOf(scienceMention as any)).toBe("mention");
    expect(nuzulSignalsOf(rainFp as any)).toEqual([]);
    expect(nuzulSignalsOf(guestFp as any)).toEqual([]);
    expect(nuzulSignalsOf(isaFp as any)).toEqual([]);
  });


  it("exports juha: Juha, wits, anecdotes, jests and laughter by corpus and kind, gated false positives, future-book inclusion", () => {
    const smile = makeNode("passage/quran-27-19x", "passage", { unit: "ayah", work: "work/quran", sura: 27, aya: 19, text: "فتبسم ضاحكا من قولها" });
    const jest = makeNode("passage/tirmidhi-9990x", "passage", { unit: "hadith", work: "work/jami-al-tirmidhi", ref: "9990x", text: "أن النبي قال له يا ذا الأذنين قال أبو أسامة يعني مازحه" });
    const ethics = makeNode("passage/abudawud-9991x", "passage", { unit: "hadith", work: "work/sunan-abi-dawud", ref: "9991x", text: "ويل للذي يحدث فيكذب ليضحك به القوم ويل له ويل له" });
    const juhaTale = makeNode("passage/akhbar-hamqa-9x", "passage", { unit: "chapter", work: "work/akhbar-al-humaqa", ref: "9x", text: "ومنهم جحا ويكنى أبا الغصن وقد روي عنه ما يدل على فطنة وذكاء" });
    const anecdote = makeNode("passage/nawadir-juha-9999x", "passage", { unit: "chapter", work: "work/nawadir-juha-al-kubra", ref: "9999x", text: "استعار قدرا من جاره ثم ردها ومعها قدر صغيرة" });
    const rajih = makeNode("passage/fiqh-9992x", "passage", { unit: "chapter", work: "work/al-mughni", ref: "9992x", text: "وهذا القول أرجحا عند الجمهور والنادر لا حكم له وطرفة عين" });
    const dahhak = makeNode("passage/tafsir-9993x", "passage", { unit: "chapter", work: "work/tafsir-ibn-kathir", ref: "9993x", text: "قال الضحاك بن مزاحم عن ابن عباس في هذه الآية" });
    const mughaffal = makeNode("passage/nasai-9994x", "passage", { unit: "hadith", work: "work/sunan-al-nasai", ref: "9994x", text: "عن عبد الله بن مغفل قال دلي جراب من شحم يوم خيبر" });
    const curated = { ...makeNode("person/juha-abu-al-ghusn", "person", {}), tags: ["juha-browser", "juha-kind-juha"] };
    const mine = [smile, jest, ethics, juhaTale, anecdote, rajih, dahhak, mughaffal, curated];
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, ...mine] });
    const items = data["juha.json"].items;
    expect(items.map((i) => i.id).filter((id) => mine.some((n) => n.id === id)).sort()).toEqual(["passage/abudawud-9991x", "passage/akhbar-hamqa-9x", "passage/nawadir-juha-9999x", "passage/quran-27-19x", "passage/tirmidhi-9990x", "person/juha-abu-al-ghusn"]);
    expect(items.find((i) => i.id === "passage/quran-27-19x")).toMatchObject({ section: "quran", juha_kind: "laughter" });
    expect(items.find((i) => i.id === "passage/tirmidhi-9990x")).toMatchObject({ section: "sunnah", juha_kind: "jest" });
    expect(items.find((i) => i.id === "passage/abudawud-9991x")).toMatchObject({ section: "sunnah", juha_kind: "ethics" });
    expect(items.find((i) => i.id === "passage/akhbar-hamqa-9x")).toMatchObject({ section: "books", juha_kind: "juha" });
    expect(items.find((i) => i.id === "passage/nawadir-juha-9999x")).toMatchObject({ section: "juha", juha_kind: "juha" });
    expect(items.find((i) => i.id === "person/juha-abu-al-ghusn")).toMatchObject({ section: "curated", juha_kind: "juha" });
    expect(data["juha.json"].feature).toBe("juha-browser");
    expect(juhaKindOf(smile as any)).toBe("laughter");
    expect(juhaSignalsOf(rajih as any)).toEqual([]);
    expect(juhaSignalsOf(dahhak as any)).toEqual([]);
    expect(juhaSignalsOf(mughaffal as any)).toEqual([]);
  });

  it("exports ritha: elegies, death announcements, condolences and weeping by corpus and kind, gated false positives, future-book inclusion", () => {
    const istirja = makeNode("passage/quran-2-156", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 156, text: "x" });
    const elegy = makeNode("passage/futurebook-ritha-1", "passage", { unit: "chapter", work: "work/future-adab", ref: "1", text: "فقال حسان يرثي النبي بعد وفاته أبياتا يبكيه فيها" });
    const nay = makeNode("passage/bukhari-8801x", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "8801x", text: "أن النبي نعى جعفرا وزيدا قبل أن يجيء خبرهم وعيناه تذرفان" });
    const taziya = makeNode("passage/muslim-8802x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8802x", text: "ارجع فأخبرها إن لله ما أخذ وله ما أعطى وكل شيء عنده بأجل مسمى فلتصبر" });
    const wail = makeNode("passage/muslim-8803x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8803x", text: "نهانا عن النياحة على الميت وضرب الخدود وشق الجيوب" });
    const inherit = makeNode("passage/muwatta-8804x", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "8804x", text: "فمات ورثته أمه وورثاه أبوه حقهما في الميراث" });
    const takhrij = makeNode("passage/book-8805x", "passage", { unit: "chapter", work: "work/future-adab", ref: "2", text: "والحديث عزاه السيوطي في الجامع الكبير لابن شاهين" });
    const describe_ = makeNode("passage/book-8806x", "passage", { unit: "chapter", work: "work/future-adab", ref: "3", text: "وينعتونه مثل ما نعته لك ويقولون هذا الدين" });
    const futureWork = makeNode("work/future-adab", "work", { genre: ["adab"] });
    const curated = { ...makeNode("concept/ritha-wal-nay", "concept", { kind: "social" }), tags: ["ritha-browser", "ritha-kind-ritha"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, istirja, elegy, nay, taziya, wail, inherit, takhrij, describe_, futureWork, curated] });
    const items = data["ritha.json"].items;
    const ids = items.map((i) => i.id);
    for (const id of ["passage/quran-2-156", "passage/futurebook-ritha-1", "passage/bukhari-8801x", "passage/muslim-8802x", "passage/muslim-8803x", "concept/ritha-wal-nay"]) expect(ids).toContain(id);
    for (const id of ["passage/muwatta-8804x", "passage/book-8805x", "passage/book-8806x"]) expect(ids).not.toContain(id); // inheritance, takhrij and «نعت» the description
    expect(items.find((i) => i.id === "passage/quran-2-156")).toMatchObject({ section: "quran", ritha_kind: "taziya" });
    expect(items.find((i) => i.id === "passage/futurebook-ritha-1")).toMatchObject({ section: "books", ritha_kind: "ritha" });
    expect(items.find((i) => i.id === "passage/bukhari-8801x")).toMatchObject({ section: "sunnah", ritha_kind: "nay" });
    expect(items.find((i) => i.id === "passage/muslim-8802x")).toMatchObject({ section: "sunnah", ritha_kind: "taziya" });
    expect(items.find((i) => i.id === "passage/muslim-8803x")).toMatchObject({ ritha_kind: "bukaa" });
    expect(items.find((i) => i.id === "concept/ritha-wal-nay")).toMatchObject({ section: "curated", ritha_kind: "ritha" });
    expect(featureApiData(compiled)["ritha.json"].feature).toBe("ritha-browser");
    expect(rithaKindOf(elegy as any)).toBe("ritha");
    expect(rithaSignalsOf(inherit as any)).toEqual([]);
  });

  it("exports munazarat: detected debates by corpus, kind and opponent, gated false positives, future-book inclusion", () => {
    const mubahalaAyah = makeNode("passage/quran-3-61x", "passage", { unit: "ayah", work: "work/quran", sura: 3, aya: 61, text: "فمن حاجك فيه من بعد ما جاءك من العلم فقل تعالوا ندع أبناءنا وأبناءكم ونساءنا ونساءكم وأنفسنا وأنفسكم ثم نبتهل فنجعل لعنة الله على الكاذبين" });
    const jadalAyah = makeNode("passage/quran-16-125x", "passage", { unit: "ayah", work: "work/quran", sura: 16, aya: 125, text: "ادع إلى سبيل ربك بالحكمة والموعظة الحسنة وجادلهم بالتي هي أحسن" });
    const jewsDebate = makeNode("passage/muslim-8888x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8888x", text: "فجادلت اليهود النبي وأنزلوا التوراة فاحتج عليهم بما فيها" });
    const harura = makeNode("passage/tareekh-tabari-77x", "passage", { unit: "chapter", work: "work/tareekh-tabari", ref: "77", text: "خرج عبد الله بن عباس إلى الخوارج بحروراء فحاججهم فارجع منهم ألفان" });
    const court = makeNode("passage/futurebook-9", "passage", { unit: "chapter", work: "work/future-milal", ref: "1", text: "ناظر الفيلسوف الإمام أمام المأمون في مجلسه فأفحمه بالحجة" });
    const futureWork = makeNode("work/future-milal", "work", { genre: ["tarikh"] });
    const lianFp = makeNode("passage/bukhari-8888x", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "8888x", text: "شهد أربع شهادات بالله لمن الكاذبين في ملاعنة الزوجين" });
    const hajjFp = makeNode("passage/bukhari-8889x", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "8889x", text: "أن الناس يحجون البيت كل عام" });
    const curatedEvent = { ...makeNode("event/mubahala-najran", "event", { kind: "other" }), tags: ["munazarat-browser", "munazarat-scriptuaries"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, mubahalaAyah, jadalAyah, jewsDebate, harura, court, futureWork, lianFp, hajjFp, curatedEvent] });
    const items = data["munazarat.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-3-61x");
    expect(ids).toContain("passage/quran-16-125x");
    expect(ids).toContain("passage/muslim-8888x");
    expect(ids).toContain("passage/tareekh-tabari-77x");
    expect(ids).toContain("passage/futurebook-9"); // a book harvested later lands automatically
    expect(ids).toContain("event/mubahala-najran");
    expect(ids).not.toContain("passage/bukhari-8888x"); // li'an oath, not the mubahala debate
    expect(ids).not.toContain("passage/bukhari-8889x"); // hajj pilgrimage, not a proof
    expect(items.find((i) => i.id === "passage/quran-3-61x")).toMatchObject({ section: "quran", munazarat_kind: "debate" });
    expect(items.find((i) => i.id === "passage/muslim-8888x")).toMatchObject({ section: "sunnah", munazarat_kind: "debate", opponent: "scriptuaries" });
    expect(items.find((i) => i.id === "passage/tareekh-tabari-77x")).toMatchObject({ section: "books", munazarat_kind: "debate", opponent: "intra" });
    expect(items.find((i) => i.id === "event/mubahala-najran")).toMatchObject({ section: "curated", munazarat_kind: null, opponent: "scriptuaries" });
    expect(featureApiData(compiled)["munazarat.json"].feature).toBe("munazarat-browser");
    expect(munazaratKindOf(mubahalaAyah as any)).toBe("debate");
    expect(munazaratKindOf(jadalAyah as any)).toBe("debate"); // the imperative «جادلهم» is an exchange verb
    expect(munazaratKindOf(makeNode("passage/muslim-7777x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "7777x", text: "أكثر الخلق جدلا الإنسان" }) as any)).toBe("mention");
    expect(munazaratOpponentOf(jewsDebate as any)).toBe("scriptuaries");
    expect(munazaratOpponentOf(harura as any)).toBe("intra");
    expect(munazaratSignalsOf(lianFp as any)).toEqual([]);
    expect(munazaratSignalsOf(hajjFp as any)).toEqual([]);
  });

  it("exports madhahib: tagged records by mh- sections, mentions edges by school and dhikr", () => {
    const items = featureApiData(compiled)["madhahib.json"].items;
    const byId = new Map(items.map((i) => [i.id as string, i]));
    expect(byId.get("work/mughni-x")).toMatchObject({ sections: ["hanbali", "dhikr"] });
    expect(byId.get("person/faqih-x")).toMatchObject({ sections: ["hanafi", "salaf"] });
    expect(byId.has("work/book-x")).toBe(false);
  });

  it("exports magic: detected passages by corpus and topic, tagged records, ambiguous-form gates", () => {
    const sihrHadith = makeNode("passage/muslim-9999", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9999", text: "اجتنبوا السبع الموبقات ومنها السحر" });
    const aynFp = makeNode("passage/muwatta-9999", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9999", text: "رأيت العين تسقي الزرع" });
    const sihrConcept = { ...makeNode("concept/sihr", "concept", { kind: "term" }), tags: ["magic-browser", "magic-sihr"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, sihrHadith, aynFp, sihrConcept], edges: compiled.edges });
    const items = data["magic.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/muslim-9999");
    expect(ids).toContain("concept/sihr");
    expect(ids).not.toContain("passage/muwatta-9999"); // «العين» watering crops is not the evil eye
    expect(items.find((i) => i.id === "passage/muslim-9999")).toMatchObject({ section: "sunnah", topics: ["sihr"] });
    expect(items.find((i) => i.id === "concept/sihr")).toMatchObject({ section: "concepts", topics: ["sihr"] });
  });

  it("exports cosmos: Qur'an verses from the reviewed table, lexicon passages by corpus and topic, tagged records, guarded lexemes", () => {
    const earths = makeNode("passage/quran-42-29x", "passage", { unit: "ayah", work: "work/quran", sura: 42, aya: 29, text: "ومن آياته خلق السماوات والأرض وما بث فيهما من دابة" });
    const notListed = makeNode("passage/quran-2-1x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 1, text: "الم" });
    const sevenEarthsHadith = makeNode("passage/muslim-8888", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8888", text: "من ظلم قيد شبر من الأرض طوقه من سبع أرضين" });
    const returned = makeNode("passage/muwatta-8888", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "8888", text: "ثم عاد إلى بيته وسد الباب وأكل ستة أيام" });
    const lostConcept = { ...makeNode("concept/ashab-al-rass", "concept", { kind: "term" }), tags: ["cosmos-browser", "cosmos-lost-peoples"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, earths, notListed, sevenEarthsHadith, returned, lostConcept], edges: compiled.edges });
    const items = data["cosmos.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-42-29x");
    expect(ids).toContain("passage/muslim-8888");
    expect(ids).toContain("concept/ashab-al-rass");
    expect(ids).not.toContain("passage/quran-2-1x"); // a verse is in only because the reviewed table lists it
    expect(ids).not.toContain("passage/muwatta-8888"); // «عاد»، «سد»، «ستة أيام» in ordinary prose are not the topic
    expect(items.find((i) => i.id === "passage/quran-42-29x")).toMatchObject({ section: "quran", topics: ["beyond-earth"] });
    expect(items.find((i) => i.id === "passage/muslim-8888")).toMatchObject({ section: "sunnah" });
    expect(items.find((i) => i.id === "concept/ashab-al-rass")).toMatchObject({ section: "concepts", topics: ["lost-peoples"] });
  });

  it("exports qiraat: Qur'an verses from the reviewed table, lexicon passages by corpus and topic, tagged records by section, guarded lexemes", () => {
    const tartil = makeNode("passage/quran-73-4x", "passage", { unit: "ayah", work: "work/quran", sura: 73, aya: 4, text: "x" });
    const notListed = makeNode("passage/quran-2-1y", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 1, text: "الم" });
    const ahruf = makeNode("passage/muslim-8889", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8889", text: "إِنَّ هَذَا الْقُرْآنَ أُنْزِلَ عَلَى سَبْعَةِ أَحْرُفٍ" });
    const dotting = makeNode("passage/itqan-x-1", "passage", { unit: "chapter", work: "work/al-itqan-fi-ulum-al-quran", ref: "1", text: "أول من نقط المصحف أبو الأسود الدؤلي بأمر عبد الملك" });
    const prayer = makeNode("passage/muwatta-8889", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "8889", text: "باب القراءة خلف الإمام: خط خطا في الأرض ثم خطب الناس فأحسن الخطبة وحدث نافع عن ابن عمر بهذا الحرف ووضع النقطة" });
    const reader = { ...makeNode("person/hafs-x", "person", {}), tags: ["qiraat-browser", "qiraat-people", "qiraat-readers"] };
    const script = { ...makeNode("concept/kufic-x", "concept", { kind: "art_form" }), tags: ["qiraat-browser", "qiraat-scripts", "qiraat-khatt"] };
    const untaggedWork = { ...makeNode("work/sab-a-x", "work", {}), tags: ["qiraat-browser", "qiraat-readings"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, tartil, notListed, ahruf, dotting, prayer, reader, script, untaggedWork], edges: compiled.edges });
    const items = data["qiraat.json"].items;
    const ids = items.map((i) => i.id);
    expect(data["qiraat.json"].feature).toBe("qiraat-browser");
    expect(ids).toContain("passage/quran-73-4x");
    expect(ids).not.toContain("passage/quran-2-1y"); // a verse is in only because the reviewed table lists it
    expect(ids).not.toContain("passage/muwatta-8889"); // «القراءة» in prayer, a line drawn, a sermon, a narrator named Nafi', a bare «الحرف» and a bare «النقطة» are not the topic
    expect(items.find((i) => i.id === "passage/quran-73-4x")).toMatchObject({ section: "quran", topics: ["readings"] });
    expect(items.find((i) => i.id === "passage/muslim-8889")).toMatchObject({ section: "sunnah", topics: ["ahruf"] }); // vowel marks are folded before matching
    expect(items.find((i) => i.id === "passage/itqan-x-1")).toMatchObject({ section: "books", topics: ["codex", "naqt"] });
    expect(items.find((i) => i.id === "person/hafs-x")).toMatchObject({ section: "people", topics: ["readers"] });
    expect(items.find((i) => i.id === "concept/kufic-x")).toMatchObject({ section: "scripts", topics: ["khatt"] });
    expect(items.find((i) => i.id === "work/sab-a-x")).toMatchObject({ section: "works", topics: ["readings"] }); // no section tag: filed by class
  });

  it("exports tajwid: Qur'an verses from the reviewed table, lexicon passages by corpus and topic, tagged records by section, guarded lexemes", () => {
    const tartil = makeNode("passage/quran-73-4t", "passage", { unit: "ayah", work: "work/quran", sura: 73, aya: 4, text: "x" });
    const notListed = makeNode("passage/quran-2-1t", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 1, text: "الم" });
    const makhraj = makeNode("passage/itqan-t-1", "passage", { unit: "chapter", work: "work/al-itqan-fi-ulum-al-quran", ref: "1", text: "فصل في مخارج الحروف والغنة والمدود" });
    const teaching = makeNode("passage/bukhari-t-2", "passage", { unit: "hadith", work: "work/sahih-al-bukhari", ref: "5027", text: "خيركم من تعلم القرآن وعلمه" });
    const ordinary = makeNode("passage/muwatta-t-3", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "3", text: "باب الميراث: قرأ الرجل الكتاب وكانت القرية كبيرة" });
    const matn = { ...makeNode("work/jazariyya-x", "work", {}), tags: ["tajwid-browser", "tajwid-mutun", "tajwid-ahkam"] };
    const qari = { ...makeNode("person/jazari-x", "person", {}), tags: ["tajwid-browser", "tajwid-qurra"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, tartil, notListed, makhraj, teaching, ordinary, matn, qari], edges: compiled.edges });
    const items = data["tajwid.json"].items;
    const ids = items.map((i) => i.id);
    expect(data["tajwid.json"].feature).toBe("tajwid-browser");
    expect(ids).toContain("passage/quran-73-4t");
    expect(ids).not.toContain("passage/quran-2-1t"); // a verse is in only because the reviewed table lists it
    expect(ids).not.toContain("passage/muwatta-t-3"); // a bare «قرأ» in ordinary prose is not the topic
    expect(items.find((i) => i.id === "passage/quran-73-4t")).toMatchObject({ section: "quran", topics: ["tartil"] });
    expect(items.find((i) => i.id === "passage/itqan-t-1")).toMatchObject({ section: "books", topics: ["ahkam"] });
    expect(items.find((i) => i.id === "passage/bukhari-t-2")).toMatchObject({ section: "sunnah", topics: ["taalim"] });
    expect(items.find((i) => i.id === "work/jazariyya-x")).toMatchObject({ section: "mutun", topics: ["mutun", "ahkam"] });
    expect(items.find((i) => i.id === "person/jazari-x")).toMatchObject({ section: "qurra" });
  });

  it("exports wasaya: Qur'an verses from the reviewed table, lexicon passages by corpus and topic, tagged records by section, guarded lexemes", () => {
    const yaqub = makeNode("passage/quran-2-133x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 133, text: "x" });
    const notListed = makeNode("passage/quran-2-1z", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 1, text: "الم" });
    const notInherited = makeNode("passage/muslim-7771w", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "7771w", text: "لاَ نُورَثُ مَا تَرَكْنَا صَدَقَةٌ" });
    const umar = makeNode("passage/tabaqat-x-1", "passage", { unit: "chapter", work: "work/al-tabaqat-al-kubra-ibn-sad", ref: "1", text: "لما طعن عمر أوصى الخليفة من بعده بالمهاجرين ثم قال ادفنوني مع صاحبي" });
    const generic = makeNode("passage/muwatta-7772w", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "7772w", text: "باب عذاب القبر: خصوصية الميراث للعصبة وما تركه الرجل من الأثر وعهد الله" });
    const minedElsewhere = { ...makeNode("passage/bukhari-api-7773w", "passage", { unit: "hadith", work: "work/sahih-al-bukhari", ref: "7773w", text: "كان يأمر بالحجامة", provenance: { run: "tibb-hadithapi-1" } }), label: { ar: "وصية أو عهد أخير", en: "a testament" }, summary: { ar: "يجمعه متصفح الوصايا", en: "The Testaments Browser lists it." } };
    const will = { ...makeNode("event/testament-x", "event", { kind: "other" }), tags: ["wasaya-browser", "wasaya-caliphs", "wasaya-wasiyya", "wasaya-marqad"] };
    const relic = { ...makeNode("object/burda-x", "object", { kind: "relic" }), tags: ["wasaya-browser", "wasaya-athar"] };
    const cemetery = { ...makeNode("place/baqi-x", "place", { kind: "site" }), tags: ["wasaya-browser", "wasaya-marqad"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, yaqub, notListed, notInherited, umar, generic, minedElsewhere, will, relic, cemetery], edges: compiled.edges });
    const items = data["wasaya.json"].items;
    const ids = items.map((i) => i.id);
    expect(data["wasaya.json"].feature).toBe("wasaya-browser");
    expect(ids).toContain("passage/quran-2-133x");
    expect(ids).not.toContain("passage/quran-2-1z"); // a verse is in only because the reviewed table lists it
    expect(ids).not.toContain("passage/muwatta-7772w"); // the trial of the grave, «خصوصية», a bare «الميراث», «تركه», «الأثر» and «عهد» are not the topic
    expect(ids).not.toContain("passage/bukhari-api-7773w"); // a mining tool's own label and summary are not the passage's text
    expect(items.find((i) => i.id === "passage/quran-2-133x")).toMatchObject({ section: "quran", topics: ["wasiyya", "ihtidar"] });
    expect(items.find((i) => i.id === "passage/muslim-7771w")).toMatchObject({ section: "sunnah", topics: ["mirath"] }); // vowel marks are folded before matching
    expect(items.find((i) => i.id === "passage/tabaqat-x-1")).toMatchObject({ section: "books", topics: ["wasiyya", "ihtidar", "marqad"] });
    expect(items.find((i) => i.id === "event/testament-x")).toMatchObject({ section: "caliphs", topics: ["wasiyya", "marqad"] });
    expect(items.find((i) => i.id === "object/burda-x")).toMatchObject({ section: "legacy", topics: ["athar"] }); // no section tag: an object is filed under legacy
    expect(items.find((i) => i.id === "place/baqi-x")).toMatchObject({ section: "graves", topics: ["marqad"] }); // and a place under graves
  });

  it("exports ulama: persons by role and job, mentions by edges and guarded names, Qur'an table, poets excluded", () => {
    const imam = makeNode("person/test-alim", "person", { roles: ["scholar", "mufti"] });
    const muhaddith = makeNode("person/test-muhaddith", "person", { occupations: [{ job: "job/muhaddith", kind: "primary" }] });
    const poet = makeNode("person/test-poet", "person", { roles: ["poet"] });
    const verse = makeNode("passage/quran-35-28x", "passage", { unit: "ayah", work: "work/quran", sura: 35, aya: 28, text: "x" });
    const notListed = makeNode("passage/quran-35-1x", "passage", { unit: "ayah", work: "work/quran", sura: 35, aya: 1, text: "x" });
    const edged = makeNode("passage/bukhari-ul-1", "passage", { unit: "hadith", work: "work/sahih-al-bukhari", ref: "1", text: "قال" });
    const named = makeNode("passage/tabaqat-ul-1", "passage", { unit: "chapter", work: "work/al-tabaqat-al-kubra-ibn-sad", ref: "1", text: "اخبرنا البخاري قال حدثني" });
    const bare = makeNode("passage/tabaqat-ul-2", "passage", { unit: "chapter", work: "work/al-tabaqat-al-kubra-ibn-sad", ref: "2", text: "وكان علي شجاعا وكان الحسن كريما" });
    const umbrella = { ...makeNode("concept/al-ulama", "concept", {}), tags: ["ulama-browser", "ulama-alim"] };
    const edges = [
      ...compiled.edges,
      { from: "passage/bukhari-ul-1", to: "person/test-alim", type: "mentions", inverse: false },
      { from: "person/test-alim", to: "passage/bukhari-ul-1", type: "mentioned_in", inverse: true },
    ];
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, imam, muhaddith, poet, verse, notListed, edged, named, bare, umbrella], edges });
    const items = data["ulama.json"].items;
    const ids = items.map((i) => i.id);
    expect(data["ulama.json"].feature).toBe("ulama-browser");
    expect(ids).toContain("person/test-alim");
    expect(ids).toContain("person/test-muhaddith");
    expect(ids).not.toContain("person/test-poet"); // poets are out of the founder's scope
    expect(ids).toContain("passage/quran-35-28x"); // the reviewed table, never the verse text
    expect(ids).not.toContain("passage/quran-35-1x");
    expect(ids).toContain("passage/bukhari-ul-1"); // a canonical mentions edge
    expect(ids).toContain("passage/tabaqat-ul-1"); // the reviewed name البخاري
    expect(ids).not.toContain("passage/tabaqat-ul-2"); // bare common names never count alone
    expect(items.find((i) => i.id === "person/test-alim")).toMatchObject({ section: "ulama", categories: ["alim"] });
    expect(items.find((i) => i.id === "person/test-muhaddith")).toMatchObject({ section: "muhaddithun", categories: ["muhaddith"] });
    expect(items.find((i) => i.id === "passage/bukhari-ul-1")).toMatchObject({ section: "sunnah", mentions_persons: ["person/test-alim"] });
    expect(items.find((i) => i.id === "passage/quran-35-28x")).toMatchObject({ section: "quran" });
    expect(items.find((i) => i.id === "concept/al-ulama")).toMatchObject({ section: "curated", topics: ["alim"] }); // a non-person record files under curated
  });

  it("exports qiyama: detected passages by corpus and kind, gated ambiguous lexemes, exclusions, future-book inclusion", () => {
    const dayAyah = makeNode("passage/quran-99-6x", "passage", { unit: "ayah", work: "work/quran", sura: 99, aya: 6, text: "ان يوم الفصل كان ميقاتا يوميذ يصدر الناس أشتاتا" });
    const scaleAyah = makeNode("passage/quran-101-6x", "passage", { unit: "ayah", work: "work/quran", sura: 101, aya: 6, text: "فاما من فثقلت موازينه يوم القيامة فهو في عيشة راضية" });
    const hashrHadith = makeNode("passage/muslim-7777x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "7777x", text: "يحشر الناس يوم القيامة حفاة عراة غرلا" });
    const siraPassage = makeNode("passage/sira-2x", "passage", { unit: "chapter", work: "work/sira-ibn-hisham", ref: "2", text: "وذكر فيها البعث والحساب يوم القيامة" });
    const siraWork = makeNode("work/sira-ibn-hisham", "work", { genre: ["sira"] });
    const futureBook = makeNode("passage/futurebook-2", "passage", { unit: "chapter", work: "work/future-book", ref: "2", text: "وفي يوم الحساب توزن الاعمال بالميزان" });
    const futureWork = makeNode("work/future-book", "work", { genre: ["fiqh"] });
    const sendPassage = makeNode("passage/muwatta-7777x", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "7777x", text: "بعث الخليفة عاملا على المدينة فاقام فيها" });
    const clockPassage = makeNode("passage/bukhari-7777x", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "7777x", text: "دخل المسجد والساعة عشر من النهار فصلى ركعتين" });
    const qiyamaConcept = { ...makeNode("concept/al-hisab-x", "concept", { kind: "belief" }), tags: ["qiyama-browser"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, dayAyah, scaleAyah, hashrHadith, siraPassage, siraWork, futureBook, futureWork, sendPassage, clockPassage, qiyamaConcept] });
    const items = data["qiyama.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-99-6x");
    expect(ids).toContain("passage/quran-101-6x");
    expect(ids).toContain("passage/muslim-7777x");
    expect(ids).toContain("passage/sira-2x");
    expect(ids).toContain("passage/futurebook-2"); // a book harvested later lands automatically
    expect(ids).toContain("concept/al-hisab-x");
    expect(ids).not.toContain("passage/muwatta-7777x"); // «بعث» the dispatch, no resurrection collocation
    expect(ids).not.toContain("passage/bukhari-7777x"); // «الساعة» the clock-hour
    expect(items.find((i) => i.id === "passage/quran-99-6x")).toMatchObject({ section: "quran" });
    expect(items.find((i) => i.id === "passage/muslim-7777x")).toMatchObject({ section: "sunnah" });
    expect(items.find((i) => i.id === "passage/sira-2x")).toMatchObject({ section: "seerah" });
    expect(items.find((i) => i.id === "passage/futurebook-2")).toMatchObject({ section: "books" });
    expect(items.find((i) => i.id === "concept/al-hisab-x")).toMatchObject({ section: "curated", qiyama_kind: null });
    expect(featureApiData(compiled)["qiyama.json"].feature).toBe("qiyama-browser");
    expect(qiyamaKindOf(scaleAyah as any)).toBe("hisab");
    expect(qiyamaKindOf(hashrHadith as any)).toBe("baath");
    expect(qiyamaSignalsOf(scaleAyah as any)).toContain("mizan-strong");
    expect(qiyamaSignalsOf(clockPassage as any)).toEqual([]);
  });

  it("exports eschatology: detected passages by corpus and topic, tagged records, ambiguous-form gates", () => {
    const items = featureApiData(compiled)["eschatology.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-75-1");
    expect(ids).toContain("passage/muslim-9998");
    expect(ids).toContain("concept/yaum-al-qiyama");
    expect(ids).not.toContain("passage/muwatta-9998"); // «ساعة» the watch, not the Hour
    expect(items.find((i) => i.id === "passage/quran-75-1")).toMatchObject({ section: "quran", sura: 75, aya: 1 });
    expect(items.find((i) => i.id === "passage/muslim-9998")).toMatchObject({ section: "sunnah" });
    expect(items.find((i) => i.id === "concept/yaum-al-qiyama")).toMatchObject({ section: "hereafter" });
    expect(featureApiData(compiled)["eschatology.json"].feature).toBe("eschatology-browser");
  });

  it("exports messengers: detected names and class terms, gated ambiguous names, edge mentions, and the subject index", () => {
    const nuh = makeNode("passage/muslim-8888", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8888", text: "قال نوح لقومه إني لكم نذير مبين" });
    const salih = makeNode("passage/bukhari-7777", "passage", { unit: "hadith", work: "work/sahih-bukhari", ref: "7777", text: "إن صالحا نبي ثمود" });
    const ambiguous = makeNode("passage/muwatta-7777", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "7777", text: "كان الرجل صالحا في دينه" });
    const ibnAdam = makeNode("passage/muslim-7777", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "7777", text: "يا ابن آدم لا تقنط من رحمة الله" });
    const edgeOnly = makeNode("passage/quran-2-247", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 247, text: "وقال لهم نبيهم إن الله قد بعث لكم" });
    const muhammadOnly = makeNode("passage/muslim-6666", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "6666" });
    const musa = makeNode("person/musa", "person", { kind: "prophet" });
    const muhammad = makeNode("person/muhammad", "person", { kind: "prophet" });
    const data = featureApiData({
      ...compiled,
      nodes: [...compiled.nodes, nuh, salih, ambiguous, ibnAdam, edgeOnly, muhammadOnly, musa, muhammad],
      edges: [
        ...compiled.edges,
        { from: "passage/quran-2-247", to: "person/musa", type: "mentions", inverse: false },
        { from: "passage/muslim-6666", to: "person/muhammad", type: "mentions", inverse: false },
      ],
    });
    const items = data["messengers.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/muslim-8888");
    expect(ids).toContain("passage/bukhari-7777");
    expect(ids).toContain("passage/quran-2-247");
    expect(ids).not.toContain("passage/muwatta-7777"); // «صالح» as an adjective is not Salih
    expect(ids).not.toContain("passage/muslim-7777"); // «ابن آدم» is mankind, not Adam
    expect(ids).not.toContain("passage/muslim-6666"); // a bare narrator edge to Muhammad is not a mention
    expect(items.find((i) => i.id === "passage/muslim-8888")).toMatchObject({ section: "sunnah", subjects: ["person/nuh"] });
    expect(items.find((i) => i.id === "passage/quran-2-247")).toMatchObject({ section: "quran", subjects: expect.arrayContaining(["person/musa"]) });
    expect((data["messengers.json"] as any).subjects.map((s: any) => s.id)).toContain("person/musa");
  });

  it("exports miracles: detected topics, corpus sections, kind, subjects and the subject index", () => {
    const staff = makeNode("passage/quran-26-30x", "passage", { unit: "ayah", work: "work/quran", sura: 26, aya: 30, text: "فألقي عصاه فإذا هي ثعبان مبين" });
    const sea = makeNode("passage/quran-26-63x", "passage", { unit: "ayah", work: "work/quran", sura: 26, aya: 63, text: "فأوحينا إلى موسى أن اضرب بعصاك البحر" });
    const camel = makeNode("passage/quran-26-155x", "passage", { unit: "ayah", work: "work/quran", sura: 26, aya: 155, text: "فكذبت ثمود بعذابه" });
    const plain = makeNode("passage/muslim-0002x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "2x", text: "إن الرجل ليصلي" });
    const bookMiracle = makeNode("passage/book-x-1", "passage", { unit: "page", work: "work/book-x", ref: "p1", text: "ومن معجزات النبي أنه نبع الماء من بين أصابعه وكان ذلك بأمر الله" });
    const bookPlain = makeNode("passage/book-x-2", "passage", { unit: "page", work: "work/book-x", ref: "p2", text: "وضرب الرجل بعصاه الأرض" });
    const musa = makeNode("person/musa", "person", { kind: "prophet" });
    const data = featureApiData({
      ...compiled,
      nodes: [...compiled.nodes, staff, sea, camel, plain, bookMiracle, bookPlain, musa],
    });
    const items = data["miracles.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-26-30x");
    expect(ids).toContain("passage/quran-26-63x");
    expect(ids).toContain("passage/book-x-1");
    expect(ids).not.toContain("passage/muslim-0002x");
    expect(ids).not.toContain("passage/book-x-2"); // a bare staff in a book is not a miracle mention
    expect(items.find((i) => i.id === "passage/quran-26-63x")).toMatchObject({ section: "quran", kind: "event" });
    expect((data["miracles.json"] as any).subjects.map((s: any) => s.id)).toContain("person/musa");
  });

  it("exports qurun: detected topics, corpus sections, kind, subjects and the subject index", () => {
    const twelveMonths = makeNode("passage/quran-9-36x", "passage", { unit: "ayah", work: "work/quran", sura: 9, aya: 36, text: "إن عدة الشهور عند الله اثنا عشر شهرا في كتاب الله يوم خلق السماوات والأرض منها أربعة حرم" });
    const ramadanAyah = makeNode("passage/quran-2-185x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 185, text: "شهر رمضان الذي أنزل فيه القرآن" });
    const sunnahFp = makeNode("passage/muslim-0003x", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "3x", text: "من رغب عن سنتي فليس مني" });
    const bookYears = makeNode("passage/book-x-9", "passage", { unit: "page", work: "work/book-x", ref: "p9", text: "ولد عام الفيل وتوفيت أمه في سنين صباه وكانت العرب تعد الشهور على الهلال" });
    const bookPlain = makeNode("passage/book-x-10", "passage", { unit: "page", work: "work/book-x", ref: "p10", text: "وضرب الرجل بعصاه الأرض" });
    const hurum = makeNode("concept/al-ashhur-al-hurum", "concept", { kind: "term" });
    const data = featureApiData({
      ...compiled,
      nodes: [...compiled.nodes, twelveMonths, ramadanAyah, sunnahFp, bookYears, bookPlain, hurum],
    });
    const items = data["qurun.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-9-36x");
    expect(ids).toContain("passage/quran-2-185x");
    expect(ids).toContain("passage/book-x-9");
    expect(ids).not.toContain("passage/muslim-0003x"); // «سنتي» the sunnah sense is not a year
    expect(ids).not.toContain("passage/book-x-10");
    expect(items.find((i) => i.id === "passage/quran-9-36x")).toMatchObject({ section: "quran", kind: "period" });
    expect(items.find((i) => i.id === "passage/quran-2-185x")).toMatchObject({ section: "quran", topics: expect.arrayContaining(["ramadan"]) });
    expect(items.find((i) => i.id === "passage/book-x-9")).toMatchObject({ section: "books", topics: expect.arrayContaining(["named-years"]) });
    expect((data["qurun.json"] as any).subjects.map((s: any) => s.id)).toContain("concept/al-ashhur-al-hurum");
  });

  it("exports bayt: detected passages by corpus, tagged records by section tag, gated false positives", () => {
    const items = featureApiData(compiled)["bayt.json"].items;
    const ids = items.map((i) => i.id).sort();
    expect(ids).toContain("passage/muslim-2408x");
    expect(ids).toContain("passage/quran-33-33x");
    expect(ids).toContain("passage/quran-33-28"); // BAYT_EXTRA: wife verse with no lexical marker
    expect(ids).toContain("person/fatima-x");
    expect(ids).toContain("event/ghadir-khumm-x");
    expect(ids).not.toContain("passage/quran-2-49x"); // آل فرعون is not the Prophet's family
    expect(ids).not.toContain("passage/quran-5-15x"); // أهل الكتاب is not the household
    expect(ids).not.toContain("passage/muwatta-1-012x"); // القاسم بن محمد = the Muwatta narrator
    expect(ids).not.toContain("passage/muslim-1829x"); // أهل بيته = "his household" in fiqh
    expect(items.find((i) => i.id === "passage/muslim-2408x")).toMatchObject({ section: "sunnah" });
    expect(items.find((i) => i.id === "passage/quran-33-33x")).toMatchObject({ section: "quran" });
    expect(items.find((i) => i.id === "person/fatima-x")).toMatchObject({ section: "ahl" });
    expect(items.find((i) => i.id === "event/ghadir-khumm-x")).toMatchObject({ section: "mawaqif" });
  });

  it("exports islamic-economy: detected passages by corpus and topic, tagged records, gated ambiguous forms", () => {
    const ribaAyah = makeNode("passage/quran-2-275x", "passage", { unit: "ayah", work: "work/quran", sura: 2, aya: 275, text: "الذين يأكلون الربا لا يقومون إلا كما يقوم الذي يتخبطه الشيطان" });
    const waqfHadith = makeNode("passage/muslim-9996", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9996", text: "أوقف رجل أرضه على المسجد والأوقاف للعباد" });
    const deedHadith = makeNode("passage/muwatta-9996", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9996", text: "كتبوا في الوثيقة بينهما ميثاقاً" });
    const bookPassage = makeNode("passage/fiqhbook-1", "passage", { unit: "section", work: "work/future-fiqh", ref: "1", text: "باب في البيوع والربا" });
    const seerahPassage = makeNode("passage/sira-1", "passage", { unit: "section", work: "work/future-sira", ref: "1", text: "وكان يتجر فتاجر فأعطاه ديناراً" });
    const stopFp = makeNode("passage/muwatta-9997", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9997", text: "وقف الرجل عند الباب ثم انصرف" });
    const debtFp = makeNode("passage/muslim-9997", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "9997", text: "الدين يسر والرزق" });
    const waqfConcept = { ...makeNode("concept/waqf", "concept", { kind: "term" }), tags: ["islamic-economy-browser", "islamic-economy-waqf"] };
    const bookWork = { ...makeNode("work/iqtisad-x", "work", { kind: "book" }), tags: ["islamic-economy-browser", "islamic-economy-books", "islamic-economy-money"] };
    const siraWork = makeNode("work/future-sira", "work", { genre: ["sira"] });
    const fiqhWork = makeNode("work/future-fiqh", "work", { genre: ["fiqh"] });
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, ribaAyah, waqfHadith, deedHadith, bookPassage, seerahPassage, stopFp, debtFp, waqfConcept, bookWork, siraWork, fiqhWork] });
    const items = data["islamic-economy.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-2-275x");
    expect(ids).toContain("passage/muslim-9996");
    expect(ids).toContain("passage/muwatta-9996");
    expect(ids).toContain("passage/fiqhbook-1"); // a book harvested later lands automatically
    expect(ids).toContain("passage/sira-1");
    expect(ids).toContain("concept/waqf");
    expect(ids).toContain("work/iqtisad-x");
    expect(ids).not.toContain("passage/muwatta-9997"); // «وقف» "he stopped" is not endowment
    expect(ids).not.toContain("passage/muslim-9997"); // «الدين» "religion" is not debt
    expect(items.find((i) => i.id === "passage/quran-2-275x")).toMatchObject({ section: "quran", topics: ["money"] });
    expect(items.find((i) => i.id === "passage/muslim-9996")).toMatchObject({ section: "sunnah", topics: ["waqf"] });
    expect(items.find((i) => i.id === "passage/muwatta-9996")).toMatchObject({ section: "sunnah", topics: ["sukuk"] });
    expect(items.find((i) => i.id === "passage/fiqhbook-1")).toMatchObject({ section: "books" });
    expect(items.find((i) => i.id === "passage/sira-1")).toMatchObject({ section: "seerah" });
    expect(items.find((i) => i.id === "concept/waqf")).toMatchObject({ section: "curated", topics: ["waqf"] });
    expect(items.find((i) => i.id === "work/iqtisad-x")).toMatchObject({ section: "books", topics: ["money"] });
    expect(data["islamic-economy.json"].feature).toBe("islamic-economy-browser");
  });

  it("exports trade: detected passages by corpus and topic, tagged records, gated ambiguous forms", () => {
    const ilafAyah = makeNode("passage/quran-106-1x", "passage", { unit: "ayah", work: "work/quran", sura: 106, aya: 1, text: "لإيلاف قريش إيلافهم رحلة الشتاء والصيف" });
    const caravanHadith = makeNode("passage/muslim-8888", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8888", text: "وخرجت القافلة إلى الشام بالبضاعة والتجار" });
    const silkBook = makeNode("passage/geobook-1", "passage", { unit: "section", work: "work/future-geo", ref: "1", text: "وكان طريق الحرير يمر بسمرقند وبخارى إلى الصين" });
    const tradePassage = makeNode("passage/fiqhbook-9", "passage", { unit: "section", work: "work/future-fiqh2", ref: "9", text: "باب في التجارة والأسواق والبضاعة والربح" });
    const seerahIr = makeNode("passage/sira-9", "passage", { unit: "section", work: "work/future-sira2", ref: "9", text: "وكانت عير لقريش فيها أموالهم وتجارتهم قد أقبلت من الشام" });
    const hajjFp = makeNode("passage/muslim-8889", "passage", { unit: "hadith", work: "work/sahih-muslim", ref: "8889", text: "وسافر القوم إلى الحج في الموسم" });
    const silkConcept = { ...makeNode("concept/silk-road-x", "concept", { kind: "term" }), tags: ["trade-browser", "trade-silk-road"] };
    const tradeWork = { ...makeNode("work/tijara-x", "work", { kind: "book" }), tags: ["trade-browser", "trade-books", "trade-trade"] };
    const siraWork = makeNode("work/future-sira2", "work", { genre: ["sira"] });
    const geoWork = makeNode("work/future-geo", "work", { genre: ["geography"] });
    const fiqhWork = makeNode("work/future-fiqh2", "work", { genre: ["fiqh"] });
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, ilafAyah, caravanHadith, silkBook, tradePassage, seerahIr, hajjFp, silkConcept, tradeWork, siraWork, geoWork, fiqhWork] });
    const items = data["trade.json"].items;
    const ids = items.map((i) => i.id);
    expect(ids).toContain("passage/quran-106-1x");
    expect(ids).toContain("passage/muslim-8888");
    expect(ids).toContain("passage/geobook-1"); // a book harvested later lands automatically
    expect(ids).toContain("passage/fiqhbook-9");
    expect(ids).toContain("passage/sira-9");
    expect(ids).toContain("concept/silk-road-x");
    expect(ids).toContain("work/tijara-x");
    expect(ids).not.toContain("passage/muslim-8889"); // travel without a trade context is not trade
    expect(items.find((i) => i.id === "passage/quran-106-1x")).toMatchObject({ section: "quran" });
    expect(items.find((i) => i.id === "passage/quran-106-1x")!.topics).toContain("caravans");
    expect(items.find((i) => i.id === "passage/muslim-8888")).toMatchObject({ section: "sunnah" });
    expect(items.find((i) => i.id === "passage/geobook-1")).toMatchObject({ section: "books" });
    expect(items.find((i) => i.id === "passage/geobook-1")!.topics).toContain("silk-road");
    expect(items.find((i) => i.id === "passage/fiqhbook-9")!.topics).toContain("trade");
    expect(items.find((i) => i.id === "passage/sira-9")).toMatchObject({ section: "seerah" });
    expect(items.find((i) => i.id === "concept/silk-road-x")).toMatchObject({ section: "curated", topics: ["silk-road"] });
    expect(items.find((i) => i.id === "work/tijara-x")).toMatchObject({ section: "books", topics: ["trade"] });
    expect(data["trade.json"].feature).toBe("trade-browser");
  });

  it("is empty-capable", () => {
    const data = featureApiData({ ...compiled, nodes: [book], edges: [] });
    for (const body of Object.values(data)) expect(body.items).toEqual([]);
  });

  it("exports hisab: counting passages by corpus and ledger kind, calculator rows, gated false positives, future-book inclusion", () => {
    const tenfold = makeNode("passage/quran-6-160x", "passage", { unit: "ayah", work: "work/quran", sura: 6, aya: 160, text: "من جاء بالحسنة فله عشر أمثالها ومن جاء بالسيئة فلا يجزى إلا مثلها" });
    const tahlil = makeNode("passage/muwatta-9990", "passage", { unit: "hadith", work: "work/muwatta-malik", ref: "9990", text: "كانت له عدل عشر رقاب وكتبت له مئة حسنة ومحيت عنه مئة سيئة" });
    const vowelled = makeNode("passage/tirmidhi-9990", "passage", { unit: "hadith", work: "work/jami-al-tirmidhi", ref: "9990", text: "تُكْتَبُ لَهُ أَلْفُ حَسَنَةٍ وَتُحَطُّ عَنْهُ أَلْفُ سَيِّئَةٍ" });
    const scale = makeNode("passage/quran-101-6x", "passage", { unit: "ayah", work: "work/quran", sura: 101, aya: 6, text: "فأما من ثقلت موازينه" });
    const scribes = makeNode("passage/quran-82-11x", "passage", { unit: "ayah", work: "work/quran", sura: 82, aya: 11, text: "كراما كاتبين" });
    const plainMention = makeNode("passage/quran-7-131x", "passage", { unit: "ayah", work: "work/quran", sura: 7, aya: 131, text: "فإذا جاءتهم الحسنة قالوا لنا هذه" });
    const faithGrain = makeNode("passage/bukhari-9990", "passage", { unit: "hadith", work: "work/sahih-al-bukhari", ref: "9990", text: "أخرجوا من كان في قلبه مثقال حبة من خردل من إيمان" });
    const ahzabDua = makeNode("passage/tirmidhi-9991", "passage", { unit: "hadith", work: "work/jami-al-tirmidhi", ref: "9991", text: "اللهم منزل الكتاب سريع الحساب اهزم الأحزاب" });
    const futureBook = makeNode("passage/futurezuhd-1", "passage", { unit: "chapter", work: "work/future-zuhd", ref: "1", text: "قال الحسن: من صلى ركعتين غفر له ما تقدم من ذنبه" });
    const futureWork = makeNode("work/future-zuhd", "work", { genre: ["zuhd"] });
    const row = { ...makeNode("concept/hisab-row-x", "concept", { kind: "doctrine", reckoning: { effect: "hasanat", hasanat: 10, hasanat_max: 700, unit: { en: "per good deed" }, basis: ["passage/quran-6-160x"] } }), tags: ["hisab-browser", "hisab-calculator"] };
    const umbrella = { ...makeNode("concept/hisab-al-hasanat-wal-sayyiat", "concept", { kind: "doctrine" }), tags: ["hisab-browser"] };
    const data = featureApiData({ ...compiled, nodes: [...compiled.nodes, tenfold, tahlil, vowelled, scale, scribes, plainMention, faithGrain, ahzabDua, futureBook, futureWork, row, umbrella] });
    expect(data["hisab.json"].feature).toBe("hisab-browser");
    const items = data["hisab.json"].items;
    const ids = items.map((i) => i.id);
    for (const id of ["passage/quran-6-160x", "passage/muwatta-9990", "passage/tirmidhi-9990", "passage/quran-101-6x", "passage/quran-82-11x", "passage/futurezuhd-1", "concept/hisab-row-x", "concept/hisab-al-hasanat-wal-sayyiat"]) expect(ids).toContain(id);
    expect(ids).not.toContain("passage/quran-7-131x"); // a plain mention with no counting belongs to the Hasanat browser
    expect(ids).not.toContain("passage/bukhari-9990"); // «مثقال حبة من إيمان» weighs faith, not a deed
    expect(ids).not.toContain("passage/tirmidhi-9991"); // «سريع الحساب اهزم الأحزاب» is a supplication
    expect(items.find((i) => i.id === "passage/quran-6-160x")).toMatchObject({ section: "quran", hisab_kinds: ["hasanat", "sayyiat"] });
    expect(items.find((i) => i.id === "passage/muwatta-9990")).toMatchObject({ section: "sunnah", hisab_kinds: ["hasanat", "sayyiat", "erasure"] });
    expect(items.find((i) => i.id === "passage/tirmidhi-9990")).toMatchObject({ section: "sunnah" });
    expect(items.find((i) => i.id === "passage/quran-101-6x")).toMatchObject({ hisab_kinds: ["scale"] });
    expect(items.find((i) => i.id === "passage/futurezuhd-1")).toMatchObject({ section: "books", hisab_kinds: ["erasure"] });
    expect(items.find((i) => i.id === "concept/hisab-row-x")).toMatchObject({ section: "curated", hisab_kinds: ["hasanat"], reckoning: { hasanat: 10, hasanat_max: 700 } });
    expect(items.find((i) => i.id === "concept/hisab-al-hasanat-wal-sayyiat")).toMatchObject({ section: "curated", reckoning: null });
    expect(hisabKindsOfSignals(hisabSignalsOfText(hisabFold("صَلاَةُ الْجَمَاعَةِ أَفْضَلُ مِنْ صَلاَةِ الْفَذِّ بِسَبْعٍ وَعِشْرِينَ دَرَجَةً")))).toEqual(["hasanat"]);
  });
});
