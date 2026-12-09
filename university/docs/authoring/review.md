# Review and approval

Nothing in this programme has been reviewed by a qualified person yet, and no reviewer is enrolled. This page says
what review means here and how an approval is recorded, so that the release build can tell an approved unit from a
draft without trusting anyone's word, an agent's included.

## The states of a unit

A course specification, a lesson or a lab is in exactly one of these states. Say which one whenever you describe a
unit.

| State | Meaning | Who moves it there |
|---|---|---|
| planned | Listed in the programme table; no specification, lesson text or lab code yet. | The programme table |
| drafted | The file exists and its checker prints `ok`: structure and machine-visible rules only. | An author (human or AI) |
| approved | Enrolled reviewers signed this exact text, its sources and its rights, in the registry below. | Reviewers |
| released | Carried by a release build that the founder deployed. | The founder, by hand |

`ok` from a checker is never evidence that a statement is true, that a source is quoted fairly or that an exercise
teaches what it should. A drafted unit is not ready, finished or reviewed, and the site does not call it so.

## Three parts, none of which an author can produce alone

**1. The trust root**, a file given by `--trust` or `OIE_TRUST_ROOT`. The founder enrols each reviewer with an
Ed25519 public key (one key per person: the same key under two ids is refused), the roles and courses they may sign
for and the dates their enrolment is valid. Revoked signatures are listed here too. Every field shown is required
except `two_subject_reviews` and `revoked`; an unknown field, an impossible date or a missing `courses` list is an
error, never "any course". A release refuses a trust root inside the repository, and refuses one whose SHA-256 does
not equal `OIE_TRUST_SHA256`, which only the protected release environment sets; so enrolling a key in a file an
author can edit approves nothing.

```yaml
policy: 1
two_subject_reviews: [ISL101, THE201, FIQ202, lab/inheritance-calculator]   # two different subject reviewers
reviewers:
  - id: reviewer-hadith-1          # a stable reference; the name may stay private
    name: "..."
    roles: [subject]               # subject | pedagogy | rights
    courses: [HAD201, ISL101]      # or ["*"]; labs are named lab/<id>
    public_key: MCowBQYDK2VwAyEA...  # printed by: node tools/approvals.mjs keygen <private-key-file>
    valid_from: 2027-01-01
    valid_until: 2027-12-31
revoked:
  - { signature_sha256: "...", reason: "..." }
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
spelling. `node tools/approvals.mjs check` exits non-zero if any record fails to approve its unit.

## What the release build checks

`node tools/build.mjs --target release` (through `tools/lib/approvals.mjs`) carries a unit only when:

- the trust root is outside the repository and matches the pinned SHA-256;
- the trust root and every record parse, are filed where their `unit` says, have no unknown or repeated fields; the
  registry holds only regular `.yaml` files with plain names (no links, no backslashes, no other files); any problem
  in the registry or the trust root stops the whole release;
- the kind, locale and policy match, the decision is `approved` and the rights are `cleared`;
- there is a valid signature for each of subject, pedagogy and rights, each from an enrolled reviewer, in a role and
  course they are enrolled for, dated on a real day inside their enrolment and not in the future, not revoked, and
  each from a different person and key; a sensitive course or lab needs two different subject reviewers;
- the text and every source it rests on hash to the values signed; a missing source file is never accepted;
- for a lesson, its course specification is approved too.

And for the release as a whole:

- a course is released whole or not at all: an approved course with any lesson not approved, or with no lessons,
  stops the release;
- with nothing approved there is nothing to publish, and the build stops;
- labs are bundled and given pages only if approved; search carries only approved lessons;
- the output may not be the repository, the home folder or a folder containing them; a lock file stops two release
  builds writing the same output; the site is written to a staging folder of its own and moved to `release/` only
  after every gate passes. On any refusal, crash or interruption both are removed, so no earlier or partial release
  can be uploaded by mistake;
- after writing, the build scans every text file of the output (pages, scripts, data) for a run of plain prose from
  each lesson that is not released, and refuses if one is found; lessons with no such run are listed in the manifest;
- `release/release-manifest.json` records the commit, whether the working tree was clean, the policy, the SHA-256
  of the trust root and of the registry, the approved units and the SHA-256 of every file shipped (all but itself).
  It is not signed by the build: the protected release job must verify the build and sign it before any deployment.

The preview build (`--target preview`, the default) writes to `dist/` with `PREVIEW-NOT-FOR-RELEASE.txt` and must
never be deployed.

`test/approvals.test.ts` tries the forgeries and failures with throwaway keys: names typed without a key, an
unenrolled key, one person in two roles, a role or date outside the enrolment, a future date, an edited signed field,
a revoked signature, a changed text, a changed or missing source, a sensitive course with one subject review, a
withdrawn decision, misfiled and malformed records, and, through the real build, an empty registry, a malformed
registry over an earlier release, a partly approved course, and a whole approved course.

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
