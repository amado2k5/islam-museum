# ADR 0004 · Ask islam.museum: a question engine without a model

**Status:** accepted · 2026-12-21 (founder's instruction in chat, labelled `submission-impacting`; proposal `docs/delegation/ask-proposal.md`). Not deployed on this date. Amends ADR 0002 and `docs/plan/03-architecture.md` section 13 for one host; both stand for everything else.

## Context

The plan ruled out "ask the museum" because it meant a model answering visitors: a cost for every question, invented answers, and questions sent to a third party. The founder now wants the questions answered without any of those.

## Decision

- `ask.islam.museum` answers questions in English with passages of the four sites (museum, university, school and, since 21 December 2026, the Theory of Islam), word for word, each with its card's address and sources, and with dates and relations read from the records.
- **No model runs at runtime.** The index holds words and word vectors computed at build time from the museum's own text. The engine is plain JavaScript.
- **For a visitor, it runs in the browser.** The host hands out files; the question is never sent to it.
- **For an AI assistant, the same engine runs in the Worker** at `/mcp`, an open MCP server with two read-only tools. There the question does reach the host. It is not logged or stored.
- **It says when it has no answer**, and gives no rulings.
- It has its own build, Worker, bucket folder (`ask/`) and deploy. Every deploy is the founder's.

## Consequences

- "No semantic search service" is no longer true of the whole of islam.museum once this is live. "No AI at runtime" stays true. Public texts are corrected when it goes live, not before.
- A new kind of server code answers requests (the MCP endpoint), with a ceiling on requests a minute, because each uncached question reads about 70 small objects.
- The answers are as old as the last "Build Ask" run that was deployed.
- An assistant writes its own words from what the tools return. The museum does not control those words; the server's instructions ask for the card's address, its sources, and no filling of gaps.

## Amendment, 22 December 2026: numbers from an open model, made beforehand

- The word and passage numbers in the index now come from an open language model (Harrier 0.6B, MIT) that ran once on the founder's Mac, and no longer from the museum's text alone. **It is still true that no model runs at runtime**, in the browser, in the Worker or in the build.
- Why: everyday questions often share no word with the page that helps. On 560 unseen questions a useful first page came up for 188 instead of 150.
- The price: a third more to download for the first question in English, 481 MB of tables kept outside git, and a build that needs them.
- It answers in all seven languages since 22 December 2026, and not only in English.
- Details: `docs/engineering/113-ask-islam-museum.md`, "Architecture", "Meaning" and "Ranking".

## Amendment, 25 December 2026: a model may be asked when a question is asked

- Founder's request and sign-off in chat, labelled `submission-impacting` (`docs/delegation/ask-modal-proposal.md`).
- For a question in English, the engine may ask the museum's own embedding model, served on Modal, for the question's numbers. It writes nothing. Any failure or delay falls back to the search without it.
- **Off until** a release holds `i/deep/` and the Worker has `MODAL_EMBED_URL` and `MODAL_EMBED_KEY`. While off, the decision above stands unchanged. When on, "no model runs at runtime" and "the question is never sent to it" no longer hold for this host, running cost is no longer zero, and the page says what is sent.
- **Switched on** the same day on the founder's instruction: the table is held with the tables of meaning and the secrets are set. It takes effect at the founder's next deploy.
