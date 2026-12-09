# Reviewer guide: enrol, set the trust root, review and approve

Written on 10 December 2026. The rules behind these steps are in [review.md](review.md); this page is the
step-by-step version for the founder and for reviewers. As of this date no reviewer is enrolled, no trust root is set,
and nothing is approved, so every release build stops at its first check (runs 48417460036 and 48425177598).

Commands are for PowerShell on Windows, run from the repository folder unless a full path is given. Replace
`C:\Users\<you>` with your own folder.

## Before you start: what an approval needs

- **Three different people for every unit**: one signs as **subject** reviewer, one as **pedagogy** reviewer, one as
  **rights** reviewer. The build counts people (the `person` field), not keys: one person can fill only one of the
  three roles, however many keys they hold.
- **A fourth person for a sensitive course**: a course listed under `two_subject_reviews` needs two different subject
  reviewers.
- **A course is released whole or not at all**: its specification and every one of its lessons must be approved.
  The smallest course with written lessons is QUR101 (specification plus 8 lessons: 9 records, 27 signatures);
  ISL101 has 48 lessons.
- **Nobody signs for anyone else.** No AI agent may hold a reviewer's key or sign; an agent may only file signed
  records that reviewers hand over.

## 1. Every reviewer makes a key pair (on their own machine)

```powershell
New-Item -ItemType Directory -Force C:\Users\<you>\oie-keys
```

```powershell
node university\tools\approvals.mjs keygen C:\Users\<you>\oie-keys\<your-id>.pem
```

- The `.pem` file is the **private key**. Keep it outside the repository, back it up (a password manager or an
  encrypted drive), never share it, never commit it. The tool refuses to overwrite an existing key file.
- The command prints one line, the **public key**. Send only that line to the founder.

## 2. The founder writes the trust root (outside the repository)

Create `C:\Users\<you>\oie-trust\trust.yaml`, one entry per enrolment:

```yaml
schema: 3
epoch: 1                       # raise by 1 every time this file changes; never reuse or lower it
policy: 1
two_subject_reviews: []        # sensitive courses needing two subject reviewers, e.g. [ISL101, THE201, FIQ202]
reviewers:
  - id: reviewer-subject-1     # stable id for this key
    person: p-0001             # one value per real person, assigned by the founder; never changes
    name: "private reference or real name"
    roles: [subject]           # subject | pedagogy | rights
    courses: [QUR101]          # or ["*"]; labs are written lab/<id>
    public_key: MCowBQYDK2VwAyEA...   # the line keygen printed
    valid_from: 2026-12-10
    valid_until: 2027-12-31
  - id: reviewer-pedagogy-1
    person: p-0002
    name: "..."
    roles: [pedagogy]
    courses: ["*"]
    public_key: ...
    valid_from: 2026-12-10
    valid_until: 2027-12-31
  - id: reviewer-rights-1
    person: p-0003
    name: "..."
    roles: [rights]
    courses: ["*"]
    public_key: ...
    valid_from: 2026-12-10
    valid_until: 2027-12-31
revoked: []                    # { signature_sha256: "...", reason: "..." } to withdraw a signature
```

Every field shown is required. `two_subject_reviews` and `revoked` may be empty lists but may not be left out. The
proposed sensitive list (a founder decision) is creed, comparisons between traditions, legal and inheritance work,
recitation and hadith assessment. A release refuses a trust root kept inside the repository.

**Enrolling yourself (the founder).** Do step 1 on your own machine, then add your own entry here like any other
reviewer: one role only, the courses you can judge, your own `person` value.

Check the file. With no records filed it prints `EMPTY: nothing is approved`:

```powershell
node university\tools\approvals.mjs check --trust C:\Users\<you>\oie-trust\trust.yaml
```

## 3. The founder sets the secret and the variable

The release build writes the secret to a file and compares its SHA-256 with the variable byte for byte, so set the
secret from the file with `gh` rather than pasting it into the browser (a paste can change the line endings).

```powershell
cmd /c "gh secret set OIE_TRUST_YAML --repo amado2k5/islam-museum < C:\Users\<you>\oie-trust\trust.yaml"
```

```powershell
$h = (Get-FileHash C:\Users\<you>\oie-trust\trust.yaml -Algorithm SHA256).Hash.ToLower(); gh variable set OIE_TRUST_SHA256 --repo amado2k5/islam-museum --body $h
```

The same can be done by hand under the repository's **Settings → Secrets and variables → Actions** (secret
`OIE_TRUST_YAML`, variable `OIE_TRUST_SHA256`), at the risk above. Every time the trust root changes (a new reviewer,
a revocation, a withdrawn enrolment), raise `epoch` and run both commands again.

## 4. Review and approve a course (QUR101 as the example)

**a. Make one record per unit**, with the hashes of the text as it stands:

```powershell
New-Item -ItemType Directory -Force university\approvals\QUR101
```

```powershell
cmd /c "node university\tools\approvals.mjs template QUR101 --trust C:\Users\<you>\oie-trust\trust.yaml > university\approvals\QUR101\course.yaml"
```

```powershell
Get-ChildItem university\curriculum\courses\QUR101\lessons\*.en.md | ForEach-Object { $id = $_.Name -replace '\.en\.md$',''; cmd /c "node university\tools\approvals.mjs template QUR101/$id --trust C:\Users\<you>\oie-trust\trust.yaml > university\approvals\QUR101\$id.yaml" }
```

(`cmd /c` is used so the record is written as plain UTF-8; PowerShell's own `>` can add a byte-order mark.)

**b. Review.** Each reviewer reads the unit itself (`curriculum/courses/QUR101/course.yaml`, or the lesson's
`.en.md`) and the sources it rests on. The subject reviewer judges the content, the pedagogy reviewer the teaching,
the rights reviewer every source, quotation and translation shown.

**c. Decide before anyone signs.** In each record set `decision: approved` (or `rejected`), set `rights: cleared` only
on the rights reviewer's word, and write `notes` (issues resolved, dissent recorded). Every signature covers these
fields, so changing them afterwards breaks every signature on that record.

**d. Sign.** Each reviewer signs each record with their own key, on their own machine:

```powershell
node university\tools\approvals.mjs sign university\approvals\QUR101\01-01.yaml --reviewer reviewer-subject-1 --role subject --date 2026-12-10 --key C:\Users\<you>\oie-keys\reviewer-subject-1.pem
```

The command shows what is being signed and refuses if the files changed since the record was made. The date must lie
inside the signer's enrolment and may not be in the future.

**e. Check.** It must print `READY`:

```powershell
node university\tools\approvals.mjs check --trust C:\Users\<you>\oie-trust\trust.yaml
```

**f. File the records.** Commit only the files under `university/approvals/` to a branch, open a pull request to
`main` and merge it.

**g. Build and deploy (the founder only).** In the Actions tab run **Build Open Islamic Education** with target
`release`. Then run **Deploy Open Islamic Education to UAT** with action `release` and that build's run id, and, once
it looks right, **Deploy Open Islamic Education to production** with the same run id. A release build does not need
`allow_preview`.

## When something changes

- **A lesson or specification is edited after signing**: its signatures no longer match. Make the record again
  (step 4a), review it again and sign it again.
- **A key is lost or compromised**: list each signature it made under `revoked` (or remove the enrolment), add the
  reviewer's new key as a new enrolment with the same `person`, raise `epoch` and redo step 3.
- **A reviewer leaves**: signatures they made inside their enrolment stay valid unless revoked; remove the enrolment
  so they cannot sign again, raise `epoch` and redo step 3.

## Known limits

- The protected release job that review.md calls for (its own environment, required approvers, signing the release
  manifest) is not set up yet (founder decision F1). Until it is, the pin sits in a plain repository secret and
  variable, which is weaker than intended.
- A signature proves only that the holder of an enrolled key approved these exact bytes. It does not prove the content
  is right or that the reviewer is qualified; that rests on whom the founder enrols.
- Signature dates are the signer's own claim; there is no trusted timestamp yet.
