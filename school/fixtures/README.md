# Test fixtures

Anything in this folder is **fictional and unpublished**. A course placed here (a folder with a `course.yaml`
whose `status` is `fixture`) is loaded only by `node src/build.mjs --target fixture` and
`node tools/check.mjs --fixtures`. A preview or a release never reads this folder, and the release packer
refuses a build that was made with the fixture target.

No fixture course is kept here. `test/fixture.stest.mjs` makes one in a temporary folder each time it runs,
from the finished Unit 1 with every identifier renamed, as a second course in another grade and subject
(Grade 4, Qur'an). It proves that the school can hold more than one course, grade and subject without a
change to its addresses or its records, and that such a course cannot leak into a public build.

Future real courses do not start here. They are reserved in `planning/courses.yaml`, written under
`content/courses/<id>/`, and listed in `content/catalog.yaml` only when they are ready to be built.
