// The way people really type in the six other languages: spoken Arabic, a thing described whose name is asked for, "in which city is ...".
import assert from "node:assert/strict"; import { test } from "node:test";
import { PACKS } from "../src/engine/lang/index.js"; import { NAMES_IN } from "../tools/names.mjs";
const to = (l, q, want) => assert.equal(PACKS[l].plainer(q), want, `${l}: ${q}`), same = (l, q) => to(l, q, q);

test("spoken Arabic is read as written Arabic", () => {
  to("ar", "النبي محمد اتولد فين؟", "أين ولد النبي محمد؟"); to("ar", "جامع الزيتونة موجود فين؟", "أين يقع جامع الزيتونة؟"); to("ar", "مين كتب كتاب البخلاء؟", "من كتب كتاب البخلاء؟");
  to("ar", "معركة عين جالوت كانت سنة كام ميلادي؟", "متى كانت معركة عين جالوت؟"); to("ar", "يعني إيه التوحيد؟", "ما معنى التوحيد؟");
  same("ar", "ما اسم أم الرسول محمد؟"); same("ar", "أين ولد ابن خلدون؟");
});
test("a thing is described and its name is asked for", () => {
  to("fr", "Comment appelle-t-on l'aumône obligatoire en islam ?", "Qu'est-ce que l'aumône obligatoire ?"); same("fr", "Comment s'appelait le père du Prophète ?");
  to("es", "¿Cómo se llama la fiesta musulmana del sacrificio?", "¿Qué es la fiesta musulmana del sacrificio?"); same("es", "¿Cómo se llama el padre de Mahoma?");
  to("tr", "İslamda Allah'a ortak koşmak ne demek?", "İslamda Allah'a ortak koşmak nedir?"); same("tr", "Peygamberimizin süt annesinin adı nedir?");
  to("id", "Lari-lari kecil antara Safa dan Marwah disebut apa?", "Apa itu Lari-lari kecil antara Safa dan Marwah?"); same("id", "Siapa nama kakek Nabi Muhammad dari pihak ayah?");
  to("ur", "کس صحابی کو ذوالنورین کہا جاتا ہے؟", "ذوالنورین کون ہیں؟");
});
test("in which city", () => {
  to("fr", "Dans quelle ville du Maroc Ibn Battouta est-il né ?", "Où est né Ibn Battouta ?"); to("es", "¿En qué ciudad nació Averroes?", "¿Dónde nació Averroes?");
  to("tr", "Selimiye Camii hangi ilde?", "Selimiye Camii nerede?"); to("id", "Masjid Istiqlal ada di kota mana?", "Di mana letak Masjid Istiqlal?");
});
test("the six languages name the same subjects", () => { const ids = Object.keys(NAMES_IN.ar).length; for (const l of ["ur", "fr", "es", "tr", "id"]) assert.ok(Object.keys(NAMES_IN[l]).length > ids - 10, l); });
test("the first and the last are answered by a passage that says so", () => {
  assert.equal(PACKS.ur.says("آخری مغل بادشاہ کون تھا؟", "اکبر مغل بادشاہ تھا۔"), false); assert.equal(PACKS.ur.says("آخری مغل بادشاہ کون تھا؟", "بہادر شاہ ظفر آخری مغل بادشاہ تھے۔"), true);
  assert.equal(PACKS.fr.says("Qui fut le premier calife ?", "Abou Bakr, premier calife."), true); assert.equal(PACKS.es.says("¿Quién fue el último rey de Granada?", "Un rey de Granada."), false);
  assert.equal(PACKS.tr.says("Süleymaniye'yi kim yaptı?", "Mimar Sinan."), true);
});
