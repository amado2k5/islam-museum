# Proposal: Ask asks the medium model on a server, with today's search as the fallback

**Label: `submission-impacting`** (docs/ai-change-gates.md section 3): it adds a network call at question time, runs
an AI model at runtime and changes what Ask says about privacy. **It needs the founder's sign-off with this label
before it is pushed or merged.** **Signed off** by the founder in chat, 25 December 2026: "yes i approve the submission impacting, please push, open PR and merge it". Requested by the founder in chat, 25 December 2026: "make the changes to ask that
would make it invoke and call modal and to show waiting/spinning or meaningful message while waiting for results",
with a fallback to the existing search logic when Modal is down, slow or errors.

It goes against three written decisions, which the sign-off would amend for this one host: "no AI at runtime"
(AGENTS.md, ADR 0002), ADR 0004 ("no model runs at runtime", "the question is never sent to it"), and Ask's zero
running cost.

## How it works
1. The browser posts an English question to `ask.islam.museum/embed` (same origin).
2. The Worker adds the model's instruction, calls the private Modal endpoint with its secret key, cuts the 1,024
   numbers down to the index's size with `i/deep/project.bin`, and returns them. Nothing is logged or kept.
3. The engine uses them to choose the nearest passages from `i/deep/`. Words, names, facts, chains and ranking are
   unchanged.
4. **Fallback:** no `i/deep/`, no key, a refusal, an error, a wrong shape or no answer within 9 seconds: the engine
   uses today's word tables, and does not try again for a minute.
5. While waiting the page shows a spinner and says the search model is waking. Opening the English page wakes the
   model early, as does coming back to the question box more than 45 seconds later. The server stays awake for 5 minutes
   after the last call.
6. The MCP server uses the same path. The other six languages are unchanged.

The page's privacy words change only in a release whose index holds `i/deep/`; otherwise they stay as they are.

## Files
`ask/src/engine/{engine,deep}.js`, `ask/src/ui/{app.js,style.css,text/*.js}`, `ask/tools/{index,site}.mjs`,
`ask/tools/deep.mjs`, `workers/ask/src/{index,embed}.js`, `workers/ask/wrangler.production.toml`, tests, a canary note.

## Not done here, and needed before it can be switched on
- **Passage vectors** of the medium model for all English passages, and the projection (`deep.bin`, `project.bin`).
  Without them nothing changes.
- **Proof that it helps.** On 201 real people's questions the model alone was no better than untouched Harrier. A
  side-by-side run through Ask's own ranking decides, and the similarity thresholds (0.4, 0.45) must be rechecked.
- ADR amendments, public texts (README, llms.txt), and the claims register and evidence map.
- The founder adds `MODAL_EMBED_KEY` to the Worker and runs the deploy.

## Cost and risk
Every new English question wakes a rented server. One container at most; awake all month is about US$92, of which
US$30 is free credit. A limit of 120 calls a minute per location caps abuse. When the credit runs out Ask falls back.
