### Added
- The founder can fold the release notes himself, at any time, from the Actions tab: the workflow "Fold release notes" checks the notes waiting in `canary.d/`, moves them into `CANARY.md` with the same tool agents use, tests the result, and opens the pull request for him to merge. It never merges and publishes nothing. While the repository does not let workflows open pull requests, it still prepares the branch and gives a one-click link.

### Tests
- 4 new tests hold the fold workflow's shape: it is started by hand only, checks before it changes anything, tests before it pushes, commits only `CANARY.md` and the notes, and never merges, pushes to `main` or publishes.
