"""Verify a pinned Qur'anic concordance locally and prepare a private index.

Run: python3 scripts/harvest/quran/quranic.py Q_REPO API_REPO OUTPUT_DIR
The output directory must be outside the museum. No upstream scripts are run.
"""
import argparse
import csv
import hashlib
import io
import json
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

Q = "e791af79b8e4f853610da455b87442cedec49118"
K = "17a9062416eccc332111ef3e84f74072d709e187"
DATA = "src/main/resources/data/"
ARCHIVE = "corpus/Quranic.rar"
ROOT = Path(__file__).resolve().parents[3]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(repo, commit, name):
    return subprocess.check_output(["git", "-C", str(repo), "show", f"{commit}:{name}"])


def coordinates(xml):
    # K orthography/Tokenizer.java treats the separator at 37:130 as internal.
    words = []
    for sura in ET.fromstring(xml).findall("sura"):
        for aya in sura.findall("aya"):
            ref = int(sura.get("index")), int(aya.get("index"))
            n = len(aya.get("text").split()) - int(ref == (37, 130))
            words.extend((*ref, i) for i in range(1, n + 1))
    return words


def concordance(corpus, xml, morphology, glosses):
    rows = csv.DictReader(io.StringIO(corpus.decode("utf-16")), delimiter="\t")
    require(len(rows.fieldnames) == 51, "Unexpected Quranic columns")
    words = {}
    unlocated = 0
    for row in rows:
        if row["location"] == "_":
            unlocated += 1
            continue
        ref = tuple(int(row[k]) for k in ("chapter_id", "verse_id", "word_id", "tok_id"))
        require(row["location"] == "(" + ":".join(map(str, ref)) + ")", f"Location mismatch at {rows.line_num}")
        segments = words.setdefault(ref[:3], [])
        require(ref[3] == len(segments) + 1, f"Segment order at {ref}")
        segments.append(rows.line_num)
    require(unlocated == 11157 and sum(map(len, words.values())) == 128219, "Unexpected segment counts")
    require(list(words) == coordinates(xml), "Word order differs from the XML index")
    require(len(words) == len(morphology) == len(glosses) == 77429, "Word counts disagree")
    return words


def passage_words(path):
    # The museum includes the opening formula in some chapter openings. It is
    # outside the corpus word numbering there. Pause signs are not word tokens.
    match = re.search(r'^text_search: "(.*)"', path.read_text(), re.M)
    require(match, f"No museum search text in {path}")
    return [word for word in match[1].split() if any(c.isalpha() for c in word)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("q", "api", "output"):
        parser.add_argument(arg, type=Path)
    parser.add_argument("--basair", type=Path, help="Also build the private SQLite index from the three checkouts")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(ROOT), "Choose a private directory outside the museum")
    require(read(args.q, Q, ARCHIVE) == (args.q / ARCHIVE).read_bytes(), "Wrong Quranic revision")
    corpus = subprocess.check_output(["7zz", "x", "-so", "-bd", "-y", str(args.q.resolve() / ARCHIVE), "Quranic.csv"])
    require(hashlib.sha256(corpus).hexdigest() == "38c82933b41bff10dfd65c26a71e1ac7e424a7142b3520ca5541cfea012818e1", "Quranic archive changed")
    xml = read(args.api, K, DATA + "quran-uthmani.xml")
    morphology, glosses = (read(args.api, K, DATA + f).decode("utf-8").splitlines()
                           for f in ("morphology.txt", "translation/word-by-word.txt"))
    words = concordance(corpus, xml, morphology, glosses)
    links = json.loads(Path(__file__).with_name("quranic-links.json").read_text())
    locations = {a for link in links for a in link["anchors"]}
    rows = csv.DictReader(io.StringIO(corpus.decode("utf-16")), delimiter="\t")
    cited = {}
    all_hamd = set()
    for row in rows:
        location = row["location"][1:-1]
        if location in locations:
            cited[location] = row
        if row["lemma_ar"] == "حَمْد" and row["pos"] == "N":
            all_hamd.add(location)
    require(cited.keys() == locations, "Missing cited segments")
    require(len(all_hamd) == 43 and all_hamd <= locations, "Hamd coverage shifted")
    opening = passage_words(ROOT / "data/passage/quran-1-1.yaml")
    for link in links:
        ref = tuple(map(int, link["location"].split(":")))
        require(words[ref[:3]][ref[3] - 1] == link["line"], f"Wrong source line for {ref}")
        target = ROOT / "data" / (link["target"] + ".yaml")
        passage = ROOT / "data" / (link["passage"] + ".yaml")
        require(target.is_file() and passage.is_file(), f"Missing museum record for {ref}")
        require(f'ref: "{ref[0]}:{ref[1]}"' in passage.read_text(), f"Wrong passage for {ref}")
        display_words = passage_words(passage)
        if ref[1] == 1 and ref[0] != 1 and display_words[:len(opening)] == opening:
            display_words = display_words[len(opening):]
        require(link["location"] in link["anchors"], "Missing primary occurrence")
        require(link["passage"] == f"passage/quran-{ref[0]}-{ref[1]}", "Mismatched passage")
        for anchor in link["anchors"]:
            parts = tuple(map(int, anchor.split(":")))
            require(parts[:2] == ref[:2] and 0 < parts[3] <= len(words[parts[:3]]), f"Invalid citation {anchor}")
        if link.get("scope") == "lemma":
            require(all("حمد" in display_words[int(a.split(":")[2])-1] for a in link["anchors"]),
                    f"Museum word mismatch at {ref}")
            require(link["target"] == "concept/hamd-praise" and
                    all(cited[a]["lemma_ar"] == "حَمْد" and cited[a]["pos"] == "N" and
                        cited[a]["root_ar"] == "حمد" for a in link["anchors"]), f"Wrong lemma at {ref}")
            continue
        # These are the claims used in the pilot, not a generic rule for matching people or concepts.
        if link["target"] == "person/yusuf":
            require(cited[link["location"]]["pos"] == "PN" and
                    all(cited[a]["lemma"] == "ra'aA" for a in ("12:4:7:1", "12:4:13:1")), "Yusuf evidence changed")
        if link["target"] == "place/mecca":
            require(cited[link["location"]]["pos"] == "PN" and
                    cited["48:24:8:2"]["root_ar"] == "بطن", "Mecca evidence changed")
        if link["target"] == "concept/hamd-praise":
            noun = cited["1:2:1:2"]
            require(cited["1:2:1:1"]["pos"] == "DET" and noun["lemma_ar"] == "حَمْد" and
                    noun["root_ar"] == "حمد", "Praise evidence changed")
        for lang in ("ar", "en", "ur", "fr", "es", "tr", "id"):
            prose = ROOT / "content" / lang / (link["target"] + ".md")
            citations = re.findall(r"{cite:noorbayan-quranic ([^}]+)}", prose.read_text())
            require(len(citations) == 1 and citations[0].split() == link["anchors"], f"Citation drift: {prose}")
    output.mkdir(parents=True, exist_ok=True)
    if args.basair:
        from quranic_index import import_index
        import_index(output, corpus, words, args.q, args.api, args.basair)
    with tempfile.NamedTemporaryFile(dir=output, mode="w", encoding="utf-8", delete=False) as temp:
        writer = csv.writer(temp)
        writer.writerow(["surah", "ayah", "word", "q_segment_lines", "k_morphology_line", "k_gloss_line"])
        for i, (ref, lines) in enumerate(words.items(), 1):
            writer.writerow([*ref, "|".join(map(str, lines)), i, i])
    Path(temp.name).replace(output / "alignment.csv")
    print(f"{len(words)} word positions verified. Q {Q}, K {K}")


if __name__ == "__main__":
    main()
