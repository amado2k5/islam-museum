# The founder's instructions

These are the founder's words, in the order given, copied without correction. They are the brief this workspace is built to. The master commission itself ("Islam-Museum-University-Fable-5.2-Master-Commission") was attached to the first message and is the long form of the first instruction.

1. "create a clone of github.com/amado2k5/islam-museum in a new folder and create your own worktree and work from there"

2. "learn as a university student box and university image and students in background should be also created as a banner on main page right below the 9 /10 doors to islam that when clicked would take the visitor to university.islam.museum, implement that part of the plan."

3. "when anyone visits the university.islam.museum,they should be able to learn on their own all the material without having to go anywhere else, all the material and courses and syllabus and education browser and interactive studying should be available to them without requiring them to do any additional efforts orresearch anywhere else. it should be direct, straight forward, intuitive, genuis, innovative, forward, modern, like nothing else on the web. it should have all the possible details every thing in each course, to fill up five years of education, completely. do it end to end not just as a prototype, work on this continuisly til it is done"

4. "use full page width and ful screen for the education explorer where the visitor will read the courses and their materials and interact and learn. make sure each course contains all the text in detail and nothing is just a stub or prototype. make the content very rich and very detailed and very oriented to the course. allow the user to choose the courses pathways he wants, let him know what group of courses can allow him to end up being specialized in what. check what all the other online academies and unversities and colleges offer and provide as options and pathways and learnways, allow also a la carte where can learn from whatever he wants. show the dependencies between each course and what each course helps them build toward. show percentages, make it very visual very infographic"

5. "dont just rely on the museum knowledge graph and data, go outside and get all the information and material and text you need to fill up those courses, use my windows 11 chrome browser to go and search anywhere and download anything you need."

6. "you can also use gemini and chatgpt to further ask questions and get resource links and get details and other recommendations, open gemini and chatgpt in the browser of windows 11 machine"

7. "open coudflare in browser to setup university.islam.museum", and, when asked how far to go: "Host + holding page (Recommended)".

## How each instruction is met, and where it is not yet

| Instruction | Where it is met | Not yet |
|---|---|---|
| Own clone and worktree | Clone `islam-museum-university`, worktree `islam-museum-university-fable`, branch `university/foundation-fable` | Nothing is pushed; pushing waits for the founder's word |
| Banner under the doors | `site/src/components/UniversityFront.astro`, switched off by `UNIVERSITY_IS_LIVE = false` in `Landing.astro` | Turn the switch on when the site is released |
| Everything on the site, nothing to look up elsewhere | Lessons carry their own teaching text, source passages, exercises and review cards; no external links inside lessons | See coverage below |
| Five years, completely, not a prototype | The programme, every specification on disk and every lesson on disk are complete documents that pass the checkers; nothing is a placeholder | Coverage is partial and is reported exactly in `docs/coverage.md`. The full programme is about 4,900 lessons; writing continues in dependency order |
| Full width and full screen | The explorer fills the window and has a full-screen control; the lesson studio is a three-pane full-width layout with a focus mode | |
| Pathways, specializations, à la carte | `/pathways/`: the whole programme, ten specializations with their foundations, ten single-subject lines, a personal plan that orders itself by prerequisites and reports what is missing, and a pace planner | |
| Dependencies and what each course builds toward | The explorer (select a course: everything before it and after it lights up); the "where this course sits" panel on every course page | |
| Percentages, visual | Rings and bars for the programme, each year, semester, strand, specialization, course and module; mastery states per lesson; the dashboard at `/progress/` | |
| Go outside the museum's graph | `docs/research/`: what 25 and more programmes offer, formal curricula, and a rights register of usable texts; lesson sources are standard printed and public-domain works | The answers of ChatGPT and Gemini are kept as unverified leads only |
| Cloudflare host | Worker `islam-museum-university` with the custom domain `university.islam.museum` serving a holding page that is not indexed (`hosting/README.md`) | The real site is not deployed: release is the founder's step |
