---
bump: patch
---

### Changed
- Ask islam.museum understands more of the way people really type in Arabic, Urdu, French, Spanish, Turkish and Indonesian:
  spoken Arabic such as «النبي محمد اتولد فين؟», "In which city was Averroes born?", and questions from someone who can describe a thing but
  does not know its name, such as "¿Cómo se llama la fiesta musulmana del sacrificio?". About 65 cards got the
  plain descriptions and everyday spellings readers use in those languages.
- The engineering page on the open Islam models now says what the medium model's first training run gained and what it
  seemed to lose, how a version is kept or refused, and why the question answering model was dropped.

### Added
- Six more well-known subjects on the list of pages still to be written, among them the Istiqlal Mosque in Jakarta, the
  Giralda in Seville and al-Jahiz's Book of Misers.

### Fixed
- "When and where did Saladin die?" is answered with both the date and the place, in all seven languages. Ask used to give
  one of the two and call it the whole answer. If only one is on record, it is shown and Ask says that the answer is not complete.
- When a page has no text in the reader's language, its English text is now shown also when the question itself found no answer.
- Building the search files of one language again no longer changes a release that was made before.
- Ask no longer offers "nearest pages" for a question that has nothing to do with the museum and only shares a few words with a lesson.
- In the six languages, a question about the first or the last of something is answered with confidence only by a page that says so, and "who was the Prophet's first wife?" now gives her name.
