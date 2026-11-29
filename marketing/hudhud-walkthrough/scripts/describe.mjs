// description.txt for the Hudhud films of one language: title, description, play link, the AI-voice disclosure (in
// English, and in Arabic for the Arabic set), lengths and tags. Every claim is read from the game as filmed: a
// prototype with 13 of 50 pages built, free, no account, seven languages, made by AI agents, painted pictures made by
// an AI model, museum records not yet through historical review for the game.
//   node scripts/describe.mjs <ar|en>
import { writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname;
const lang = process.argv[2];
const OUT = `${ROOT}renders/${lang}/`;
const len = (f) => { const s = +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim(); return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`; };
const wide = len(`${OUT}hudhud-walkthrough-${lang}-16x9.mp4`), tall = len(`${OUT}hudhud-walkthrough-${lang}-9x16.mp4`);
const LINK = `https://games.islam.museum/hudhud/?lang=${lang}`;
const EN_DISCLOSE = "Narration: AI-generated voice; a dramatised play-through. The player is a character voiced by a synthetic voice made with an AI text-to-speech service (ElevenLabs), not a recording of a real child. Everything she says is shown on screen in the game.";
const text = lang === "ar" ? `العنوان
هدهد: أطلس العجائب — الرحلة كلها، من البداية إلى النهاية (ثلاث عشرة غرفة)

الوصف
«هدهد: أطلس العجائب» لعبة مجانية في المتصفح من islam.museum. هبّت عاصفة على أطلس الحكايات فتبعثرت صفحاته، ومع الهدهد نعيد الصفحات بحلّ ألغاز في غرف علماء وأماكن يحفظ المتحف ما يعرفه عنها: ابن الهيثم، ونصير الدين الطوسي، والجزري، والخوارزمي، والكندي، والإدريسي، والرازي، وكريمة المروزية، وابن بطوطة، ورحلة القهوة، وقصر الحمراء، والجاحظ، وسمرقند.
في هذا الفيلم تلعب مستكشفة صغيرة الرحلة كلها: الحكاية الأولى، واختيار المستكشفة، وصفحة الأطلس، ثم الغرف الثلاث عشرة واحدة بعد أخرى حتى النهاية.
اللعبة نموذج أولي: بُنيت ثلاث عشرة صفحة من خمسين. الأطلس والعاصفة والكلام في الغرف من الخيال، وسجلات المتحف المرتبطة بها لم تمرّ بعد بالمراجعة التاريخية لهذه اللعبة. بعض الصور مرسومة بالشيفرة، وبعضها رسمها نموذج ذكاء اصطناعي، وهي متخيَّلة لا تصوّر أشخاصًا حقيقيين. صنعها وكلاء ذكاء اصطناعي. مجانية، بلا حساب، وتُلعب بسبع لغات.

العب: ${LINK}
(يعمل الرابط بعد النشر القادم للألعاب؛ وقد لا يُفتح قبله.)

السرد: صوت مولَّد بالذكاء الاصطناعي؛ جولة لعب مُمثَّلة. الراوية شخصية بصوت اصطناعي صُنع بخدمة لتوليد الكلام بالذكاء الاصطناعي ⁦(ElevenLabs)⁩، وليست تسجيلًا لطفلة حقيقية. وكل ما تقوله ظاهر على الشاشة في اللعبة.
${EN_DISCLOSE}

سُجِّل الفيلم من نسخة محلية من اللعبة. الموسيقى: موسيقى ألعاب المتحف.

المدة
16:9 ${wide} (الرحلة كلها) · 9:16 ${tall} (أبرز اللحظات، وفيه ترجمة مكتوبة) · ملفا .srt لكليهما

الوسوم
هدهد, أطلس العجائب, islam.museum, ألغاز, لعبة تعليمية, تاريخ العلوم, ابن الهيثم, الخوارزمي, ابن بطوطة, الجزري, لعبة مجانية, لعبة متصفح
` : `TITLE
Hudhud: The Atlas of Wonders — the whole journey, all 13 rooms (full play-through)

DESCRIPTION
Hudhud: The Atlas of Wonders is a free browser game from islam.museum. A storm has scattered the pages of the Atlas of Stories, and with Hudhud the hoopoe you bring them home by solving puzzles in rooms of people and places the museum keeps: Ibn al-Haytham, Nasir al-Din al-Tusi, al-Jazari, al-Khwarizmi, al-Kindi, al-Idrisi, al-Razi, Karima al-Marwaziyya, Ibn Battuta, coffee's journey, the Alhambra, al-Jahiz and Samarqand.
In this film a young explorer plays the whole journey: the opening story, choosing her explorer, the Atlas, then all thirteen rooms one after another to the end.
The game is a prototype: 13 of its 50 pages are built. The Atlas, the storm and the words spoken in the rooms are invented for play; and the museum records it links to have not yet been through historical review for the game. Some pictures are drawn by code and some painted by an AI model; they are imagined, not likenesses of real people. Made by AI agents. Free, with no account, in seven languages; the film plays it in English.

Play it: ${LINK}
(The link goes live at the museum's next deploy of the games; until then it may not open.)

${EN_DISCLOSE}

Recorded from a local build of the game. Music: the museum's own game soundtrack.

LENGTH
16:9 ${wide} (the whole journey) · 9:16 ${tall} (highlights, English captions burned in) · an .srt for each

TAGS
Hudhud, The Atlas of Wonders, islam.museum, puzzle game, educational game, history of science, Ibn al-Haytham, al-Khwarizmi, Ibn Battuta, al-Jazari, free game, browser game, walkthrough
`;
writeFileSync(`${OUT}description.txt`, text);
console.log(text.slice(0, 300));
