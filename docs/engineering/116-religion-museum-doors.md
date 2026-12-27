# 116 · The doors to the museums of religions

Four sister museums, each a site of its own at `https://<slug>.islam.museum/`: Buddhism, Christianity, Hinduism, Judaism.
islam.museum only links to them. The founder asked on 27 December 2026 for one banner with "four buttons on one line", each with
the name of a religion, and for the links in the header and the footer, like Egypt's.

| What | File |
|---|---|
| The museums, their order and their switches | `site/src/lib/faiths.ts` |
| The banner and its drawing | `site/src/components/FaithsFront.astro` |
| Its style | `site/src/components/faiths-front.css` |
| The texts | `faiths_front` and `nav.faiths` in the seven `i18n/<lang>.yaml` |
| The places | one line each in `Landing.astro`, `BaseLayout.astro` and `SiteFooter.astro` |
| The test | `scripts/faiths-front.test.ts` |

- **Order:** the alphabet of the English names, the same in every language, so that none is placed before another.
- **One look:** the four buttons have one size and one colour. The drawing is four equal leaves of text. No sign of a
  religion, no figure, no word of comparison or praise.
- **On a phone** the buttons stand two and two: four names do not fit one line at a size that can be read and touched.
- **The last sentence of the text** says that the museums are new and that most is not there yet. Take it out, in all
  seven languages, when it stops being true.
- **To close a door**, set `live` to `false` on its line. With all four off no page holds anything of them.
