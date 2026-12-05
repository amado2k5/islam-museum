# 102. Typed relations: scope and fidelity audit

5 December 2026. Codex. `non-impacting`: internal mining and packet preparation only. Authorized by the founder’s fleet instruction and the mailbox order “Miner: scope and build typed relations”. The initial implementation already landed in museum PR 9631 and bridge commit 8665c285e; this change audits and completes that implementation, without changing auto-stop thresholds or deploying workers.

## Contract

The subject owns `relations: [{type, target, sources, note}]`. Store the forward predicate only; inverse edges are computed. Each accepted edge retains its source ID, exact evidence quote and printed-page locator. The model supplies a predicate, object name, object class and continuous quote of at most 25 words. Resolve the object against the shipped museum index, with a unique name/alias match in the required class. Missing or ambiguous existing targets are dropped with a reason. Upstream PR 9633 now separately creates a sourced thin work record for an unresolved authored title; this audit preserves that path and subjects its edge to the same support check.

The initial subset is `born_in`, `died_in`, `buried_in`, `lived_in` (person → place), `student_of`, `child_of` (person → person), `member_of` (person → group), and `authored` (person → work). The registry also permits burial in a building; that range is outside this first subset. Biographical entries can additionally support `traveled_to`, `ruler_of`, `participated_in`, `built`, `commissioned` and `patron_of`; enabling these is deferred until their direction, role and temporal evidence have dedicated checks. Never guess start/end dates or convert an unspecified period into a precise date. An explicit scope must be preserved in the evidence; no person’s faith is inferred.

## Gates and packet flow

Require an allowed predicate/domain/range, a quote present in the supplied window, identification of both endpoints (the entry head may identify the subject), and the existing honorific, blocked-content and Qur’an-text gates. A name appearing in a quote does not establish the predicate: model 2 now checks an Arabic sentence constructed from the fixed predicate wording and the two endpoints, against the entry excerpt. Unsupported, missing or unavailable verdicts drop the relation, never rewrite it. This prevents accepting a birthplace merely because a death quote names a place. Keep the existing prose lexical gate unchanged. On the Mac, recheck against `schema/predicates.yaml` and actual target files. Apply only to the packet’s subjects and add each edge once, retaining prior sources and qualifiers. Packet size stays at most 25 subjects. Run `npm run check:packet` on prepared packets before handoff.

## Small corrective scope

- Bridge `tools/mine_job.py`: make short exact object names resolvable without widening the entity shortlist; require locatable evidence with a printed page, accepting whitespace differences via the upstream `quote_pos`; count relation drops by reason; check predicate meaning with model 2 and prevent subject identification across entry headings; constrain relation packing to packet subjects and preserve distinct page evidence.
- Museum `scripts/research/vast_mine_book.py`: preserve page locators in Arabic evidence notes; recognize exact source IDs rather than substring matches; refuse unsupported relation-list shapes instead of creating a second YAML key.
- Offline regression tests cover actual TSV index loading, missing page evidence, source-ID prefixes, page notes and packet ownership. Tests and measurements use temporary output, not the live miners.

## Evidence and limitations

Baseline: all 59 offline miner tests passed with the bridge worktree supplied through `MINE_TOOLS`. Saved results from windows 800–811 and 900–939 must be inspected before reporting yield; a result produced before relation extraction existed cannot establish zero relation yield. No fabricated model output is described as a live extraction measurement. Results and remaining limitations will be recorded below after checks.

### Saved-window measurement

The available bridge snapshot contains 40 results for windows 900–939, and none for 800–811. All 40 predate the relation extraction fields; relation yield per 100 windows is therefore **not measurable**, not zero. Their historical funnel contains 146 extracted entities, 729 facts, 707 initial fact-gate passes, 77 identified facts and 13 ready entities. Major historical drops: 630 quote-identification failures, 95 entities with no surviving fact, 12 short quotes, 12 single facts lacking identification, seven quote-presence failures and seven unsupported cross-checks. One window was blocked. These are historical fact counters, not relation-gate measurements. A fresh model run is required for production relation yield; no GPU run or threshold change is part of this audit.

### Merge and regression outcome

Merged upstream PR 9633 before publishing this audit, retaining new work nodes and whitespace-aware quote positions. The relation predicate cross-check applies before either an existing target or a new work target is emitted. A missing judge verdict drops that edge. This adds one batched model-2 call per entity with surviving relations; production latency and relation yield remain unmeasured. Existing fact gates, lexical threshold and auto-stop thresholds are unchanged.

### Subsequent saved output, 5 December 2026

A later read-only bridge snapshot (`e49bdb1cf`) contains 14 saved windows whose funnels include `relations_supported`: 74 extracted candidates, 53 deterministic-gate passes, 48 supported candidates and 22 emitted relations. Emitted predicates are authored (16), student_of (1), born_in (2) and lived_in (3). Drops include three unsupported verdicts and two missing verdicts, confirming those paths occur in saved worker output. Candidate support is not packet yield: subject drafting and other gates can still remove edges. This is a selected subset requiring the support counter, not an unbiased sample of every processed window; no per-100-window production rate is claimed. Worker commit hashes are not in these results, so the snapshot does not prove a particular deployed revision. No worker was started, restarted or deployed by this audit.

The saved-output review found that `maybe_assemble` admitted an oversized first window when its new work stubs pushed the distinct entity count above 25. Bridge PR 54 contains the smallest containment: hold the complete window out of the packed ledger, report it, and continue packing other windows; the writer also refuses any oversized packet before touching files. Dependency-aware splitting remains future work. Neither records nor authored-target dependencies are truncated. Two offline regressions verify the hold and direct-writer guard. The seven recovery biographies prepared separately in this session are in packets of 2, 2 and 3 entities and each passes the scoped checker.

New unresolved work IDs now include a deterministic fingerprint of the resolved author ID and normalized title. Title-only IDs could collide across independent workers (for example two different authors’ `ديوان شعر`); the author fingerprint survives long-title truncation. Existing indexed works are still resolved by the current title/alias gate: ambiguous titles and uncertain authorship remain a separate bibliographic review limitation. Regression tests cover independent workers, long titles, determinism and occupied IDs.
