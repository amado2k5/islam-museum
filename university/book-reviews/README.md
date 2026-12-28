# Book review ledger

Independent AI reviews of the printed/ebook companion books for Open Islamic
Education (university.islam.museum) and Islam Museum School
(school.islam.museum), published on Lulu (and, for a few titles, Amazon KDP).

Purpose: record every review — who reviewed which book, when, and the outcome —
so no book is reviewed twice by accident and none is skipped. A book with a
completed entry here does not need another review unless the book itself is
substantially revised.

## Review rules (Ahmad, 27 Dec 2026)

- Three books are reviewed in parallel, one each by Gemini, Claude Duet and
  ChatGPT; while fixes are applied, the next three reviews start.
- The ledger is raised as a PR and merged after every three completed books
  (Ahmad, 27 Dec 2026); a still-pending review in the batch is noted as
  pending rather than holding the merge.
- Only **high** and **critical** findings are fixed. Medium and low findings
  are recorded as ignored and are not acted on.
- Reviewer claims are verified against the book before any fix; extraction
  artefacts and unconfirmed claims are not treated as defects.
- If a verified fix means the original school/university course also needs
  fixing, the course is fixed too, then the book is rebuilt.
- After high/critical fixes, the corrected book is reuploaded to Lulu,
  replacing the older edition. Amazon-published titles are not replaced
  (weekly new-title limit; never replace a published title) and are flagged
  separately if a review ever covers one.
- Reviews are AI reviews. They are not human scholar review, and no book may
  claim otherwise; the books' own AI-assistance / no-scholar-review
  disclosures stand unchanged.

## Ledger

| Book | Reviewer | Date | Status | Outcome |
| --- | --- | --- | --- | --- |
| ASP512 Translation Seminar (Lulu paperback + ebook) | Gemini | 27 Dec 2026 | Complete | No confirmed high/critical. Full chunked coverage; medium/low ignored. No fix/reupload. |
| CSP512 Comparative Global History (Lulu paperback + ebook) | Claude Duet | 27 Dec 2026 | Complete | 13 high, 0 critical; all verified and fixed in course and book. Corrected Lulu editions replaced (paperback w4nnnnm, ebook 7k222py, Version 3, General Access, Matte; paperback 666pp US$32.99, ebook US$9.99). |
| DSP511 Assessment Research (Lulu paperback + ebook) | ChatGPT | 27 Dec 2026 | Complete | 28 high, 0 critical; 25 fully verified, 3 partly verified/clarified. Course/book fixed, QA pass, corrected Lulu editions replaced (95rrryw/m299nd9, General Access, Matte, US$34.99/US$9.99). |
| ESP510 Ethics and Pastoral Studies (Lulu paperback + ebook) | ChatGPT | 27 Dec 2026 | Complete — correction frozen | 19 high, 0 critical; all verified/fixed in course and book, QA pass (ebook 647pp, paperback 646pp). Corrected files were mistakenly uploaded into FSP510 Lulu projects (45zzwee/yv44d62) instead of ESP510 projects (e7ggkrm/yv44dyv); frozen awaiting Ahmad's decision, not undone. |
| ESP511 Economics and Institutions (Lulu paperback + ebook) | Claude Duet | 27 Dec 2026 | Complete | 3 critical, 31 high; all 34 verified/fixed in course and book, QA pass. Corrected Lulu editions replaced (yv44dgv/m299n56, Version 3, General Access, Matte, US$33.99/US$9.99; ebook 679pp, paperback 678pp). |
| ESP512 Contemporary Social Research (Lulu paperback + ebook) | Gemini | 27 Dec 2026 | Complete | Claimed 3 critical/8 high; verification: 0 as stated, 10 rejected fabricated/not in book, 1 partly verified. Real builder citation-key defect ([page]/[ab]) fixed; QA pass; corrected Lulu editions replaced (57mmkd9/2myy9nw, Version 3, General Access, Matte, US$32.99/US$9.99). |
| FSP510 Comparative Legal Methods (Lulu paperback + ebook) | Gemini | 27 Dec 2026 | Complete — Lulu state frozen | Full 533pp; no verified high/critical defects; no fix/reupload originally required. Its Lulu projects (45zzwee/yv44d62) were later overwritten by ESP510 corrected files by mistake; frozen awaiting Ahmad's decision. |
| FSP511 Maxims and Maqasid (Lulu paperback + ebook) | ChatGPT | 27 Dec 2026 | Complete | 2 critical, 31 major/high, 15 minor; all 48 lessons corrected, QA 528/528. Corrected Lulu editions replaced (7k22mmk/nvyy8p7, Version 3, General Access, Matte, CAD35.77/CAD9.99; ebook 517pp, paperback 516pp). |
| FSP512 Contemporary Published Case Analysis (Lulu paperback + ebook) | Gemini | 27 Dec 2026 | Complete | No verified high/critical defects; 528/528 exercises match, QA pass. No fix/rebuild/reupload. |
| HSP510 Narrator Disambiguation (Lulu paperback + ebook) | Claude Duet | 27 Dec 2026 | Complete | Reported 3 critical/4 high; independent audit of all 48 lessons found/fixed 1 critical + 8 high verified defects, QA pass. Corrected Lulu editions replaced (45zzpmm/gjee78k, Version 3, General Access, Matte, US$27.99/US$9.99). |
| HSP511 Variant Transmission Analysis (Lulu paperback + ebook) | Gemini | 27 Dec 2026 | Complete | First Gemini result fabricated a medical book and was discarded; correct book reviewed in chunks. No verified high/critical; QA pass; no fix/reupload. |
| HSP512 Historical Hadith Research (Lulu paperback + ebook) | ChatGPT (Gemini invalid) | 27 Dec 2026 | Complete | Gemini fabricated medical findings, discarded. ChatGPT: 1 critical, 30 major, 5 minor; all critical/major verified/fixed, QA pass. Corrected Lulu editions replaced (p6zzvwk/rm77y4w, Version 3, General Access, Matte, CAD35.99/CAD13.91; ebook 521pp, paperback 520pp). |
| MSP510 Codicology and Bibliography (Lulu paperback + ebook) | Claude Duet | 27 Dec 2026 | Complete | 2 critical, 12 high, 35 medium, 50 low; 13 verified/fixed, no-scholar-review disclosure retained, medium/low ignored. Corrected Lulu editions replaced (7k22p5g/kvqqe2y, Version 3, General Access, Matte). |
| MSP511 Digital Editions and OCR (Lulu paperback + ebook) | ChatGPT | 27 Dec 2026 | Complete | 1 critical, 34 high, 36 medium, 2 low; critical/high verified in substance and fixed, QA pass. Published on Lulu (zmqqppg US$27.99 / 7k22ryn US$9.99, General Access, Matte; ebook 535pp, paperback 534pp). |
| MSP512 Preservation Data and Ethics (Lulu paperback + ebook) | Claude Duet | 27 Dec 2026 | Complete | 1 critical (honest disclosure, retained), 21 high; 20 high verified/fixed, 1 extraction artefact, QA pass. Published on Lulu (6577mez US$26.99 / 7k227mr US$9.99, General Access, Matte; 512pp). |
| QSP510 Thematic Interpretation of the Qur'an (Lulu paperback + ebook) | ChatGPT | 27 Dec 2026 | Complete | 3 critical, 50 high, 126 medium, 38 low; 52 verified/partly verified and fixed (longest-answer bias disclosed, not gating), QA pass. Published on Lulu (45zz7z9 US$27.99 / gjee67j US$9.99, General Access, Matte; ebook 519pp, paperback 518pp). |
| QSP511 Arabic Rhetoric in Tafsir (Lulu paperback + ebook) | Claude Duet | 27 Dec 2026 | Complete | 1 critical (honest disclosure, retained), 14 high; all high verified/fixed, QA pass. Published on Lulu (yv44w8m US$27.99 / zmqq6ry US$9.99, General Access, Matte; ebook 523pp, paperback 522pp). |
| QSP512 Advanced Comparative Commentary (Lulu paperback + ebook) | Gemini | 27 Dec 2026 | Complete | 8 high claimed; 3 rejected, 4 partly verified/fixed, 1 fully verified/fixed, QA pass. Published on Lulu (dy22v94 US$28.99 / yv44wvj US$9.99, General Access, Matte; ebook 517pp, paperback 516pp). |
| SSP510 Astronomy and Instruments (Lulu paperback + ebook) | Gemini | 27 Dec 2026 | Complete | Verified high findings fixed in course/book, several typos rejected as extraction artefacts, QA pass. Published on Lulu (gjeewrm US$26.99 / kvqqz87 US$9.99, General Access, Matte; 508pp). |
| SSP511 Optics and Engineering (Lulu paperback + ebook) | Claude Duet | 27 Dec 2026 | Complete | 3 critical, 17 major, 20 minor; critical/major verified/fixed except longest-answer bias disclosed not gating; 15 SVG figures added, QA pass. Published on Lulu (57mm2q4 US$27.99 / w4nn98d US$9.99, General Access after correction, Matte; ebook 527pp, paperback 526pp). |
| SSP512 Architectural Geometry and Conservation (Lulu paperback + ebook) | ChatGPT | 27 Dec 2026 | Complete | 1 critical, 40 high; all 41 verified/fixed in course/book, QA pass. Published on Lulu (2myyk29 US$26.99 / yv44mn7 US$9.99, General Access, Matte; ebook 511pp, paperback 510pp). |
| TSP510 Kalam Arguments (Lulu paperback + ebook) | Claude Duet (Gemini invalid) | 27 Dec 2026 | Complete | Gemini formal-logic findings fabricated/rejected; a later ChatGPT copied block fabricated and discarded. Duet: 3 critical, 20 high; 22/23 verified/fixed, no-scholar-review disclosure retained, QA pass. Published on Lulu (yv44mm5 US$27.99 / je4g5eq US$9.99, General Access, Matte; ebook 521pp, paperback 520pp). Course-source landing still to be handled by parent. |
| TSP511 Philosophy and Epistemology (Lulu paperback + ebook) | Claude Duet | 27 Dec 2026 | Complete | 0 critical, 24 high; H1 disclosure retained, H2-H24 verified/fixed, QA pass. Published on Lulu (gjeermw US$26.99 / kvqqyp4 US$9.99, General Access, Matte; ebook 515pp, paperback 514pp). Arabic assessment-design alignment caveat remains. |
| TSP512 Modern Intellectual History (Lulu paperback + ebook) | Gemini | 27 Dec 2026 | Complete | 8 high claimed; 3 rejected, 4 partly verified/fixed, 1 fully verified/fixed, QA pass. Published on Lulu (7k22r42 US$26.99 / m299j2r US$9.99, General Access, Matte; ebook 511pp, paperback 510pp). |

## Review notes

- All reviews above were completed 27 Dec 2026. Medium/low/minor findings
  were ignored per Ahmad's rule. Reviewer claims were verified against the
  actual book/course before fixing; fabricated or extraction-artefact claims
  were rejected and are noted in the outcome column.
- Gemini reliability warning: Gemini repeatedly fabricated findings for
  HSP511/HSP512, many ESP512 findings, and a formal-logic book for TSP510.
  Verify title and first/last pages and every claim against the actual PDF.
- ChatGPT reliability warning: a later copied TSP510 findings block was
  fabricated software content and was discarded; the Duet re-review governs.
- ESP510/FSP510 Lulu mistake is frozen under Ahmad's no-undo rule: corrected
  ESP510 files sit in FSP510 projects; no restore/revision until Ahmad directs.
- A completed entry here does not need re-review unless substantially revised.

### ASP512 Translation Seminar — Gemini, 27 Dec 2026

- Reviewed the ebook PDF (679 PDF pages) in chunks 1–166, 167–320, 321–480,
  481–679, tails re-supplied smaller and verified; no missing, duplicated,
  out-of-order, blank or illegible pages.
- Outcome: **no confirmed high/critical findings; no fix; no reupload.**
