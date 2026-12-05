# External verification by Gemini and ChatGPT (founder instruction, 5 December 2026)

No human reads AI-drafted museum content. Verification is done by two independent outside verifiers, Gemini and ChatGPT, each in the Mac browser (Claude in Chrome), one request at a time, never in parallel. They replace the local judge and the Sonnet-subagent verifier. Those two come back only when the Gemini and ChatGPT credits run out (founder, 5 December 2026).

Tool: `scripts/research/ext_verify.py` (build, record, decide, reask). Packets live on the microSD; nothing under `<packet>/verification/` enters git.

## Per packet

1. The lane writes `<packet>/verification/items.tsv`: `item<TAB>museum_text<TAB>source_text`. `museum_text` is the museum's new Arabic sentence(s); `source_text` is only the minimal source sentence(s) that should support them (at most 150 words per item, never a whole page; quoted as evidence for the check only). An optional fourth column `source_ref` names the work, author, volume and page the source text comes from (for example `al-Zirikli, al-A'lam, vol. 3 p. 310`). **Always give it when the museum sentence attributes a statement to a work or an author**: without it the verifiers cannot see the attribution and flag it as unsupported (first live run, 5 December 2026: 70 of 104 items flagged, almost all for that reason). Nothing personal or about the project goes in a request.
2. `python3 scripts/research/ext_verify.py build <packet>` writes `verification/req-<n>.txt`, each at most 6,000 characters and on ONE line (a newline typed into a chat box sends the message early), and `requests.json`.
3. For each `req-<n>.txt`, in order, first Gemini, then ChatGPT:
   - Open a tab of your own (never reuse a harvester's tab). Gemini: `https://gemini.google.com/app`. ChatGPT: `https://chatgpt.com/` (a fresh chat each request; not inside a project).
   - Click the prompt box, type the file's text, press Return, wait 15 to 30 seconds (more for long requests), read the page with `get_page_text`, copy the JSON list from the answer into a file.
   - `python3 scripts/research/ext_verify.py record <packet> <gemini|chatgpt> <n> <answer file>` saves it verbatim as `verification/<verifier>-<n>.json` with the request beside it.
4. `python3 scripts/research/ext_verify.py decide <packet>` applies the rule: an item passes only if BOTH verifiers say `supported:true`, empty `unsupported_claims`, empty `wrong_names_dates_numbers` and `rules_in_the_museum_voice:false`. It writes `verification/decision.tsv` and prints the first-pass pass rate.
5. A flagged item gets the smallest fix the source text confirms (never one that adds a claim), written to `verification/fixes.tsv` (`item<TAB>fixed_text`); `ext_verify.py reask <packet> <verifier>` builds the re-ask for that verifier's flagged items only, split into requests of at most 6,000 characters (`reask-<verifier>-<k>-<n>.txt`; record each answer as `reask<k>-<n>`; later answers overwrite earlier ones in `decide`). At most two re-asks; then the entity is dropped and listed in the manifest's `exclusions` with the verifiers' reasons (a proposal for the founder, not a deletion). For term-to-record pairs, enrich only where both say the same term.
6. The manifest gets `verifier_agent: 'Gemini (browser) + ChatGPT (browser), one request at a time, requests and answers in verification/'`, `verifier_notes` with the counts (checked, passed first time, fixed, dropped), `stage: verified`; the folder moves to `packets/verified/`. The coordinator lands verified packets; lane sessions never open pull requests for packet content.

## Pilot first

Four packets (100 hadith) before any scale. Report per verifier: entities checked, first-pass pass rate, kinds of faults, time per request. Continue only if the first-pass pass rate is at least 90 percent and no fault was a fabricated claim; otherwise stop and report (the drafting step needs changing, not the verification).

## Pacing and failures

One action at a time with pauses, as the founder's standing rule for logged-in accounts. On an error, rate limit, login wall or CAPTCHA: stop that verifier, wait, retry once; then use the other verifier alone and mark the packet `single external verifier` in `verifier_notes`. Never solve a CAPTCHA, never sign in anywhere new, never paste credentials. When both services are out of credit, the local judge and the Sonnet-subagent verifier apply again.

## Still never delegated

The terrorist-organisation hard block (a flag means the entity is dropped and reported), Qur'an text only from Tanzil, no honorifics typed, no ellipses, no deploys, translations only on the Windows laptop, founder-held items untouched.

## Route tested (5 December 2026)

A two-item test packet with one deliberately unsupported sentence: Gemini and ChatGPT each flagged it, passed the supported one, and returned valid JSON in about 20 seconds.
