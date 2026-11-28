# Game walkthrough films

One narrated film for each finished museum game (Kalima, Five Questions, The Thread of Time, The Lantern, The Lamp of the Ages), requested by the founder on 28 November 2026 for YouTube and the museum's social channels: the whole game played from its first screen to its end, with a young player thinking aloud as she plays it for the first time.

Each film comes in two shapes: 16:9 (1920×1080) and a 9:16 vertical cut (1080×1920) with English captions burned in. Each has an `.srt` for both shapes, a thumbnail and a `description.txt`. The finished files go to `~/Movies/islam-museum/game-walkthroughs/<game>/`, never into git.

## Rules the films keep

- **The voice is synthetic and the player is a character.** The end card of every film and its description say: "Narration: AI-generated voice; a dramatised first play-through." No real person is imitated or named as the player.
- **Only what the game shows is said.** Every fact she reads aloud is on screen at that moment (the scripts in `script/` were written from the game's own text on the day filmed). Her guesses and reactions are the character's.
- **Recorded on this machine only.** The recorder refuses any host but the local games host (founder rule, 28 November 2026). Nothing is uploaded, posted or deployed.
- **What the description claims** is read from the game and from `docs/gaming/evidence/<game>/release-2026-11-28.md`: free, no account, no ads, seven languages, made by AI agents, and for the Lamp, records not yet reviewed by a named historian and pictures drawn by code.

## How it is made

```bash
npm --prefix gaming run build:release
(cd gaming && npx tsx --tsconfig tsconfig.json tools/local-host.ts dist/release 4340)   # leave running
cd marketing/game-walkthrough
uv venv -p 3.11 .venv-kokoro && VIRTUAL_ENV=$PWD/.venv-kokoro uv pip install kokoro-onnx==0.6.1 soundfile
.venv-kokoro/bin/python scripts/voice.py kalima          # one .wav per line of script/kalima.json
python3 scripts/voice_check.py kalima                    # Whisper hears each line back (needs mlx-whisper)
node scripts/record.mjs kalima                           # plays and films the game, timed to the voice
node scripts/compose.mjs kalima                          # both shapes, captions, .srt, thumbnail
node scripts/describe.mjs kalima                         # description.txt
```

- **`script/<game>.json`**: the lines; `show` is the caption, `say` (when present) is the spelling the voice reads, for names and numbers. `date` is the daily puzzle filmed.
- **`scripts/films.mjs`**: what the player does during each line: real pointer moves and clicks on the game's own controls (the keyboard on screen, the answer buttons, the ▲ arrows, the time dial dragged with the pointer), at a human pace.
- **`scripts/record.mjs`** uses the place-walkthrough's frame-exact recorder (`../place-walkthrough/scripts/rec.mjs`): the page's clock is stepped one frame at a time and a screenshot taken after each, so the motion is smooth however slow the machine. The voice is the clock: each line starts when the play reaches it, and the next waits until it has been said.
- **`scripts/compose.mjs`** lays the recording into each shape with ffmpeg; the backgrounds, captions, end cards and thumbnail are HTML drawn by Chromium. The sound is the voice at its cues, with the museum's track "Fourteen Centuries" under it, ducked further while she speaks and rising over the end card.
- An old `espeakng-loader` path error ("Error processing file '/Users/runner/…/phontab'") comes from a pip install of `kokoro-onnx` 0.4.x under conda's Python. The uv environment above, with 0.6.1, does not have it.

## Voice

Kokoro (Apache-2.0), run on the founder's Mac. Nine of its English female voices were tried on the same lines (`af_heart`, `af_bella`, `af_sky`, `af_nicole`, `af_nova`, `af_jessica`, `af_aoede`, `af_kore`, `bf_lily`), as well as blends. The choice is a blend of `af_heart` (60%) and `af_bella` (40%), at 1.05× speed, lifted 1.3 semitones:

- `af_heart` and `af_bella` are the highest of the clear voices (median pitch about 200 Hz) with a wide pitch range on exclamations and questions; `af_kore`, `af_sky`, `af_nova` and `af_nicole` sit lower (154 to 166 Hz) and `af_nicole` and `af_nova` vary least; Whisper lost the punctuation of `af_jessica`'s interjections; `bf_lily` is British;
- the lift moves the median pitch from about 202 Hz to 216 Hz, into a younger range, without the chipmunk sound of a larger shift;
- Whisper hears the blend as accurately as either voice alone.

**The voices were judged by measurement and by Whisper transcription, not by ear**: the agent that made the films cannot listen. A person should listen to each film once before posting. Reactions come from the script (interjections, short sentences, pauses); Kokoro has no emotion or style control.

## The films of 28 November 2026

| Game | Puzzle filmed | What happens | Length |
| --- | --- | --- | --- |
| Kalima | 5 December 2026 (Hama) | Oman, then Sana, then Hama: found in 3 of 6 | 1:26 |
| Five Questions | 14 December 2026 | two wrong, three right: 3 of 5 | 1:55 |
| The Thread of Time | 14 December 2026 | the last two events swapped: 3 of 5 in place | 1:28 |
| The Lantern | 10 December 2026 (Merv) | four wrong letters, lit with three drops left | 1:18 |
| The Lamp of the Ages | (no daily puzzle) | all five missions, one wrong answer, two companions, the satchel | 3:23 |

The days were chosen for gentle subjects: the days nearer filming had modern sieges among their records, which a cheerful first play-through should not react to.

**Checked by the agent that made them, not by a person:** a contact sheet of every recording; frames of both shapes at intervals; Whisper's transcription of each finished film compared with the caption windows (every caption holds the words heard in it, apart from numbers and names spoken as several words); loudness about −14.5 LUFS integrated, true peak −1.2 dBFS or lower. Nobody has listened to them yet.

**Short of the request:** the voice has no emotion control, so surprise, laughter and frustration come only from the wording and pacing of the script; how convincing they sound has not been judged by ear. The 16:9 cut shows the game in a phone-shaped window beside the caption, because the games are a single narrow column.
