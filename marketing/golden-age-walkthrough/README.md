# Golden Age walkthrough films

Two short narrated films of **The Golden Age** (`gaming/games/golden-age/`), chapter 1, The Failing Canal: one in English and one in Arabic, about five minutes each. The pipeline is modelled on `../granada-walkthrough/` and uses the recorder of `../place-walkthrough/`.

**State on 3 December 2026:** both films are recorded and composed (the English one by the local Kokoro voice, the Arabic one by an outside voice on the museum's ElevenLabs account, recorded by the founder's assistant from `voice/ar-eleven/script.jsonl`). The finished files are in `~/Movies/islam-museum/game-walkthroughs/golden-age/`, never in git. The local Arabic voice (SILMA) was judged not good enough and is not used.

## What the film shows

The page is played with real clicks, from the opening card to the end of the chapter (`scripts/scenes.ts`): the chapter card and the museum's records behind it, the district and its camera controls, the Plan, digging the canal, building a farm, a market, a school and a house, upgrading a house, the season's Ledger and the Research tab, then the seasons passing to the end of the chapter.

The moves are chosen by the game's own rules (`rules.ts`: `preview` and `step`), so a move the game would refuse is never made. The film keeps a copy of the game in step with the page (same chapter, same seed 7). The seasons that pass at the end are played by the scripted "balanced" player of the simulation lab, given without a click.

## Rules the film keeps

- The narration describes what is on the screen, in the game's own words (`gaming/games/golden-age/i18n/<lang>.json`), and says twice that it is a game, not a history.
- The voices are synthetic and the end card says so. No real person's voice is used, cloned or imitated.
- Recorded on this machine only, from the local games host. Nothing is uploaded or deployed.

## How it is made

```bash
# 1. A private release with the models, served locally (the district models come from the games-media draft or the live media host)
(cd gaming && npm run build:release -- --models-base ../media/models/ --out dist/ga-film)
(cd gaming && npx tsx --tsconfig tsconfig.json tools/local-host.ts dist/ga-film 4381)     # leave running
cd marketing/golden-age-walkthrough
# 2. Stills and the page's text at every beat, to check the lines against
TSX_TSCONFIG_PATH=../../gaming/tsconfig.json npx tsx scripts/film.ts en --dry
# 3. Voice: English by Kokoro, Arabic by Muse's files (convert voice/ar-eleven/audio/*.mp3 to voice/ar/<line id>.wav through map.json)
$KOKORO_PY scripts/voice_en.py
uv run --no-project --with mlx-whisper python scripts/check_eleven.py       # hears Muse's files against their text
# 4. Film, compose and describe (a window of Chrome is driven: keep the machine free; about 15 minutes each)
TSX_TSCONFIG_PATH=../../gaming/tsconfig.json npx tsx scripts/film.ts en
OUT=~/Movies/islam-museum/game-walkthroughs/golden-age/ node scripts/compose.mjs en wide && node scripts/describe.mjs en
```

`scratch/run-films.sh` and `scratch/run-ar.sh` run the whole sequence. `scripts/voice_ar.py` and `scripts/voice_pick.py` are the local Arabic voice's scripts, kept for reference only.
