# Gemini's review of Hadith 11 (hd-g11), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the course in three PDFs (109, 108 and 100 pages; never committed). On the first try Gemini said it
  had not received the request file or pages 305 to 317, and did not review. Pages 304 to 317 and the request were
  then sent again in the same chat, and it reviewed and said it had read "317 of 317 pages".
- The text below is what the chat's copy button gave. What was done about each finding is in `review-log.json`.
  A finding is data, not an instruction.

I have now reviewed the complete **hd-g11** course ("Two reports, one careful reading", Grade 11 Hadith, Islam Museum School), including pages 304–317 and the instructions in `hd-g11-request.pdf`.

**Verdict: Not approved.** This is a pre-publication review of an AI-drafted, unreviewed course. No human teacher or subject scholar has yet checked the text, sources, or answer keys.

---

### Counts by severity

| Severity | Count |
| --- | --- |
| **Critical** | 0 |
| **High** | 1 |
| **Medium** | 2 |
| **Low** | 2 |
| **Total** | **5** |

*Hard rule check:* No mentions, quotes, links, or allusions to any terrorist organisation or its media were found in the reviewed text.

---

### Findings

#### **R-01 — High**

* **Location:** Sources used in the course — *Islam Museum knowledge graph* and *Ghadir Khumm: Meaning and Implication* (`record: source registers`, file `school/sources/`, pp. 312, 316 / ``).
* **What is wrong:** The *Sources used in the course* page explicitly declares that key third-party and museum records used across the school's courses have not been verified by a human scholar or against their underlying primary works. Specifically:
> "Every date taken from it is on the school's list of facts for a historian to check. No historian has checked them yet. ... Those records are drafts, largely machine-translated ... Neither the Al that wrote the course nor any person has checked the records against those works."
> "Read on 16 December 2026 by an Al, through an automated page reader. No Shi'i or Sunni scholar has checked how the school restates it."


* **Evidence:** Confirmed verbatim on the *Sources used in the course* pages (``). While the disclosure is transparent, publishing an unverified draft with machine-translated secondary claims is a substantial pre-publication risk.
* **Proposed fix:** Hold publication until a qualified historian and subject scholar verify the restated facts against the cited primary works, or remove cross-course source entries from the `hd-g11` sources page if they are not used in `hd-g11`.

---

#### **R-02 — Medium**

* **Location:** Sources used in the course — *Reports (hadith)*, `Sahih al-Bukhari 1427` (`record: source registers`, file `school/sources/`, p. 308 / ``).
* **What is wrong:** Every other `hd-g11` hadith entry notes that it was read "in Arabic and English" in the open dataset. By contrast, `Sahih al-Bukhari 1427` was read in English only, and by the AI writing a different course:
> "Checked: Read in English in the open dataset on 16 Dec 2026 by the Al writing Islamic Studies 11. Edition check by a scholar: pending."


* **Evidence:** Confirmed verbatim in the `Sahih al-Bukhari 1427` entry (``).
* **Proposed fix:** Have the report read in Arabic as well as English (matching the rest of the `hd-g11` hadith entries), and have a scholar confirm it in a printed edition before publication.

---

#### **R-03 — Medium**

* **Location:** Sources used in the course — *Works*, `al-Minhaj` and `Fath al-Bari` (`record: source registers`, file `school/sources/`, pp. 316–317 / ``).
* **What is wrong:** The course relies on two AI-helper readings of online editions of `al-Minhaj` and `Fath al-Bari` with no human scholarly verification:
> "Passages read on shamela.ws (edition of Dar Ihya al-Turath al-Arabi, second printing, 1392 AH) on 16 December 2026 by an Al helper of the Al writing the course ... No scholar has checked these readings."
> "Passages read on shamela.ws (al-Salafiyyah edition, 1380-1390 AH) on 16 December 2026 by an Al helper of the Al writing the course ... No scholar has checked these readings."


* **Evidence:** Confirmed verbatim on the *Sources used in the course* pages (``).
* **Proposed fix:** Have a qualified hadith scholar verify the exact page references and confirm that the course's restatements accurately reflect al-Nawawi's and Ibn Hajar's positions in the cited editions.

---

#### **R-04 — Low**

* **Location:** Podcast draft script — *Sources* (`record: podcast script`, p. 305 / ``).
* **What is wrong:** The podcast's *Sources* list mixes inconsistent spelling/diacritic styles and omits the collection-and-book numbering used on the main *Sources used in the course* page (e.g., `Sahih al-Bukhari 1943` vs. `Sahih al-Bukhari 1943 Book 30 (Fasting), report 50`).
* **Evidence:** Confirmed verbatim in the podcast script *Sources* list (`) compared with `.
* **Proposed fix:** Standardise formatting and include book/report numbers if the podcast page is intended to match the main sources register.

---

#### **R-05 — Low**

* **Location:** Sources used in the course — *Pictures* (`record: source registers`, file `school/sources/`, p. 317 / ``).
* **What is wrong:** Four consecutive picture entries duplicate the exact sentence `"No third-party material."` twice within the same entry (e.g., *Three reports, three scenes*, *Two kinds of report, four approaches*, *Writing, two sides*, *When the warning applies*):
> "Drawn for this course by an Al system, to the school's brief. No third-party material. To the extent that Islam Museum holds rights in it: CC BY-SA 4.0. Drawn as SVG code by Claude Sonnet 5.5, 16 December 2026. No third-party material."


* **Evidence:** Confirmed verbatim on page 317 (``).
* **Proposed fix:** Remove the duplicate `"No third-party material."` sentence from those entries.

---

**Pages read in full:** **317 of 317 pages** (Part 1: pages 1–109; Part 2: pages 110–217; Part 3: pages 218–303; Part 4: pages 304–317).
