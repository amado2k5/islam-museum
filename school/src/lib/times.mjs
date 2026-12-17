// How long a course's lessons and units take, worked out from the records, so that no page states a length the
// course does not have (a Grade 9 lesson is longer than a Grade 6 one).
import { limitsFor } from "./grades.mjs";

/** The length most lessons of these courses have, or a range ("15 to 20") when courses differ. */
export function lessonLength(courses) {
  const usual = courses.map((c) => {
    const n = new Map();
    for (const l of c.lessonRecords) n.set(l.minutes, (n.get(l.minutes) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0];
  }).filter(Boolean);
  const [low, high] = [Math.min(...usual), Math.max(...usual)];
  return low === high ? String(low) : `${low} to ${high}`;
}

/** A unit check is one form: ten minutes in Grades 6 to 12. Grades 1 to 5 have their own lengths (grades.mjs). */
export const CHECK_MINUTES = limitsFor().check;

/** Minutes of one unit: its lessons, its investigation and one check (`check`: the length of a check in the course's grade). */
export function unitMinutes(c, u, check = CHECK_MINUTES) {
  const lessons = c.lessonRecords.filter((l) => l.unit === u.id).reduce((n, l) => n + l.minutes, 0);
  return lessons + (u.investigation?.minutes ?? 0) + check;
}
