## What this changes
<!-- The entities added/changed, or the code/doc change, in a sentence or two. Link the issue if there is one. -->

## Sources
<!-- For content: the sources used. Wikipedia is a pointer, not a source. No source, no fact. -->

## Checklist
- [ ] `npm run validate` finishes with **0 errors**, and `npm run cite-check` reports **0 fail**
- [ ] Release note added in this same commit: a new file under `canary.d/`, grouped by kind (`canary.d/README.md`; editing `CANARY.md` directly, the older way, is still accepted)
- [ ] Dates carry sources; nothing invented; contested topics use the `perspectives` block — each view cited and labelled, no verdict
- [ ] Sensitivity check: no figurative depiction of prophets or Companions, no AI-generated portraits, media licences whitelisted
- [ ] AI-assisted? Disclosed — content records carry a `provenance` block (`generated_by`), and commits carry the `AI-Agent:` / `AI-Model:` / `AI-Editor:` trailers
- [ ] i18n parity: Arabic and English ship together in this change (identical i18n keys, prose in both); `/ur/` is untouched — the Urdu edition is the founder's lane, so new strings are flagged for it, not written into it
- [ ] Layout check: nothing breaks, shifts or disappears on phone, tablet or desktop, and every page still reads with JavaScript off

## Notes
<!-- Anything a reviewer should know: the gates you ran, trade-offs, what to look at first. -->
