### Fixed
- The school's release build failed when a picture's name hash happened to be ten digits with no letter: the
  host would not keep such a file for a year. The build now adds characters until the hash holds a letter.

### Tests
- A test holds that every hashed file name the build can make is one the host recognises.
