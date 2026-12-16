# How to approve a record

Nothing in the school is published because a program says it is ready. A release build runs only
when named people have approved the exact text being built. This page is for those people.

Everything in the school today is an AI-written draft. No person has approved any of it.

## Who approves what

| Role | Approves | One approval covers |
|---|---|---|
| Qualified classroom teacher (`teacher`) | The course record, every unit, lesson, the refresher cards, the exhibition, the podcast script, the guide for adults, the fixed pages | One record |
| Scholar qualified in the tradition the course teaches (`scholar`) | Every unit, lesson, the refresher cards, the exhibition, the podcast script, and the three source registers | One record |
| Principal or safeguarding lead (`safeguarding`) | The whole edition | The edition |
| Accessibility lead, after testing with assistive technology (`accessibility`) | The whole edition | The edition |
| Privacy and operations lead, after the host retention review (`privacy-operations`) | The whole edition | The edition |
| Founder and publisher (`founder`) | The whole edition | The edition |
| Native reviewer of a menu language (`language-reviewer`) | One menu dictionary (`interface.ar`, `interface.fr` and so on) | One dictionary |

The roles are set in `reviews/policy.yaml`. One person may hold more than one role if they are
qualified for each. Lesson 10 (purification) also needs a competent health educator: record that
person's check in the `statement` of the safeguarding approval, or add a role to the policy.

## What an approval is

An approval is one entry in `reviews/approvals.yaml`:

```yaml
approvals:
  - role: scholar
    name: "Full name"
    date: "2027-01-15"
    target: is-g06.u1.l1
    hash: "9f2c…64 characters…"
    statement: "I compared every restatement with Qur'an 49:6 and 49:12 and found them faithful."
```

- `target` is the record's id, or `release` for a role that approves the whole edition.
- `hash` is the fingerprint of the record at the moment you reviewed it. It ties your name to
  that exact text.
- `statement` says what you checked, in your own words. An entry without a name, a date and a
  statement does not count.

## Steps

1. Build and open the preview: `npm run build` then `npm run serve`. Read the record as a learner
   would see it, with every folded part opened. For lessons, also read
   `docs/facts-to-verify.md`: it lists every statement that is not word for word from a cited
   source.
2. If something must change, say so (see Corrections on the site, or tell the editor). Do not
   approve "with changes": approve the text after it is changed.
3. When the record is right, print its fingerprint:

   ```bash
   node tools/review-hashes.mjs is-g06.u1.l1
   ```

   With no id, the tool lists every record and says which approvals are missing. For an edition
   role, use the line that starts `release`.
4. Add your entry to `reviews/approvals.yaml` yourself, or dictate it to the editor and read the
   result. Set the record's own `review.status` to `approved` and `review.human_review` to the
   reviewers' names in the same change.
5. Run `npm run check`, then `npm run build:release`. The build lists what is still missing, or
   builds the release.

## What reopens a review

- Any change to an approved record changes its fingerprint. The gate closes again and names the
  record. Review the change and add a new entry with the new fingerprint.
- An edition approval covers the fingerprints of every record together. Any change anywhere
  needs the four edition approvals again. This is deliberate: the people responsible for
  safeguarding, accessibility, privacy and publication see the final edition, not an earlier one.
- A menu dictionary with no `language-reviewer` approval is still shown, with a note in that
  language that a native speaker has not checked it. Set `interface_languages.unreviewed` to
  `withhold` in `reviews/policy.yaml` to leave unreviewed languages out instead.

## What also blocks a release

- A record whose `review.status` is not `approved`.
- A picture whose status is not `original` and which a page uses.
- A podcast episode without an approved recording. A script is not an episode.
- An `open_question` in `sources/hadith.yaml` or `sources/register.yaml`. Answer the question in
  the register and remove the field.

## Rules for assistants and scripts

An AI assistant or a script never adds, edits or copies an approval, never changes
`review.status` to `approved`, and never removes an `open_question` to make a build pass. The
automated tests reach a release build only inside a temporary copy of the school with approvals
that say "Fixture approval used only by the automated tests".
