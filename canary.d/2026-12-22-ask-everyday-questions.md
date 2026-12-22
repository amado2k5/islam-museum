### Added

- **Ask islam.museum looks for what a question means, not only for its words, in all seven languages.** "Are women equal to men in Islam?" may share no word with the page that helps. An open language model read the museum's English text once, on a workstation, and the words of all seven languages, and the index now carries what it learned about words and passages. No AI model runs when somebody asks, and it still costs nothing.
- **The front page of Ask shows what it can do with a harder question.** It now offers 24 examples in each language instead of 18, and many of them take more than one step: "Who succeeded the caliph who built the Dome of the Rock?", "How many years passed between the conquest of Mecca and the conquest of Constantinople?". Each one was asked first and is answered.

### Changed

- **Fewer everyday questions end with nothing.** 560 questions the engine had never seen were graded side by side by ChatGPT, without knowing which version was which: a useful first page came up for 188 of them, against 150 before. That is better and still not good, because the museum has no page yet for many of these questions. The numbers for each language are in the engineering notes.
- **Spoken Arabic, Urdu, French, Spanish, Turkish and Indonesian are understood better**: small words of speech are left out, and a spoken form is tried in its written form.
- The first question downloads more than before, about 1.4 MB in English instead of 1.0.

### Fixed

- **A page that only shares the words of a question about belief or rules is no longer headed "Answer"**, such as a film, a person or a card that holds only a question.
- **Half an answer is no longer headed "Answer"** when a question asks where the architect of a building was born and the records only say who built it, or how many years a marriage lasted and the records only list the husbands.
- The village of Khartank, where al-Bukhari died, had a nonsense name in Turkish and Indonesian from machine translation. It is now Hartenk and Khartank.
- The language links at the top of Ask no longer break awkwardly on a phone.
