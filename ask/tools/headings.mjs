// Sections that speak about the record or the page ("References", "Notes for researchers") are left out of the corpus. In
// English they are known by their names. In another language they are found by their place: the translated page has the
// same sections in the same order as the English one, so a heading that stands, nearly always, where English has one of
// those names is the same heading.
export function skipHeadings(nodes, lang, english) {
  const seen = new Map();
  for (const n of nodes) {
    const here = n.prose?.[lang]?.sections, there = n.prose?.en?.sections; if (!here || !there || here.length !== there.length) continue;
    for (let i = 0; i < here.length; i++) { const h = here[i].heading.trim(), s = seen.get(h) ?? seen.set(h, [0, 0]).get(h); s[0]++; if (english.test(there[i].heading.trim())) s[1]++; }
  }
  return new Set([...seen].filter(([h, [all, skip]]) => h && skip >= 2 && skip / all > 0.8).map(([h]) => h));
}
