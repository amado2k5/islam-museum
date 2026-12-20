// These are existing records with their own translations, sources and canonical URLs.
export const INTRO = "question/what-is-islam";
export const TOPICS = [
  ["what-is-iman", "what-is-tawhid", "what-are-angels", "what-is-qadar", "what-is-the-afterlife", "what-is-ihsan"],
  ["what-are-five-pillars", "what-is-shahada", "what-is-salah", "what-is-zakat", "what-is-ramadan", "what-is-hajj"],
  ["what-is-the-quran", "what-is-hadith", "what-is-difference-quran-hadith", "what-is-dua", "what-is-sira"],
  ["who-was-muhammad", "what-is-mecca", "what-is-hijra", "what-is-medina", "who-led-muslims-after-prophet", "what-is-difference-sunni-shia"],
  ["what-is-mosque", "what-is-qibla", "what-is-wudu", "what-is-kaaba", "what-are-the-eids", "what-is-sadaqa"],
].map(group => group.map(slug => "question/" + slug));
export const GATE_TOPICS = [...TOPICS.map(group => group[0]), "question/what-is-hijra", "question/how-does-a-person-become-muslim"];
const connected = new Set([...TOPICS.flat(), "concept/islam-din", "concept/five-pillars", "concept/shahada", "concept/iman", "concept/ihsan"]);
export const linksToIntro = (id: string) => connected.has(id);
