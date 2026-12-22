// A record's date as words: "11 November 644 CE (Dhu al-Hijja 23 AH)". It says only what the record says, at the
// precision the record gives. A date it cannot read is left out rather than guessed.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const HIJRI = ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Ula", "Jumada al-Akhira", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qa'da", "Dhu al-Hijja"];
const ORD = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

function one(s, months, era, before) {
  const t = String(s).trim();
  let m = /^(-?)(\d{1,2})XX([~?%]?)$/.exec(t);
  if (m) return m[1] ? null : `the ${ORD(Number(m[2]) + 1)} century ${era}`;
  m = /^(\d{3})X([~?%]?)$/.exec(t);
  if (m) return `the ${Number(m[1])}0s ${era}`;
  m = /^(-?)(\d{1,4})(?:-(\d{2}))?(?:-(\d{2}))?([~?%]?)$/.exec(t);
  if (!m) return null;
  const y = Number(m[2]), mo = m[3] ? months[Number(m[3]) - 1] : null;
  if (m[3] && !mo) return null;
  if (!y && !m[1]) return null;
  const year = m[1] ? `${y + 1} ${before}` : `${y} ${era}`; // EDTF year -0001 is 2 BCE
  return `${m[5] ? "about " : ""}${m[4] ? `${Number(m[4])} ` : ""}${mo ? `${mo} ` : ""}${year}`;
}
function span(s, months, era, before) {
  const [a, b] = String(s).replace(/^\[|\]$/g, "").split(/\/|\.\./);
  if (b === undefined) return one(a, months, era, before);
  const x = a && one(a, months, era, before), y = b && one(b, months, era, before);
  if (x && y) return x === y ? x : `between ${x} and ${y}`;
  return x ? `after ${x}` : y ? `before ${y}` : null;
}
export function factDate(d, lang = "en") {
  if (!d || typeof d !== "object" || !d.edtf) return null;
  if (lang !== "en") return otherDate(d, OTHER[lang]);
  const ce = span(d.edtf, MONTHS, "CE", "BCE");
  if (!ce) return null;
  const ah = d.hijri && /^\d/.test(String(d.hijri)) ? span(d.hijri, HIJRI, "AH", "BH") : null;
  return ah ? `${ce} (${ah})` : ce;
}

// ---- the same in the museum's other languages. Months and eras are those of site/src/lib/dates.ts.
const roman = (n) => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce(([o, k], [v, r]) => [o + r.repeat(Math.floor(k / v)), k % v], ["", n])[0];
const OTHER = {
  ar: { m: "يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر", h: "محرم|صفر|ربيع الأول|ربيع الآخر|جمادى الأولى|جمادى الآخرة|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة", ce: "م", bce: " ق.م", ah: "هـ", bh: " ق.هـ",
    about: "نحو ", century: (n, e) => `القرن ${n}${e}`, between: (a, b) => `بين ${a} و${b}`, after: (a) => `بعد ${a}`, before: (a) => `قبل ${a}` },
  ur: { m: "جنوری|فروری|مارچ|اپریل|مئی|جون|جولائی|اگست|ستمبر|اکتوبر|نومبر|دسمبر", h: "محرم|صفر|ربیع الاول|ربیع الثانی|جمادی الاول|جمادی الثانی|رجب|شعبان|رمضان|شوال|ذوالقعدہ|ذوالحجہ", ce: " عیسوی", bce: " قبل مسیح", ah: " ہجری", bh: " قبل ہجرت",
    about: "تقریباً ", century: (n, e) => `${n}ویں صدی${e}`, between: (a, b) => `${a} اور ${b} کے درمیان`, after: (a) => `${a} کے بعد`, before: (a) => `${a} سے پہلے` },
  fr: { m: "janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre", h: "Mouharram|Safar|Rabi' I|Rabi' II|Joumada I|Joumada II|Rajab|Cha'bane|Ramadan|Chawwal|Dhou al-Qa'da|Dhou al-Hijja", ce: " ap. J.-C.", bce: " av. J.-C.", ah: " H", bh: " av. H",
    about: "vers ", century: (n, e) => `${roman(n)}${n === 1 ? "er" : "e"} siècle${e}`, between: (a, b) => `entre ${a} et ${b}`, after: (a) => `après ${a}`, before: (a) => `avant ${a}` },
  es: { m: "enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre", h: "Muharram|Safar|Rabi' I|Rabi' II|Yumada I|Yumada II|Rayab|Sha'ban|Ramadán|Shawwal|Dhu al-Qa'da|Dhu al-Hiyya", of: " de ", ce: " d. C.", bce: " a. C.", ah: " H", bh: " a. H.",
    about: "hacia ", century: (n, e) => `siglo ${roman(n)}${e}`, between: (a, b) => `entre ${a} y ${b}`, after: (a) => `después de ${a}`, before: (a) => `antes de ${a}` },
  tr: { m: "Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık", h: "Muharrem|Safer|Rebiülevvel|Rebiülâhir|Cemaziyelevvel|Cemaziyelâhir|Receb|Şaban|Ramazan|Şevval|Zilkade|Zilhicce", ce: " MS", bce: " MÖ", ah: " H", bh: " HÖ",
    about: "yaklaşık ", century: (n, e) => `${n}. yüzyıl${e}`, between: (a, b) => `${a} ile ${b} arası`, after: (a) => `${a} sonrası`, before: (a) => `${a} öncesi` },
  id: { m: "Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember", h: "Muharam|Safar|Rabiulawal|Rabiulakhir|Jumadilawal|Jumadilakhir|Rajab|Syakban|Ramadan|Syawal|Zulkaidah|Zulhijah", ce: " M", bce: " SM", ah: " H", bh: " SH",
    about: "sekitar ", century: (n, e) => `abad ke-${n}${e}`, between: (a, b) => `antara ${a} dan ${b}`, after: (a) => `setelah ${a}`, before: (a) => `sebelum ${a}` },
};
function otherOne(s, w, months, era, before) {
  const t = String(s).trim(); let m = /^(-?)(\d{1,2})XX([~?%]?)$/.exec(t);
  if (m) return m[1] ? null : w.century(Number(m[2]) + 1, era);
  m = /^(\d{3})X([~?%]?)$/.exec(t); if (m) return `${Number(m[1])}0-${Number(m[1])}9${era}`;
  m = /^(-?)(\d{1,4})(?:-(\d{2}))?(?:-(\d{2}))?([~?%]?)$/.exec(t); if (!m) return null;
  const y = Number(m[2]), mo = m[3] ? months[Number(m[3]) - 1] : null; if ((m[3] && !mo) || (!y && !m[1])) return null;
  return `${m[5] ? w.about : ""}${[m[4] ? String(Number(m[4])) : "", mo ?? "", m[1] ? `${y + 1}${before}` : `${y}${era}`].filter(Boolean).join(w.of ?? " ")}`;
}
function otherSpan(s, w, months, era, before) {
  const [a, b] = String(s).replace(/^\[|\]$/g, "").split(/\/|\.\./); if (b === undefined) return otherOne(a, w, months, era, before);
  const x = a && otherOne(a, w, months, era, before), y = b && otherOne(b, w, months, era, before);
  return x && y ? (x === y ? x : w.between(x, y)) : x ? w.after(x) : y ? w.before(y) : null;
}
function otherDate(d, w) {
  const ce = otherSpan(d.edtf, w, w.m.split("|"), w.ce, w.bce); if (!ce) return null;
  const ah = d.hijri && /^\d/.test(String(d.hijri)) ? otherSpan(d.hijri, w, w.h.split("|"), w.ah, w.bh) : null, rtl = /[\u0600-\u06ff]/.test(w.m);
  return ah ? `${ce} ${rtl ? "\u2066" : ""}(${ah})${rtl ? "\u2069" : ""}` : ce;
}
