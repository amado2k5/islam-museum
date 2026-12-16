# The podcast: from script to a released episode

**Status, 16 December 2026: a script exists; no episode exists.** `content/courses/is-g06/podcast.yaml` holds a
1,842-word script in seven chapters (about fourteen minutes; it was 1,720 words and twelve minutes before the
AI review of 16 December 2026), its transcript, credits and production rules. Its
`audio.status` is `not-recorded`. The podcast page shows the transcript and says the recording has not been
made. There is no feed: `podcasts/feed.xml` is written only into a release that has an approved recording.
Nothing has been uploaded anywhere.

## What the script still needs before anyone records it

1. A scholar's and a teacher's review of the script (it restates eight Qur'an passages and three reports in plain
   words). The AI pre-review's list is in `docs/reviews/ai-pre-review/unit-1-podcast-adults.md`, sections 2 and 4.
2. A pronunciation check of every entry in the script's pronunciation list by someone who speaks Arabic.

## Rules the recording must follow (they are in the record, and the build checks what it can)

- No machine voice recites the Qur'an, in Arabic or in imitation of recitation. The recitation of 49:6 is a
  licensed recording of a human reciter, or it is left out and the script's fallback line is read.
- No voice plays Prophet Muhammad, any prophet, a Companion or a scholar.
- The two speakers are adults under a written release, or a licensed synthetic voice **disclosed as such** in the
  credits and on the page. No real pupil is recorded or imitated.
- Music and sound: original or licensed, listed in the credits with the licence. None is required.

## Steps

1. Record or produce the audio as one MP3 (mono or stereo, 44.1 kHz, about 96 to 128 kbit/s; a fourteen-minute
   episode is roughly 10 to 14 MB).
2. Put the file at `school/media/is-g06-en-01.mp3`. Keep the signed releases and licences outside the
   repository; record in the credits who holds them.
3. In `podcast.yaml` fill in `audio`: `status: recorded`, `file`, `bytes`, `sha256`, `seconds`, `published`
   (a date), `performers`, and the real chapter start times. The build refuses a recording whose size or SHA-256 does
   not match the record, chapters out of time order or starting after the target length, and a script faster
   than 175 words a minute. It warns outside 90 to 150 words a minute (the script is at 132).
4. Listen to the whole episode against the transcript. Correct the transcript to what was actually said.
5. Reviewers approve the podcast record in `reviews/approvals.yaml` (`docs/reviews/how-to-approve.md`), and the
   founder sets `audio.status: approved`.
6. A release build then writes the player, the chapter list, `podcasts/feed.xml` and the episode's metadata.

## Not done, and not to be done by an agent

Uploading to YouTube, submitting the feed to a podcast directory, or publishing the episode anywhere. These are
the founder's actions, after a release.

## Tests

`test/podcast.stest.mjs` (10 tests) covers: no feed without an approved recording; a recording whose bytes or
checksum do not match is refused; the feed's enclosure, duration, transcript link and stable identifier; where
approvals are required, the release gate staying closed while the audio is `not-recorded` or only `recorded`;
and, in a course released on its AI review (`decisions.md` D20), an unrecorded episode released as its script,
with no player and no feed, on a page that says it has not been recorded. The tests use 8,192 stand-in
bytes labelled "Fixture voices (test only)". They are not audio and are never shipped.
