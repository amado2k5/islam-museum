### Fixed

- **The storage clean-up leaves the sister museums alone.** The older clean-up tool, which only a person can start,
  now keeps everything that belongs to Ask islam.museum and to the museums of Egypt, Morocco, Turkey, Iraq, Syria,
  Indonesia, Pakistan, Yemen, Sudan and Algeria. They share the storage with this museum, and the tool would have
  treated their files as leftovers once they were 30 days old.
- **The clean-up stops at a folder that it does not know.** It names the folder and deletes nothing, so a museum that
  is added later and forgotten here loses no file.

### Tests

- The test of the clean-up has old files of all these folders in its storage and fails if the tool tries to delete one.
  Two more tests check that an unknown folder stops the tool, in a dry run too.
