# Granada walkthrough films

Two narrated films of **Granada** (`gaming/games/granada/`): one in Arabic and one in English. In the game it is 1475, and the player is steward of a valley near Granada for one year. The founder asked for them on 30 November 2026:

- about an hour in each language;
- a young man of about eighteen as narrator: General American English, and fusha (Modern Standard Arabic) spoken by an Egyptian;
- recorded once the game is final.

The pipeline is modelled on `../hudhud-walkthrough/`, and uses the voices and recorder of `../place-walkthrough/`.

**Update, 3 December 2026:** a short English film was made with `SHORT=1` (`scratch/run-short.sh`): 29 of the 72 lines (`script/en-short.json`, none marked for re-reading), waits of at most 2.5 s, a faster camera that keeps moving under the voice, and no hour-long fill; about six minutes, written to `~/Movies/islam-museum/game-walkthroughs/granada/2026-12-03-short/`. The state below is from 30 November.

**State on 30 November 2026:**

- The pipeline is built, and a short English dry run is done.
- The final films are **not recorded**. They wait for the game to be final: another agent is still building the palace's finish and the bathhouse.

## What each set will contain

The finished files go to `~/Movies/islam-museum/game-walkthroughs/granada/<ar|en>/`, never into git:

- **16:9 film** (1920×1080), about 60 minutes: the whole year, showing the page as a player sees it;
- **9:16 cut** (1080×1920), 2–3 minutes: highlights of the valley, with captions burned in;
- an `.srt` for each film;
- a thumbnail;
- `description.txt`.

## The scenes (`scripts/scenes.ts`, `PLAN`)

| # | Scene | What is shown | Plan |
| --- | --- | --- | --- |
| 1 | opening | the opening card, the brief, "a game, not a history" | 2:00 |
| 2 | setup | picture quality and difficulty, Begin | 1:30 |
| 3 | plan | the plan view, channels, the Overview tasks | 2:30 |
| 4 | valley | the 3D valley: the whole of it, the Sierra, the village, the hill | 3:30 |
| 5 | river | the river, the pool, the branches, water today | 3:00 |
| 6 | shortwater | "When water is short" | 2:00 |
| 7 | fields | field cards with their painted pictures | 3:00 |
| 8 | seasons | days passing at the faster pace, spring to autumn | 3:00 |
| 9 | harvest | a ripe field brought in, spoiling | 2:30 |
| 10 | store | the store and the food (Ledger) | 2:00 |
| 11 | economy | the village market, prices, food to spare | 3:00 |
| 12 | chain | "From the grove to the port", the painted steps, the press | 3:30 |
| 13 | port | the port of Málaga, carts, contract, on the road | 3:00 |
| 14 | catalogue | Construction: housing, agriculture, infrastructure, gardens, castle | 2:30 |
| 15 | placing | placing a house on its ground | 2:30 |
| 16 | people | people at work, the street, the flocks | 2:30 |
| 17 | mosque | the mosque, the townspeople in rows at prayer | 2:30 |
| 18 | palace | the palace on the hill | 2:00 |
| 19 | bath | the bathhouse | 2:00 |
| 20 | dusk | the clock: dawn, day, dusk with the night lights, night, dawn | 3:30 |
| 21 | photo | Photo Mode | 3:00 |
| 22 | region | the region map, the ports | 2:30 |
| 23 | end | the end of winter, the year won | 2:00 |
| | | **with the 8 s end card** | **59:38** |

Each scene is filled out to its planned length. When its actions are done, the camera drifts slowly over the valley until the time is used. The narration is 72 lines in each language, about 10 minutes of speech: a sixth of the film. The rest is the game itself and the music.

## Rules the films keep

- **Narration** is in the museum's voice: a warm, precise, neutral docent who describes what is on screen, in the game's own names for things (`gaming/games/granada/i18n/<lang>.json`). Every fact must be on screen or in the game's own strings when it is said.
- **A game, not a history.** The narration says once that it is a game and not a history, as the opening card does. It is said again on the end card and in the description.
- **No honorific is typed, and no Qur'an text appears.** The Arabic has no parentheses.
- **Lines marked `"check": "final game"`** in `script/*.json` speak of parts still being built: the castle group, the palace, the bathhouse, the prayer rows, the street, the flocks and the next year. Each must be re-read against the final game, and its stills checked, before recording.
- **The voices are synthetic.** The end card and the description say so. No real person's voice is used, cloned or imitated.
- **Recorded on this machine only.** The recorder refuses any host but the local games host. Nothing is uploaded or deployed.

## How it is made

```bash
# 1. A private release with the models, served on 4371 (the build refuses an --out outside gaming/dist)
(cd gaming && npm run build:release -- --models-base ../media/models/ --out dist/granada-film)
(cd gaming && npx tsx --tsconfig tsconfig.json tools/local-host.ts dist/granada-film 4371)     # leave running; Ctrl-C after
cd marketing/granada-walkthrough
# 2. Stills and page text at every beat, to check the lines against
npx tsx scripts/film.ts en --dry
# 3. Voice
$KOKORO_PY scripts/voice_en.py           # Kokoro, am_fenrir
$SILMA_PY  scripts/voice_ar.py           # SILMA: see "Voices" for the male reference still to be chosen
uv run --no-project --with mlx-whisper python scripts/voice_pick.py ar   # keeps the best Arabic take; checks English
# 4. Film (about an hour of film; each frame is stepped and captured, so it takes several hours)
npx tsx scripts/film.ts en
# 5. Compose and describe
node scripts/compose.mjs en
node scripts/describe.mjs en
```

- `KOKORO_PY` is a Python with `kokoro-onnx` and `soundfile`, such as the `.venv-kokoro` of the game-walkthrough films.
- `SILMA_PY` is the place-walkthrough's `.venv-voice`. The model files are in `~/.cache/hyperframes/tts/` and `~/.cache/huggingface/`.
- `SCENES=a,b` films only those scenes. `FILL=0` skips the drift that fills each scene to its plan (both are for trials).
- `OUT=<dir>` sends the renders elsewhere.

### Recorder

`scripts/film.ts` uses the frame-exact recorder of `../place-walkthrough/scripts/rec.mjs`. The page's clock is stepped one frame at a time, and a screenshot is taken after each, so the game's days and its dusk run at film speed.

Granada draws its valley with WebGPU, which headless Chrome does not offer. The recorder therefore opens a windowed Chrome, as `gaming/tools/granada-*.ts` do, and builds the `Rec` around it. Don't use the machine while it films.

## Voices

- **English: Kokoro v1.0 `am_fenrir`** (Apache-2.0), at the model's pace, with no pitch shift.
  - **How it was chosen:** `scripts/voice_audition.py` rendered one line with five American male voices, measured each, and Whisper transcribed them. All five were heard word for word.

    | Voice | Median pitch | Pitch spread | Pace |
    | --- | --- | --- | --- |
    | am_fenrir | 138 Hz | 94 Hz | 185 wpm |
    | am_liam | 122 Hz | 70 Hz | 202 wpm |
    | am_michael | 115 Hz | 52 Hz | 166 wpm |
    | am_puck | 111 Hz | 73 Hz | 182 wpm |
    | am_echo | 107 Hz | 52 Hz | 188 wpm |

  - **Why fenrir:** Kokoro grades fenrir, michael and puck as its best male voices. Of those three, fenrir has the highest median pitch and the liveliest range, which is the closest to a young man. The runner-up is `am_puck` (`VOICE=am_puck`).
  - **Not yet heard by a person.** The agent that chose it cannot listen; someone should listen to `scratch/audition/` once.
- **Arabic: no young male voice is available on this machine yet.**
  - SILMA TTS v1 (Apache-2.0 weights, MIT code) is installed. It speaks in the voice of a reference recording. Its only bundled reference measures about 200 Hz median pitch, a voice in the female range, and it is the voice of the Hudhud and place films.
  - `scripts/voice_ar.py` is ready for a male reference (`REF`, `REF_TEXT`).
  - The options, for the founder to choose from:
    1. a male reference recording with an open licence, whose speaker consented to synthesis (for example a CC0 clip from Mozilla Common Voice Arabic). This must not be a known person's voice.
    2. a local male Arabic TTS whose licence allows this use. MMS-TTS Arabic is CC BY-NC 4.0 (non-commercial only); XTTS-v2 is under the Coqui Public Model License (non-commercial). Neither is clearly open, so neither was downloaded.
    3. the outside-voice route used for Hudhud. `script/ar.json` is exported, and the founder's assistant records it with a paid service on the museum's own account. `compose.mjs` takes the files with `VOICE_DIR`.
  - An Egyptian accent in fusha cannot be chosen in any of the local models. It depends on the speaker of the reference or on the outside voice.

## Dry run, 30 November 2026

- **Recorded:** about two minutes in English (`SCENES=opening,setup,economy,dusk FILL=0`), covering:
  - the opening card and its choices;
  - the Economy panel, with the "From the grove to the port" chain;
  - the clock from dawn through dusk with the night lights, to night and dawn again.
- **Composed** with `OUT=~/Movies/islam-museum/game-walkthroughs/granada/dry-run/`.
- **Stills** were extracted from the clip to check the timing and the art.
