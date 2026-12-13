// The tajweed quiz (edu/tajweed-quiz.yaml): the questions the quiz page and its test read, and the one integrity
// gate both share — the pattern of site/src/lib/dilemmas.ts. Every question names the record that carries its
// answer (`teaches`), and the loader refuses a question whose record is not in the graph, whose answer index points
// past its options, or whose Arabic, English or Urdu text is missing. A question that cannot be read back in the
// museum is not a question this museum asks.
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { parseLocalized } from "./i18n";
import { repoPath } from "./paths";
import { byId } from "./graph";
import type { Tri } from "./edu";

export interface QuizQuestion {
  id: string;
  q: Tri;
  options: Tri[];
  /** Index into `options`. */
  answer: number;
  /** The record that teaches the answer — a graph id, linked on the quiz page. */
  teaches: string;
}
export interface TajweedQuiz {
  id: string;
  /** Questions right for the stamp; site/src/scripts/quiz.ts writes `edu-quiz:<id>` = "pass". */
  pass: number;
  title: Tri;
  lede: Tri;
  questions: QuizQuestion[];
}

const LANGS = ["ar", "en", "ur"] as const;
let cache: TajweedQuiz | null = null;

export function loadTajweedQuiz(): TajweedQuiz {
  if (cache) return cache;
  const file = "edu/tajweed-quiz.yaml";
  const quiz = parseLocalized(readFileSync(repoPath(file), "utf8")) as TajweedQuiz;
  if (!quiz.id) throw new Error(`${file}: no id`);
  if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) throw new Error(`${file}: no questions`);
  const seen = new Set<string>();
  for (const q of quiz.questions) {
    const where = `${file}: ${q.id || "(no id)"}`;
    if (!q.id || seen.has(q.id)) throw new Error(`${where}: duplicate or missing id`);
    seen.add(q.id);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0)) throw new Error(`${where}: answer ${q.answer} is not one of its options`);
    if (!Array.isArray(q.options) || q.options.length !== 4) throw new Error(`${where}: ${q.options?.length ?? 0} options, the quiz gives four`);
    if (!q.teaches || !byId.has(q.teaches)) throw new Error(`${where}: teaches ${q.teaches || "(nothing)"} is not a record in the graph`);
    for (const l of LANGS) {
      if (!q.q?.[l]) throw new Error(`${where}: question lacks ${l}`);
      q.options.forEach((o, k) => {
        if (!o?.[l]) throw new Error(`${where}: option ${k + 1} lacks ${l}`);
      });
    }
  }
  if (!Number.isInteger(quiz.pass) || quiz.pass < 1 || quiz.pass > quiz.questions.length) throw new Error(`${file}: pass ${quiz.pass} is not a mark out of ${quiz.questions.length}`);
  for (const l of LANGS) {
    if (!quiz.title?.[l]) throw new Error(`${file}: title lacks ${l}`);
    if (!quiz.lede?.[l]) throw new Error(`${file}: lede lacks ${l}`);
  }
  cache = quiz;
  return quiz;
}

/** The records the questions point at, in the order they first appear — the "where each answer is taught" list. */
export const taughtBy = (quiz: TajweedQuiz): string[] => [...new Set(quiz.questions.map((q) => q.teaches))];
