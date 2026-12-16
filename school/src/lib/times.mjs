// How long a course's lessons and units take, worked out from the records, so that no page states a length the
// course does not have (a Grade 9 lesson is longer than a Grade 6 one).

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

/** A unit check is one ten-minute form. */
export const CHECK_MINUTES = 10;

/** Minutes of one unit: its lessons, its investigation and one check. */
export function unitMinutes(c, u) {
  const lessons = c.lessonRecords.filter((l) => l.unit === u.id).reduce((n, l) => n + l.minutes, 0);
  return lessons + (u.investigation?.minutes ?? 0) + CHECK_MINUTES;
}
