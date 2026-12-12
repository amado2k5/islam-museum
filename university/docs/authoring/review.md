# Review and approval

Nothing in this programme has been reviewed by a qualified person yet, and no reviewer is enrolled. This page says
what review means here and how an approval is recorded, so that the release build can tell an approved unit from a
draft without trusting anyone's word, an agent's included. The step-by-step version (making a key, enrolling, setting
the secret, reviewing and signing a course) is [reviewer-guide.md](reviewer-guide.md).

Since 10 December 2026 a completed course can also be **released after an AI review**, with no human review, by
the founder's decision: [ai-review.md](ai-review.md). That state is written in the unit's own files (`review.status:
released`, `human_review: none`) and logged in `reviews/<CODE>/`; it is not an approval in the registry below. By the founder's
decision of the same day (`docs/decisions.md`, decision 11) such a course enters the `--target release` build on its own
record, listed as `ai_release` in `release-manifest.json`, apart from anything the registry approves.

## The states of a unit

A course specification, a lesson or a lab is in exactly one of these states. Say which one whenever you describe a
unit.

| State | Meaning | Who moves it there |
|---|---|---|
| planned | Listed in the programme table; no specification, lesson text or lab code yet. | The programme table |
| drafted | The file exists and its checker prints `ok`: structure and machine-visible rules only. | An author (human or AI) |
| released after AI review | English text reviewed by ChatGPT, revised by the AI named in the record, released without human review (`review.status: released`). Not an approval. | The authorised AI named in the record, under the founder's decision of 10 December 2026 and its later amendment ([ai-review.md](ai-review.md)) |
| approved | Enrolled reviewers signed this exact text, its sources and its rights, in the registry below. | Reviewers |
| released | Carried by a release build that the founder deployed. | The founder, by hand |

`ok` from a checker is never evidence that a statement is true, that a source is quoted fairly or that an exercise
teaches what it should. A drafted unit is not ready, finished or reviewed, and the site does not call it so.

## Three parts, none of which an author can produce alone

**1. The trust root**, a file given by `--trust` or `OIE_TRUST_ROOT`. The founder enrols each reviewer with an
Ed25519 public key, the person behind it, the roles and courses they may sign for and the dates their enrolment is
valid. Revoked signatures and the units that need two subject reviews are listed here too. Every field shown is
required, `schema: 3` and `epoch` included; `revoked` and `two_subject_reviews` may be empty lists but may not be left out, so
forgetting the sensitivity list is an error, never "no unit is sensitive". An unknown field, an impossible date, an
empty or missing `name`, a revocation without a reason or a missing `courses` list is an error, never "any course".
A release refuses a trust root inside the repository (compared by real path and whole path segments, so a folder
named `..cache` inside it still counts), and refuses one whose SHA-256 does not equal `OIE_TRUST_SHA256`, which only
the protected release environment sets; so enrolling a key in a file an author can edit approves nothing. The file
is read once: the bytes parsed are the bytes hashed against the pin.

`epoch` (schema 3, from 9 December 2026) is a whole number the founder raises with every new trust root: a revocation,
a new reviewer, a withdrawn enrolment. The release build writes it into `release-manifest.json`; the release verifier
(`verifier/README.md`) keeps the newest epoch it has accepted and refuses an older one, and a second root under an
epoch already accepted, so a replayed older root (one from before a revocation) approves nothing even with its former,
authentic pin (R4-03). A build may also be given `OIE_TRUST_EPOCH_FLOOR`, and then refuses a root below it. Schema 2
roots had no epoch and are refused.

`person` is an opaque private reference (`p-` then lower-case letters, digits and hyphens) that the founder or a
registrar assigns after verifying the real person; it never changes for that person. One person may hold several
enrolments (a rotated key, or a separate key per role), but every count of independent reviewers is a count of
distinct `person` values, never of keys or ids: one person under three keys cannot fill subject, pedagogy and rights,
and two subject keys of one person are one subject review. The same key under two ids is refused outright. A key is
also refused if its encoding is not canonical or it is a point of small order (the identity among them), following
RFC 8032, or if it lies on the curve outside the prime-order subgroup (a mixed-order point, which OpenSSL itself
accepts); a key made by `keygen` is never one.

```yaml
schema: 3
epoch: 1                           # raised with every new trust root; never reused, never lowered
policy: 1
two_subject_reviews: [ISL101, THE201, FIQ202, lab/inheritance-calculator]   # two different subject reviewers; [] if none
reviewers:
  - id: reviewer-hadith-1          # a stable reference for this enrolment (this key)
    person: p-0001                 # the person, assigned by the founder or registrar; shared by their other enrolments
    name: "..."                    # required, non-empty; it may be a private reference rather than a public name
    roles: [subject]               # subject | pedagogy | rights
    courses: [HAD201, ISL101]      # or ["*"]; labs are named lab/<id>
    public_key: MCowBQYDK2VwAyEA...  # printed by: node tools/approvals.mjs keygen <private-key-file>
    valid_from: 2027-01-01
    valid_until: 2027-12-31
revoked:                           # [] if nothing is revoked
  - { signature_sha256: "...", reason: "..." }   # both required; the reason may not be empty
```

**2. A record per unit**, filed at exactly one place:

```
approvals/ISL101/course.yaml           the course specification
approvals/ISL101/01-01.yaml            one lesson
approvals/labs/logic-lab.yaml          one lab (its code and its description in labs.yaml)
```

`node tools/approvals.mjs template ISL101/01-01` prints a record with the hashes of the text as it stands:

```yaml
unit: ISL101/01-01
kind: lesson                  # course | lesson | lab
locale: en
revision: 1
decision: pending             # approved | rejected | withdrawn | pending (the template starts at pending)
rights: pending               # cleared, once the rights reviewer has checked every source and translation shown
content_sha256: ...           # the unit's own file
sources_sha256: ...           # the course specification and every passage file the lesson shows
policy: 1
signatures: []
notes: "issues resolved; dissent recorded"
```

**3. Signatures.** Each reviewer signs with their own private key, which never enters the repository:

```
node tools/approvals.mjs sign approvals/ISL101/01-01.yaml --reviewer reviewer-hadith-1 --role subject --date 2027-01-10 --key <private-key-file>
```

The command prints what is being signed and refuses if the record's hashes no longer match the files. The signature
covers a fixed purpose string (`open-islamic-education/approval/v2`) and every field above, the notes included,
plus the signer's id, role and date, so changing any of them afterwards breaks it. A signature is canonical base64
of 64 bytes, and a revocation names the SHA-256 of those bytes, so a revoked signature cannot come back in another
spelling. A signature whose R is a small-order or non-canonical point, or whose S is not below the group order, is
refused before it is verified (RFC 8032, section 5.1.7).

`node tools/approvals.mjs check` ends with one overall state: `EMPTY: nothing is approved` (no records; exit 0),
`READY` (every record approves its unit as it stands; exit 0) or `INVALID` (a registry or trust root error, or a
record that does not approve its unit; exit 1). Neither EMPTY nor READY means a release may be made: that also needs
a trust root outside the repository and its pin.

**Signatures made in the past.** A signature dated on a day inside the reviewer's enrolment stays valid after the
enrolment ends, unless that signature is revoked (listed under `revoked`) or the reviewer's enrolment is removed from
the trust root. An enrolment ending is not a judgement on the work signed during it; a compromised or withdrawn key is
handled by revoking its signatures or removing the enrolment. The date is the signer's own claim, checked only
against the enrolment and today: there is no trusted timestamp yet, so a signer could backdate a signature inside
their enrolment, and an older copy of the trust root (before a revocation) still verifies against its own pin.
Trusted receipt timestamps and a founder-held, append-only revocation ledger are future work (findings R3-18 and
R4-03); until they exist, the protected release job's pin is the only thing that selects the current trust root.

## What the release build checks

`node tools/build.mjs --target release` (through `tools/lib/approvals.mjs`) carries a unit only when:

- the trust root is outside the repository and matches the pinned SHA-256;
- the trust root and every record parse, are filed where their `unit` says, have no unknown or repeated fields; the
  registry holds only regular `.yaml` files with plain names (no links, no backslashes, no other files); any problem
  in the registry or the trust root stops the whole release;
- the kind, locale and policy match, the decision is `approved` and the rights are `cleared`;
- there is a valid signature for each of subject, pedagogy and rights, each from an enrolled reviewer, in a role and
  course they are enrolled for, dated on a real day inside their enrolment and not in the future, not revoked,
  strictly encoded, and each from a different person (by `person`); a sensitive course or lab needs two different
  people as subject reviewers;
- the text and every source it rests on hash to the values signed; a missing source file is never accepted, nor one
  that is a link, has a second name (a hard link) or is reached through a linked or junctioned folder; the same holds
  for the registry folder and its records. Each file is checked and hashed from one open file;
- for a lesson, its course specification is approved too.

And for the release as a whole:

- a course is released whole or not at all: an approved course with any lesson not approved, or with no lessons,
  stops the release;
- with nothing approved there is nothing to publish, and the build stops;
- labs are bundled and given pages only if approved; search carries only approved lessons;
- the output may not be a drive root, the repository, the home folder or a folder containing them; inside the
  repository it may only be `university/dist` or `university/release` (never `curriculum`, `approvals`, `src` or any
  other source folder), and it may not overlap the approval registry or hold the trust root. All of this is checked,
  by real path, before anything is deleted. A lock file (`<output>.lock`) stops two builds, preview or release,
  writing the same output; a lock held by another build is reported as such, any other failure to take it separately.
  The release is written to a staging folder of its own and moved into place only after every gate passes. On a
  refusal, a caught exception or SIGINT/SIGTERM before that move, the build removes its staging folder and the output
  it emptied under its lock; after the move it removes nothing, since the lock is released and the output may belong
  to another build. This is not a guarantee that nothing is ever left: a hard kill (SIGKILL), a power loss, a
  filesystem failure or a failure before the handlers are installed can leave a staging folder, a lock or a partial
  output. A folder existing is never authorisation to publish it; only the protected release job's own verification
  is. These outcomes are tested by fault injection (`OIE_BUILD_FAULT=<point>`, test only; it can stop a build, never
  make one succeed): a failure after taking the lock, before the move, or between the move and the promoted mark
  leaves no release, staging folder or lock; a failure after promotion keeps the release whole and frees the lock; a
  hard kill before the move leaves a staging folder and a lock, the lock blocks the next build, and the staging folder
  carries no deploy manifest or signed intent, so the release verifier refuses it;
- after writing, the build scans every text file of the output (pages, scripts, data) for a run of plain prose from
  each lesson that is not released, and refuses if one is found; lessons with no such run are listed in the manifest;
- `release/release-manifest.json` records the commit, whether the working tree was clean, the policy, the trust epoch, the SHA-256
  of the trust root and of the registry, the approved units and the SHA-256 of every file shipped (all but itself).
  It is not signed by the build: the protected release job must verify the build and sign it before any deployment.

The preview build (`--target preview`, the default) writes to `dist/` with `PREVIEW-NOT-FOR-RELEASE.txt`. It is not
a release and is never published as one. Since 9 December 2026 the founder may publish a preview as a labelled preview
(every page marked as an unreviewed draft, closed to search engines), and only he: the deploy workflow refuses a
preview, and a rollback to one, unless `allow_preview` is ticked for that run (`university/hosting/README.md`). The
fifth review (9 December 2026) recommends that no preview be made public until the yes/no checklist in its section
A5.2 is met; that is the founder's decision, recorded in the response ledger.

The host's release check (`workers/university/tools/check-release.mjs`) also refuses a pack labelled release that
does not carry this build's `release-manifest.json`, whose file hashes must cover every packed file, and, given the
founder's pin, a release built under any other trust root. It is a consistency check run by code in this repository,
not the independent verifier the reviews ask for (R4-11).

`test/approvals.test.ts` tries the forgeries and failures with throwaway keys: names typed without a key, an
unenrolled key, one person in two roles, a role or date outside the enrolment, a future date, an edited signed field,
a revoked signature, a changed text, a changed or missing source, a sensitive course with one subject review, a
withdrawn decision, misfiled and malformed records, one person under several keys, small-order and non-canonical keys
and signatures, every required trust field left out, linked ancestor folders and hard links, and, through the real
build, an empty registry, a malformed registry over an earlier release, a partly approved course, a whole approved
course, a trust root in a `..cache` folder of the repository, outputs over source folders and a preview into a locked
output.

These checks hold against an author who edits files in the repository. They do not hold against whoever controls the
machine running the build; that is why a real release must run in a protected job from a clean checkout, with the
trust root and its pin supplied by that job (not yet set up: a founder decision below).

## What a signature does not prove

It proves that the holder of an enrolled key approved these exact bytes. It does not prove the content is right, that
the reviewer is qualified or that the key was not shared: those rest on whom the founder enrols. No agent may hold a
reviewer's key or sign for anyone.

## Still to decide (founder)

- Who the reviewers are, their roles and courses, and whether names are published (the trust root can hold a
  private reference).
- Where the trust root lives for a real release, who keeps it and its SHA-256 pin, and the protected release job
  (environment, required approvers) that holds them and signs the manifest.
- Which courses count as sensitive (proposed: creed, comparisons between traditions, legal and inheritance work,
  recitation, hadith assessment).
