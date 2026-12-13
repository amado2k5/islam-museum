# 109 — Local model options noted in December 2026

Status: **advisory, not a rule.** Ideas to apply where they make sense. Nothing here changes a model, a setting or a lane,
and no agent has to follow it. A founder instruction for a run (which model, which setup) always comes first.

Source: an AlphaSignal newsletter of 13 December 2026, "Inside Qwen4-35B", received by the founder. Everything attributed
to it below is **the newsletter's claim and has not been verified**; its links were not opened. Its benchmarks are about
coding and agent work, not Arabic translation.

## 1. What runs today (checked 13 December 2026)

- Arabic lesson translation: `gemma4:26b` in Ollama, MLX runner, one slot (`university/tools/translate-local.mjs`).
- Ollama already drafts tokens ahead for this model (it loads a `Gemma4AssistantForCausalLM` draft model). About 49% of
  drafted tokens were accepted over 400 requests.
- Neither Qwen4-35B nor GLM-5.4 appears in the repository's scripts or docs, or on the translation server.

## 2. What the newsletter describes, and where it could help

| Idea | The newsletter's claim | Where it could help here |
|---|---|---|
| Multi-token prediction (a small drafting head) | Predicts two to three tokens ahead, verified in one pass | Already in use for translation. For any other local model, prefer a build that ships a drafter, and compare speed with and without it. |
| Sparse mixture of experts | Only a few billion parameters work on each token | A reason to shortlist such models for long unattended batches on the Mac. |
| Per-layer n-gram embeddings kept in RAM or on disk | More knowledge without more GPU memory | Possibly knowledge-heavy work (terms, names). Test before trusting; on a unified-memory Mac the RAM is the same pool. |
| Hybrid and sparse attention | Much smaller context memory at very long contexts (measured in vLLM) | Long-context jobs such as mining a whole book. Little value for lesson translation, which uses a 16k context. |
| Qwen4-35B-A3B | Apache 2.0; quantised builds of about 21 to 37 GB; fewer confident wrong answers than Qwen3.8-27B in a community test | A candidate to try for mining, judging or agent work. |
| Its reasoning-effort setting | Defaults to high and is very wordy; setting low in multi-turn loops can cause retries | If it is tried, start at medium and measure output tokens and time. |

## 3. Before adopting any of it

1. Run it on a small sample of real work from this project, scored the same way the current model was chosen (for Arabic,
   the same lesson side by side).
2. Check that the format checks pass at least as often (`finishLesson`), not only that the text reads well.
3. Measure memory over an hour, not at load. On 13 December 2026 the `gemma4:26b` runner grew from about 16 GB to 79 GB
   while translating; `~/Documents/oie-local/mem-guard.sh` (on the founder's Mac, not in the repository) unloads it above
   35 GB.
4. Do not switch models in the middle of a run.

See also `18-local-models.md`.
