// Every public address of the school in one place. Addresses are built from slugs; records are
// found by id. `/en/` names the teaching language (decision D5), not the menu language.
export function makeRoutes(site) {
  const gnum = (c) => site.catalog.grades.find((g) => g.id === c.grade).number;
  const course = (c) => `/en/grades/${gnum(c)}/${c.slug}/`;
  const unit = (c, u) => `${course(c)}${u.slug}/`;
  return {
    home: () => "/en/",
    grade: (c) => `/en/grades/${gnum(c)}/`,
    course,
    unit,
    lesson: (c, l) => `${course(c)}${l.slug}/`,
    investigation: (c, u) => `${unit(c, u)}investigation/`,
    check: (c, u, form) => `${unit(c, u)}check-${form}/`,
    summary: (c, u) => `${unit(c, u)}summary/`,
    refreshers: (c) => `${course(c)}refreshers/`,
    exhibition: (c) => `${course(c)}exhibition/`,
    answers: (c) => `${course(c)}answers/`,
    print: (c) => `${course(c)}print/`,
    podcast: (c) => `${course(c)}podcast/`,
    // Built only when the school has more than one released course (build.mjs).
    courseExplore: (c) => `${course(c)}explore/`,
    coursePractice: (c) => `${course(c)}practice/`,
    courseAdults: (c) => `${course(c)}parents-and-teachers/`,
    courses: () => "/en/courses/",
    explore: () => "/en/explore/",
    practice: () => "/en/practice/",
    work: () => "/en/my-work/",
    help: () => "/en/help/",
    about: () => "/en/about/",
    privacy: () => "/en/privacy/",
    sources: () => "/en/sources/",
    errata: () => "/en/corrections/",
    adults: () => "/en/parents-and-teachers/",
  };
}
