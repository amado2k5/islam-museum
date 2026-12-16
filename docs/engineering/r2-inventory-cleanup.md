# R2 inventory and safe cleanup

The existing **R2 cleanup — PROD/UAT** workflows support two routes. With no saved inventory run ID they retain the conservative legacy REST cleanup. With `inventory_only=true` they only inventory the bucket through S3. With an `inventory_run_id` they plan or delete exact objects from that saved inventory using S3 batches.

## Inventory first

Run the correct environment's cleanup workflow with `inventory_only=true`. Its artifact contains:

- `summary.md` and `summary.json`: exact object/byte totals, prefix/category breakdowns, museum orphan ages at 7/14/30 days, application releases, and captured manifest/channel ETags.
- `objects-*.jsonl.gz`: the complete bucket listing, with key, size, ETag, modification timestamp, and ownership classification.

The listing is partitioned by top-level prefix and paginated. Main-manifest and channel identities must still match at completion. A missing application channel protects the entire application. Unknown prefixes and shared application media are never museum-orphan candidates. The artifacts contain object metadata, not credentials.

## Review and apply

Run the same environment's workflow with that successful `inventory_run_id`, `dry_run=true`, and the intended `cleanup_scope`. The `r2-cleanup-<environment>-<scope>` artifact records the exact candidate list, its SHA-256, counts, and bytes. Inspect it before setting `dry_run=false` and the bucket-specific confirmation string.

Start with `max_objects=25` for a canary, then `max_objects=0` for all reviewed candidates. The script always verifies its first 25-object batch before continuing. A second run of the same saved inventory recognizes already-absent objects without counting reclaimed bytes twice.

Every batch rechecks the owner manifest/channel, checks each candidate's ETag, size, and modification time against the inventory, and verifies deletion directly through S3. If HEAD reports only whole seconds while the saved listing contains milliseconds, a fresh exact-key listing must match all original metadata; timestamp precision is never discarded. Responses with per-object errors stop the run after recording successful deletions. The SDK retries transient request-level failures. `receipts.jsonl` and `deletion-summary.json` preserve confirmed results even when later work fails. Do not describe planned bytes as recovered bytes.

The museum scope uses the environment's museum publishing lock (`pages` or `deploy-uat`). Application scopes use the exact application's existing lock (`games-deploy-production`, `games-deploy-uat`, etc.). Do not run the deletion CLI outside those locks while a publisher could write the same scope.

## Retention policy

- Museum orphans: begin with 30 days; 7/14-day reports are for an explicit later retention decision.
- Application releases: 30 days in production and 7 days in UAT, while always preserving current, previous, and any additionally pinned releases. Select the retention value explicitly when running UAT release cleanup; the shared workflow input defaults to 30 days.
- Pins use full prefixes, e.g. `games/r/20261126-035b6e439dd`, comma-separated in `pinned_releases`.
- The newest object in a release sets its age. A release without its completion manifest is protected. Shared media and channel metadata are protected. Unknown or missing pointers block cleanup of that application.
- No bucket-wide expiration rule: an old unchanged file may still be live.

An inventory is not a transactional bucket snapshot. Owner ETag checks and publisher concurrency make it suitable for the respective cleanup scope; a changed owner invalidates it. A stale (>14-day) museum manifest blocks museum deletion. Generate a new inventory when necessary, rather than bypassing guards.

These workflows do not publish the website, games, DIVE, or University. They operate on storage maintenance only. Tests run through `npm test` via `scripts/r2-inventory.test.ts`; the Python tests can also run directly with `python3 -m unittest discover -s scripts -p 'test_r2_*.py'`.

## Ongoing reports

Once these workflows are on the default branch, they produce read-only inventories each Monday at 07:00 UTC (production) and 07:30 UTC (UAT). Scheduled runs cannot enter either deletion path, regardless of absent input defaults. Artifacts are retained for 14 days; download a report if it is needed longer. Deletion remains a manual, scoped operation with a reviewed inventory and explicit bucket confirmation.
