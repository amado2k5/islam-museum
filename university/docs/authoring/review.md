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

**1. The trust root** (`approvals/trust.yaml`, or a file outside the repository given by `--trust` or
`OIE_TRUST_ROOT`). The founder enrols each reviewer with an Ed25519 public key, the roles and courses they may sign
for and the dates their enrolment is valid. Revoked signatures are listed here too. A change to this file is a
founder decision; in production it should live where the authoring agents cannot write.

```yaml
policy: 1
two_subject_reviews: [ISL101, THE201, FIQ202]   # sensitive courses: two different subject reviewers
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
decision: approved            # approved | rejected | withdrawn
rights: cleared               # the rights reviewer's finding for every source and translation shown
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

The signature covers a fixed purpose string and every field above plus the signer's id, role and date, so changing
any of them afterwards breaks it.

## What the release build checks

`node tools/build.mjs --target release` (through `tools/lib/approvals.mjs`) carries a unit only when:

- the trust root and every record parse, are filed where their `unit` says, have no unknown or repeated fields; any
  problem in the registry or the trust root stops the whole release;
- the kind, locale and policy match, the decision is `approved` and the rights are `cleared`;
- there is a valid signature for each of subject, pedagogy and rights, each from an enrolled reviewer, in a role and
  course they are enrolled for, dated on a real day inside their enrolment and not in the future, not revoked, and
  each from a different person; a sensitive course needs two different subject reviewers;
- the text and every source it rests on hash to the values signed; a missing source file is never accepted;
- for a lesson, its course specification is approved too.

And for the release as a whole:

- a course is released whole or not at all: an approved course with any lesson not approved stops the release;
- with nothing approved there is nothing to publish, and the build stops;
- labs are bundled and given pages only if approved; search carries only approved lessons;
- the site is written to `release.staging/` and moved to `release/` only after every gate passes. On any refusal or
  crash both folders are removed, so no earlier or partial release can be uploaded by mistake;
- after writing, the build scans every text file of the output (pages, scripts, data) for a sentence from each
  lesson that is not released, and refuses if one is found;
- `release/release-manifest.json` lists the approved units and the SHA-256 of every file shipped.

The preview build (`--target preview`, the default) writes to `dist/` with `PREVIEW-NOT-FOR-RELEASE.txt` and must
never be deployed.

`test/approvals.test.ts` tries the forgeries and failures with throwaway keys: names typed without a key, an
unenrolled key, one person in two roles, a role or date outside the enrolment, a future date, an edited signed field,
a revoked signature, a changed text, a changed or missing source, a sensitive course with one subject review, a
withdrawn decision, misfiled and malformed records, and, through the real build, an empty registry, a malformed
registry over an earlier release, a partly approved course, and a whole approved course.

## What a signature does not prove

It proves that the holder of an enrolled key approved these exact bytes. It does not prove the content is right, that
the reviewer is qualified or that the key was not shared: those rest on whom the founder enrols. No agent may hold a
reviewer's key or sign for anyone.

## Still to decide (founder)

- Who the reviewers are, their roles and courses, and whether names are published (the trust root can hold a
  private reference).
- Where the trust root lives for a real release (outside the authoring agents' reach) and who keeps it.
- Which courses count as sensitive (proposed: creed, comparisons between traditions, legal and inheritance work,
  recitation, hadith assessment).
