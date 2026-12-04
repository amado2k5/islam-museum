// description.txt for the Golden Age film of one language: title, description, play link, the AI-voice disclosure (in
// English, and in Arabic for the Arabic film), length and tags. Every claim is read from the game as filmed: free, no
// account, seven languages, made by AI agents, a game and not a history, a prototype, museum records not yet through
// historical review for the game. Re-read each claim against the live game before the film is shared.
//   node scripts/describe.mjs <ar|en>
import { writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname;
const lang = process.argv[2];
const OUT = process.env.OUT ? process.env.OUT.replace(/\/?$/, "/") : `${ROOT}renders/${lang}/`;
const len = (f) => { const s = +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim(); return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`; };
const wide = len(`${OUT}golden-age-walkthrough-${lang}-16x9.mp4`);
const LINK = `https://games.islam.museum/golden-age/?lang=${lang}`;
const EN_DISCLOSE = "Narration: AI-generated voice, made on the museum's own machine with an open text-to-speech model. It is not a recording of a real person and imitates no one.";
const AR_DISCLOSE = "السرد: صوت مولَّد بالذكاء الاصطناعي، صُنع على جهاز المتحف بنموذج مفتوح لتحويل النص إلى كلام. ليس تسجيلاً لشخص حقيقي ولا يقلّد أحداً.";
const text = lang === "ar" ? `العنوان
العصر الذهبي: القناة المتداعية — جولة قصيرة مع شرح

الوصف
«العصر الذهبي» لعبة مجانية في المتصفح من islam.museum. في فصلها الأول تتسلّم حيّاً على النهر: قناة قديمة يخنقها الطمي، وبيتان لا يبلغهما الماء، وخزانة ضعيفة، وعليك في ست سنين أن تجعله مكاناً يقصده الناس ويقيمون فيه. في الفيلم: حفر القناة، والبناء، وتحسين البيوت، ودفتر الفصل، والبحث، ثم مرور الفصول إلى نهاية الفصل.
هذه لعبة وليست تاريخاً: الحيّ من خيال اللعبة، وسجلّات المتحف التي تربطها اللعبة بالفصل حقيقية لكنها لم تمرّ بعد بالمراجعة التاريخية لهذه اللعبة. اللعبة نموذج أوّلي، صنعها وكلاء ذكاء اصطناعي. مجانية، بلا حساب، وتُلعب بسبع لغات.

العب: ${LINK}

${AR_DISCLOSE}
${EN_DISCLOSE}

سُجِّل الفيلم من نسخة محلية من اللعبة. الموسيقى: «أربعة عشر قرناً»، موسيقى المتحف.

المدة
16:9 ${wide} · ملف .srt

الوسوم
العصر الذهبي, العباسيون, islam.museum, لعبة محاكاة, لعبة تعليمية, لعبة مجانية, لعبة متصفح
` : `TITLE
The Golden Age: The Failing Canal — a short narrated walkthrough

DESCRIPTION
The Golden Age is a free browser game from islam.museum. In its first chapter you inherit a district on the river: an old canal choked with silt, two houses without water, and a thin treasury. In six years, make it a place people come to and stay in. The film shows digging the canal, building, upgrading a house, the season's Ledger, research, and the seasons passing to the end of the chapter.
This is a game, not a history: the district is invented for play, and the museum records the game links to the chapter are real but have not yet been through historical review for this game. The game is a prototype, made by AI agents. Free, with no account, in seven languages; the film plays it in English.

PLAY: ${LINK}

${EN_DISCLOSE}

Recorded from a local build of the game. Music: "Fourteen Centuries (Restructured)", the museum's own game soundtrack.

LENGTH
16:9 ${wide} · .srt file

TAGS
The Golden Age, Abbasid, islam.museum, simulation game, educational game, free game, browser game, walkthrough
`;
writeFileSync(`${OUT}description-${lang}.txt`, text);
console.log("description", `${OUT}description-${lang}.txt`);
