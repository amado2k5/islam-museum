---
bump: minor
---

### Added
- Ask islam.museum, a new site that is built and waiting for its first release: type a question in plain English and
  read the answer in the museum's own words, with the card it comes from and its sources. It searches the museum, the
  university, the school and the Theory of Islam together, says so when they hold no answer, and runs no AI model when
  you ask. Every search engine and AI crawler is welcome, and each answer has a link to report a problem.
- It can follow a question in steps ("In which city did the author of Sahih al-Bukhari die?") along the facts the
  museum has recorded, and shows each step. When a step is not on record it says so.
- The same answers for AI assistants: an open MCP server with no account and no key, for Claude, ChatGPT, Devin and
  any other assistant that can use one.
- A banner for it on the landing page in all seven languages, right below the Theory of Islam. It appears with
  the website deploy that follows the release of the new site.
- The recorder and script of a short vertical film of Ask (`marketing/ask-film/`), made from the real page.
- Engineering pages for Ask and for the open Islamic language models being built from the four sites
  (`docs/engineering/113-ask-islam-museum.md`, `114-open-islam-models.md`). No model has been published yet.

### Fixed
- Ibn Khaldun's card now names the Muqaddimah among the works he wrote, and Ali ibn Abi Talib's card now links to his
  father, Abu Talib, as it already did to his mother.
