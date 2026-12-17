# canary.d: one release note per change

Every change to this repository carries a release note for readers. The note goes in **a new file in this
folder**, in the same commit as the change. Nobody else writes to your file, so it never conflicts with another
agent's work, on your machine or on GitHub. One step, the fold, moves the notes into `CANARY.md`.

The full rule is `docs/engineering/15-release-notes-and-versioning.md`.

## Write a note

Name the file `<YYYY-MM-DD>-<slug>.md`: today's date, then a slug that names your change in lower-case letters,
digits and hyphens (3 to 80 characters), for example `2026-12-16-school-hadith-8.md`. Put your lane or branch in
the slug so that two agents cannot pick the same name.

Write the body exactly as you would have written it in `CANARY.md`: a subhead for the kind, then one bullet for
each change, in words a reader understands (what changed and why it matters, never a bare commit message).

```markdown
### Added
- Islam Museum School has a second Grade 8 course: Hadith 8, with 32 lessons on parallel reports.

### Tests
- 12 new tests hold the wording rule of Hadith 8.
```

- The kinds are `Added`, `Changed`, `Fixed`, `Removed`, `Performance`, `Tests`, `Data`, `Breaking` and
  `Rolled back`.
- A bullet may run over several lines: indent the lines after the first.
- Nothing else may stand in the file: no title, no loose text, no version heading.

Or let the tool write the file:

```
npm run canary:new -- --slug school-hadith-8 --kind Added "Islam Museum School has a second Grade 8 course: ..."
```

## When the change bumps the version

Do not open a release block yourself. Say which step your change needs at the top of your note, and the fold
opens the block (once, for the highest step any waiting note asks for):

```markdown
---
bump: minor
---
### Added
- A new page: ...
```

`major` is a breaking change to the data model, the id scheme or the API; `minor` is a new feature, page, record
class or endpoint; `patch` is a fix or a correction that should have a version of its own. Leave the block out
when your entries simply join the current release.

## What happens to a note

- `npm run validate` checks every note in this folder (`npm run canary:check` runs that check alone). A note
  that cannot be read stops the validator and the site build.
- The changelog page shows the waiting notes in the newest release block from the first build after they land,
  folded or not.
- The fold (`npm run canary:fold`) moves the notes into `CANARY.md`, each entry under its subhead, deletes the
  folded files and, when a note asks for it, opens the new release block. It is run by one writer at a time, in a
  pull request of its own, before a release. Do not run it inside the pull request of another change. The founder
  can also start it from the Actions tab ("Fold release notes"), which opens that pull request for him.
- The landers and the scripts that used to write to `CANARY.md` write notes here since 16 December 2026 (the
  lander: one note per packet, `<date>-<packet id>-<8 hex digits>.md`). A change that still edits `CANARY.md`
  directly, from an older checkout, is still accepted by the checks; new work does not do it.

Never edit or rename a note that is already on `main`: to correct one, add a new note.
