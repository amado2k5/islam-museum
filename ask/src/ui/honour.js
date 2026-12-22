// The museum never types an honorific in its text: it is added where the text is shown, once in a passage, and after
// Muhammad's title alone. The rules follow site/src/lib/markdown.ts, narrowed: when in doubt it adds nothing.
const TITLE = /\b(?:the )?Prophet Muhammad\b(?!['’\w-])|\b[Tt]he (?:Prophet|Messenger of (?:God|Allah))\b(?!['’\w-])(?!\s+(?:of|to)\b)(?!,?\s+(?:[A-Z]|al-))/g;
const OTHERS = /\b(Adam|Idris|Nuh|Noah|Hud|Salih|Ibrahim|Abraham|Lut|Lot|Ismail|Isma'il|Ishmael|Ishaq|Isaac|Yaqub|Jacob|Yusuf|Joseph|Ayyub|Job|Shu'?ayb|Musa|Moses|Harun|Aaron|Dawud|David|Sulayman|Solomon|Ilyas|Elijah|Yunus|Jonah|Zakariyya|Zechariah|Yahya|John|Isa|Jesus|Daniel|Samuel|Musaylima|Mani|Zoroaster)\b/;
/** `next` is the label of the link that follows: "the Prophet [[Muhammad]]" is one name. */
export function honour(text, state, next = "") {
  if (state.done) return text;
  return text.replace(TITLE, (m, ...a) => {
    const at = a[a.length - 2], end = at + m.length;
    if (state.done || (end === text.trimEnd().length && next)) return m;
    if (!/Muhammad/.test(m) && (state.other || OTHERS.test(text))) return m;
    state.done = true; return `${m} \ufdfa`;
  });
}
