# Broken links on translated pages (scan of 13 December 2026)

Every Markdown page under `content/` was scanned for links that document translation damaged. Found: 3835 faults on 2743 pages; the list is `translated-link-faults.tsv`. Nothing on these pages was repaired by this scan.

By language: tr 3132, id 286, fr 204, es 162, ur 19, ar 19, en 13.
By fault: swallows-citation 1441, empty 1365, stretched 1029.

- `empty`: the link has no visible text (the site renders an invisible link).
- `swallows-citation`: a citation ended up inside the link text.
- `stretched`: the link covers far more text than in the Arabic or English page (a length heuristic; some may be harmless).
- `nested`: a link inside a link.

`scripts/local-mt/import_gt.py` now rejects all four at import. Repairing the listed pages (retranslating them, or unlinking the damaged spans) awaits the founder.
