// What a lesson may ask of a child, by grade (decision D43). This is the ONE table: the checker, the pages and
// the test of docs/authoring.md all read it, so a later change is one row here and nothing else.
//
// Grades 6 to 12 keep the rules they have had since the pilot (the OLDER row). Grades 1 to 5 have a row each.
// Their numbers are starting values from the founder's plan (section 3, "Adjust the teaching with age") and from
// general knowledge of these ages. No child has tried them.
//
//   minutes        a lesson's length, lowest and highest
//   core           words of core reading a lesson aims for (outside it: a warning)
//   coreHard       words of core reading a lesson may never go under or over (outside it: an error)
//   sentence       the longest sentence, in words, in anything the child reads or hears (null: no rule)
//   terms          new terms a lesson may introduce
//   investigation  a unit investigation's length in minutes, lowest and highest
//   check          minutes one unit check form is said to take
//   exhibition     the final exhibition's length in minutes, lowest and highest
//   band           the attribute the pages of the course carry, which the young learners' stylesheet reads

const OLDER = { band: null, minutes: [3, 30], core: [250, 400], coreHard: [150, 520], sentence: null, terms: 3, investigation: [10, 30], check: 10, exhibition: [20, 90] };

export const GRADE_LIMITS = {
  1: { band: "1-2", minutes: [5, 8], core: [60, 140], coreHard: [40, 180], sentence: 10, terms: 2, investigation: [5, 15], check: 5, exhibition: [10, 30] },
  2: { band: "1-2", minutes: [5, 8], core: [90, 200], coreHard: [60, 240], sentence: 12, terms: 2, investigation: [5, 15], check: 5, exhibition: [10, 30] },
  3: { band: "3-5", minutes: [8, 12], core: [140, 260], coreHard: [100, 320], sentence: 15, terms: 3, investigation: [8, 20], check: 8, exhibition: [15, 45] },
  4: { band: "3-5", minutes: [8, 12], core: [180, 300], coreHard: [120, 360], sentence: 18, terms: 3, investigation: [8, 20], check: 8, exhibition: [15, 45] },
  5: { band: "3-5", minutes: [8, 12], core: [200, 340], coreHard: [140, 400], sentence: 20, terms: 3, investigation: [8, 20], check: 8, exhibition: [15, 45] },
};

/** The longest note a lesson of Grades 1 to 5 may carry for the adult beside the child, in characters. */
export const ADULT_NOTE_MAX = 240;

/** The limits of a grade by its number. Any grade without a row of its own has the rules of Grades 6 to 12. */
export const limitsFor = (gradeNumber) => GRADE_LIMITS[gradeNumber] ?? OLDER;
/** The number of a course's grade, from the catalogue. */
export const gradeNumberOf = (site, course) => site?.catalog?.grades?.find((g) => g.id === course?.grade)?.number;
/** The limits of a course, from its grade. */
export const limitsOf = (site, course) => limitsFor(gradeNumberOf(site, course));

/**
 * The sentences of a text. A sentence ends at a full stop, a question mark, an exclamation mark or an ellipsis
 * (with any closing quotation mark or bracket after it) that is followed by a space, or at a line break.
 */
export const sentences = (text) => String(text ?? "").split(/(?<=[.!?…]["'’”)\]]*)[ \t]+|\s*\n\s*/).map((s) => s.trim()).filter(Boolean);
/** Words as a reader counts them: a dash standing alone is not one; a vocabulary token {w:id} is one. */
export const readingWords = (sentence) => String(sentence ?? "").split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
/** The sentences of a text that are longer than `max` words, each with its count. */
export const longSentences = (text, max) => sentences(text).map((s) => ({ text: s, words: readingWords(s) })).filter((s) => s.words > max);
