// description.txt for the Granada films of one language: title, description, play link, the AI-voice disclosure (in
// English, and in Arabic for the Arabic set), lengths and tags. Every claim is read from the game as filmed: free, no
// account, seven languages, made by AI agents, a game and not a history, museum records not yet through historical
// review for the game. Re-read each claim against the final game before the films are shared.
//   node scripts/describe.mjs <ar|en>
import { writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname;
const lang = process.argv[2];
const OUT = process.env.OUT ? process.env.OUT.replace(/\/?$/, "/") : `${ROOT}renders/${lang}/`;
const len = (f) => { const s = +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim(); return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`; };
const wide = len(`${OUT}granada-walkthrough-${lang}-16x9.mp4`), tall = len(`${OUT}granada-walkthrough-${lang}-9x16.mp4`);
const LINK = `https://games.islam.museum/granada/?lang=${lang}`;
const EN_DISCLOSE = "Narration: AI-generated voice, made on the museum's own machine with an open text-to-speech model. It is not a recording of a real person and imitates no one.";
const AR_DISCLOSE = "السرد: صوت مولَّد بالذكاء الاصطناعي، صُنع على جهاز المتحف بنموذج مفتوح لتحويل النص إلى كلام. ليس تسجيلاً لشخص حقيقي ولا يقلّد أحداً.";
const text = lang === "ar" ? `العنوان
غرناطة: آخر ممالك الأندلس — سنة كاملة في الوادي، جولة مع شرح

الوصف
«غرناطة» لعبة مجانية في المتصفح من islam.museum. السنة ١٤٧٥ للميلاد، وأنت وكيل على ناحية من وادٍ قرب غرناطة لسنة واحدة: الماء والحقول والحصاد والمخزن والسوق ومعصرة الزيتون والطريق إلى ميناء مالقة، والبناء على الأرض، وساعة تمضي من الفجر إلى الليل.
هذه لعبة وليست تاريخاً: الوادي ووكيله ومحاصيله وأسعاره وفصوله متخيَّلة للّعب، أما الأماكن المذكورة فحقيقية، وسجلات المتحف عنها لم تمرّ بعد بالمراجعة التاريخية لهذه اللعبة. صنعها وكلاء ذكاء اصطناعي، وبعض صورها رسمها نموذج ذكاء اصطناعي. مجانية، بلا حساب، وتُلعب بسبع لغات.

العب: ${LINK}

${AR_DISCLOSE}
${EN_DISCLOSE}

سُجِّل الفيلم من نسخة محلية من اللعبة. الموسيقى: «أربعة عشر قرناً»، موسيقى المتحف.

المدة
16:9 ${wide} (السنة كلها) · 9:16 ${tall} (أبرز اللحظات، وفيه ترجمة مكتوبة) · ملفا .srt لكليهما

الوسوم
غرناطة, الأندلس, islam.museum, لعبة محاكاة, لعبة تعليمية, لعبة مجانية, لعبة متصفح
` : `TITLE
Granada: The Last Kingdom of al-Andalus — a whole year in the valley, narrated walkthrough

DESCRIPTION
Granada is a free browser game from islam.museum. The year is 1475, and for one year you are the steward of a valley district near Granada: its water, fields, harvest, store and market, the olive press and the road to the port of Málaga, building on the land, and a clock that runs from dawn to night.
This is a game, not a history: the valley, its steward, its crops, prices and seasons are invented for play. The places it names are real, and the museum records it links to have not yet been through historical review for the game. Made by AI agents; some of its pictures were painted by an AI model. Free, with no account, in seven languages; the film plays it in English.

Play it: ${LINK}

${EN_DISCLOSE}

Recorded from a local build of the game. Music: "Fourteen Centuries", the museum's own track.

LENGTH
16:9 ${wide} (the whole year) · 9:16 ${tall} (highlights, English captions burned in) · an .srt for each

TAGS
Granada, al-Andalus, islam.museum, simulation game, educational game, free game, browser game, walkthrough
`;
writeFileSync(`${OUT}description.txt`, text);
console.log(text.slice(0, 300));
