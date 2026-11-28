// The choreography of each film: what the player does while each line of script/<game>.json is heard.
// Every move is a real pointer move and click (or key press) in the game, at a human pace.

// Type a word on the game's own keyboard, one key at a time, then press its Check key.
async function typeWord(h, word, check = "Check") {
  for (const ch of word) await h.click(h.key(ch), { seconds: 0.32, pause: 0.06, after: 0.12 });
  if (check) await h.click(h.button(check), { seconds: 0.45, after: 0.5 });
}

export const FILMS = {
  async kalima(h) {
    await h.say("k01", async () => { await h.point("h1", { seconds: 0.9, dx: 60 }); });
    await h.say("k02", async () => { await h.click("summary"); });
    await h.say("k03", async () => { await h.point(".howto li", { nth: 0, dx: 120, seconds: 0.8 }); });
    await h.say("k04", async () => { await h.point(".howto li", { nth: 1, dx: 120, seconds: 0.8 }); });
    await h.say("k05", async () => { await h.click("summary"); });
    await h.say("k06", async () => { await h.point(".grid .tile", { nth: 1, seconds: 0.8 }); await h.hold(0.6); await h.point(".grid .tile", { nth: 3, seconds: 0.9 }); });
    await h.start("k07");
    await typeWord(h, "OMAN");
    await h.hold(0.4);
    await h.say("k08", async () => { await h.point(".grid .tile", { nth: 1, seconds: 0.6 }); await h.hold(0.5); await h.point(".grid .tile", { nth: 2, seconds: 0.4 }); await h.hold(1.2); await h.point(".grid .tile", { nth: 0, seconds: 0.4 }); await h.hold(0.5); await h.point(".grid .tile", { nth: 3, seconds: 0.5 }); });
    await h.start("k09");
    await typeWord(h, "SANA");
    await h.hold(0.4);
    await h.say("k10", async () => { await h.point(".grid .tile", { nth: 5, seconds: 0.6 }); await h.hold(0.4); await h.point(".grid .tile", { nth: 7, seconds: 0.5 }); });
    await h.say("k11", async () => { await h.point(".grid .tile", { nth: 10, seconds: 0.7 }); });
    await h.start("k12");
    await typeWord(h, "HAMA");
    await h.hold(0.5);
    await h.say("k13", async () => { await h.reveal(".grid .line:nth-child(3)", { at: 0.3, force: true, seconds: 0.6 }); await h.point(".grid .tile", { nth: 9, seconds: 0.5 }); await h.hold(1.0); await h.reveal(".card h2", { at: 0.25, force: true }); await h.point(".card h2", { seconds: 0.6 }); });
    await h.say("k14", async () => { await h.point(".card p", { nth: 0, dx: -80, seconds: 0.8 }); });
    await h.say("k15", async () => { await h.point(".card a[href]", { seconds: 0.8 }); });
    await h.say("k16", async () => { await h.reveal(".card button", { nth: 0, at: 0.4, force: true, seconds: 1.4 }); await h.point(h.page.getByText(/A new one comes at midnight/), { seconds: 0.8 }); });
  },

  async "five-questions"(h) {
    const opt = (text) => h.page.locator(".options button").filter({ hasText: new RegExp(`^${text.replace(/[()]/g, "\\$&")}$`) });
    const feedback = () => h.page.locator("#main .card [aria-live]").first();
    const next = async () => { await h.click(h.button(/Next question|See your result/), { seconds: 0.6, after: 0.6 }); };
    await h.say("f01", async () => { await h.point("h1", { seconds: 0.9, dx: 80 }); });
    await h.say("f02", async () => { await h.click("summary"); await h.point(".howto li", { nth: 2, dx: 100, seconds: 0.8 }); });
    await h.say("f03", async () => { await h.click("summary"); await h.point("#q", { seconds: 0.7, dx: 60 }); });
    await h.say("f04", async () => { await h.point(opt("624 CE"), { seconds: 0.6 }); await h.point(opt("650 CE"), { seconds: 0.4 }); await h.hold(0.8); await h.click(opt("624 CE"), { seconds: 0.4 }); });
    await h.say("f05", async () => { await h.reveal(feedback(), { at: 0.45 }); });
    await h.say("f06", async () => { await h.point(h.page.getByText(/direction of prayer/), { seconds: 0.8, dx: -60 }); });
    await next();
    await h.say("f07", async () => { await h.reveal("#q", { at: 0.2, force: true }); await h.point("#q", { seconds: 0.7, dx: 60 }); });
    await h.say("f08", async () => { await h.point(opt("Mecca"), { seconds: 0.6 }); await h.hold(0.4); await h.click(opt("al-Ji'rana"), { seconds: 0.4 }); });
    await h.say("f09", async () => { await h.reveal(feedback(), { at: 0.45 }); await h.point(feedback(), { seconds: 0.6 }); });
    await next();
    await h.say("f10", async () => { await h.reveal("#q", { at: 0.2, force: true }); await h.point("#q", { seconds: 0.7, dx: 60 }); });
    await h.say("f11", async () => { await h.point(opt("Kandahar"), { seconds: 0.6 }); await h.hold(0.6); await h.click(opt("al-Hadath (al-Mahdiyya)"), { seconds: 0.5 }); });
    await h.say("f12", async () => { await h.reveal(feedback(), { at: 0.45 }); });
    await h.say("f13", async () => { await h.point(h.page.getByText(/lexicographer and satirist/), { seconds: 0.8, dx: -40 }); });
    await next();
    await h.say("f14", async () => { await h.reveal("#q", { at: 0.2, force: true }); await h.point("#q", { seconds: 0.7, dx: 30 }); });
    await h.say("f15", async () => { await h.point(opt("Abdullah ibn Abbas"), { seconds: 0.6 }); await h.hold(0.5); await h.click(opt("Muhammad Ilyas Kandhlawi"), { seconds: 0.5 }); });
    await h.say("f16", async () => { await h.reveal(feedback(), { at: 0.4 }); await h.point(h.page.getByText("Muhammad Ilyas Kandhlawi: born 1885 CE"), { seconds: 0.6 }); await h.hold(1.4); await h.point(h.page.getByText("Abdullah ibn Abbas: born 619 CE"), { seconds: 0.5 }); });
    await next();
    await h.say("f17", async () => { await h.reveal("#q", { at: 0.2, force: true }); await h.point("#q", { seconds: 0.7, dx: 60 }); });
    await h.say("f18", async () => { await h.point(opt("840 CE"), { seconds: 0.6 }); await h.hold(0.5); await h.click(opt("824 CE"), { seconds: 0.5 }); });
    await h.say("f19", async () => { await h.reveal(feedback(), { at: 0.45 }); });
    await next();
    await h.say("f20", async () => { await h.reveal("#res", { at: 0.25, force: true }); await h.point("#res", { seconds: 0.7 }); });
    await h.say("f21", async () => { await h.reveal("#main ol", { at: 0.15, force: true, seconds: 1.4 }); await h.point("#main ol a[href]", { nth: 1, seconds: 0.8 }); await h.point("#main ol a[href]", { nth: 3, seconds: 0.8 }); });
    await h.say("f22", async () => { await h.point(h.page.getByText(/A new one comes at midnight/), { seconds: 0.8 }); });
  },

  async thread(h) {
    const up = (name) => h.page.locator(`button[aria-label="Move ${name} earlier"]`);
    const item = (n) => h.page.locator("ol.order > li").nth(n);
    await h.say("t01", async () => { await h.point("h1", { seconds: 0.9, dx: 120 }); });
    await h.say("t02", async () => { await h.click("summary"); await h.point(".howto li", { nth: 1, dx: 120, seconds: 0.8 }); });
    await h.say("t03", async () => { await h.point(".howto li", { nth: 2, dx: 60, seconds: 0.6 }); });
    await h.click("summary", { seconds: 0.6 });
    await h.say("t04", async () => { for (let i = 0; i < 5; i++) { await h.point(item(i).locator("strong"), { seconds: 0.6 }); await h.hold(i === 4 ? 0.2 : 1.6); } });
    await h.say("t05", async () => { await h.point(item(1).locator("strong"), { seconds: 0.5 }); await h.hold(1.6); await h.click(up("Death of Abdullah ibn Abd al-Muttalib at Medina"), { seconds: 0.6, after: 0.6 }); });
    await h.say("t06", async () => { await h.point(item(2).locator("strong"), { seconds: 0.5 }); await h.hold(0.9); await h.click(up("Uthman's standardization of the mushaf"), { seconds: 0.5, after: 0.6 }); });
    await h.say("t07", async () => { await h.point(item(3).locator("strong"), { seconds: 0.6 }); });
    await h.say("t08", async () => { await h.point(item(4).locator("strong"), { seconds: 0.6 }); });
    await h.say("t09", async () => { await h.click(h.button("Check my order"), { seconds: 0.7, after: 0.7 }); });
    await h.say("t10", async () => { await h.reveal("#main .card h2", { at: 0.6, force: true, seconds: 1.0 }); await h.point("#main .card h2", { seconds: 0.6 }); await h.hold(0.6); await h.reveal("ol.order", { at: 0.1, force: true, seconds: 1.0 }); });
    await h.say("t11", async () => { for (let i = 0; i < 5; i++) { await h.point(item(i).locator("strong"), { seconds: 0.5, dy: 24 }); await h.hold(i < 3 ? 0.5 : 1.2); } });
    await h.say("t12", async () => { await h.point(h.page.getByText(/Grand National Assembly/), { seconds: 0.8, dx: -60 }); });
    await h.say("t13", async () => { await h.point(item(4).locator("a[href]"), { seconds: 0.7 }); await h.reveal(h.page.getByText(/A new one comes at midnight/), { at: 0.6, force: true, seconds: 1.4 }); });
  },

  async lantern(h) {
    const key = (c) => h.page.locator(`.keys button[aria-label="${c}"]`);
    const guess = (c) => h.click(key(c), { seconds: 0.55, pause: 0.2, after: 0.5 });
    await h.say("l01", async () => { await h.point("h1", { seconds: 0.9, dx: 100 }); await h.hold(0.5); await h.point(".phrase", { seconds: 0.8 }); });
    await h.say("l02", async () => { await h.click("summary"); await h.point(".howto li", { nth: 1, dx: 100, seconds: 0.8 }); await h.hold(1.5); await h.point(".howto li", { nth: 2, dx: 60, seconds: 0.6 }); });
    await h.click("summary", { seconds: 0.6 });
    await h.say("l03", async () => { await h.point(".phrase", { seconds: 0.6 }); await h.hold(0.6); await guess("A"); });
    await h.say("l04", async () => { await h.point(".oil", { seconds: 0.6 }); });
    await h.say("l05", async () => { await guess("E"); });
    await h.say("l06", async () => { await h.point(".phrase", { seconds: 0.5 }); });
    await h.say("l07", async () => { await guess("I"); });
    await h.say("l08", async () => { await h.point(".oil", { seconds: 0.5 }); });
    await h.say("l09", async () => { await guess("O"); });
    await h.say("l10", async () => { await h.point(".progress", { seconds: 0.5 }); });
    await h.say("l11", async () => { await h.hold(1.4); await guess("R"); });
    await h.say("l12", async () => { await h.point(".phrase", { seconds: 0.5 }); });
    await h.say("l13", async () => { await guess("S"); });
    await h.say("l14", async () => { await h.point(".progress", { seconds: 0.5 }); });
    await h.say("l15", async () => { await h.point(".phrase", { seconds: 0.6 }); await h.hold(1.0); await guess("M"); });
    await h.say("l16", async () => { await h.hold(1.2); await guess("V"); });
    await h.say("l17", async () => { await h.hold(0.3); await h.reveal("#main .card h2", { at: 0.3, force: true }); await h.point("#main .card h2", { seconds: 0.6 }); });
    await h.say("l18", async () => { await h.point("#main .card p", { nth: 0, dx: -60, seconds: 0.8 }); });
    await h.say("l19", async () => { await h.point("#main .card a[href]", { seconds: 0.8 }); });
    await h.say("l20", async () => { await h.reveal(".oil", { at: 0.2, force: true, seconds: 1.2 }); await h.point(".oil", { seconds: 0.6 }); });
  },

  async lamp(h) {
    const p = h.page;
    const main = () => p.locator(".view > button:not(.secondary)").first();
    const back = () => p.locator(".view > button.secondary").first();
    const option = (text) => p.locator("fieldset.q button").filter({ hasText: text });
    const text = (re) => p.getByText(re).first();
    // The time dial: the pointer goes to its thumb, then clicks the notch of the century (the page draws the map
    // again on every change of the dial, which ends a drag, so a click on the notch is how a mouse moves it).
    const dialTo = async (i) => {
      await h.reveal("#dial", { at: 0.3 });
      const box = await p.locator("#dial").boundingBox();
      const max = Number(await p.locator("#dial").getAttribute("max")), now = Number(await p.locator("#dial").inputValue());
      const x = (v) => box.x + 9 + ((box.width - 18) * v) / max, y = box.y + box.height / 2;
      await h.r.move(x(now), y, 0.6);
      await h.hold(0.3);
      await h.r.move(x(i), y, 0.8);
      await h.hold(0.15);
      await h.r.click();
      await h.hold(0.5);
      if (Number(await p.locator("#dial").inputValue()) !== i) throw new Error("the dial did not reach " + i);
    };
    await h.say("p01", async () => { await h.point("h1", { seconds: 0.9, dx: 140 }); });
    await h.say("p02", async () => { await h.click("summary"); await h.point(".howto li", { nth: 0, dx: 120, seconds: 0.8 }); await h.hold(3); await h.point(".howto li", { nth: 1, dx: 120, seconds: 0.8 }); });
    await h.say("p03", async () => { await h.point(".howto li", { nth: 2, dx: 100, seconds: 0.7 }); });
    await h.click("summary", { seconds: 0.6 });
    await h.say("p04", async () => { await h.reveal(".jinni", { at: 0.08, force: true, seconds: 1.2 }); await h.point(".jinni p", { nth: 1, dx: -40, seconds: 0.8 }); });
    await h.say("p05", async () => { await h.reveal("#dial", { at: 0.2, force: true, seconds: 1.4 }); await h.point("#dial + output, .dial output", { seconds: 0.7 }); });
    await h.say("p06", async () => { await h.click(h.button("Travel to Baghdad"), { seconds: 0.8, after: 0.6 }); });
    await h.say("p07", async () => { await h.reveal("#view-h", { at: 0.1, force: true }); await h.point("#view-h", { seconds: 0.6 }); await h.hold(1.0); await h.point(text(/^Meet al-Khwarizmi, answer/), { seconds: 0.7, dx: -60 }); });
    await h.click(main(), { seconds: 0.7, after: 0.6 });
    await h.say("p08", async () => { await h.reveal(text(/^Muhammad ibn Musa al-Khwarizmi was/), { at: 0.15, force: true, seconds: 1.2 }); await h.point(text(/^Muhammad ibn Musa al-Khwarizmi was/), { seconds: 0.7, dx: -80 }); });
    await h.say("p09", async () => { await h.reveal("fieldset.q", { at: 0.3, force: true, seconds: 1.4 }); await h.point("fieldset.q legend, fieldset.q", { seconds: 0.6 }); await h.hold(1.2); await h.click(option("The Alhambra"), { seconds: 0.6 }); });
    await h.say("p10", async () => { await h.point(text(/^Not that one/), { seconds: 0.6 }); await h.hold(1.4); await h.reveal(text(/^Muhammad ibn Musa al-Khwarizmi was/), { at: 0.2, force: true, seconds: 1.0 }); await h.point(text(/^Muhammad ibn Musa al-Khwarizmi was/), { seconds: 0.6, dx: 40 }); await h.hold(1.0); await h.click(option("Bayt al-Hikma"), { seconds: 0.9 }); });
    await h.say("p11", async () => { await h.click(main(), { seconds: 0.7, after: 0.6 }); });
    await h.say("p12", async () => { await h.reveal(main(), { at: 0.5 }); await h.click(main(), { seconds: 0.7, after: 0.6 }); });
    await h.say("p13", async () => { await h.click(back(), { seconds: 0.8, after: 0.5 }); await h.reveal("#dial", { at: 0.2, force: true }); });
    await h.click(h.button("Travel to Cordoba"), { seconds: 0.7, after: 0.6 });
    await h.say("p14", async () => { await h.reveal("#view-h", { at: 0.1, force: true }); await h.click(main(), { seconds: 0.8, after: 0.5 }); });
    await h.say("p15", async () => { await h.reveal(text(/^Andalusi scholar/), { at: 0.25, force: true }); await h.point(text(/^Andalusi scholar/), { seconds: 0.7, dx: -60 }); });
    await h.say("p16", async () => { await h.reveal("fieldset.q", { at: 0.3, force: true }); await h.click(option("Cordoba"), { seconds: 0.7 }); });
    await h.say("p17", async () => { await h.click(main(), { seconds: 0.7, after: 0.8 }); await h.reveal(main(), { at: 0.5 }); await h.click(main(), { seconds: 0.7, after: 0.6 }); });
    await h.say("p18", async () => { await h.click(back(), { seconds: 0.8, after: 0.5 }); await dialTo(1); });
    await h.click(h.button("Travel to Cairo"), { seconds: 0.7, after: 0.6 });
    await h.say("p19", async () => { await h.reveal("#view-h", { at: 0.1, force: true }); await h.click(main(), { seconds: 0.8, after: 0.5 }); await h.reveal(text(/^The Fatimid caliph/), { at: 0.3, force: true }); await h.point(text(/^The Fatimid caliph/), { seconds: 0.7, dx: -60 }); });
    await h.say("p20", async () => { await h.point(text(/^The Fatimid caliph/), { seconds: 0.7, dx: 60, dy: 12 }); });
    await h.say("p21", async () => { await h.reveal("fieldset.q", { at: 0.3, force: true }); await h.click(option("al-Hakim"), { seconds: 0.7 }); });
    await h.say("p22", async () => { await h.click(main(), { seconds: 0.7, after: 0.8 }); await h.reveal(text(/companions travel with you already/), { at: 0.5 }); await h.point(text(/companions travel with you already/), { seconds: 0.6 }); });
    await h.say("p23", async () => { await h.click(back(), { seconds: 0.8, after: 0.5 }); await dialTo(3); await h.click(h.button("Travel to Samarqand"), { seconds: 0.7, after: 0.4 }); });
    await h.say("p24", async () => { await h.reveal("#view-h", { at: 0.1, force: true }); await h.click(main(), { seconds: 0.8, after: 0.5 }); await h.reveal(text(/^Ulugh Beg, son of Shah Rukh/), { at: 0.2, force: true }); await h.point(text(/^Ulugh Beg, son of Shah Rukh/), { seconds: 0.7, dx: -40 }); });
    await h.say("p25", async () => { await h.reveal("fieldset.q", { at: 0.3, force: true }); await h.click(option("Samarqand"), { seconds: 0.7 }); });
    await h.say("p26", async () => { await h.click(main(), { seconds: 0.7, after: 0.6 }); await h.reveal(text(/1,018 stars/), { at: 0.35, force: true }); await h.point(text(/1,018 stars/), { seconds: 0.7 }); });
    await h.say("p27", async () => { await h.click(back(), { seconds: 0.8, after: 0.5 }); await dialTo(2); await h.click(h.button("Travel to Timbuktu"), { seconds: 0.7, after: 0.4 }); });
    await h.say("p28", async () => { await h.reveal("#view-h", { at: 0.1, force: true }); await h.click(main(), { seconds: 0.8, after: 0.5 }); await h.reveal(text(/^The Sankore mosque at Timbuktu/), { at: 0.3, force: true }); await h.point(text(/^The Sankore mosque at Timbuktu/), { seconds: 0.7, dx: -40 }); await h.hold(1.2); await h.reveal(text(/^Mansa Musa was king of Mali/), { at: 0.3, force: true }); await h.point(text(/^Mansa Musa was king of Mali/), { seconds: 0.6, dx: -40 }); });
    await h.say("p29", async () => { await h.reveal("fieldset.q", { at: 0.3, force: true }); await h.click(option("Timbuktu"), { seconds: 0.7 }); });
    await h.say("p30", async () => { await h.click(main(), { seconds: 0.7, after: 0.6 }); await h.reveal(text(/twelve thousand attendants/), { at: 0.35, force: true }); await h.point(text(/twelve thousand attendants/), { seconds: 0.7 }); });
    await h.say("p31", async () => { await h.click(back(), { seconds: 0.8, after: 0.5 }); await h.reveal(".view .done", { at: 0.5, force: true }); await h.point(".view .done", { seconds: 0.6 }); });
    await h.say("p32", async () => { await h.reveal("#satchel-h", { at: 0.1, force: true, seconds: 1.2 }); await h.point("#satchel-h + ul li", { nth: 2, seconds: 0.7 }); await h.hold(1.5); await h.reveal("#comp-h", { at: 0.3, force: true }); await h.point("#comp-h + ul li", { nth: 0, seconds: 0.6 }); });
    await h.say("p33", async () => { await h.r.scrollTo(0, 1.4); await h.click("summary", { seconds: 0.7 }); await h.point(".howto li", { nth: 3, dx: 60, seconds: 0.7 }); });
  },
};
