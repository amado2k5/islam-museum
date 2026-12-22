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
export function factDate(d) {
  if (!d || typeof d !== "object" || !d.edtf) return null;
  const ce = span(d.edtf, MONTHS, "CE", "BCE");
  if (!ce) return null;
  const ah = d.hijri && /^\d/.test(String(d.hijri)) ? span(d.hijri, HIJRI, "AH", "BH") : null;
  return ah ? `${ce} (${ah})` : ce;
}
