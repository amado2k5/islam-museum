# Review and approval

Nothing in this programme has been reviewed by a qualified person yet. This page says what review means here and how
an approval is recorded, so that the release build can tell an approved unit from a draft without trusting anyone's
word, an agent's included.

## The states of a unit

A course specification or a lesson is in exactly one of these states. Say which one whenever you describe a unit.

| State | Meaning | Who moves it there |
|---|---|---|
| planned | Listed in the programme table; no specification or no lesson text yet. | The programme table |
| drafted | The file exists and its checker prints `ok`: structure and machine-visible rules only. | An author (human or AI) |
| approved | Qualified people approved this exact text, its sources and its rights, in the registry below. | Reviewers, recorded by the release owner |
| released | Carried by a release build that the founder deployed. | The founder, by hand |

`ok` from a checker is never evidence that a statement is true, that a source is quoted fairly or that an exercise
teaches what it should. A drafted unit is not ready, finished or reviewed, and the site does not call it so.

## The approval registry

A unit's own file always says `review.status: draft`; the checkers insist on it, so nothing an author writes into a
lesson can publish it. Approvals live apart, one file per unit:

```
approvals/ISL101/course.yaml      the course specification
approvals/ISL101/01-01.yaml       one lesson
```

```yaml
unit: ISL101/01-01
locale: en
decision: approved            # approved | rejected | withdrawn
content_sha256: ...           # node tools/approvals.mjs hash ISL101/01-01 prints both hashes
sources_sha256: ...           # the course specification and every passage the lesson shows
rights: cleared               # the rights steward's finding for every source and translation shown
reviewers:                    # people only; an AI may triage but never sign
  - { name: "...", role: subject, scope: "the field reviewed", date: 2027-01-10 }
  - { name: "...", role: pedagogy, scope: "adult learners", date: 2027-01-11 }
  - { name: "...", role: rights, scope: "sources and translations", date: 2027-01-12 }
approved_on: 2027-01-12
notes: "issues resolved; dissent recorded; second subject review for sensitive material"
```

The release build (`tools/build.mjs --target release`, through `tools/lib/approvals.mjs`) carries a unit only when:

- its record exists, is filed where its `unit` says, and parses; a malformed registry stops the whole release;
- the decision is `approved`, the locale matches and the rights are `cleared`;
- a subject, a pedagogy and a rights reviewer are each named with a date, and none is a model or an agent;
- the text and every source it rests on hash to the values recorded, so any later change voids the approval;
- for a lesson, its course specification is approved too.

Anything else leaves the unit out. After writing the site the build walks its own output and refuses to finish if a
lesson page or a search entry for an unapproved unit was produced. `test/approvals.test.ts` tries the forgeries:
a status typed into a lesson, a changed text, a changed source, a model as reviewer, a withdrawn decision.

## Still to decide (founder)

- Who the reviewers are, their scopes, and whether names are published (the registry can hold a private reference).
- Two independent subject reviews for sensitive material: creed, comparisons between traditions, legal and
  inheritance exercises, recitation, hadith assessment. The rule is written here; the registry does not yet count them.
- Signing: the registry relies on the protected `main` branch for who may add a record. A signature on each record
  is the next step if reviewers are outside the repository.
