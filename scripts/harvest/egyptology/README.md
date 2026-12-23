# Egyptology harvest

Books on the history of ancient (pharaonic) Egypt that are free to download and use: published in 1930 or earlier
(public domain in the United States), or transcribed by Project Gutenberg. Started 23 December 2026. The books, their
page images and their OCR text stay on the harvest drive and never enter git; only the register entries do
(`docs/library/harvest-register.yaml`, segment `books:egyptology`).

## Where the books came from

- **Internet Archive.** Searches of the `texts` collection for books dated 1600–1930 with Egyptology subjects (Egypt
  antiquities, history, religion, civilization, kings and rulers; hieroglyphics; the Egyptian language and literature;
  mythology; the Book of the Dead; pyramids; mummies), in English, French, German and other languages. A book was kept
  when its title or subjects name Egypt; when several scans of one volume exist, the most downloaded one is fetched
  and the others are listed in the entry's `notes`. Items without a PDF, dark items and lending-only items are skipped.
- **Early Egyptology in Arabic.** Ahmad Kamal (1851–1923), the first Egyptian Egyptologist: *al-ʿIqd al-thamīn* (1883),
  *al-Farāʾid al-bahiyya* (1886, hieroglyphic grammar), *Bughyat al-ṭālibīn* (1892, 1895), *Tarwīḥ al-nafs fī madīnat
  al-shams* (1896) and his 1903 guide to the Egyptian Museum; with Shukri Sadiq (1909), the 1926 book on medicine and
  embalming, and Selim Hassan's 1923 translation of Steindorff. Selim Hassan's own *Encyclopaedia of Ancient Egypt*
  (1940s) is **not** included: he died in 1961, so it is still protected in Egypt and, through the 1996 restoration of
  foreign copyrights, in the United States.
- **Project Gutenberg.** Non-fiction whose subjects are ancient Egypt (fiction and drama left out), as plain text.

Each register entry states its licence basis: the year of publication, and the author's death year where the catalogue
gives it (an author who died after 1955 is still protected in countries where the term is life plus 70 years; the
entry says so).

## Running it

Every script reads `HARVEST` (the harvest root) and keeps its state in `$HARVEST/work/egyptology/`:

| script | does |
|---|---|
| `manifest_build.py` | turns the search results (in `SEARCH_DIR`) into `manifest.jsonl`: one line per PDF, highest priority first |
| `download.py` | fetches the manifest four at a time into `raw/library/egyptology/<item>/`, checks size and sha1 against the Internet Archive, opens each PDF, records `downloaded.jsonl` |
| `gutenberg.py` | fetches the Gutenberg texts one at a time into `raw/library/egyptology/gutenberg-<n>/` |
| `ocr_queue.py` | runs `../library/ocr_book.py` (Apple Vision) on every downloaded book, four at a time, with the book's languages (`--lang`), into `books/egyptology/<item>/<file>/` |
| `register.py` | rewrites the `books:egyptology` segment of the register from those records |

All of them resume where they stopped. Run `register.py` again whenever the harvest has moved on, then
`npm run check:harvest-register`.
