# The release verifier (prototype)

**Status: a private prototype, tried only on synthetic fixtures. It authorises nothing real.** No deploy workflow
runs it yet, no release authority exists, no key is enrolled, and the real approval registry is empty. It answers the
fifth outside review's task 3 of B1 (R4-11, R5-03, R5-06): a verifier the authoring side cannot change, which
authorises one exact artifact, not whatever a self-issued manifest says.

## What it decides

`verify.mjs` decides whether ONE packed candidate artifact may be activated in ONE environment now. It authorises only
what a separate, signed **release intent** names:

| Intent field | Bound to |
|---|---|
| `artifact_sha256` | the artifact's digest, computed by the verifier from the bytes on disk: SHA-256 over every file's path, size and SHA-256, sorted (`oie.artifact/v1`). The artifact's own manifests are not trusted for this, so recomputing them after a change does not help. |
| `target` | `release` or `preview`; a preview intent cannot pass a release artifact, or the reverse. |
| `commit` | the full 40-character commit, which must match both manifests. |
| `release_manifest_sha256` | (release only) the exact bytes of the build's `release-manifest.json`. Every other file of the artifact must be one the release build wrote, with the same hash: a closed list. |
| `trust_epoch`, `trust_sha256` | (release only) the trust root the approvals were checked under, which the release manifest must name too. |
| `authority_epoch` | the release authority the intent was issued under. |
| `environment`, `not_before`, `not_after` | where and when (a window of at most seven days). |

The intent is signed (Ed25519) by the **release authority**: a key set with a threshold and a list of withdrawn
artifacts, held outside the repository and pinned by its SHA-256 (proposed: `OIE_AUTHORITY_SHA256` in the protected
environment). It is not the reviewers' trust root: reviewers approve content; the authority approves one artifact for
one environment. Who holds the authority's keys is the founder's decision (F1, F14).

**Monotonic epochs (R4-03).** The verifier keeps a small state: the newest authority epoch and trust epoch it has
accepted, with their digests. An epoch may stay or rise, never fall, and one epoch names one digest. A replayed older
trust root or authority is refused even with its former, authentic pin. The trust root's `epoch` field is required
from trust schema 3 (`tools/lib/approvals.mjs`). The state must live where only the protected job writes, updated with
a compare-and-swap after an activation really happens; that store does not exist yet.

**The pointer (H2, H3).** `verifyPointer` checks a pointer move against verified candidates: the release that becomes
current and the one the host may still answer chunks from must both have been verified now, under a current intent,
for the same environment and of the same kind. A rollback is a new authorisation.

## The pinned code path

`pinned.mjs` loads the verifier only if the digest of this folder equals a pin held outside the repository (proposed:
`OIE_VERIFIER_SHA256`). It reads every file once (no links, no hard links), compares the digest, writes those exact
bytes into a fresh private folder and imports from there, so the code that runs is the code that was hashed.
`verify.mjs`, `ed25519.mjs` and `pinned.mjs` import only `node:*` and each other (a test enforces it): a change to the
build, the packer, the publisher or the Worker cannot change what is verified. The folder is marked `-text` in
`.gitattributes`, so Windows and Linux checkouts give it the same bytes and the same digest.

## Ed25519 points: the decision

The fifth review asks for a mixed-order point check "or a documented decision to rely on a vetted library", and warns
against home-grown point arithmetic **as a replacement for a vetted verifier**. Decision: signature verification stays
with `node:crypto` (OpenSSL). `ed25519.mjs` adds checks that can only refuse more, never accept what OpenSSL refuses:
a public key or a signature's R must decode to a curve point (RFC 8032 section 5.1.3), must not be of small order
(`[8]P` is not the identity) and must lie in the prime-order subgroup (`[L]P` is the identity); S must be below L.
OpenSSL accepts a mixed-order public key (a test shows it); this check refuses it. The arithmetic is tested against
OpenSSL itself (`[a]B` equals the public key `node:crypto` derives from the same seed, for random seeds and RFC 8032
test 1). No vetted pure-JavaScript library is in the repository's dependencies; adding one (for example
`@noble/curves`, whose `isTorsionFree` does the same test) to a zero-dependency verifier is a choice left open for the
protected job's review.

## Not done (needs the founder or the protected job)

- No protected job runs this verifier, holds the pins, or keeps its state; the deploy workflows still verify with code
  from the same repository (R5-06). Wiring it in touches the deploy workflows, which are the founder's.
- No release authority, no keys: F1 and F14.
- The host does not yet check a signed pointer; storage has no create-only writes or compare-and-swap (R5-08).
- The verifier checks pages for `data-target` and preview noindex; it does not parse HTML for every other leak (R4-10
  asks for a positive provenance closure of every input; the closed list here is relative to the release build).

## Try it

`node tools/gate-demo.mjs --out <file>` (from `university/`) replays every reproduced case, gate and host, on
deterministic synthetic inputs and writes JSON results. `test/verifier.test.ts` holds the unit tests.
