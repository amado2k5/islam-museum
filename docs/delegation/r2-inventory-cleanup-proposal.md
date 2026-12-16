# R2 inventory and retention cleanup

Approved by the founder in chat on 16 December 2026: “please proceed with your plan,” following the R2 audit and cleanup proposal. Classification: non-impacting; published content, current releases, rollback releases, and shared application media are preserved.

Scope: `scripts/r2_inventory.py`, `scripts/r2_s3_cleanup.py`, their Python tests and `scripts/r2-inventory.test.ts`, `scripts/r2-cleanup.mjs` and tests if needed, the existing production/UAT cleanup workflows, and `docs/engineering/r2-inventory-cleanup.md`. Audit output is stored as Actions artifacts, never committed. No website/application deployment is part of this work.

1. Inventory both buckets using the existing S3 secrets, paginated listings, sizes, ETags, and direct manifest/channel reads. Inventory is read-only and reports museum orphans at 7/14/30 days and independent release storage separately.
2. Delete only reviewed museum orphan candidates while holding the environment's museum publishing lock, checking manifest identity and recording confirmed deletions.
3. Release-aware cleanup preserves current, previous, pinned, and recent releases (30 days production, 7 days UAT). Unknown pointers and shared media fail closed. Application locks are required before any release deletion.
4. Report retained/reclaimed bytes and investigate generated-page churn separately. Do not change page generation or serving semantics without a concrete follow-up diff.

A bucket-wide age expiry is explicitly excluded. An old object can still be live. Missing/changed metadata, partial publishes, listing failures, or per-object deletion errors stop cleanup. No credentials enter artifacts or logs.

Runtime follow-up within this approved cleanup: handle HEAD/list timestamp precision without weakening exact metadata checks, and retry incomplete publisher admission listings in `scripts/r2-wait.mjs` while remaining blocked.
