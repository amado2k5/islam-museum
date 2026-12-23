### Added

- **Egyptology library (harvest register).** The register now lists 2,175 books on the history of ancient Egypt that are
  free to download and use: 2,107 Internet Archive scans published in 1930 or earlier (English, French, German, Latin, Italian
  and others), the early Arabic Egyptology of Ahmad Kamal and his contemporaries, and 68 Project Gutenberg texts. They
  are being downloaded to the harvest drive and read with Apple Vision OCR; each entry records its source, its licence
  basis and how far it has got. Selim Hassan's 1940s *Encyclopaedia of Ancient Egypt* is left out because it is still in
  copyright. Nothing from the books is in git.
- **OCR tool: a language option.** `scripts/harvest/library/ocr_book.py --lang` sets Apple Vision's languages (default
  Arabic, as before), so French and German books keep their accents.
