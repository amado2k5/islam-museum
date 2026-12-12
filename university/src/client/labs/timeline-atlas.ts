// Timeline and calendar: convert between the Hijri and Common Era calendars, and place people and
// polities on one scale. Dates are the conventional ones of the reference literature; where the sources
// differ by a year, the commoner figure is given.
import { h, esc, field, num, select, tabs, button } from "../labkit";

// ---- the arithmetical (tabular) Islamic calendar, civil epoch (16 July 622 Julian)
const EPOCH = 1948439.5;
const leapH = (y: number): boolean => (11 * y + 14) % 30 < 11;
export const hijriToJd = (y: number, m: number, d: number): number => d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + EPOCH - 1;
export function jdToHijri(jd: number): [number, number, number] {
  jd = Math.floor(jd) + 0.5;
  const y = Math.floor((30 * (jd - EPOCH) + 10646) / 10631);
  const m = Math.min(12, Math.ceil((jd - (29 + hijriToJd(y, 1, 1))) / 29.5) + 1);
  return [y, m, jd - hijriToJd(y, m, 1) + 1];
}
// Julian day <-> Julian and Gregorian calendars
export function gregToJd(y: number, m: number, d: number): number { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045 - 0.5; }
export function julToJd(y: number, m: number, d: number): number { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - 32083 - 0.5; }
export function jdToGreg(jd: number): [number, number, number] { const J = Math.floor(jd + 0.5); const a = J + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor((146097 * b) / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor((1461 * d) / 4), m = Math.floor((5 * e + 2) / 153); return [100 * b + d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1]; }
export function jdToJul(jd: number): [number, number, number] { const J = Math.floor(jd + 0.5); const c = J + 32082, d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor((1461 * d) / 4), m = Math.floor((5 * e + 2) / 153); return [d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1]; }
const GREG_START = 2299160.5; // 15 October 1582

const HM = ["Muharram", "Safar", "Rabi al-awwal", "Rabi al-thani", "Jumada al-ula", "Jumada al-akhira", "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-qada", "Dhu al-hijja"];
const HM_AR = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
const GM = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface Item { n: string; a: number; b: number; k: "polity" | "person"; g: string; note: string }
// a, b: Common Era years. For people: birth and death.
const ITEMS: Item[] = [
  { n: "Prophetic period (Mecca and Medina)", a: 610, b: 632, k: "polity", g: "Early period", note: "From the first revelation to the death of the Prophet; the Hijra of 622 is year 1 of the calendar." },
  { n: "Rashidun caliphate", a: 632, b: 661, k: "polity", g: "Caliphates", note: "Abu Bakr, Umar, Uthman, Ali. Capital at Medina, then Kufa." },
  { n: "Umayyad caliphate", a: 661, b: 750, k: "polity", g: "Caliphates", note: "Capital at Damascus. Expansion from Iberia to Sind." },
  { n: "Abbasid caliphate", a: 750, b: 1258, k: "polity", g: "Caliphates", note: "Capital at Baghdad from 762. Ended in Baghdad with the Mongol conquest of 1258." },
  { n: "Umayyads of Cordoba", a: 756, b: 1031, k: "polity", g: "West", note: "Emirate, then caliphate from 929, in al-Andalus." },
  { n: "Fatimid caliphate", a: 909, b: 1171, k: "polity", g: "Egypt and Syria", note: "Ismaili Shia caliphate; founded Cairo in 969." },
  { n: "Great Seljuk sultanate", a: 1037, b: 1194, k: "polity", g: "East", note: "Sunni Turkish sultanate; the Nizamiyya colleges date from its vizier Nizam al-Mulk." },
  { n: "Almoravids", a: 1040, b: 1147, k: "polity", g: "West", note: "Maghrib and al-Andalus; capital at Marrakesh." },
  { n: "Almohads", a: 1121, b: 1269, k: "polity", g: "West", note: "Maghrib and al-Andalus; the period of Ibn Rushd." },
  { n: "Ayyubids", a: 1171, b: 1260, k: "polity", g: "Egypt and Syria", note: "Founded by Salah al-Din; rule in Egypt ended in 1250." },
  { n: "Delhi sultanate", a: 1206, b: 1526, k: "polity", g: "South Asia", note: "A succession of five dynasties ruling from Delhi." },
  { n: "Nasrids of Granada", a: 1232, b: 1492, k: "polity", g: "West", note: "The last Muslim-ruled state in Iberia; builders of the Alhambra." },
  { n: "Mamluk sultanate", a: 1250, b: 1517, k: "polity", g: "Egypt and Syria", note: "Cairo as the centre of Sunni learning after 1258." },
  { n: "Ilkhanate", a: 1256, b: 1335, k: "polity", g: "East", note: "Mongol rule in Iran and Iraq; the Maragha observatory." },
  { n: "Ottoman empire", a: 1299, b: 1922, k: "polity", g: "Empires", note: "Conventional founding date about 1299; Constantinople taken in 1453; sultanate abolished in 1922." },
  { n: "Timurids", a: 1370, b: 1507, k: "polity", g: "East", note: "Samarqand and Herat; the observatory of Ulugh Beg." },
  { n: "Safavid empire", a: 1501, b: 1736, k: "polity", g: "Empires", note: "Iran; established Twelver Shiism as the religion of the state." },
  { n: "Mughal empire", a: 1526, b: 1857, k: "polity", g: "Empires", note: "South Asia; ended formally in 1857." },
  { n: "Abu Hanifa", a: 699, b: 767, k: "person", g: "Law", note: "80 to 150 AH. Kufa and Baghdad. Eponym of the Hanafi school." },
  { n: "Malik ibn Anas", a: 711, b: 795, k: "person", g: "Law", note: "93 to 179 AH. Medina. Author of the Muwatta; eponym of the Maliki school." },
  { n: "al-Shafii", a: 767, b: 820, k: "person", g: "Law", note: "150 to 204 AH. Author of the Risala; eponym of the Shafii school." },
  { n: "Ahmad ibn Hanbal", a: 780, b: 855, k: "person", g: "Law", note: "164 to 241 AH. Baghdad. Compiler of the Musnad; eponym of the Hanbali school." },
  { n: "al-Bukhari", a: 810, b: 870, k: "person", g: "Hadith", note: "194 to 256 AH. Compiler of the Sahih." },
  { n: "Muslim ibn al-Hajjaj", a: 821, b: 875, k: "person", g: "Hadith", note: "About 206 to 261 AH; his birth year is reported variously. Compiler of the Sahih." },
  { n: "al-Tabari", a: 839, b: 923, k: "person", g: "Quran and history", note: "224 to 310 AH. Author of the great commentary and the History." },
  { n: "al-Ashari", a: 874, b: 936, k: "person", g: "Theology", note: "260 to 324 AH. Basra and Baghdad. Eponym of the Ashari school." },
  { n: "al-Maturidi", a: 853, b: 944, k: "person", g: "Theology", note: "Died 333 AH; his birth year is uncertain. Samarqand. Eponym of the Maturidi school." },
  { n: "al-Farabi", a: 872, b: 950, k: "person", g: "Philosophy and science", note: "Died 339 AH. Logic, political philosophy, music theory." },
  { n: "Ibn al-Haytham", a: 965, b: 1040, k: "person", g: "Philosophy and science", note: "About 354 to 430 AH. Author of the Optics." },
  { n: "al-Biruni", a: 973, b: 1048, k: "person", g: "Philosophy and science", note: "362 to about 440 AH. Astronomy, geodesy, the study of India." },
  { n: "Ibn Sina", a: 980, b: 1037, k: "person", g: "Philosophy and science", note: "370 to 428 AH. The Canon of Medicine and the Healing." },
  { n: "al-Ghazali", a: 1058, b: 1111, k: "person", g: "Theology", note: "450 to 505 AH. Law, theology, logic and the Revival of the Religious Sciences." },
  { n: "Ibn Rushd", a: 1126, b: 1198, k: "person", g: "Philosophy and science", note: "520 to 595 AH. Cordoba. Jurist, physician and commentator on Aristotle." },
  { n: "Fakhr al-Din al-Razi", a: 1150, b: 1210, k: "person", g: "Theology", note: "544 to 606 AH. Theology and the Great Commentary." },
  { n: "al-Nawawi", a: 1233, b: 1277, k: "person", g: "Hadith", note: "631 to 676 AH. Damascus. The Forty Hadith and the commentary on Muslim." },
  { n: "Ibn Taymiyya", a: 1263, b: 1328, k: "person", g: "Theology", note: "661 to 728 AH. Damascus. Hanbali jurist and theologian." },
  { n: "Ibn Khaldun", a: 1332, b: 1406, k: "person", g: "Quran and history", note: "732 to 808 AH. Tunis and Cairo. Author of the Muqaddima." },
  { n: "Ibn Hajar al-Asqalani", a: 1372, b: 1449, k: "person", g: "Hadith", note: "773 to 852 AH. Cairo. Fath al-Bari, the commentary on al-Bukhari." },
  { n: "al-Suyuti", a: 1445, b: 1505, k: "person", g: "Quran and history", note: "849 to 911 AH. Cairo. The Itqan and several hundred other works." },
];
const ceToAh = (y: number): number => Math.round((y - 622) * (33 / 32)) + 1;

function converter(root: HTMLElement): void {
  const out = h("div", "lab-out");
  const y = num(1447, 1, 1700), m = select(HM.map((n, i) => [String(i + 1), `${i + 1}. ${n}`] as [string, string])), d = num(1, 1, 30);
  const gy = num(2026, 622, 2200), gm = select(GM.map((n, i) => [String(i + 1), n] as [string, string])), gd = num(1, 1, 31);
  const row1 = h("div", "lab-row"); row1.append(field("Hijri year", y), field("Month", m), field("Day", d));
  const row2 = h("div", "lab-row"); row2.append(field("Common Era year", gy), field("Month", gm), field("Day", gd));
  const describe = (jd: number): string => {
    const [hy, hm, hd] = jdToHijri(jd); const greg = jd >= GREG_START; const [cy, cm, cd] = greg ? jdToGreg(jd) : jdToJul(jd);
    const wd = DAYS[((Math.floor(jd + 0.5) % 7) + 7) % 7];
    return `<p class="lab-big">${hd} ${esc(HM[hm - 1])} ${hy} AH <span class="ar" lang="ar" dir="rtl">${hd} ${HM_AR[hm - 1]} ${hy}</span></p><p class="lab-big">${wd}, ${cd} ${GM[cm - 1]} ${cy} CE <small>${greg ? "Gregorian calendar" : "Julian calendar, in use before 15 October 1582"}</small></p><p class="muted">Computed with the arithmetical calendar (30-year cycle, civil epoch). A date fixed by sighting the new moon can fall one or two days either side, so historians quote a converted day with that margin. The year is ${leapH(hy) ? "a leap year of 355 days" : "an ordinary year of 354 days"} in this scheme.</p>`;
  };
  const fromH = (): void => { const jd = hijriToJd(+y.value, +m.value, +d.value); const [cy, cm, cd] = jd >= GREG_START ? jdToGreg(jd) : jdToJul(jd); gy.value = String(cy); gm.value = String(cm); gd.value = String(cd); out.innerHTML = describe(jd); };
  const fromG = (): void => { const g = gregToJd(+gy.value, +gm.value, +gd.value); const jd = g >= GREG_START ? g : julToJd(+gy.value, +gm.value, +gd.value); const [hy, hm, hd] = jdToHijri(jd); y.value = String(hy); m.value = String(hm); d.value = String(hd); out.innerHTML = describe(jd); };
  for (const e of [y, m, d]) e.addEventListener("input", fromH);
  for (const e of [gy, gm, gd]) e.addEventListener("input", fromG);
  const today = button("Today", "btn btn-s"); today.addEventListener("click", () => { const t = new Date(); gy.value = String(t.getFullYear()); gm.value = String(t.getMonth() + 1); gd.value = String(t.getDate()); fromG(); });
  root.append(h("h2", "", "Convert a date"), row1, row2, today, out);
  const rule = h("details", "lab-note", `<summary>Why the two calendars drift, and a rule for doing it in your head</summary><p>The Hijri year is twelve lunar months, 354 or 355 days. It is about eleven days shorter than the solar year, so 33 Hijri years pass in about 32 solar years. For a rough conversion of years: <b>CE ≈ AH × 32/33 + 622</b>, and <b>AH ≈ (CE − 622) × 33/32</b>. Example: 505 AH × 32/33 = 489.7; plus 622 gives 1111 CE, the year al-Ghazali died.</p><p>Because a Hijri year straddles two Common Era years, scholars write both: 505/1111.</p>`);
  root.append(rule);
  today.click();
}

function timeline(root: HTMLElement): void {
  const kind = select([["all", "People and polities"], ["polity", "Polities only"], ["person", "People only"]]);
  const from = num(600, 600, 1900, 50), to = num(1600, 700, 1950, 50);
  const bar = h("div", "lab-row"); bar.append(field("Show", kind), field("From (CE)", from), field("To (CE)", to));
  const box = h("div", "tl-box"), info = h("div", "lab-out");
  info.innerHTML = `<p class="muted">Select a bar to read about it. Two bars that overlap were contemporaries.</p>`;
  const draw = (): void => {
    const a = Math.min(+from.value, +to.value - 50), b = Math.max(+to.value, a + 50), span = b - a;
    const rows = ITEMS.filter((i) => (kind.value === "all" || i.k === kind.value) && i.b >= a && i.a <= b).sort((p, q) => (p.k === q.k ? p.a - q.a : p.k === "polity" ? -1 : 1));
    const ticks: string[] = [];
    const step = span > 800 ? 100 : 50;
    for (let yv = Math.ceil(a / step) * step; yv <= b; yv += step) ticks.push(`<span class="tl-tick" style="inset-inline-start:${((yv - a) / span) * 100}%"><b>${yv}</b><small>${ceToAh(yv) > 0 ? ceToAh(yv) + " AH" : ""}</small></span>`);
    box.innerHTML = `<div class="tl-axis">${ticks.join("")}</div>` + rows.map((i, n) => { const l = Math.max(0, ((i.a - a) / span) * 100), r = Math.min(100, ((i.b - a) / span) * 100), wide = ((r - l) / 100) * (box.clientWidth || 1000) > i.n.length * 6.6 + 18; return `<button type="button" class="tl-bar tl-${i.k}" data-i="${ITEMS.indexOf(i)}" style="inset-inline-start:${l}%;width:${Math.max(1.2, r - l)}%;top:${44 + n * 30}px"><span class="${wide ? "" : l > 62 ? "out before" : "out"}">${esc(i.n)}</span></button>`; }).join("");
    box.style.height = `${60 + rows.length * 30}px`;
    for (const btn of box.querySelectorAll<HTMLButtonElement>(".tl-bar")) btn.addEventListener("click", () => {
      const i = ITEMS[+btn.dataset.i!];
      for (const x of box.querySelectorAll(".tl-bar")) x.classList.toggle("on", x === btn);
      const overlap = ITEMS.filter((o) => o !== i && o.a <= i.b && o.b >= i.a);
      info.innerHTML = `<h3>${esc(i.n)}</h3><p><b>${i.a} to ${i.b} CE</b> · about ${ceToAh(i.a) > 0 ? ceToAh(i.a) : "before 1"} to ${ceToAh(i.b)} AH · ${esc(i.g)}</p><p>${esc(i.note)}</p><p><b>${i.k === "person" ? "Lived during" : "Contemporary with"}:</b> ${overlap.map((o) => esc(o.n)).join(", ") || "none on this chart"}</p>`;
    });
  };
  for (const e of [kind, from, to]) e.addEventListener("input", draw);
  root.append(h("h2", "", "One scale for people and polities"), bar, box, info);
  draw();
}

function practice(root: HTMLElement): void {
  const q = h("p", "lab-big"), a = num(0, -100, 2200), fb = h("p", "lab-out"), next = button("Another", "btn btn-s"), check = button("Check", "btn btn-primary btn-s");
  let want = 0, mode = 0, n = 0, ok = 0;
  const ask = (): void => {
    mode = Math.random() < 0.5 ? 0 : 1; const ah = 20 + Math.floor(Math.random() * 1350);
    if (mode === 0) { want = Math.round(ah * (32 / 33) + 622); q.textContent = `About which Common Era year does ${ah} AH fall in?`; }
    else { const ce = Math.round(ah * (32 / 33) + 622); want = Math.round((ce - 622) * (33 / 32)); q.textContent = `About which Hijri year does ${ce} CE fall in?`; }
    a.value = ""; fb.textContent = ""; a.focus();
  };
  check.addEventListener("click", () => { if (a.value === "") return; n++; const diff = Math.abs(+a.value - want); if (diff <= 1) ok++; fb.innerHTML = diff <= 1 ? `<b>Yes.</b> ${want} is the estimate; within a year either way is right. Score ${ok} of ${n}.` : `<b>Not quite.</b> The estimate is ${want}. ${mode === 0 ? "Multiply by 32, divide by 33, add 622." : "Subtract 622, multiply by 33, divide by 32."} Score ${ok} of ${n}.`; });
  next.addEventListener("click", ask);
  const row = h("div", "lab-row"); row.append(field("Your estimate", a), check, next);
  root.append(h("h2", "", "Practise the estimate"), h("p", "", "Do these in your head or on paper before checking. Being within one year counts."), q, row, fb);
  ask();
}

export function mount(el: HTMLElement): void {
  const [p1, p2, p3] = tabs(el, ["Timeline", "Convert a date", "Practise"]);
  timeline(p1); converter(p2); practice(p3);
}
