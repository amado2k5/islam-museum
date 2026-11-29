# Hudhud walkthrough films

Two sets of films of **Hudhud: The Atlas of Wonders** (`gaming/games/hudhud/`), one in Arabic and one in English. The founder asked for them on 28 November 2026: cover everything, explain it clearly, pause sometimes, and narrate as a girl of about ten, in formal Arabic for one set and in English for the other.

Each set plays the whole journey, filmed from a local release built with its painted media:
- the opening story;
- choosing the explorer;
- the Atlas;
- all thirteen rooms, each puzzle solved on screen and each room left by flying the bird through its lit door;
- the end.

The finished files go to `~/Movies/islam-museum/game-walkthroughs/hudhud/<ar|en>/`, never into git. Each set has:

- **16:9 film** (1920×1080): the whole journey, showing the page as a player sees it.
- **9:16 cut** (1080×1920): highlights, under three minutes, cropped to the stage, with captions burned in.
- an `.srt` for each film;
- a thumbnail;
- `description.txt`.

## Rules the films keep

- **The voice is synthetic and the player is a character.** Every end card and description says "Narration: AI-generated voice; a dramatised play-through." The Arabic set says it in Arabic as well. No real person's voice is used, cloned or imitated.
- **Only what the game shows is said.** Every line was written from the screen at the point where it is said (the stills of a dry run, `footage/<lang>/beats/`). The game's own words are used for names, the objective of each room and the record sentence of Ibn Battuta's stage.
- **The Arabic** is Modern Standard Arabic, fully vowelled for the voice. No honorific is typed and no Qur'an text appears. The captions contain no parenthesis.
- **Hudhud is a prototype**, and the films and descriptions say so: 13 of its 50 pages are built.
- **The scholars are seen from the front.** The founder's brief of 28 November 2026 said the scholars are only ever seen from behind. In the build filmed (`main` at `a223c6d5e9f`), several are seen from the front, among them Ibn al-Haytham, al-Jazari and al-Kindi. The descriptions therefore make no claim either way.
- **Recorded on this machine only.** The recorder refuses any host but the local games host. Nothing is uploaded, posted or deployed.

## How it is made

```bash
npm --prefix gaming run build:release:media     # needs gaming/media/models/hudhud (checked against art/manifest.json) and gaming/media/music
(cd gaming && npx tsx --tsconfig tsconfig.json tools/local-host.ts dist/release 4345)   # leave running
cd marketing/hudhud-walkthrough
npx tsx scripts/film.ts en --dry                 # stills and page text at every beat, to write the lines from
../game-walkthrough/.venv-kokoro/bin/python scripts/voice_en.py
$SILMA_PY scripts/voice_ar.py                     # SILMA environment, as in ../arabiyya-walkthrough
python3 scripts/voice_pick.py ar                  # Whisper picks the best Arabic take; checks English
npx tsx scripts/film.ts en                        # plays and films the journey, timed to the voice (about 1.5 h)
node scripts/compose.mjs en                       # both shapes, .srt, thumbnail
node scripts/describe.mjs en
node scripts/export_jsonl.mjs en                  # the script for an outside voice (ElevenLabs), with map.json
```

- **`scripts/rooms.ts`:** the play, ported from `gaming/tools/hudhud-play.ts`. It reads every talk line by line, answers with the game's own choices, and solves every puzzle with the game's own solvers, through the room's hook, as the list under the picture does. It includes the wrong tries that the play tool makes, so that a slip, a failed reading or a wrong shelf is also shown. Each room ends at its door. The named **beats** are where a line may be said.
- **`scripts/film.ts`:** drives the play on the place-walkthrough's frame-exact recorder (`../place-walkthrough/scripts/rec.mjs`, now opened with `channel: "chrome", asBrowser`, because the game's device check refuses a headless browser).
  - At a beat with a line, the play waits while she speaks.
  - A beat without a line passes in silence, so the game, its dialogue boxes and the music carry the stretch between.
- **`scripts/compose.mjs`:**
  - **The sound:** her voice at its cues, over the six tracks of the museum's game soundtrack, from "The First Light" and looped. The music is ducked while she speaks and heard clearly in the pauses.
  - **The 9:16 cut:** stretches of play around 21 chosen lines.
  - With `VOICE_DIR` set, it uses the outside voice's files in place of the local voice.

## Voices

Both voices were judged by measurement and by Whisper transcription, not by ear; the agent that made the films cannot listen.

- **English:** Kokoro (Apache-2.0), the same blend as the daily-game films (`af_heart` 60%, `af_bella` 40%), lifted 4 semitones by resampling. Median pitch goes from about 200 to 255 Hz. Kokoro has no child voice; this is the youngest natural sound it gives.
- **Arabic:** SILMA TTS v1 (Apache-2.0 weights, MIT code), speaking from the fully vowelled text in the voice of its bundled formal-Arabic reference recording.
  - **The lift:** the reference was raised 5 semitones and the output 2 more. Median pitch goes from about 214 Hz (the model's own voice) to about 280 Hz.
  - **Takes:** three seeds per sentence; Whisper keeps the best.
  - **Trials:** references raised 0, 3, 4 and 5 semitones gave outputs of 214, 237, 238 and 247 Hz, and Whisper heard every one correctly.
- **The lift moves pitch and formants together (plain resampling).** This is the "chipmunk" method that the second brief warned against. Whether either voice sounds like a child or only like a young woman has not been judged by a person.
- **The voices of the finished films** are the ElevenLabs recordings of the same lines. The founder's assistant (Muse) made them on the museum's account from `~/Movies/islam-museum/game-walkthroughs/hudhud/voice/<lang>/script.jsonl`, and they came back as `voice/<lang>/audio/<id>.mp3`. Each file was checked: it exists, it is not silent, and its length is in line with the local take. Whisper's hearing was compared with the script, and none was cut off or looping. The files were converted into `voice/<lang>/`, and the journey was filmed again, timed to them. Which ElevenLabs voices were chosen is Muse's record, not this one. The local-voice cuts are kept as drafts (`renders/<lang>-local-draft/`).

## The films of 28 November 2026

| Set | 16:9 | 9:16 | Lines | Share of the film spoken |
| --- | --- | --- | --- | --- |
| English | 29:29 | 2:45 (21 highlights) | 59 | 12% (median silence between lines 13.5 s) |
| Arabic | 32:06 | 2:48 (15 highlights) | 59 | 21% (median silence between lines 13.6 s) |

Both with the ElevenLabs voices. Loudness about −20 LUFS integrated (the long quiet stretches pull it down), true peak −2 dBFS.

**Short of the request:**

- The voices are not real children's voices, and nobody has listened to them.
- No emotion control: the reactions come only from the wording.
- In the 16:9 film the page is shown whole, so the game's small text is small.
