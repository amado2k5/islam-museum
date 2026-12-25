# 114 · Open Islam models: what is built, how, and where it is published

Founder's request, 21 December 2026: build open models of the museum's text on his own Mac, with local tools only, and share them on the open-model sites. **State on 24 December 2026: two English models are published, a small one (version 1.1.0) and a medium one (version 1.0.0, with files for Ollama). Work on models stops there.** The founder's words: no other model, and none for other languages, until he says what comes next. Where each file is public is in section 4.

Nothing here runs behind a website. [Ask islam.museum](113-ask-islam-museum.md) uses no AI model.

## 1. The models

| # | Model | What it does | Ollama | State |
|---|---|---|---|---|
| 1 | Word-vector embedding, trained from scratch | Turns a question or a passage into a list of numbers, so that texts close in meaning are close in number. Small and fast; needs no graphics card | No: Ollama does not run this type | Published 22 December 2026 |
| 2 | Neural embedding, 0.6 billion parameters, fine-tuned from Microsoft's open Harrier 0.6B (MIT) | The same task, reading the words in order | Yes, as a GGUF file | Published 24 December 2026 as `islam-museum-embed-en-0.6b` |
| 2L | Large neural embedding, 4 billion parameters, fine-tuned from Qwen3-Embedding-4B (Apache 2.0) | The same task | Yes, as a GGUF file | Stopped 24 December 2026 |
| 3 | Reranker | Reads a question with each found passage and puts the best first | To be checked | Stopped 24 December 2026 |
| 4 | Question answering | Marks the words of a passage that answer a question | To be checked | Dropped for now (section 3) |
| 5 | Smaller tools: topic, names, translation | One small task each | To be checked | Stopped 24 December 2026 |
| 6 | Chat model | Talks. It needs an existing open model to start from; its name, size and licence go to the founder for approval before any download | Yes, as a GGUF file | Stopped 24 December 2026 |

## 2. What they learn from

The English text of the four sites, gathered by `ask/tools/corpus.mjs`: [islam.museum](https://islam.museum), [university.islam.museum](https://university.islam.museum), [school.islam.museum](https://school.islam.museum) and [theory.islam.museum](https://theory.islam.museum). On 21 December 2026 that was 382,532 passages: 209,186 from the museum, 160,372 from the university, 10,677 from the school and 2,297 from the Theory of Islam. Theory was added on 21 December 2026, after the first training runs; the packaged models are trained again with it.

**Text that is left out (22 December 2026).** 29,664 of those passages, and none of the rest, say of themselves that Microsoft Word or Google Translate translated them, or that Gemini wrote them. Microsoft's Services Agreement (section 14.s.iv) forbids using data from its AI services to create, train or improve any AI technology, and Google's terms forbid using AI-generated content from their services to develop machine learning models. Neither says plainly that a translated page is meant; this is a reading by an agent, not legal advice, and the safe side was taken. Version 1.0.0 of model 1 was published before this was noticed; version 1.1.0, built without that text, replaced it the same day. Every later model uses the reduced text: 352,868 English passages and, for Arabic, 252,587 of 294,671. The French, Spanish, Turkish and Indonesian text is nearly all such translation, so no model is trained on it.

**The founder's decision: neither the dataset nor the knowledge graph is published.** Each package holds the model, its code and its card. No package holds the text.

Every upload page has a "What it covers" section. Counted on 21 December 2026 (pages that have English text, or passages, as marked):

| Subject | Pages in the corpus | Passages |
|---|---|---|
| Qur'an: verse pages with Pickthall's English translation and notes | 6,236 | 14,003 |
| Hadith: Bukhari, Muslim, Abu Dawud, al-Tirmidhi, al-Nasa'i, Ibn Majah, the Muwatta and others | 16,115 | 15,249 |
| Other source passages, tafsir and sira among them | 13,501 | 9,796 |
| People | 14,205 | 54,669 |
| Works and books | 5,978 | 25,213 |
| Ideas and practices | 5,532 | 32,706 |
| Events | 5,671 | 16,641 |
| Places | 4,116 | 11,860 |
| Buildings | 5,792 | 8,499 |
| University pages | 4,834 | 160,372 |
| School pages | 1,980 | 10,677 |
| The Theory of Islam | 90 | 2,297 |

The rest are objects, inventions, jobs, groups, states, quotations, exhibits, films, sport and languages. 13,623 pages of the corpus have a title and dates but no English passage, so a model learns little about them. The museum's explorers and browsers (the Place map, Companions, Inventions, Jobs, the timelines and others) are views over these same records and add no text of their own.

## 3. How they are built and judged

- On the founder's Mac, with open tools that run locally. No cloud service takes part. Model 1 uses no other company's model; models 2 and 2L start from the open models named in the table.
- Whole pages are set aside before training, some for choosing settings and some for one final test. A passage repeated word for word in a set-aside page is taken out of the training text.
- The test: given a question, is its page among the first ten found? The same test is given to plain word search (BM25) and to the 96-number vectors Ask uses, so that a weak model shows as weak.
- During the choice of settings, plain word search was ahead of model 1 (81% against about 67% in the first ten). Final test, 3,000 questions kept out of training: model 1 puts the right page in the first ten for 65.8% and first for 23.1%; plain word search 79.2% and 44.5%; the two together 79.2% and 44.2%. That was version 1.0.0; version 1.1.0, tested on less text, reaches 66.3% and 23.5%, word search 79.4% and 45.0%, the two together 79.6% and 45.1%.
- Example questions, from simple to very complicated, were written before any answer was seen.

**22 December 2026: a small neural model trained from scratch did not work well enough, and is not published.** Four layers, trained only on the museum's text, reached 42% in the first ten on the validation questions, below model 1 and far below plain word search. Two open models that learned English from far more text, untouched, were then tested on 600 validation questions against one shared set of 12,218 passages:

| Validation, first / first ten | 400 review-card questions | 200 page descriptions |
|---|---|---|
| Plain word search (BM25) | 46.3% / 80.3% | 80.0% / 92.5% |
| Harrier 0.6B, untouched | 43.2% / 79.7% | 79.5% / 95.0% |
| Qwen3-Embedding-4B, untouched | 45.3% / 81.5% | 81.5% / 96.5% |

So model 2 now starts from Harrier and is fine-tuned on the training pages, with wrong answers picked by word search and by Harrier itself. It is kept only if it beats the untouched Harrier. Qwen's lead of about 2 points could be chance (every 95% interval includes zero), so the large model starts from Qwen but is published only if, once trained, it clearly beats the trained medium one. These figures come from a small pool and cannot be compared with the final test above, which searches every passage.

**24 December 2026: the medium model, finished.** `islam-museum-embed-en-0.6b` 1.0.0 is Harrier 0.6B fine-tuned with LoRA (rank 16) in Apple's MLX and then blended with the untouched Harrier. The final test was run once, on questions kept out of training. The share of questions with the right page in the first ten:

| Questions | This model | With word search (BM25) | Word search alone | Harrier, untouched | Small model |
|---|---|---|---|---|---|
| Review cards (3,000) | 83.2% | 87.2% | 79.4% | 64.2% | 66.3% |
| The same without near copies of training questions (2,734) | 84.7% | 89.0% | 81.5% | 65.6% | 67.6% |
| Card summaries (1,122) | 95.0% | 98.0% | 97.1% | 97.4% | 96.7% |
| Dated facts (432) | 98.8% | 98.8% | 96.5% | 97.9% | 84.7% |
| Site search (116) | 100% | 99.1% | 91.4% | 99.1% | 94.0% |

*Where it is not better.* Alone, on card summaries, it is behind the untouched Harrier (mean reciprocal rank .847 against .895). On 201 questions from real people it is level with Harrier (.666 against .667): the right page is first for 113 against 109, and in the first ten for 163 against 177. Word search did not help there (108 first, 166 in the first ten). Of 24 example questions, read by the agent, the first result answers 9, partly answers 12 and misses 3; 18 have an answer in the first three.

*Ollama.* Two GGUF files, `q8_0` (639 MB) and `f16` (1.2 GB). On 300 validation questions `f16` gives the same scores as the main file and `q8_0` is within half a point. `ollama pull hf.co/amado2020/islam-museum-embed-en-0.6b:Q8_0` was tried from the public page on 24 December 2026 and gave the same numbers as the tested copy (cosine .999999 or more). A question needs its instruction in front (`Instruct: …`, a new line, `Query: `); Ollama does not add it. The files for the sentence-transformers library are in the package and were not run.

The notes below were written on 22 December 2026, while it was being trained. They are measured on validation questions, which are used for choosing between versions, so none of them is the model's final score.

- *What the first recipe did.* Practised on lesson passages only, the model found lesson passages better but seemed to find the museum's own pages worse. How high the right passage comes (mean reciprocal rank, 1 is always first), untouched Harrier against our step 1,000: lessons .522 and .670; museum sections .960 and .769; dated facts .937 and .835. The pool of passages it was searched in held only that recipe's own nearest passages, which favours the untouched model, so the size of the loss is not certain and is being measured again in a neutral pool and in all passages.
- *What was changed because of it.* Three kinds of museum question were added to the practice: headings with their section (20,000), facts written from the records' own dates and relations (8,500), and names in other spellings (5,258). The first sample of 100 fact questions, read by the agent, had about 15 wrong or odd ones; after the rules were tightened a second sample had about 2.
- *How a version is kept.* The rules were written down before any of the runs was scored. A change is kept only if, with both random seeds, the gain on lesson questions is at least .010 and its interval lies above zero, and no other group falls by more than .010. A quarter of the validation pages is held back for one confirmation. A model is published only if no group falls more than .010 below the untouched Harrier on all passages.
- *Real people's questions.* 201 questions people really asked, taken from two open sets (KILT Natural Questions and Mintaka), are used for checking only and never for training.
- *Questions written by a local model.* Qwen3.5-9B (Apache 2.0), running on the founder's Mac, wrote 72 trial questions; its own check and simple filters kept 57, of which about 5 were weak on the agent's reading. Up to 9,000 training passages may get such questions in one of the runs. They are used only in training and are not published. No question or answer from ChatGPT, Gemini, Word or Google Translate is trained on.

**The question answering model was dropped.** Such a model needs answers that stand word for word in the page. Only 4,942 of the 35,129 answers on the training review cards do, nobody has marked where they stand, and the model at hand reads from left to right only, so it cannot see what follows a starting point.

The workspace is on the founder's microSD, `islam-museum-embedding/`, with `PROGRESS.md` as its log. It is not in this repository.

## 4. Where they are published

| Site | Model 1 | Model 2 |
|---|---|---|
| Hugging Face | [amado2020/islam-museum-static-en](https://huggingface.co/amado2020/islam-museum-static-en) | [amado2020/islam-museum-embed-en-0.6b](https://huggingface.co/amado2020/islam-museum-embed-en-0.6b), 24 December 2026 |
| Kaggle | [amado2k5/islam-museum-static-en](https://www.kaggle.com/models/amado2k5/islam-museum-static-en) | [amado2k5/islam-museum-embed-en-0-6b](https://www.kaggle.com/models/amado2k5/islam-museum-embed-en-0-6b), 25 December 2026 |
| ModelScope | [islam_museum/islam-museum-static-en](https://www.modelscope.ai/models/islam_museum/islam-museum-static-en) | [islam_museum/islam-museum-embed-en-0.6b](https://www.modelscope.ai/models/islam_museum/islam-museum-embed-en-0.6b), 25 December 2026 |
| GitHub release | [amado2k5/islam-museum-models](https://github.com/amado2k5/islam-museum-models), a repository of its own | [release embed-en-0.6b-1.0.0](https://github.com/amado2k5/islam-museum-models/releases/tag/embed-en-0.6b-1.0.0), 24 December 2026 |
| Zenodo (gives a DOI) | [10.5281/zenodo.25514855](https://doi.org/10.5281/zenodo.25514855), published by the founder on 22 December 2026 | [10.5281/zenodo.25607311](https://doi.org/10.5281/zenodo.25607311), 25 December 2026 |
| Ollama | does not fit | [ahamdy/islam-museum-embed-en-0.6b](https://ollama.com/ahamdy/islam-museum-embed-en-0.6b), or from the Hugging Face page: `ollama pull hf.co/amado2020/islam-museum-embed-en-0.6b:Q8_0` |

The founder approved the upload of model 1 on 22 December 2026 (weights CC BY-SA 4.0, code MIT). Kaggle and ModelScope were published on the same day, after he signed in to both. Agents can fill in those two pages, but he drags in any file over 10 MB himself, because the browser tool stops there and Kaggle refused our GitHub, Zenodo and Hugging Face links. On his word, version 1.0.0 was deleted from Hugging Face and GitHub on the same day, release and history included. No model file is kept in this repository. He signs in to each site himself. Agents create no accounts and enter no passwords.

Each upload page says what the model is, what it was made from, links the four sites, gives the counts and the scores (also where it loses to plain word search), shows the tested example questions, names the author with ORCID [0009-0000-9215-2906](https://orcid.org/0009-0000-9215-2906), and says that the text was written with the help of AI, that no scholar has reviewed it, and that the model gives no religious rulings.

### The plan (founder, 22 December 2026; stopped by him on 24 December 2026)

**In force since 24 December 2026:** the medium English model and its Ollama files are the last ones until the founder says what comes next. The plan below is kept as a record.

Quality comes before speed. English first, in small, medium and large, then the other kinds of model; then the same in Arabic; then Urdu, French, Spanish, Turkish and Indonesian. A larger size is published only if it clearly beats the smaller one on the same held-out questions. Each model is also scored by subject (Qur'an, hadith, seerah and history, people, places, books, the explorers, university, school, Theory), and each gets an Ollama version where Ollama can run it. Large starts from an existing open model, whose name, source and size the founder approves before any download. Every published model is linked from [Ask's models section](113-ask-islam-museum.md).

What decides whether a model is published is **retrieval accuracy** (does it find the right page) and **coverage** (does it do so in every subject), measured on questions kept out of training, with several training versions compared. Size on disk is no limit for the large model; what the Mac can train and what a reader's computer can run are. Known gaps in the text to fill first: 5,467 of the 6,236 Qur'an verses have English text in the training set, about 9,600 hadith passages are one-line descriptions, and 13,411 museum cards have no English passage. All model files, downloads, training text and test copies stay on the founder's microSD, never on the Mac's own disk or in this repository.

When the English models are out: a narrated film for LinkedIn (installing them in a terminal, real questions, the parameters and the scores), and an article on dev.to with infographics and worked examples of each parameter. Both link the models section on Ask.

## 5. Others have done this before

These are **not the first** open Islamic embedding models, and no page may say so. A search of Hugging Face by name on 21 December 2026 ("islamic", "quran", "hadith", "fiqh", "islam") found more than twenty embedding or retrieval models. Some of them:

| Model | Subject, from its name and tags |
|---|---|
| `IslamQA/bge-m3-finetuned` | Islamic questions, several languages |
| `hamtaai/bge-m3-hadith`, `hamtaai/e5-large-hadith-v2` | Hadith, Arabic |
| `IdealisticSolutions/islamqa-retriever-quran` (also GGUF) | Qur'an, Arabic |
| `sadiqoon/fiqh-embed-ar-fa` (also GGUF), `sadiqoon/fiqh-rerank-ar-fa` | Fiqh, Arabic and Persian; a reranker too |
| `ridloabelian/turath-fiqh-embed-onnx` | Fiqh; Arabic, Indonesian, English |
| `ramadita/indo-islamic-sentence-bert` | Indonesian |
| `mustapha/e5-small-Quran` | Qur'an, English |

Only names and tags were read; none was run or compared with ours. What can be said of model 1 is what it is: English, trained from scratch on one museum's text, across history, people, places and texts together. Other sites were not searched.
