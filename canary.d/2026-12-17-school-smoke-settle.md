### Fixed
- A school deploy could be reported as failed although the new release was live: the check after it asked the
  host a few seconds after the new Worker was deployed, while the one before still answered. The check now asks
  again for up to two minutes before it fails.

### Tests
- A test holds that the check passes once the new Worker answers.
