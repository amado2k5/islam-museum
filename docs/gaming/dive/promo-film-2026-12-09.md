# DIVE: the promotional film of 9 December 2026

A film of about a minute and a half that invites people to DIVE, in two versions, English and Arabic. The founder asked for it on 9 December 2026: a warm, welcoming, excited woman's voice; the court, the reef, the sky; an ending above the water with the words "the sky is the limit"; good enough to be shared widely. He uploads it himself (YouTube first, then other platforms). This note says how it was made, where every claim in it comes from, and what was not checked. It follows the rule "Truth in every public claim" of `AGENTS.md`.

**Not published yet, and not to be published before DIVE is.** The film says "at islam.museum" and "right in your browser". On the day it was made DIVE was a prototype that is not deployed (`ROBOTS = "disallow"`, the landing banner switched off). The film is for the day the founder puts DIVE on the web; until then its invitation leads nowhere.

## What it is

- 92.5 seconds, 3840 by 2160, 60 frames a second, with sound. The 4K masters are H.264 at about 100 Mbit/s (about 1.2 GB each) with AAC sound at 320 kbit/s; each has a 1080p copy of about 380 MB and a small copy for looking at. One picture cut serves both languages; only the shot at the astrolabe differs (the page's own interface and record card, in English or in Arabic), and the writing over the picture.
- Thirteen shots, in this order: the court's arcade with the green turtle gliding in over it; over the waves and down through the surface; down the fore-reef; under the arch of reef rock; the court first seen from the gap; the hoard; the arcade's capitals; the tiled wall; the astrolabe, opening as the camera comes, with its record card; once round from the middle of the court; the turtle from close by; the court from above; up through the surface to the sky, where the closing card stands.
- The finished films, their 1080p copies, small copies, the captions as `.srt` files and two pictures for the thumbnail are outside Git, by the repository's rule on media. Where they were written is in the hand-over message of the session that made them; the tools below make them again.

## How it was made

1. **The picture is DIVE's own page, and nothing else.** `tools/film.ts` opens the page in Chrome (WebGPU), flies the camera along the written paths of `tools/film-shots.ts`, and keeps what the page draws, one frame at a time: the sea is stepped by a sixtieth of a second, the reef and the floor in reach are made in full, the frame is drawn, and only then is it kept. A 1920 by 1080 page at two device pixels to each, at the page's `ultra` setting, is a true 3840 by 2160 picture (measured: a frame differs from its own half-size copy blown up again by about 3 levels in 255 on average, which an enlargement would not). Nothing is done to the picture afterwards: no grade, no sharpening, no change of speed.
2. **This is not how fast the page runs for a visitor.** Each 4K frame took about 0.4 seconds to draw and keep on an Apple M4 Max. The film shows what the page draws at its highest setting, not the pace at which a visitor's computer draws it. The closing card says so: "frame by frame at its highest setting".
3. **The camera goes where no diver's body could, at times.** The paths are a film camera's: faster than a swimmer in places (the test holds them under 7 metres a second), and through the surface in two shots. A visitor swims at a diver's pace.
4. **Each shot has its own hour of the sea**, chosen for where the green turtle of the place is on its round (`film.ts --when turtle` lists it). Its glide down over the arcade in the first shot is the page's own animal on its own round; it was not placed. The two shots that show the turtle are each filmed on a page newly opened: after a shot at a far hour of the sea the turtle is a long swim from where its round has it, and the first 4K take of the close shot had no turtle in it for that reason and was filmed again. Where the fish stand in the other shots depends on what the page drew before each, so a film made again has them elsewhere; the shots of this film were filmed in three runs of the tool, not one.
5. **The one shot with the interface** is the astrolabe: the bar at the top ("DIVE · Prototype"), and the record cards as the page shows them, first the court's own ("This court is DIVE's own, built by rule in the manner of the palaces of Nasrid Granada. It copies no standing building.") and then the astrolabe's.
6. **The writing over the picture** (`tools/film-overlay.ts`, from `tools/film-cut.json`): captions of the narration a few words at a time, the film's name, two small labels and the closing card, in the museum's own type (Source Serif 4, Inter, Amiri, Noto Naskh Arabic) and colours, with the museum's mark. The first join set the labels, the early-preview note and the credits too small to read on a small screen; they were enlarged and both films joined again.
7. **The sound** (`tools/film-cut.py`): the narration cut into its lines and set where the cut says; the museum's own track "Fourteen Centuries" under it, drawn down while she speaks (the excerpt begins 55 seconds into the track, so that its loudest bars fall as the camera breaks the surface and its last bar ends just after the narration does; the closing card then stands in quiet); and the sound of DIVE's own page, taken from the five-minute recording of 9 December, wherever the camera is under water.

## The voice

- **AI-narrated, and the film says so** on its closing card. Both voices were generated on the museum's ElevenLabs account (model "Eleven v4", through the web page; no API key was made): the English with the library voice "Carolina - Friendly & confident" (described there as a friendly and confident female voice with a soft Latin American Spanish accent), the Arabic with the account's own designed voice "Poised Egyptian Presenter". 1,747 of the plan's 10,000 monthly credits were used; nothing was bought.
- **The founder asked for a voice "similar to" a named character of a video game, in a warm and welcoming way.** No person's or character's voice was copied or imitated: the English voice is a stock library voice chosen for the qualities he described (a young Latin American woman speaking English, warm, curious, excited).
- **The account is on ElevenLabs' free plan, which gives no commercial licence and asks for attribution.** The films credit ElevenLabs. Whether that plan's terms cover these films as the founder means to use them is his to judge; taking a paid plan and generating the two narrations again (the texts are in `film-cut.json`, the voices are named above) removes the question.
- **Checked by transcription, not by ear.** Each narration was transcribed by Whisper as recorded and again in the finished mix: every sentence is there, in order. An agent cannot hear: the tone, the accent, the Arabic vowelling as spoken and the balance of voice and music were not judged by a person.

## Every claim and where it is from

| In the film | Where it is from |
| --- | --- |
| "what the palaces of al-Andalus felt like... in person?" | A question, over the court. The court is in the manner of the Nasrid palaces of Granada (next row); the film does not say it is one of them. |
| "a court, built in the manner of the Alhambra's palaces"; the label "A court of DIVE's own · in the manner of the Nasrid palaces of Granada" | `docs/gaming/dive/README.md` section 4 and the court's own record card in the page: DIVE's own, built by rule in the manner of the palaces of Nasrid Granada, copying no standing building, after Owen Jones's drawings of the Alhambra. |
| "This is DIVE, at islam.museum: an immersive world beneath the sea, right in your browser" | What DIVE is (README section 1). True of a recent desktop browser with WebGPU, as the closing card says; true "at islam.museum" only once it is deployed (see the top of this note). |
| "An astrolabe, modeled on one made in the year 1291" (Arabic: "690 of the Hijra") | The astrolabe's record card in the page: DIVE's reconstruction, enlarged to a metre across, of the astrolabe made in 690 AH (1291) by the Rasulid prince ʿUmar ibn Yusuf, Metropolitan Museum of Art 91.1.535a–h. |
| "opens right before your eyes" | `src/view/court/astrolabe.ts`: it opens into its parts as the diver comes within 6.5 metres, wholly by 2.6. Seen in the shot. |
| "and leads you to its record in the museum" | The card's link "Read this record in the museum", seen in the shot. |
| "And you are free. Look anywhere. Swim anywhere. All 360 degrees." | A visitor turns the whole way round and swims where the sea is open (README, the controls card). The shot turns once round. |
| "We believe it's the first of its kind." | **A belief, said as one, and not verified.** No search was made for other browser-native underwater museums. The ledger of public claims (`docs/audit/public-claims-audit-2026-11-15.md`, row R18) holds that an unverifiable superlative is not stated as fact; the founder's wording "a first of a kind" is kept as the museum's belief. |
| "it's only the first dive. More places are on the way." | A plan, said as one: the other six sectors' landmarks are first blockouts (README section 8). None is shown or named. |
| "the sky is the limit"; "every time you visit islam.museum, you'll find something you didn't expect" | The founder's own words for the close: an invitation, not a count. |
| "Filmed inside DIVE · in a web browser"; "frame by frame at its highest setting" | "How it was made" above. |
| "An early preview: parts are unfinished · it needs a recent desktop browser with WebGPU, such as Chrome or Edge" | The landing banner's own note (`i18n/en.yaml`, `i18n/ar.yaml`, key `dive.note`). |
| "AI-narrated (voice by ElevenLabs)"; "Music: the museum's own Fourteen Centuries" | "The voice" above; the music as `marketing/place-walkthrough/README.md` records it. |
| The hoard of gold and jewels, in one shot | DIVE's invention (README section 4). The film says nothing of it. |

## What was measured

- Sound, by ffmpeg's EBU R128 meter: the English film −14.8 LUFS integrated with a true peak of −1.3 dBTP, the Arabic −14.2 LUFS and −1.5 dBTP. The narrations as recorded were −21.1 LUFS (English) and −17.7 LUFS (Arabic); each is brought to −17 before the mix. In the pauses between lines the music stands about 8 dB under the voice.
- Narration lines fall on these seconds of the film (English / Arabic), each over the same shot in both: the opening question 0.7 / 0.7; "Come. Dive in." 8.3 / 7.95, as the camera goes under at about 9.3; the name 13.3 / 13.2; the astrolabe 45.6 / 44.9; "the sky is the limit" 78.6 / 78.6, as the camera comes out at about 78.
- The tests of `games/dive/test/film.gtest.ts` hold the cut to the shot list, both languages to the same lines over the same shots, the captions to the order spoken, and the written claims to the wording above.

## What was not checked

- Nothing was heard by a person (see "The voice").
- The films were looked at as still frames taken through them, not watched in motion by a person; a stutter or a hard cut that only shows in motion would not have been seen.
- How the films look after each platform has compressed them.
- No vertical cut was made; the founder asked for the two films only.

## Making it again

From `gaming/`, with the page's compiled ocean in place (`npm run dive:compile`):

```bash
npx tsx --tsconfig tsconfig.json games/dive/tools/film.ts <shots dir> --fps 60 --crf 14
npx tsx --tsconfig tsconfig.json games/dive/tools/film.ts <shots dir> --only astrolabe --lang ar --fps 60 --crf 14
npx tsx --tsconfig tsconfig.json games/dive/tools/film-overlay.ts <work dir> --lang en
python3 games/dive/tools/film-cut.py sound en --voice <narration.mp3> --music <Fourteen Centuries.mp3> --sea <recording with DIVE's sound> --out <work dir>
python3 games/dive/tools/film-cut.py join en --shots <shots dir> --overlay <work dir>/overlay-en.mov --sound <work dir>/sound-en.wav --out <films dir>
```

and the same three last lines with `ar`. A changed narration needs its lines' seconds written again in `film-cut.json` (each line's `from`, `to` and captions are seconds of the recording).
