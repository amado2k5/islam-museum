/** A fatwa card that tells what was asked and not what was answered: the page is worth a link, and is no answer to anybody.
 *  Read sentence by sentence in the English: one that only puts the question, or only keeps the books of the page (dates,
 *  addresses, who else is quoted), says nothing; a card with no other sentence has no answer on it. */
const PUTS = /^\W*(?:an?|the|this|two|three|several)?\s*(?:[\w'-]+ ){0,4}?(?:question|questions|query|questioner|fatwa|inquiry|q&a)\b|\?\W*$/i;
const TELLS = /\banswer(?:ed|s|ing)?\b[^.]{0,120}?\b(?:that|yes|no|with|by (?:saying|citing|quoting|explaining|distinguishing))\b|\bin which\b[^.]*\b(?:answered|said|held|ruled|explained|advised|stated)\b|\b(?:held|ruled|explained|advised|stated|replied|said|decided|concluded) (?:that|there|it|the|to)\b|\bsays (?:that|there|it)\b|\bholds that\b/i;
const BOOKS = /\b(?:page|metadata|site|website|dated?|republi\w+|published|publication|archive|url|section|number|source text|record|card|museum|as printed|text of the answer|encyclop\w+|as the document details)\b/i;
const phrases = (t) => t.replace(/\b(Dr|Sh|no|St|Mr|vol|p|b)\./g, "$1").split(/(?<=[.!?])\s+(?=[A-Z"“'(])|\n+/).map((x) => x.trim()).filter((x) => x.length > 12);
export const answerless = (t) => !phrases(t).some((x) => TELLS.test(x) || !(PUTS.test(x) || BOOKS.test(x)));
