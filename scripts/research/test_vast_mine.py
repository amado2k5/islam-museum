#!/usr/bin/env python3
"""Unit tests of the autonomous miner (docs/engineering/96): windowing, printed-page offsets, every gate, the cross-check drop rule, the local-book
path with its MINED marker, the cleanup guard, the GPU lock, packet assembly, the funnel counts and the Mac side. CANNED model outputs only: no GPU,
no Ollama, no network. The box code (tools/mine_job.py, tools/gpu_lock.py) lives in the private bridge clone; set MINE_TOOLS to its tools folder
(default: the drive) or the box tests are skipped.

  python3 -m unittest scripts/research/test_vast_mine.py        (from the repository root)
"""
import json
import os
import shutil
import sys
import tempfile
import threading
import time
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.environ.get("MINE_TOOLS", "/Volumes/exmicroSD/islam-museum-harvest/prose-gaps/vast-bridge/bridge/tools")
ROOT = tempfile.mkdtemp(prefix="vastmine-")
BOX = "vast9"
os.environ.update(HARVEST=os.path.join(ROOT, "harvest"), MINE_TOOLS=TOOLS, WORKER_NAME=BOX, MINE_NO_PUSH="1",
                  BRIDGE=os.path.join(ROOT, "harvest", "prose-gaps", "vast-bridge", "bridge"), GPU_LOCK=os.path.join(ROOT, "gpu.lock"),
                  OCR_ROOT=os.path.join(ROOT, "workspace", "books"), MINE_QURAN=os.path.join(ROOT, "none.hash"), MINE_CLEAN_GRACE="600")
sys.path.insert(0, HERE)
sys.path.insert(0, TOOLS)
HAVE_BOX = os.path.exists(os.path.join(TOOLS, "mine_job.py"))
if HAVE_BOX:
    import mine_job as M
    import gpu_lock as G
    import ocr_job as O
import vast_mine_book as V  # noqa: E402

# ------------------------------------------------------------------ the fake world (also used by the dry run)
BOOK = """===== [p1] =====
كتاب الطبقات الصغرى
تأليف مؤلف تجريبي
===== [p2] =====
مقدمة الكتاب في ذكر العلماء
===== [p3] =====
1 - أحمد بن علي البغدادي: كان فقيها ورعا ولد ببغداد سنة 200 وتوفي سنة 270 للهجرة وسمع من سفيان بن عيينة وروى عنه جماعة من أهل بغداد.
وكان يقول إنه أخذ الفقه عن شيوخ كثيرين في العراق وغيره.
1
===== [p4] =====
2 - محمد بن يوسف الدمشقي: نزل دمشق وحدث بها وتوفي سنة 300 للهجرة ودفن بباب الصغير في دمشق.
3 - خالد بن سعيد: من أهل البصرة روى عنه جماعة وله كتاب في الزهد والرقائق جمع فيه أخبارا كثيرة.
2
===== [p5] =====
4 - علي بن زيد الحلبي: تفقه بحلب وصنف كتابا في الفرائض وتوفي بها في آخر عمره ودفن عند أهله.
وختم الكتاب بذكر طائفة من أهل العلم في الأمصار.
5 - سعد بن معاذ الأنصاري: توفي سنة 5 للهجرة وشهد المشاهد الأولى مع قومه.
6 - فلان بن علان: من أهل مصر ذكره الناس في كتبهم القديمة.
3
===== [p6] =====
وهذه خاتمة الطبقات الصغرى والحمد لله على التمام.
4
===== [p7] =====
فهرس الأعلام
5
===== [p8] =====
فهرس الكتب
6
"""
Q1 = "ولد ببغداد سنة 200 وتوفي سنة 270 للهجرة"
Q2 = "وسمع من سفيان بن عيينة"
Q3 = "وروى عنه جماعة من أهل بغداد"


def canned_extract():
    return {"entities": [
        {"name": "أحمد بن علي البغدادي", "class": "person", "born_ah": 200, "died_ah": 270, "place": "بغداد", "facts": [
            {"claim": "ولد في بغداد سنة 200 وتوفي سنة 270 للهجرة", "quote": Q1, "topic": "identity"},
            {"claim": "أخذ الحديث عن سفيان بن عيينة", "quote": Q2, "topic": "teachers"},
            {"claim": "حدث عنه جماعة من البغداديين", "quote": Q3, "topic": "students"}]},
        {"name": "محمد بن يوسف الدمشقي", "class": "person", "died_ah": 300, "facts": [
            {"claim": "نزل دمشق وحدث فيها", "quote": "نزل دمشق وحدث بها", "topic": "life"},
            {"claim": "توفي سنة 300 للهجرة", "quote": "وتوفي سنة 300 للهجرة", "topic": "death"}]},
        {"name": "خالد بن سعيد", "class": "person", "facts": [
            {"claim": "كان من أهل البصرة", "quote": "من أهل البصرة روى عنه جماعة", "topic": "identity"},
            {"claim": "ألف كتابا في الزهد", "quote": "وله كتاب في الزهد والرقائق", "topic": "works"}]},
        {"name": "علي بن زيد الحلبي", "class": "person", "facts": [
            {"claim": "تفقه في حلب", "quote": "تفقه بحلب وصنف كتابا في الفرائض", "topic": "life"},
            {"claim": "ألف في الفرائض", "quote": "وصنف كتابا في الفرائض", "topic": "works"}]},
        {"name": "سعد بن معاذ الأنصاري", "class": "person", "facts": [
            {"claim": "توفي سنة 5 للهجرة", "quote": "توفي سنة 5 للهجرة", "topic": "death"}]},
        {"name": "فلان بن علان", "class": "person", "facts": [
            {"claim": "كان من أهل مصر", "quote": "من أهل مصر ذكره الناس في كتبهم", "topic": "identity"}]}]}


LINKS = {"أحمد بن علي البغدادي": {"decision": "match", "id": "person/ahmad-ibn-ali", "feature": "death_year", "feature_quote": Q1, "reason": "same death year"},
         "محمد بن يوسف الدمشقي": {"decision": "match", "id": "person/muhammad-ibn-yusuf", "feature": "death_year", "feature_quote": "وتوفي سنة 300 للهجرة", "reason": "same"},
         "خالد بن سعيد": {"decision": "ambiguous", "id": "", "feature": "none", "feature_quote": "", "reason": "two namesakes"}}


SLUGS = {"علي بن زيد الحلبي": "ali-ibn-zayd-al-halabi", "سعد بن معاذ الأنصاري": "sad-ibn-muadh-al-ansari", "فلان بن علان": "fulan-ibn-ulan"}


class Canned:
    """Stands in for the two Ollama models. verdict(item_id, text) -> dict of the outside-verifier schema (default: clean)."""

    def __init__(self, extract=None, links=None, verdict=None, draft_ok=True):
        self.extract, self.links, self.verdict, self.calls = extract or canned_extract(), links or LINKS, verdict, []
        self.draft_ok = draft_ok

    def __call__(self, model, prompt, fmt=None):
        import re
        self.calls.append((model, prompt[:40]))
        if "list the entities the window is ABOUT" in prompt:
            return json.dumps(self.extract, ensure_ascii=False), 1.0, 10
        if "SAME as one of the CANDIDATE" in prompt:
            name = re.search(r"Name as printed: (.*)", prompt).group(1).strip()
            return json.dumps(self.links.get(name, {"decision": "new", "reason": "no candidate fits"}), ensure_ascii=False), 1.0, 5
        if "museum URL slug" in prompt:
            name = re.search(r"Name: (.*)", prompt).group(1).strip()
            return json.dumps({"slug": SLUGS.get(name, "")}), 1.0, 5
        if "one-line summary of a museum record" in prompt:
            claims = re.findall(r"F\d+\. (.*?) \(original:", prompt)
            return json.dumps({"summary": "يذكر المصدر أن " + " و".join(claims[:2])}, ensure_ascii=False), 1.0, 10
        if "You write sentences for a museum" in prompt:
            if "museum of Islam in Arabic" not in prompt:
                raise AssertionError("a box drafted in a language other than Arabic: " + prompt[:90])
            claims = re.findall(r"F(\d+)\. CLAIM: (.*)", prompt)
            sents = [{"fact": int(i), "text": "يذكر المصدر أن %s وفق ما ورد في الكتاب" % c} for i, c in claims]
            return json.dumps({"sentences": sents}), 1.0, 20
        if "You are checking sentences" in prompt:
            out = []
            for iid, text in re.findall(r"\[id ([^\]]+)\] Museum sentence: (.*?) Source reference:", prompt):
                v = (self.verdict(iid, text) if self.verdict else {}) or {}
                out.append(dict({"item": iid, "supported": True, "unsupported_claims": [], "wrong_names_dates_numbers": [], "rules_in_the_museum_voice": False, "fix": ""}, **v))
            return json.dumps(out), 1.0, 30
        raise AssertionError("unexpected prompt: " + prompt[:80])


def make_world(root):
    """Repository checkout, harvest drive, bridge and a box-side book folder, all temporary."""
    repo = os.path.join(root, "repo")
    for rel, txt in {
        "docs/library/harvest-register.yaml": "books:\n  - id: fakebook\n    mining: {state: none}\n    completion: ocr_done\n",
        "data/source/fakebook.yaml": 'id: source/fakebook\nclass: source\nlabel: { ar: "كتاب", en: "Fake Book" }\n',
        "data/person/ahmad-ibn-ali.yaml": 'id: person/ahmad-ibn-ali\nclass: person\nlabel: { ar: "أحمد بن علي البغدادي", en: "Ahmad ibn Ali al-Baghdadi" }\n'
                                         'aliases: ["أحمد البغدادي"]\ndied: { edtf: "0884", hijri: "0270" }\nsummary: { en: "A jurist of Baghdad.", ar: "فقيه بغدادي" }\nsources: [source/old]\n',
        "data/person/muhammad-ibn-yusuf.yaml": 'id: person/muhammad-ibn-yusuf\nclass: person\nlabel: { ar: "محمد بن يوسف الدمشقي", en: "Muhammad ibn Yusuf" }\ndied: { hijri: "0300" }\nsummary: { en: "x" }\nsources: [source/old]\n',
        "data/person/khalid-ibn-said-1.yaml": 'id: person/khalid-ibn-said-1\nclass: person\nlabel: { ar: "خالد بن سعيد", en: "Khalid ibn Said (1)" }\nsummary: { en: "x" }\nsources: []\n',
        "data/person/khalid-ibn-said-2.yaml": 'id: person/khalid-ibn-said-2\nclass: person\nlabel: { ar: "خالد بن سعيد", en: "Khalid ibn Said (2)" }\nsummary: { en: "y" }\nsources: []\n',
        "content/ar/person/muhammad-ibn-yusuf.md": "---\nid: person/muhammad-ibn-yusuf\nlang: ar\n---\n" + "نص طويل. " * 400,
        "content/ar/person/ahmad-ibn-ali.md": "---\nid: person/ahmad-ibn-ali\nlang: ar\n---\nفقيه بغدادي.\n",
    }.items():
        p = os.path.join(repo, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, "w", encoding="utf8").write(txt)
    bdir = os.path.join(root, "workspace", "books", "fakebook")
    os.makedirs(bdir, exist_ok=True)
    open(os.path.join(bdir, "book.txt"), "w", encoding="utf8").write(BOOK)
    br = os.environ["BRIDGE"]
    for d in ("to-%s/work" % BOX, "from-%s/results" % BOX, "from-%s/packets" % BOX, "mine"):
        os.makedirs(os.path.join(br, d), exist_ok=True)
    os.makedirs(os.path.dirname(V.FEEDER_STATE), exist_ok=True)
    mac = os.path.join(os.environ["HARVEST"], "books", "x", "fakebook", "item")
    os.makedirs(mac, exist_ok=True)
    open(os.path.join(mac, "book.txt"), "w", encoding="utf8").write(BOOK)
    json.dump({"sent": {"fakebook": BOX}, "received": [], "failed": []}, open(V.FEEDER_STATE, "w"))
    return repo, bdir


@unittest.skipUnless(HAVE_BOX, "bridge tools not found (set MINE_TOOLS)")
class TestGates(unittest.TestCase):
    def tn(self, t):
        return M.norm(t)

    def test_each_fact_gate(self):
        text = self.tn("ولد في بغداد سنة 200 وتوفي سنة 270 وكان ثقة عند أهل زمانه وقال فيه صلى الله عليه وسلم خيرا ومن أهل الإيمان بالله ")
        ok = {"claim": "ولد في بغداد سنة 200", "quote": "ولد في بغداد سنة 200 وتوفي سنة 270"}
        self.assertEqual(M.gate_fact(ok, text), "")
        cases = [({"claim": "", "quote": "x"}, "empty_claim_or_quote"),
                 ({"claim": "a", "quote": " ".join(["كلمة"] * 26)}, "quote_over_25_words"),
                 ({"claim": "ولد", "quote": "ولد في"}, "quote_under_3_words"),
                 ({"claim": "ولد في بغداد", "quote": "ولد في دمشق سنة 900 وتوفي بها"}, "quote_not_in_window"),
                 ({"claim": "صلى الله عليه وسلم ولد", "quote": "ولد في بغداد سنة 200"}, "honorific_in_claim"),
                 ({"claim": "ولد في بغداد", "quote": "وقال فيه صلى الله عليه وسلم خيرا"}, "honorific_in_quote"),
                 ({"claim": "ولد في بغداد سنة 201", "quote": "ولد في بغداد سنة 200"}, "number_in_claim_not_in_quote"),
                 ({"claim": "كان ثقة", "quote": "ولد في بغداد سنة 200 وتوفي"}, "faith_or_standing_word_not_in_quote"),
                 ({"claim": "قاتل مع داعش", "quote": "ولد في بغداد سنة 200 وتوفي"}, "blocked_organisation")]
        for f, why in cases:
            self.assertEqual(M.gate_fact(f, text), why, f)

    def test_quran_text_from_hashes(self):
        aya = M._qtok("إن الله مع الصابرين في كل حين")
        path = os.environ["MINE_QURAN"]
        open(path, "w").write("\n".join(M.ngram_hash(aya[i:i + 4]) for i in range(len(aya) - 3)))
        M._quran.clear()
        try:
            self.assertTrue(M.quran_text("إن الله مع الصابرين"))
            self.assertFalse(M.quran_text("ولد في بغداد سنة 200 وتوفي"))
        finally:
            os.remove(path)
            M._quran.clear()

    def test_sentence_gates(self):
        c, q = "ولد سنة 200", "ولد في بغداد سنة 200"
        self.assertEqual(M.gate_sentence("يذكر المصدر أنه ولد سنة 200 في العراق", "ar", c, q), "")
        for t, lang, why in [("قصير", "ar", "sentence_length"), ("يذكر المصدر أنه ولد سنة 201 في العراق", "ar", "number_not_in_fact"),
                             ("يجب على الناس أن يعرفوا أنه ولد سنة 200", "ar", "ruling_in_museum_voice"),
                             ("يذكر المصدر Baghdad أنه ولد سنة 200", "ar", "latin_in_arabic"),
                             ("يذكر المصدر أنه ولد سنة 200 ... في العراق", "ar", "ellipsis_or_todo"),
                             ("سمعت أنه ولد سنة 200 في العراق وتوفي فيها", "ar", "first_person"),
                             ("ولد في بغداد سنة 200 وتوفي بها ودفن فيها وسمع من الشيوخ كثيرا وروى عنهم الحديث", "ar", "copies_the_quote")]:
            self.assertEqual(M.gate_sentence(t, lang, c, "ولد في بغداد سنة 200 وتوفي بها ودفن فيها وسمع من الشيوخ كثيرا وروى عنهم الحديث" if why == "copies_the_quote" else q), why, t)

    def test_arabic_parentheses_isolated(self):
        self.assertEqual(M.isolate_ar_parens("قال (ابن حجر) وفعل (x)"), "قال ⁦(ابن حجر)⁩ وفعل (x)")
        self.assertEqual(M.isolate_ar_parens(M.isolate_ar_parens("(ابن)")), "⁦(ابن)⁩")


@unittest.skipUnless(HAVE_BOX, "bridge tools not found")
class TestWindows(unittest.TestCase):
    def pages(self, n, vol=1, bare=True, start=1, header=""):
        return [{"vol": vol, "pdf": start + i, "text": (header + " ".join(["كلمة"] * 90) + ("\n%d" % (start + i - 2) if bare else ""))} for i in range(n)]

    def test_page_offset_measured(self):
        pg = self.pages(8)
        self.assertEqual(M.measure_offset(pg), {1: -2})
        self.assertEqual(M.measure_offset(self.pages(8, bare=False)), {1: None})
        self.assertEqual(M.measure_offset(self.pages(3)), {1: None})       # fewer than 5 votes: unknown, never guessed

    def test_fallback_windows_and_cites(self):
        pg = self.pages(10)
        w = M.cut_windows(pg)
        self.assertTrue(all(x["mode"] == "fallback" for x in w))
        self.assertTrue(all(x["words"] <= 700 for x in w))
        self.assertEqual(w[0]["loc_style"], "p. {p}")
        self.assertEqual(w[0]["page_starts"][0][1], -1)       # scan page 1 with offset -2; a quote on such a page is cited "front-N" (see test_front_matter)
        sc = M.cut_windows(self.pages(10, bare=False))
        self.assertEqual(sc[0]["loc_style"], "scan p. {p}")
        self.assertEqual(sc[0]["page_starts"][0][1], 1)

    def test_entry_windows_and_volumes(self):
        entry = lambda i: "%d - فلان بن فلان %d: " % (i, i) + " ".join(["حدث"] * 120)
        pages = [{"vol": 1, "pdf": p + 1, "text": "\n".join(entry(p * 3 + k) for k in range(3))} for p in range(6)]
        pages += [{"vol": 2, "pdf": p + 1, "text": "\n".join(entry(100 + p * 3 + k) for k in range(3))} for p in range(3)]
        w = M.cut_windows(pages, {1: None, 2: None})
        self.assertTrue(all(x["mode"] == "entry" for x in w))
        self.assertTrue(all(len({x["vol"]}) == 1 for x in w))
        self.assertEqual({x["vol"] for x in w}, {1, 2})
        self.assertIn("vol. 2 scan p. {p}", {x["loc_style"] for x in w})
        self.assertTrue(all(x["words"] >= 250 or x is w[-1] or x["vol"] != w[w.index(x) + 1]["vol"] for x in w))

    def test_front_matter_page_is_not_cited_as_a_negative_number(self):
        w = M.cut_windows(self.pages(8))
        self.assertEqual(M.page_of("كلمة", w[0]["text"], w[0]["page_starts"]), "front-2")

    def test_unreadable_ocr_flagged(self):
        w = M.cut_windows([{"vol": 1, "pdf": 1, "text": " ".join(["#@ ~ 1 | ; x"] * 100)}])
        self.assertEqual(w[0]["flag"], "ocr")

    def test_page_of_quote(self):
        text = "alpha beta\nsecond page text with the quote here"
        self.assertEqual(M.page_of("the quote here", text, [[0, 10], [11, 11]]), 11)
        self.assertEqual(M.page_of("alpha beta", text, [[0, 10], [11, 11]]), 10)


@unittest.skipUnless(HAVE_BOX, "bridge tools not found")
class TestLocalBook(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.repo, cls.bdir = make_world(os.path.join(ROOT, "local"))
        cls.cwd = os.getcwd()
        os.chdir(cls.repo)
        V.index_cmd(cls.repo, ["person"], False)
        cls.canned = Canned(verdict=lambda iid, t: {"supported": False, "unsupported_claims": ["x"]} if iid.endswith("#ar3") else None)
        M.ask = cls.canned
        cls.res = M.do({"id": "mine__fakebook-w1", "job": "mine", "book": "fakebook", "book_dir": cls.bdir, "source": "source/fakebook", "source_id": "fakebook",
                        "source_ref": "Fake Author, Fake Book", "start": 1, "max_windows": 40, "base_commit": "abc123"})

    @classmethod
    def tearDownClass(cls):
        os.chdir(cls.cwd)

    def test_book_mined_and_marker_written(self):
        r = self.res
        self.assertTrue(r["ok"], r["error"])
        self.assertTrue(r["mined"])
        self.assertTrue(os.path.exists(os.path.join(self.bdir, "MINED")))
        rng = json.load(open(os.path.join(self.bdir, "mine-ranges.json")))
        self.assertEqual(rng["unmined_windows"], [])
        self.assertEqual(rng["mined_windows"], [1])

    def test_page_offset_measured_on_the_box_and_cites_use_it(self):
        pkt = os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "packets", "vastminer-fakebook-1")
        md = open(os.path.join(pkt, "files/content/ar/person/ahmad-ibn-ali.md"), encoding="utf8").read()
        self.assertIn("{cite:fakebook p. 1}", md)            # bare page numbers 1..6 on scan pages 3..8: offset -2, entries on scan 3 = printed 1
        self.assertNotIn("scan p.", md)

    def test_leads_for_every_linked_entity_thin_or_not(self):
        w = json.load(open(os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "mine", "fakebook", "w00001.json"), encoding="utf8"))
        leads, f = w["leads"], w["funnel"]
        self.assertEqual((f["leads_existing"], f["leads_new"]), (f["link_match"], f["link_new"]))       # every match and every new one; never an ambiguous one
        self.assertEqual({l["status"] for l in leads}, {"existing_thin", "existing_not_thin", "new"})
        self.assertEqual(f["facts_in_leads"], sum(len(l["facts"]) for l in leads))
        tn = M.norm(BOOK)
        for l in leads:
            self.assertEqual((l["book"], l["window"]), ("fakebook", 1))
            if l["status"] == "new":
                self.assertTrue(l["entity"]["proposed_id"].startswith(l["entity"]["class"] + "/") and l["entity"]["label_ar"])
            else:
                self.assertTrue(os.path.exists(os.path.join(self.repo, "data", l["entity"] + ".yaml")))
            for x in l["facts"]:
                self.assertEqual(M.gate_fact(dict(x), tn), "")                                            # only facts that pass the gate
                self.assertEqual(x["source"], "fakebook")
                self.assertIn("page", x)

    def test_funnel_counts(self):
        f = self.res["funnel"]
        self.assertEqual((f["windows"], f["entities_extracted"], f["facts_extracted"], f["facts_gate_pass"]), (1, 6, 11, 11))
        self.assertEqual((f["link_match"], f["link_ambiguous"], f["link_new"]), (2, 1, 3))
        self.assertEqual((f["new_drafted"], f["new_card_only"]), (2, 1))
        self.assertEqual((f["entities_not_thin"], f["entities_to_draft"], f["entities_ready"]), (1, 1, 3))
        self.assertEqual((f["sentences_drafted_ar"], f["sentences_gate_pass_ar"], f["sentences_xcheck_pass_ar"]), (5, 5, 4))
        self.assertFalse([k for k in f if k.endswith("_en")])        # nothing is drafted or cross-checked in English

    def test_crosscheck_drops_never_rewrites(self):
        w = json.load(open(os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "mine", "fakebook", "w00001.json"), encoding="utf8"))
        reasons = {(d["stage"], d["reason"]) for d in w["drops"]}
        self.assertIn(("xcheck_ar", "xcheck_unsupported"), reasons)
        self.assertIn(("entities", "x") if False else ("link", "record_not_thin"), reasons)
        self.assertIn(("new", "single_fact_not_identification"), reasons)     # one fact that does not identify: no card
        self.assertNotIn(("link", "new_record_not_drafted"), reasons)
        e = [x for x in w["entities"] if x["record"] == "person/ahmad-ibn-ali"][0]
        self.assertEqual([s["n"] for s in e["ar"]], [1, 2])          # sentence 3 is gone; the survivors are untouched model text
        self.assertTrue(all(s["text"].startswith("يذكر المصدر أن") for s in e["ar"]))
        self.assertNotIn("en", e)
        self.assertEqual(len(w["questions"]), 1)
        self.assertEqual(w["questions"][0]["entity"], "خالد بن سعيد")

    def test_packet_layout(self):
        pkt = os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "packets", "vastminer-fakebook-1")
        man = open(os.path.join(pkt, "manifest.yaml"), encoding="utf8").read()
        for k in ("id: vastminer-fakebook-1", "stage: drafting", "person/ali-ibn-zayd-al-halabi", "new_entities: [\"person/ali-ibn-zayd-al-halabi\", \"person/sad-ibn-muadh-al-ansari\"]", "label_summary_languages: [ar]", "founder relaxation of 2 Dec 2026", "languages: [ar]", "translation_debt:", "\"fr\": \"queued\"", "base_commit: \"abc123\"", "canary:"):
            self.assertIn(k, man)
        rows = [l.split("\t") for l in open(os.path.join(pkt, "verification/items.tsv"), encoding="utf8").read().splitlines()]
        self.assertEqual(len(rows), 6)                                # Arabic only: 2 + 2 sentences, 2 summaries of the new records
        self.assertTrue(all(len(r) == 4 and "Fake Author, Fake Book, p. " in r[3] for r in rows))
        fun = json.load(open(os.path.join(pkt, "verification/funnel.json")))
        self.assertEqual(fun["funnel"]["entities_packed"], 3)
        self.assertEqual(fun["funnel"]["sentences_packed"], 6)
        self.assertFalse(os.path.exists(os.path.join(pkt, "files/content/en")))
        self.assertIn("xcheck_ar: xcheck_unsupported", fun["drops"])

    def test_new_records(self):
        pkt = os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "packets", "vastminer-fakebook-1")
        d = open(os.path.join(pkt, "files/data/person/ali-ibn-zayd-al-halabi.yaml"), encoding="utf8").read()
        self.assertIn("id: person/ali-ibn-zayd-al-halabi", d)
        self.assertIn('label: { ar: "علي بن زيد الحلبي" }', d)            # Arabic only (founder relaxation of 2 Dec 2026; the manifest records it)
        self.assertIn("summary:\n  ar: ", d)
        self.assertIn("sources: [source/fakebook]", d)
        self.assertNotIn(" en:", d)
        self.assertTrue(os.path.exists(os.path.join(pkt, "files/content/ar/person/ali-ibn-zayd-al-halabi.md")))
        self.assertTrue(os.path.exists(os.path.join(pkt, "files/data/person/sad-ibn-muadh-al-ansari.yaml")))            # a card: label and summary...
        self.assertFalse(os.path.exists(os.path.join(pkt, "files/content/ar/person/sad-ibn-muadh-al-ansari.md")))      # ...and no page
        man = open(os.path.join(pkt, "manifest.yaml"), encoding="utf8").read()
        self.assertIn('"person/sad-ibn-muadh-al-ansari": {"label"', man)
        self.assertNotIn('"summary": {"en": "queued", "ur": "queued", "fr": "queued", "es": "queued", "tr": "queued", "id": "queued"}, "prose"} ', man)
        self.assertFalse(os.path.exists(os.path.join(pkt, "files/data/person/fulan-ibn-ulan.yaml")))                    # one fact that does not identify
        self.assertFalse(os.path.exists(os.path.join(pkt, "files/data/person/khalid-ibn-said-1.yaml")))                 # ambiguous: never created
        rows = open(os.path.join(pkt, "verification/items.tsv"), encoding="utf8").read()
        self.assertIn("person/sad-ibn-muadh-al-ansari#sum", rows)

    def test_slugs(self):
        e = {"class": "person", "died_ah": 270}
        taken = {"person/abu-al-ayna"}
        self.assertEqual(M.pick_slug("أبو العيناء", "abu-al-ayna", e, taken), "abu-al-ayna-d270")       # collision with a different person: the death year
        self.assertEqual(M.pick_slug("أبو العيناء", "abu-al-ayna", {"class": "person"}, taken | {"person/abu-al-ayna-ina"}), "abu-al-ayna-2")
        self.assertEqual(M.pick_slug("نول", "nul", {"class": "place"}, set()), "nul-x")                      # a Windows device name
        self.assertEqual(M.pick_slug("محمد بن علي", "", {"class": "person"}, set()), "muhammad-ibn-ali")  # the deterministic fallback
        self.assertEqual(M.pick_slug("محمد بن علي", "Muḥammad ibn ʿAlī!!", {"class": "person"}, set()), "muhammad-ibn-ali")
        self.assertEqual(M.pick_slug("أبو العيناء", "abu-al-ayna", {"class": "place"}, taken), "abu-al-ayna")   # ids are per class

    def test_summary_gate_and_one_fact_rule(self):
        f = [{"claim": "ولد سنة 200", "quote": "ولد في بغداد سنة 200 وتوفي بها"}]
        self.assertEqual(M.gate_summary("يذكر المصدر أنه ولد سنة 200", f), "")
        self.assertEqual(M.gate_summary("يذكر المصدر أنه ولد سنة 200 في العراق", f), "lexical_overlap_low")
        self.assertEqual(M.gate_summary("يذكر المصدر أنه ولد سنة 300 في العراق", f), "number_not_in_fact_summary")
        self.assertEqual(M.gate_summary(" ".join(["كلمة"] * 60), f), "summary_length")
        self.assertTrue(M.full_identification({"quote": "توفي سنة 270 للهجرة"}))
        self.assertTrue(M.full_identification({"quote": "كان قاضي القضاة ببغداد"}))
        self.assertFalse(M.full_identification({"quote": "من أهل مصر ذكره الناس"}))

    def test_openiti_headwords_become_window_breaks(self):
        txt = "######OpenITI#\n#META# x\n\n### | AUT المقدمات NOTMATCH\n# مقدمة طويلة " + "كلمة " * 5 + "\n~~PageV01P0001\n### ||| AUT التغلبي\n# التغلبي (000 - 100 هـ) نص " + "حدث " * 300 + "\n~~PageV01P0002\n### ||| AUT أبو ثور الكلبي\n# أبو ثور نص " + "حدث " * 300 + "\n__________\n~~حاشية\n~~PageV01P0003\n### ||| AUT الثالث\n# الثالث " + "حدث " * 300 + "\n~~PageV01P0004\n"
        pg = M.parse_openiti(txt)
        self.assertEqual([(p["vol"], p["pdf"]) for p in pg], [(1, 2), (1, 3), (1, 4)])       # the front matter (page 1: a level-1 heading) is skipped
        self.assertTrue(pg[0]["text"].startswith("## التغلبي"))
        self.assertNotIn("حاشية", pg[1]["text"])                        # footnotes dropped
        w = M.cut_windows(pg, {1: 0})
        self.assertEqual(w[0]["mode"], "entry")
        self.assertTrue(any(x["text"].startswith("## أبو ثور الكلبي") for x in w))     # a window starts at a headword
        self.assertEqual(w[0]["loc_style"], "p. {p}")

    def test_packet_size_limit(self):
        recs = {"person/p%d" % i: [{"record": "person/p%d" % i, "ar": []}] for i in range(30)}
        results = [{"id": "w%d" % i, "window": i, "entities": [{"record": "person/p%d" % i}]} for i in range(30)]
        self.assertEqual(M.PACKET_MAX, 25)
        self.assertGreater(len(recs), M.PACKET_MAX)

    def test_models_unloaded_after_the_batch(self):
        called = []
        orig = M.urllib.request.urlopen
        M.urllib.request.urlopen = lambda req, timeout=0: called.append(json.loads(req.data)) or type("R", (), {"read": lambda s: b""})()
        try:
            M.unload_models()
        finally:
            M.urllib.request.urlopen = orig
        self.assertEqual({c["model"] for c in called}, {M.MODEL1, M.MODEL2})
        self.assertTrue(all(c["keep_alive"] == 0 for c in called))


@unittest.skipUnless(HAVE_BOX, "bridge tools not found")
class TestCleanupGuardAndLock(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp(dir=ROOT)
        G.ROOT = os.path.join(self.root, "books")
        G.BRIDGE = os.path.join(self.root, "bridge")
        G.LOCK = os.path.join(self.root, "gpu.lock")
        G._first_seen.clear()
        self.wd = os.path.join(G.BRIDGE, "to-%s" % G.NAME, "work")
        os.makedirs(self.wd)
        os.makedirs(os.path.join(G.BRIDGE, "from-%s" % G.NAME, "results"))
        os.makedirs(os.path.join(G.ROOT, "bk"))

    def order(self, name="mine__bk-w1.json", local=True):
        json.dump({"id": name[:-5], "job": "mine", "book_dir": os.path.join(G.ROOT, "bk")} if local else {"id": name[:-5], "job": "mine"}, open(os.path.join(self.wd, name), "w"))

    def test_clean_blocked_until_mined(self):
        self.order()
        self.assertTrue(G.clean_blocked("ocrclean__bk.json"))                       # a mine order exists, no MINED yet
        open(os.path.join(G.ROOT, "bk", "MINED"), "w").write("x")
        self.assertFalse(G.clean_blocked("ocrclean__bk.json"))                      # mined: the cleanup may run
        os.remove(os.path.join(G.ROOT, "bk", "MINED"))
        open(os.path.join(G.ROOT, "bk", "MINE-SKIP"), "w").write("x")
        self.assertFalse(G.clean_blocked("ocrclean__bk.json"))                      # orchestrator's escape hatch

    def test_clean_waits_for_a_late_mine_order_then_proceeds(self):
        self.assertTrue(G.clean_blocked("ocrclean__bk.json", now=1000.0))           # no mine order yet: grace period (the order may be on its way)
        self.assertTrue(G.clean_blocked("ocrclean__bk.json", now=1000.0 + 599))
        self.assertFalse(G.clean_blocked("ocrclean__bk.json", now=1000.0 + 601))    # a book that will not be mined is cleaned after the grace
        self.assertFalse(G.clean_blocked("ocrclean__gone.json"))                    # no folder: nothing to keep
        self.assertFalse(G.clean_blocked("ocr__bk.json"))                           # only cleanup orders are held

    def test_lock_serialises_jobs(self):
        order = []
        a_in, a_out = threading.Event(), threading.Event()

        def first():
            with G.hold("mine", sleep=lambda s: time.sleep(0.01)):
                order.append("mine-start")
                a_in.set()
                a_out.wait(5)
                order.append("mine-end")

        t = threading.Thread(target=first)
        t.start()
        a_in.wait(5)

        def second():
            with G.hold("ocr", poll=0.01):
                order.append("ocr")
        t2 = threading.Thread(target=second)
        t2.start()
        time.sleep(0.2)
        self.assertEqual(order, ["mine-start"])                                      # OCR is waiting for the GPU
        a_out.set()
        t.join(5)
        t2.join(5)
        self.assertEqual(order, ["mine-start", "mine-end", "ocr"])

    def test_worker_files_import_and_hook(self):
        import ast
        for f in ("vast_worker.py", "ocr_job.py", "mine_job.py", "gpu_lock.py"):
            ast.parse(open(os.path.join(TOOLS, f), encoding="utf8").read())
        w = open(os.path.join(TOOLS, "vast_worker.py"), encoding="utf8").read()
        self.assertIn('order.get("job") == "mine"', w)
        self.assertIn("_keep_for_mining(f)", w)
        self.assertIn('0 if n.startswith("mine__") else 1 if n.startswith("ocr") else 2', w)


@unittest.skipUnless(HAVE_BOX, "bridge tools not found")
class TestShippedWindowAndMacSide(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.repo, cls.bdir = make_world(os.path.join(ROOT, "mac"))
        cls.cwd = os.getcwd()
        os.chdir(cls.repo)
        V.MINE = os.path.join(ROOT, "mac", "mine")
        V.PACKETS = os.path.join(ROOT, "mac", "packets")
        V.blocked = lambda texts: {}
        V.X.blocked = lambda texts: {}

    @classmethod
    def tearDownClass(cls):
        os.chdir(cls.cwd)

    def test_queue_defaults_to_the_feeder_box_and_checks(self):
        V.index_cmd(self.repo, ["person"], False)
        o = V.queue_cmd("fakebook")
        self.assertEqual((o["book_dir"], o["job"], o["source_id"]), ("/workspace/books/fakebook", "mine", "fakebook"))
        self.assertTrue(os.path.exists(os.path.join(os.environ["BRIDGE"], "to-%s/work/mine__fakebook-w1.json" % BOX)))
        self.assertIsNone(V.queue_cmd("fakebook"))                                    # already queued
        open(os.path.join(V.MINE, "STOP-MINER"), "w").write("x")
        os.remove(os.path.join(os.environ["BRIDGE"], "to-%s/work/mine__fakebook-w1.json" % BOX))
        self.assertIsNone(V.queue_cmd("fakebook"))                                    # STOP-MINER
        self.assertIsNone(V.queue_after_ocr("fakebook"))                              # the feeder helper never raises
        os.remove(os.path.join(V.MINE, "STOP-MINER"))
        self.assertIsNone(V.queue_cmd("nobook", source="source/nobook"))              # no register entry, no source record
        self.assertIsNotNone(V.queue_after_ocr("fakebook", push=False))

    def test_shipped_windows_queue_and_order_shape(self):
        V.prepare("fakebook", os.path.join(self.bdir, "book.txt"), V.book_config("fakebook"), None, 1, "auto")
        n = V.queue_cmd("fakebook", box="vast10")
        self.assertEqual(n, 1)
        o = json.load(open(os.path.join(os.environ["BRIDGE"], "to-vast10/work/mine__fakebook-1.json"), encoding="utf8"))
        self.assertEqual((o["window"], o["loc_style"], o["final"]), (1, "p. {p}", True))
        self.assertEqual(o["page_starts"][2][1], 1)
        self.assertNotIn("candidates", o)                                             # the box builds the shortlist from museum-index.tsv.gz

    def test_shortlist_from_the_index(self):
        V.index_cmd(self.repo, ["person"], False)
        idx = M.load_index()
        self.assertEqual(len(idx["rows"]), 4)
        ids = [c["id"] for c in M.shortlist(BOOK, idx)]
        self.assertIn("person/ahmad-ibn-ali", ids)
        self.assertEqual(sum(1 for i in ids if i.startswith("person/khalid")), 2)
        self.assertEqual(idx["rows"]["person/muhammad-ibn-yusuf"]["died_ah"], "300")
        self.assertGreater(int(idx["rows"]["person/muhammad-ibn-yusuf"]["ar_bytes"]), V.THIN)

    def test_link_guards(self):
        e = {"name": "n", "died_ah": 270, "facts": [{"quote": Q1}]}
        self.assertTrue(M.years_ok(e, {"died_ah": "272"}))
        self.assertFalse(M.years_ok(e, {"died_ah": "280"}))
        M.ask = Canned(links={"n": {"decision": "match", "id": "person/a", "feature": "none", "feature_quote": ""}})
        order = {"text": BOOK}
        res = {"eval_tokens": 0}
        c = {"person/a": {"id": "person/a", "label_ar": "", "label_en": "", "died_ah": "270"}}
        d = M.link_entity(order, dict(e, **{"class": "person"}), c, res, {"ref": "r", "pages": "p"})
        self.assertEqual((d["decision"], d["reason"]), ("ambiguous", "no_positive_feature_beyond_name"))
        M.ask = Canned(links={"n": {"decision": "match", "id": "person/a", "feature": "death_year", "feature_quote": Q1}})
        c["person/a"]["died_ah"] = "290"
        d = M.link_entity(order, dict(e, **{"class": "person"}), c, res, {"ref": "r", "pages": "p"})
        self.assertEqual(d["reason"], "year_mismatch_over_2")

    def test_ingest_regate_appends_prose_and_source(self):
        src = os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "packets", "vastminer-fakebook-1")
        if not os.path.exists(src):
            TestLocalBook.setUpClass.__func__(TestLocalBook)       # produce the packet first
            os.chdir(self.repo)
        V.blocked = lambda texts: {}
        n = V.ingest([BOX], self.repo)
        self.assertGreaterEqual(n, 0)
        p = os.path.join(V.PACKETS, "drafting", "vastminer-fakebook-1")
        self.assertTrue(os.path.exists(p))
        ar = open(os.path.join(p, "files/content/ar/person/ahmad-ibn-ali.md"), encoding="utf8").read()
        self.assertTrue(ar.startswith("---\nid: person/ahmad-ibn-ali\nlang: ar\n---\nفقيه بغدادي."))   # the thin page is kept, new sections after it
        self.assertIn("## التعريف", ar)
        self.assertIn("sources: [source/old, source/fakebook]", open(os.path.join(p, "files/data/person/ahmad-ibn-ali.yaml"), encoding="utf8").read())
        self.assertFalse(os.path.exists(os.path.join(p, "files/content/en")))      # no English text is produced by the miner
        self.assertFalse([f for f in os.listdir(os.path.join(p, "files/content")) if f != "ar"])

    def test_relation_ingest_preserves_printed_page(self):
        import yaml
        p = os.path.join(ROOT, "relation-page-packet")
        os.makedirs(os.path.join(p, "verification"), exist_ok=True)
        os.makedirs(os.path.join(self.repo, "schema"), exist_ok=True)
        os.makedirs(os.path.join(self.repo, "data/place"), exist_ok=True)
        with open(os.path.join(self.repo, "schema/predicates.yaml"), "w") as f:
            f.write("born_in: {domain: [person], range: [place]}\n")
        with open(os.path.join(self.repo, "data/place/baghdad.yaml"), "w") as f:
            f.write("id: place/baghdad\nclass: place\n")
        for fn, value in [("dossier.json", [{"record": "person/ahmad-ibn-ali", "facts": []}]), ("funnel.json", {"funnel": {}, "drops": {}})]:
            with open(os.path.join(p, "verification", fn), "w") as f:
                json.dump(value, f)
        with open(os.path.join(p, "verification/items.tsv"), "w") as f:
            f.write("")
        rel = {"record": "person/ahmad-ibn-ali", "type": "born_in", "target": "place/baghdad",
               "source": "source/fakebook", "quote": "ولد في بغداد سنة 200", "loc": "ج 1 ص 23"}
        with open(os.path.join(p, "manifest.yaml"), "w") as f:
            f.write('entities: ["person/ahmad-ibn-ali"]\nexclusions: []\ndata_source_additions: []\nrelation_additions: ' + json.dumps([rel]) + "\n")
        self.assertEqual(V.regate(p, self.repo), {})
        with open(os.path.join(p, "files/data/person/ahmad-ibn-ali.yaml")) as f:
            edge = yaml.safe_load(f)["relations"][0]
        self.assertIn("ج 1 ص 23", edge["note"])
        self.assertEqual(edge["sources"], ["source/fakebook"])

    def test_new_record_queue_rows_and_regate(self):
        self.test_ingest_regate_appends_prose_and_source()
        q = V.QUEUE_DIR()
        for lang in ("ur", "tr", "id", "en"):
            rows = [l.split("\t") for l in open(os.path.join(q, lang + ".tsv"), encoding="utf8").read().splitlines()]
            data = [r for r in rows if r[1] == "B-data" and r[3] == "sad-ibn-muadh-al-ansari"]
            self.assertEqual(len(data), 1)                                                      # label and summary of the new record: a B-data row
            self.assertEqual((data[0][5], data[0][6]), ("data/person/sad-ibn-muadh-al-ansari.yaml",) * 2)
            self.assertEqual([r for r in rows if r[1] == "A-prose" and r[3] == "sad-ibn-muadh-al-ansari"], [])   # a card has no page row
            self.assertEqual(len([r for r in rows if r[1] == "A-prose" and r[3] == "ali-ibn-zayd-al-halabi"]), 1)
        pend = [l.split("\t") for l in open(V.pending_path(), encoding="utf8").read().splitlines()]
        self.assertIn(["fr", "person", "sad-ibn-muadh-al-ansari"], [r[:3] for r in pend if r[4] == "data"])
        # fr and es data rows are released only when the English label exists
        d = os.path.join(self.repo, "data", "person", "sad-ibn-muadh-al-ansari.yaml")
        os.makedirs(os.path.dirname(d), exist_ok=True)
        open(d, "w", encoding="utf8").write('id: person/sad-ibn-muadh-al-ansari\nlabel: { ar: "x" }\n')
        self.assertEqual(V.release_fr_es(self.repo).get("fr", 0), 0)
        open(d, "w", encoding="utf8").write('id: person/sad-ibn-muadh-al-ansari\nlabel: { ar: "x", en: "Sad" }\n')
        self.assertGreaterEqual(V.release_fr_es(self.repo).get("fr", 0), 1)
        row = [l.split("\t") for l in open(os.path.join(q, "fr.tsv"), encoding="utf8").read().splitlines() if "sad-ibn-muadh" in l and "B-data" in l]
        self.assertEqual(len(row), 1)
        os.remove(d)                                                                            # now the new id "exists on main": the packet's entity is refused
        pdir = os.path.join(V.PACKETS, "drafting", "vastminer-fakebook-1")
        open(d, "w", encoding="utf8").write("id: x\n")
        bad = V.regate(pdir, self.repo)
        os.remove(d)
        self.assertIn("person/sad-ibn-muadh-al-ansari", bad)

    def test_ingest_writes_translation_queue_rows(self):
        self.test_ingest_regate_appends_prose_and_source()
        q = V.QUEUE_DIR()
        for lang in ("ur", "tr", "id", "en"):
            rows = [l.split("\t") for l in open(os.path.join(q, lang + ".tsv"), encoding="utf8").read().splitlines()]
            self.assertEqual(rows[0], V.QUEUE_HEAD.split("\t"))
            r = [x for x in rows if x[3] == "ahmad-ibn-ali"]
            self.assertEqual(len(r), 1)                       # one row per page per language, no duplicate on a second ingest
            self.assertEqual(r[0][1:3], ["A-prose", "person"])
            self.assertEqual((r[0][5], r[0][6]), ("content/ar/person/ahmad-ibn-ali.md", "content/%s/person/ahmad-ibn-ali.md" % lang))   # Arabic pivot
            self.assertEqual(r[0][4], "missing")
            self.assertGreater(int(r[0][7]), 0)
        for lang in ("fr", "es"):
            self.assertFalse(os.path.exists(os.path.join(q, lang + ".tsv")) and "ahmad-ibn-ali" in open(os.path.join(q, lang + ".tsv"), encoding="utf8").read())
        pend = open(V.pending_path(), encoding="utf8").read().splitlines()
        self.assertEqual(sorted(l.split("\t")[0] for l in pend if "ahmad-ibn-ali" in l), ["es", "fr"])
        V.ingest([BOX], self.repo)                            # idempotent
        self.assertEqual(sum(1 for l in open(os.path.join(q, "ur.tsv"), encoding="utf8") if "\tahmad-ibn-ali\t" in l), 1)
        # French and Spanish only after the English page exists
        self.assertEqual(V.release_fr_es(self.repo), {})
        en = os.path.join(self.repo, "content", "en", "person", "ahmad-ibn-ali.md")
        os.makedirs(os.path.dirname(en), exist_ok=True)
        open(en, "w", encoding="utf8").write("---\nid: person/ahmad-ibn-ali\n---\nEnglish page.\n")
        self.assertEqual(V.release_fr_es(self.repo), {"fr": 1, "es": 1})
        row = [l.split("\t") for l in open(os.path.join(q, "fr.tsv"), encoding="utf8").read().splitlines() if "ahmad-ibn-ali" in l][0]
        self.assertEqual((row[5], row[6]), ("content/en/person/ahmad-ibn-ali.md", "content/fr/person/ahmad-ibn-ali.md"))   # English pivot
        self.assertEqual(V.release_fr_es(self.repo), {})

    def test_regate_removes_an_entity_whose_quote_is_not_in_the_book(self):
        p = os.path.join(ROOT, "mac", "bad", "vastminer-fakebook-9")
        os.makedirs(os.path.join(p, "verification"))
        os.makedirs(os.path.join(p, "files/content/ar/person"))
        open(os.path.join(p, "files/content/ar/person/zzz.md"), "w", encoding="utf8").write("---\nid: person/zzz\n---\n## x\nجملة. {cite:fakebook p. 1}\n")
        json.dump([{"record": "person/zzz", "facts": [{"claim": "c", "quote": "عبارة ليست في الكتاب إطلاقا ولا قريبة منه", "page": 1, "window": 1}]}], open(os.path.join(p, "verification/dossier.json"), "w"))
        json.dump({"funnel": {}, "drops": {}}, open(os.path.join(p, "verification/funnel.json"), "w"))
        open(os.path.join(p, "verification/items.tsv"), "w").write("person/zzz#ar1\tt\tq\tr\n")
        open(os.path.join(p, "manifest.yaml"), "w").write('entities: ["person/zzz"]\nexclusions: []\ndata_source_additions: []\n')
        bad = V.regate(p, self.repo)
        self.assertEqual(list(bad), ["person/zzz"])
        self.assertFalse(os.path.exists(os.path.join(p, "files/content/ar/person/zzz.md")))
        self.assertIn('"what": "person/zzz"', open(os.path.join(p, "manifest.yaml"), encoding="utf8").read())

    def test_autostop_after_five_weak_packets(self):
        d = os.path.join(V.PACKETS, "drafting")
        for i in range(5):
            v = os.path.join(d, "vastminer-t-%d" % i, "verification")
            os.makedirs(v, exist_ok=True)
            json.dump({"pass": 8, "flagged": 4}, open(os.path.join(v, "firstpass.json"), "w"))
            os.utime(os.path.join(v, "firstpass.json"), (1000 + i, 1000 + i))
        stop, why = V.auto_stop([])
        self.assertTrue(stop, why)
        self.assertIn("first-pass", why)
        for i in range(5):
            json.dump({"pass": 9, "flagged": 1}, open(os.path.join(d, "vastminer-t-%d" % i, "verification", "firstpass.json"), "w"))
        self.assertFalse(V.auto_stop([])[0])
        spike = [{"drops": [{"reason": "quote_not_in_window", "stage": "x"}] * 60}]
        self.assertTrue(V.auto_stop(spike)[0])
        import shutil
        for i in range(5):
            shutil.rmtree(os.path.join(d, "vastminer-t-%d" % i))

    def test_first_pass_from_decision_tsv(self):
        p = os.path.join(ROOT, "mac", "fp", "vastminer-q-1")
        os.makedirs(os.path.join(p, "verification"))
        open(os.path.join(p, "verification/decision.tsv"), "w").write("item\tstatus\tverifier\tfix\na\tpass\t\t\nb\tpass\t\t\nc\tflagged\tgemini\t\nd\tmissing\t\t\n")
        self.assertEqual(V.first_pass(p), (2, 1))

    def test_add_source_and_append_sections(self):
        self.assertEqual(V.add_source("id: x\nsources: [a]\n", "source/b"), "id: x\nsources: [a, source/b]\n")
        self.assertEqual(V.add_source("id: x\nsources: [a, source/b]\n", "source/b"), "id: x\nsources: [a, source/b]\n")
        self.assertIsNone(V.add_source("id: x\nsources:\n  - a\n", "source/b"))
        self.assertEqual(V.append_sections("---\nid: x\n---\nold\n", "---\nid: x\n---\n## h\nnew\n"), "---\nid: x\n---\nold\n\n## h\nnew\n")



@unittest.skipUnless(HAVE_BOX, "bridge tools not found")
@unittest.skipUnless(HAVE_BOX, "the bridge tools are not on this machine")
class TestLeads(unittest.TestCase):
    """The Mac side of the leads for prose enrichment: the duplicate filter, the read-back of older results, and the counts."""
    def setUp(self):
        self.root = tempfile.mkdtemp(prefix="leads-", dir=ROOT)
        self.repo = os.path.join(self.root, "repo")
        os.makedirs(os.path.join(self.repo, "data", "person"))
        os.makedirs(os.path.join(self.repo, "content", "ar", "person"))
        open(os.path.join(self.repo, "data", "person", "a.yaml"), "w", encoding="utf8").write("summary:\n  ar: كان فقيها من أهل بغداد.\n")
        open(os.path.join(self.repo, "content", "ar", "person", "a.md"), "w", encoding="utf8").write("ولد في مدينة بغداد سنة مئتين، ثم رحل إلى الشام.\n")
        self.old = V.LEADS
        V.LEADS = os.path.join(self.root, "leads")

    def tearDown(self):
        V.LEADS = self.old

    def fact(self, claim, quote):
        return {"claim": claim, "quote": quote, "source": "fakebook", "page": 3, "loc": "p. 3"}

    def test_duplicate_filter_keeps_only_what_the_record_does_not_say(self):
        lead = {"book": "fakebook", "window": 1, "entity": "person/a", "status": "existing_not_thin", "facts": [
            self.fact("كان فقيها من أهل بغداد.", "وكان فقيها من اهل بغداد معروفا"),            # the claim is already in the data
            self.fact("مولده ببغداد.", "ولد في مدينة بغداد سنة مئتين"),                          # the quote is already in the page
            self.fact("سمع الحديث بالكوفة.", "وسمع الحديث بالكوفة من شيوخها"),                  # new: kept
            self.fact("له كتاب.", "له كتاب")]}                                                  # a quote under three words is never written
        kept = V.filter_lead(lead, self.repo, {})["facts"]
        self.assertEqual([f["claim"] for f in kept], ["سمع الحديث بالكوفة."])
        new = dict(lead, entity={"proposed_id": "person/b", "class": "person", "label_ar": "ب"}, status="new")
        self.assertEqual(len(V.filter_lead(new, self.repo, {})["facts"]), 3)                    # a new record has nothing to compare with

    def test_write_once_per_entity_and_window_with_counts(self):
        mined = {"id": "fakebook-w1", "book": "fakebook", "window": 1, "model": "m", "leads": [
            {"book": "fakebook", "window": 1, "entity": "person/a", "status": "existing_not_thin",
             "facts": [self.fact("سمع الحديث بالكوفة.", "وسمع الحديث بالكوفة من شيوخها"), self.fact("مولده ببغداد.", "ولد في مدينة بغداد سنة مئتين")]},
            {"book": "fakebook", "window": 1, "entity": "person/a", "status": "existing_not_thin", "facts": [self.fact("كان فقيها من أهل بغداد.", "وكان فقيها من اهل بغداد معروفا")]}]}
        older = {"id": "fakebook-w2", "book": "fakebook", "window": 2, "model": "m", "entities": [
            {"record": "person/c", "class": "person", "new": True, "label_ar": "ج", "source_id": "fakebook", "summary_ar": "ملخص",
             "facts": [{"claim": "مات بمكة.", "quote": "ومات بمكة في تلك السنة", "page": 4, "loc": "p. 4"}]},
            {"record": "work/w", "class": "work", "new": True, "label_ar": "كتاب", "source_id": "fakebook", "summary_ar": "عمل ذكر", "card_only": True,
             "facts": [{"claim": "عمل ذكر", "quote": "وله كتاب في الفقه", "page": 4, "loc": "p. 4"}]},
            {"record": "person/a", "class": "person", "relation_only": True, "facts": []}]}
        n = V.write_leads(self.repo, [mined, older])
        self.assertEqual((n["leads_existing"], n["leads_new"], n["facts_in_leads"], n["facts_dropped_duplicate_or_rule"]), (1, 1, 2, 2))
        lines = [json.loads(x) for x in open(os.path.join(V.LEADS, "fakebook.jsonl"), encoding="utf8")]
        self.assertEqual([(d["window"], d["status"], len(d["facts"])) for d in lines], [(1, "existing_not_thin", 1), (2, "new", 1)])
        self.assertTrue(lines[1]["backfilled"])
        self.assertEqual(lines[1]["facts"][0]["source"], "fakebook")
        self.assertEqual(sum(V.write_leads(self.repo, [mined, older]).values()), 0)             # a result is read once
        t = V.leads_totals()
        self.assertEqual((t["leads_existing"], t["leads_existing_not_thin"], t["leads_new"], t["facts_in_leads"]), (1, 1, 1, 2))


@unittest.skipUnless(HAVE_BOX, "the bridge tools are not on this machine")
class TestLeadAnchor(unittest.TestCase):
    """Homonyms are never joined by label (DeepSeek's report of 6 Dec 2026: four Wasitis under person/al-wasiti, three Hamidis under person/al-hamidi)."""
    INDEX = {"person/al-wasiti": ({"الواسطي", "علي", "الحسين"}, "733"), "person/al-hamidi": ({"الحميدي", "عبدالله", "الزبير"}, "219")}

    def lead(self, entity, headword, died, window, page, status="existing_thin"):
        return {"book": "alam-zirikli", "window": window, "entity": entity, "status": status,
                "anchor": {"headword": headword, "heading": "", "died_ah": died, "page": page, "loc": "vol. 3 p. %d" % page},
                "facts": [{"claim": "ادعاء", "quote": "نص من الكتاب هنا", "source": "al-aalam", "page": page, "loc": "vol. 3 p. %d" % page}]}

    def test_a_match_stays_only_when_name_and_death_year_fit_the_entry(self):
        same = V.anchor_lead(self.lead("person/al-hamidi", "عبد الله بن الزبير الحميدي", 219, 1810, 87), self.INDEX)
        self.assertEqual((same["entity"], same["status"], same["entry"]), ("person/al-hamidi", "existing_thin", "alam-zirikli:w1810:p87"))
        fasi = V.anchor_lead(self.lead("person/al-hamidi", "الحميدي", 1003, 1972, 174), self.INDEX)          # the Maliki judge of Fas: same nisba, another man
        self.assertEqual((fasi["status"], fasi["entity"]["was_linked_to"], fasi["entity"]["why"]), ("new", "person/al-hamidi", "death_year_differs"))
        other = V.anchor_lead(self.lead("person/al-hamidi", "محمد بن أحمد الفاسي", None, 3306, 296), self.INDEX)
        self.assertEqual((other["status"], other["entity"]["why"]), ("new", "headword_not_in_record_names"))
        self.assertNotEqual(fasi["entity"]["entry_id"], other["entity"]["entry_id"])
        unknown = V.anchor_lead(self.lead("person/not-indexed", "فلان", None, 5, 9), self.INDEX)
        self.assertEqual((unknown["entity"], unknown["link_unverified"]), ("person/not-indexed", "record not in the museum index"))

    def test_new_leads_are_keyed_by_entry_not_by_the_proposed_id(self):
        wasitis = [V.anchor_lead(self.lead({"proposed_id": "person/al-wasiti", "class": "person", "label_ar": "الواسطي", "drafted": True}, "الواسطي", None, w, p, "new"),
                                 self.INDEX) for w, p in ((1596, 314), (2156, 274), (2114, 251), (2969, 87))]
        self.assertEqual(len({l["entity"]["entry_id"] for l in wasitis}), 4)                                 # four entries, four men
        self.assertEqual(len({V.lead_key(l) for l in wasitis}), 4)
        self.assertTrue(all(l["entity"]["proposed_id"] == "person/al-wasiti" and l["anchor"]["page"] for l in wasitis))

    def test_the_miner_writes_the_anchor(self):
        text = "## أحمد بن علي الواسطي\nكان فقيها من أهل واسط وتوفي سنة ثلاثمئة.\n"
        order = {"book": "b", "window": 7, "text": text, "source_id": "s", "loc_style": "p. {p}"}
        e = {"name": "أحمد بن علي الواسطي", "class": "person", "died_ah": 300, "link": {"decision": "match", "id": "person/x"},
             "facts": [{"claim": "كان فقيها.", "quote": "كان فقيها من أهل واسط", "page": 12}]}
        import collections
        l = M.window_leads(order, [e], {"person/x": {"ar_bytes": 0, "en_bytes": 0}}, {"entities": []}, collections.Counter())[0]
        self.assertEqual((l["anchor"]["headword"], l["anchor"]["heading"], l["anchor"]["died_ah"], l["anchor"]["page"], l["anchor"]["loc"]),
                         ("أحمد بن علي الواسطي", "أحمد بن علي الواسطي", 300, 12, "p. 12"))


class TestOcrYield(unittest.TestCase):
    """The OCR gives way to any other work at a page batch, saves its place, reports, and resumes at the right page (founder, 5 Dec 2026)."""

    def setUp(self):
        self.root = tempfile.mkdtemp(dir=ROOT)
        G.BRIDGE = os.path.join(self.root, "bridge")
        G.LOCK = os.path.join(self.root, "gpu.lock")
        self.wd = os.path.join(G.BRIDGE, "to-%s" % G.NAME, "work")
        self.rd = os.path.join(G.BRIDGE, "from-%s" % G.NAME, "results")
        os.makedirs(self.wd)
        os.makedirs(self.rd)
        G.YIELD_GRACE, G.YIELD_MAX = 600.0, 7200.0
        self.items = [{"pdf": "/x/b.pdf", "page": n, "out": os.path.join(self.root, "out", "b", "%04d.txt" % n)} for n in range(1, 41)]
        self.todos, self.t = [], [0.0]
        self.rep = O.Reporter("bk", "qari", len(self.items), name=G.NAME, bridge=G.BRIDGE, push=False, message=False, clock=lambda: self.t[0], items=self.items)
        self.sent = []
        self.rep.send = lambda subject, body: self.sent.append(subject)
        self.rep.message = True

    def order(self, name):
        json.dump({"id": name[:-5], "job": "x"}, open(os.path.join(self.wd, name), "w"))

    def finish(self, name):
        json.dump({"id": name[:-5], "ok": True}, open(os.path.join(self.rd, name), "w"))

    def launcher(self, arrivals=None, fail_at=None):
        """The engine, canned: 16 pages per look at the work folder; arrivals {pages done in this launch: order file that appears then}."""
        arrivals = dict(arrivals or {})

        def launch(todo, ignore):
            self.todos.append(todo[0]["page"])
            done = 0
            for it in todo:
                if done and done % 16 == 0 and G.pending_orders(set(ignore)):
                    return {"seconds": 1.0, "pages": done, "yielded": True}
                if fail_at and it["page"] == fail_at:
                    raise RuntimeError("engine failed: out of memory")
                os.makedirs(os.path.dirname(it["out"]), exist_ok=True)
                open(it["out"] + ".tmp", "w").write("text %d\n" % it["page"])
                os.replace(it["out"] + ".tmp", it["out"])
                done += 1
                if done in arrivals:
                    self.order(arrivals.pop(done))
            return {"seconds": 1.0, "pages": done, "yielded": False}
        return launch

    def mine_step(self, name, rounds=2):
        """The other worker, canned: holds the GPU lock while it works for `rounds` polls, then writes the result."""
        state = {"n": 0, "lock": None}

        def sleep(s):
            self.t[0] += s
            if state["n"] == 0:
                state["lock"] = G.hold("mine")
                state["lock"].__enter__()
            state["n"] += 1
            if state["n"] > rounds:
                self.finish(name)
                state["lock"].__exit__(None, None, None)
        return sleep

    def test_pending_orders_definition(self):
        for n in ("ocr__a.json", "ocrclean__a.json", "mine__a-w1.json", "crawl__x.json", "ext__a.json", "research__a.json", "harvest__a.json", "transcribe__a.json", "x.txt"):
            open(os.path.join(self.wd, n), "w").write("{}")
        self.finish("research__a.json")
        self.assertEqual(G.pending_orders(), ["crawl__x.json", "ext__a.json", "harvest__a.json", "mine__a-w1.json", "transcribe__a.json"])

    def test_ocr_alone_finishes_without_yielding(self):
        st = O.drive(self.items, self.launcher(), report=self.rep)
        self.assertEqual((st["pages"], st["yields"], self.todos), (40, [], [1]))
        self.assertEqual([e for e, d in self.rep.log], ["finished"])
        p = json.load(open(self.rep.path()))
        self.assertEqual((p["pages_done"], p["pages_total"], p["pages_pending"], p["percent"], p["last_event"]), (40, 40, 0, 100.0, "finished"))
        self.assertEqual(p["pending_ranges"], {})
        self.assertTrue(all(os.path.exists(i["out"]) for i in self.items))

    def test_mine_order_mid_book_preempts_and_ocr_resumes_at_the_right_page(self):
        sleep = self.mine_step("mine__bk-w1.json")
        st = O.drive(self.items, self.launcher({5: "mine__bk-w1.json"}), report=self.rep, wait=lambda ign: G.yield_wait(ign, sleep=sleep, now=lambda: self.t[0]))
        self.assertEqual(self.todos, [1, 17])                      # the batch of 16 pages finished, then the next launch starts at page 17
        self.assertEqual([e for e, d in self.rep.log], ["yielded to mine__bk-w1", "resumed", "finished"])
        self.assertEqual([d for e, d in self.rep.log], [16, 16, 40])
        self.assertEqual(st["yields"][0]["reason"], "done")
        self.assertEqual(st["pages"], 40)
        outs = [open(i["out"]).read() for i in self.items]
        self.assertEqual(outs, ["text %d\n" % n for n in range(1, 41)])    # no page lost, none twice, none half written
        self.assertFalse([f for f in os.listdir(os.path.join(self.root, "out", "b")) if f.endswith(".tmp")])
        self.assertFalse(G.is_held())                                # the lock is free when the job is over

    def test_progress_pending_ranges_after_a_yield(self):
        seen = []
        wait = lambda ign: (seen.append(json.load(open(self.rep.path()))), self.finish("crawl__x.json"), {"reason": "done", "waited": 0, "orders": []})[2]
        O.drive(self.items, self.launcher({5: "crawl__x.json"}), report=self.rep, wait=wait)
        y = [s for s in seen if s["last_event"].startswith("yielded")][0]
        self.assertEqual((y["pages_done"], y["pages_pending"], y["pending_ranges"]), (16, 24, {"b.pdf": "17-40"}))   # a box handover names these pages in its `pages` field

    def test_failing_mine_order_does_not_stall_the_ocr(self):
        """A pending order that nobody works on (worker down, bad order): after the grace period the OCR resumes beside it and leaves it alone."""
        self.order("mine__dead-w1.json")

        def sleep(s):
            self.t[0] += s
        st = O.drive(self.items, self.launcher(), report=self.rep, wait=lambda ign: G.yield_wait(ign, sleep=sleep, now=lambda: self.t[0]))
        self.assertEqual(st["yields"][0]["reason"], "grace")
        self.assertEqual(st["pages"], 40)
        self.assertFalse(os.path.exists(os.path.join(self.rd, "mine__dead-w1.json")))     # untouched
        self.assertEqual(self.todos, [1])                          # and it did not make the OCR yield a second time

    def test_a_job_that_never_finishes_is_marked_failed_at_the_cap(self):
        self.order("mine__slow-w1.json")
        orig = G.is_held
        G.is_held = lambda: True                                   # somebody keeps the GPU busy
        try:
            def sleep(s):
                self.t[0] += s
            st = O.drive(self.items, self.launcher(), report=self.rep, wait=lambda ign: G.yield_wait(ign, sleep=sleep, now=lambda: self.t[0]))
        finally:
            G.is_held = orig
        self.assertEqual(st["yields"][0]["reason"], "cap")
        r = json.load(open(os.path.join(self.rd, "mine__slow-w1.json")))
        self.assertFalse(r["ok"])
        self.assertIn("cap", r["error"])
        self.assertEqual(st["pages"], 40)

    def test_two_preemptions_in_one_book(self):
        a, b = self.mine_step("mine__a-w1.json"), self.mine_step("mine__b-w1.json")
        steps = iter([a, b])
        n = {"launch": 0}
        base = self.launcher({3: "mine__a-w1.json"})
        base2 = self.launcher({3: "mine__b-w1.json"})

        def launch(todo, ignore):
            n["launch"] += 1
            return (base if n["launch"] == 1 else base2)(todo, ignore)
        st = O.drive(self.items, launch, report=self.rep, wait=lambda ign: G.yield_wait(ign, sleep=next(steps), now=lambda: self.t[0]))
        self.assertEqual([e.split(" to ")[0] for e, d in self.rep.log], ["yielded", "resumed", "yielded", "resumed", "finished"])
        self.assertEqual(self.todos, [1, 17, 33])
        self.assertEqual(len(st["yields"]), 2)
        self.assertEqual(st["pages"], 40)

    def test_failure_is_reported_and_raised(self):
        with self.assertRaises(RuntimeError):
            O.drive(self.items, self.launcher(fail_at=5), report=self.rep)
        self.assertTrue(self.rep.log[-1][0].startswith("failed: engine failed"))
        self.assertTrue(json.load(open(self.rep.path()))["last_event"].startswith("failed:"))

    def test_messages_one_per_event_and_no_quick_resume(self):
        sleep = self.mine_step("mine__bk-w1.json", rounds=1)
        O.drive(self.items, self.launcher({5: "mine__bk-w1.json"}), report=self.rep, wait=lambda ign: G.yield_wait(ign, sleep=sleep, now=lambda: self.t[0]))
        self.assertEqual(len(self.sent), 2)                          # yielded, finished: the resume 30 s after the yield sends nothing
        self.assertTrue(self.sent[0].startswith("ocr bk on %s: yielded to mine__bk-w1 16/40" % G.NAME))
        self.assertEqual(self.sent[1], "ocr bk on %s: finished 40/40" % G.NAME)

    def test_progress_is_committed_and_pushed_and_a_failed_push_does_not_stop_the_ocr(self):
        import subprocess
        bare, work = os.path.join(self.root, "origin.git"), os.path.join(self.root, "clone")
        subprocess.run(["git", "init", "-q", "--bare", "-b", "main", bare], check=True)
        subprocess.run(["git", "clone", "-q", bare, work], check=True, capture_output=True)
        subprocess.run(["git", "-C", work, "config", "user.email", "t@t"], check=True)
        subprocess.run(["git", "-C", work, "config", "user.name", "t"], check=True)
        open(os.path.join(work, "README"), "w").write("x")
        subprocess.run("cd %s && git add README && git commit -q -m i && git push -q origin HEAD:main" % work, shell=True, check=True, capture_output=True)
        rep = O.Reporter("bk", "qari", 40, name=G.NAME, bridge=work, push=True, message=False, items=self.items)
        rep("yielded to mine__bk-w1", 16, 5.0)
        log = subprocess.run(["git", "-C", bare, "log", "--format=%s", "main"], capture_output=True, text=True).stdout.splitlines()
        self.assertEqual(log[0], "ocr progress bk 16/40 yielded to mine__bk-w1")
        files = subprocess.run(["git", "-C", bare, "show", "--stat", "--format=", "main"], capture_output=True, text=True).stdout
        self.assertIn("from-%s/progress/ocr__bk.json" % G.NAME, files)
        self.assertEqual(files.count("|"), 1)                                  # that file only
        shutil.rmtree(bare)                                                    # the remote disappears: the push fails
        rep2 = O.Reporter("bk", "qari", 40, name=G.NAME, bridge=work, push=True, message=False, items=self.items)
        st = O.drive(self.items, self.launcher(), report=rep2)                 # the OCR goes on and finishes
        self.assertEqual(st["pages"], 40)
        self.assertEqual(json.load(open(rep2.path()))["last_event"], "finished")


@unittest.skipUnless(HAVE_BOX, "bridge tools not found")
class TestProgressOnTheMac(unittest.TestCase):
    def test_sync_appends_one_board_line_per_event_and_keeps_the_table(self):
        import vast_sync
        root = tempfile.mkdtemp(dir=ROOT)
        vast_sync.PG, vast_sync.BR = os.path.join(root, "pg"), os.path.join(root, "br")
        os.makedirs(vast_sync.PG)
        pf = os.path.join(vast_sync.BR, "from-vast7", "progress")
        os.makedirs(pf)
        rec = {"book": "itqan", "box": "vast7", "engine": "qari", "pages_done": 16, "pages_total": 40, "percent": 40.0, "last_event": "yielded to mine__itqan-w3", "time": "2026-12-05T14:30:00"}
        json.dump(rec, open(os.path.join(pf, "ocr__itqan.json"), "w"))
        lines = vast_sync.ocr_progress()
        self.assertEqual(lines, ["- [2026-12-05 14:30] vast7 OCR itqan: yielded to mine__itqan-w3, 16/40 pages (40.0%)"])
        self.assertEqual(vast_sync.ocr_progress(), [])                          # unchanged: nothing appended again
        json.dump(dict(rec, last_event="finished", pages_done=40, percent=100.0, time="2026-12-05T15:00:00"), open(os.path.join(pf, "ocr__itqan.json"), "w"))
        self.assertEqual(len(vast_sync.ocr_progress()), 1)
        board = open(os.path.join(vast_sync.PG, "BOARD.md"), encoding="utf8").read()
        self.assertEqual(board.count("vast7 OCR itqan"), 2)
        tsv_rows = open(os.path.join(vast_sync.PG, "vast", "ocr-progress.tsv"), encoding="utf8").read().splitlines()
        self.assertEqual(tsv_rows, ["book\tbox\tdone\ttotal\tlast_event\ttime", "itqan\tvast7\t40\t40\tfinished\t2026-12-05T15:00:00"])

    def test_cleanup_never_deletes_progress_of_an_unfinished_book(self):
        import bridge_cleanup
        self.assertTrue(bridge_cleanup.protected("from-vast7/progress/ocr__itqan.json", set()))
        self.assertFalse(bridge_cleanup.protected("from-vast7/progress/ocr__itqan.json", {"itqan"}))   # book received: the file may go
        self.assertFalse(bridge_cleanup.protected("from-vast7/results/mine__itqan-1.json", set()))


@unittest.skipUnless(HAVE_BOX, "bridge tools not found")
class TestFidelity(unittest.TestCase):
    """The pilot of 5 Dec 2026 (3 packets, first-pass 56 percent): paraphrase drift, quotes that do not identify the entity, front matter as windows."""

    def test_prompts(self):
        self.assertNotIn("NEVER copy the ORIGINAL WORDING", M.DRAFT)
        self.assertIn("STAY AS CLOSE AS POSSIBLE", M.DRAFT)
        self.assertIn("NEVER add a verb, adverb, adjective, qualifier, motive, cause, duration, number or relation", M.DRAFT)
        self.assertIn("write NOTHING for it", M.DRAFT)                       # a pronoun-only fact
        self.assertIn("makes supported false", M.XCHECK)
        self.assertIn("antecedent", M.XCHECK)
        self.assertIn('"item": <id>, \"supported\"' if False else '\"supported\": true|false', M.XCHECK)   # the outside verifiers' schema is kept
        fam = lambda m: m.split(":")[0].rstrip("0123456789.")
        self.assertNotEqual(fam(M.MODEL1)[:4], fam(M.MODEL2)[:4])             # model 2 is a different family from model 1

    def test_lexical_gate(self):
        claim, quote, label = "استقرت في مدينة حلب", "ثم استقرت بحلب وتوفيت فيها", "فاطمة بنت أحمد"
        faithful = "استقرت فاطمة بنت أحمد في مدينة حلب"
        self.assertGreaterEqual(M.lexical_overlap(faithful, claim, quote, label), 0.8)
        for embellished in ("اختارت فاطمة بنت أحمد حلب مكانا لإقامتها النهائية", "استقرت فاطمة في حلب سنوات طويلة", "استقرت فاطمة في حلب وكتبت كتابا فنيا وتقنيا"):
            self.assertLess(M.lexical_overlap(embellished, claim, quote, label), 0.8, embellished)
        self.assertEqual(M.stem("والتبسط"), M.stem("التبسط"))
        self.assertEqual(M.stem(M.norm("كتابها")), M.stem(M.norm("كتاب")))

    def test_embellished_sentence_is_dropped_faithful_kept_never_rewritten(self):
        text = "1 - فاطمة بنت أحمد: استقرت في مدينة حلب وتوفيت فيها سنة 300 للهجرة.\n"
        order = {"id": "mine__t-w1", "window": 1, "book": "t", "text": text, "page_starts": [[0, 1]], "loc_style": "p. {p}", "source": "source/t", "source_id": "t",
                 "source_ref": "T", "candidates": [{"id": "person/fatima", "label_ar": "فاطمة بنت أحمد", "label_en": "", "died_ah": "300", "ar_bytes": "0", "en_bytes": "0", "summary": ""}],
                 "_index": {"rows": {}, "names": {}}}
        ext = {"entities": [{"name": "فاطمة بنت أحمد", "class": "person", "died_ah": 300, "facts": [
            {"claim": "استقرت في مدينة حلب", "quote": "استقرت في مدينة حلب وتوفيت فيها", "topic": "life"},
            {"claim": "توفيت سنة 300 للهجرة", "quote": "وتوفيت فيها سنة 300 للهجرة", "topic": "death"},
            {"claim": "حدثت في حلب", "quote": "استقرت في مدينة حلب", "topic": "events"}]}]}
        link = {"فاطمة بنت أحمد": {"decision": "match", "id": "person/fatima", "feature": "death_year", "feature_quote": "توفيت فيها سنة 300 للهجرة"}}
        c = Canned(extract=ext, links=link)
        base = c.__call__

        def drift(model, prompt, fmt=None):
            if "You write sentences for a museum" in prompt:
                sents = [{"fact": 1, "text": "اختارت فاطمة بنت أحمد حلب مكانا لإقامتها النهائية"},          # drift: motive and finality added
                         {"fact": 2, "text": "توفيت فاطمة بنت أحمد سنة 300 للهجرة في المدينة"},
                         {"fact": 3, "text": "حدثت فاطمة بنت أحمد في حلب"}]
                return json.dumps({"sentences": sents}, ensure_ascii=False), 1.0, 5
            return base(model, prompt, fmt)
        M.ask = drift
        res = {"eval_tokens": 0, "drops": [], "questions": [], "new_candidates": [], "entities": [], "funnel": {}}
        M.process_window(order, res)
        reasons = [(d["stage"], d["reason"]) for d in res["drops"]]
        self.assertIn(("draft_gate_ar", "lexical_overlap_low"), reasons)
        e = res["entities"][0]
        self.assertEqual([x["n"] for x in e["ar"]], [2, 3])                                  # the faithful sentences stay, word for word as the model wrote them
        self.assertEqual(e["ar"][0]["text"], "توفيت فاطمة بنت أحمد سنة 300 للهجرة في المدينة")
        self.assertEqual(res["funnel"]["sentences_gate_pass_ar"] - res["funnel"]["sentences_lexical_pass_ar"], 1)

    def test_pronoun_only_fact_is_dropped_and_the_excerpt_is_the_whole_sentence(self):
        text = "1 - أحمد بن علي: كان فقيها ببغداد وتوفي سنة 270 للهجرة.\nوكلاهما حدث بها وروى عنها كثيرا.\n2 - علي بن زيد: تفقه بحلب."
        s, prev = M.sentence_around(text, "كان فقيها ببغداد وتوفي سنة 270")
        self.assertEqual(s, "1 - أحمد بن علي: كان فقيها ببغداد وتوفي سنة 270 للهجرة.")      # the quote's full sentence, never a fragment
        self.assertEqual(M.identifies("أحمد بن علي", s, prev), s)
        s2, prev2 = M.sentence_around(text, "حدث بها وروى عنها")
        self.assertEqual(M.identifies("أحمد بن علي", s2, prev2), (prev2 + " " + s2).strip())  # founder, 5 Dec 2026: the sentence before names him: head + sentence
        self.assertEqual(M.identifies("أحمد بن علي", s2, "قال أحمد بن علي الشيخ."), "قال أحمد بن علي الشيخ. " + s2)
        self.assertEqual(M.identifies("أحمد بن علي", s2, "ثم ذهب إلى مصر."), "")                   # no antecedent at all: still dropped
        order = {"id": "mine__t-w1", "window": 1, "book": "t", "text": text, "page_starts": [[0, 1]], "loc_style": "p. {p}", "source": "source/t", "source_id": "t",
                 "source_ref": "T", "candidates": [], "_index": {"rows": {}, "names": {}}}
        ext = {"entities": [{"name": "أحمد بن علي", "class": "person", "facts": [
            {"claim": "كان فقيها", "quote": "كان فقيها ببغداد وتوفي سنة 270 للهجرة", "topic": "life"},
            {"claim": "حدث وروى", "quote": "حدث بها وروى عنها كثيرا", "topic": "other"}]}]}
        M.ask = Canned(extract=ext)
        res = {"eval_tokens": 0, "drops": [], "questions": [], "new_candidates": [], "entities": [], "funnel": {}}
        M.process_window(order, res)
        self.assertEqual(res["funnel"].get("facts_not_identifying", 0), 0)                            # the head sentence before names him, so both facts identify
        self.assertEqual(res["funnel"]["facts_gate_pass"], 2)

    def test_excerpt_goes_to_the_checker_and_to_items(self):
        sent, prev = M.sentence_around(BOOK, Q2)
        exc = M.trim_words(M.identifies("أحمد بن علي البغدادي", sent, prev), Q2)
        self.assertIn("أحمد بن علي البغدادي", exc)                                           # the entry's own sentence with its headword, not the bare quote
        self.assertGreater(len(exc.split()), len(Q2.split()))
        self.assertLessEqual(len(exc.split()), 60)
        long_sentence = "أحمد بن علي: " + " ".join(["حدث"] * 100) + " وسمع من سفيان بن عيينة " + " ".join(["حدث"] * 100) + "."
        self.assertLessEqual(len(M.trim_words(long_sentence, "وسمع من سفيان بن عيينة").split()), 60)
        self.assertIn("وسمع من سفيان بن عيينة", M.trim_words(long_sentence, "وسمع من سفيان بن عيينة"))   # a long sentence is cut around the quote, never inside it

    def test_openiti_front_matter_skipped_and_headings_of_other_levels_are_not_entries(self):
        txt = ("######OpenITI#\n### | AUT مقدمة المحقق\n# نص المقدمة " + "كلمة " * 30 + "\n~~PageV01P0001\n### || AUT باب\n# نص " + "كلمة " * 30 + "\n~~PageV01P0002\n"
               "### ||| AUT الأول\n# الأول (1 - 100 هـ) " + "حدث " * 40 + "\n~~PageV01P0003\n### ||| AUT الثاني\n# الثاني " + "حدث " * 40 + "\n~~PageV01P0004\n")
        pg = M.parse_openiti(txt)
        self.assertEqual([p["pdf"] for p in pg], [3, 4])
        self.assertTrue(pg[0]["text"].startswith("## الأول"))
        self.assertEqual(len(M.parse_openiti(txt, skip_front=False)), 4)

    def test_queue_a_range_of_windows(self):
        repo, bdir = make_world(os.path.join(ROOT, "range"))
        cwd = os.getcwd()
        os.chdir(repo)
        V.MINE = os.path.join(ROOT, "range", "mine")
        try:
            o = V.queue_cmd("fakebook", start=800, limit_windows=811)
            self.assertEqual((o["id"], o["start"], o["book_limit"]), ("mine__fakebook-w800", 800, 811))
            os.remove(os.path.join(os.environ["BRIDGE"], "to-%s/work/mine__fakebook-w800.json" % BOX))
        finally:
            os.chdir(cwd)


@unittest.skipUnless(HAVE_BOX, "tools/mine_job.py not available")
class TestRelations(unittest.TestCase):
    TEXT = "## حمد الخطابي\n(319 - 388 ه) حمد بن محمد البستي، أبو سليمان: فقيه محدث، ولد في بست وتوفي في بلخ سنة 388 ه.\n## آخر\nكان آخر في دمشق."
    IDX = {"rows": {"place/bust": {"id": "place/bust", "class": "place", "label_ar": "بست", "label_en": "Bust"},
                    "place/balkh": {"id": "place/balkh", "class": "place", "label_ar": "بلخ", "label_en": "Balkh"},
                    "person/bust": {"id": "person/bust", "class": "person", "label_ar": "بست", "label_en": "x"}},
           "names": {"بست": ["place/bust", "person/bust"], "بلخ": ["place/balkh"]}}

    def run_gate(self, rels):
        import collections
        fun, drops = collections.Counter(), []
        order = {"page_starts": [[0, 1]], "loc_style": "p. {p}"}
        out = M.gate_relations(order, self.TEXT, M.norm(self.TEXT), "حمد الخطابي", "person", rels, self.IDX, fun, drops)
        return out, fun, drops

    def test_resolves_by_class_and_never_guesses(self):
        self.assertEqual(M.resolve_object(self.IDX, "بلخ", "place"), "place/balkh")
        self.assertEqual(M.resolve_object(self.IDX, "بست", "place"), "place/bust")      # two records share the name, one is a person
        self.assertEqual(M.resolve_object(self.IDX, "بست", "group"), "")

    def test_a_good_relation_passes_and_the_bad_ones_are_counted(self):
        good = {"predicate": "died_in", "object": "بلخ", "object_class": "place", "quote": "ولد في بست وتوفي في بلخ سنة 388 ه"}
        out, fun, drops = self.run_gate([good,
            dict(good, predicate="ruled_over"),                                              # not an allowed predicate
            dict(good, quote="كان فقيها في بلخ"),                                             # quote not in the window
            dict(good, object="حلب"),                                                        # quote lacks the object
            dict(good, object="بغداد", quote=good["quote"].replace("بلخ", "بغداد"))])
        self.assertEqual([(r["type"], r["object"]) for r in out], [("died_in", "place/balkh")])
        reasons = sorted(d["reason"] for d in drops)
        self.assertIn("predicate_or_class_not_allowed", reasons)
        self.assertIn("relation_quote_not_in_window", reasons)
        self.assertEqual(fun["relations_extracted"], 5)
        self.assertEqual(fun["relations_gate_pass"], 1)

    def test_subject_must_be_identified(self):
        rel = {"predicate": "lived_in", "object": "دمشق", "object_class": "place", "quote": "كان آخر في دمشق"}
        idx = {"rows": {"place/dimashq": {"id": "place/dimashq", "class": "place"}}, "names": {"دمشق": ["place/dimashq"]}}
        import collections
        fun, drops = collections.Counter(), []
        out = M.gate_relations({"page_starts": [[0, 1]]}, self.TEXT, M.norm(self.TEXT), "حمد الخطابي", "person", [rel], idx, fun, drops)
        self.assertEqual(out, [])                                                            # that entry belongs to "آخر", not to the subject
        self.assertEqual(drops[0]["reason"], "relation_subject_not_identified")

    def test_short_names_resolve_from_the_real_tsv_loader(self):
        import gzip
        path = os.path.join(ROOT, "short-index.tsv.gz")
        with gzip.open(path, "wt", encoding="utf8") as f:
            f.write("place/balkh\tplace\tبلخ\tBalkh\tبست\t\t\t\t0\t0\tمدينة\t\n")
        index = M.load_index(path)
        self.assertEqual(M.resolve_object(index, "بلخ", "place"), "place/balkh")
        self.assertEqual(M.resolve_object(index, "بست", "place"), "place/balkh")
        index["rows"]["place/another"] = dict(index["rows"]["place/balkh"])
        self.assertEqual(M.resolve_object(index, "بلخ", "place"), "")

    def test_relation_without_printed_page_is_counted_and_dropped(self):
        import collections
        fun, drops = collections.Counter(), []
        r = {"predicate": "died_in", "object": "بلخ", "object_class": "place", "quote": "وتوفي في بلخ سنة 388 ه"}
        out = M.gate_relations({}, self.TEXT, M.norm(self.TEXT), "حمد الخطابي", "person", [r], self.IDX, fun, drops)
        self.assertEqual(out, [])
        self.assertEqual(fun["relations_dropped_by_reason:relation_page_missing"], 1)

    def test_nearest_heading_prevents_previous_entry_bleed(self):
        text = "## حمد الخطابي\n## محمود الكاتب\nتوفي في بلخ سنة 388 ه"
        self.assertFalse(M.subject_identified("حمد الخطابي", text, "توفي في بلخ سنة 388 ه"))

    def test_relation_direction_requires_independent_support(self):
        import collections
        from unittest.mock import patch
        fun, drops = collections.Counter(), []
        r = {"type": "born_in", "object_name": "بلخ", "quote": "وتوفي في بلخ سنة 388 ه"}
        with patch.object(M, "xcheck_sentences", return_value={"relation-0": {"supported": False}}):
            out = M.check_relation_support({"text": self.TEXT}, "حمد الخطابي", [r], fun, drops)
        self.assertEqual(out, [])
        self.assertEqual(fun["relations_dropped_by_reason:xcheck_unsupported"], 1)
        with patch.object(M, "xcheck_sentences", return_value=None):
            self.assertEqual(M.check_relation_support({"text": self.TEXT}, "حمد الخطابي", [r], fun, drops), [])

    def test_same_work_title_on_independent_workers_keeps_authors_distinct(self):
        first = M.authored_work_slug("ديوان شعر", "person/poet-one", set())
        second = M.authored_work_slug("ديوان شعر", "person/poet-two", set())
        self.assertNotEqual(first, second)
        self.assertEqual(first, M.authored_work_slug("ديوان شعر", "person/poet-one", set()))
        long_title = "شرح " * 30
        self.assertNotEqual(M.authored_work_slug(long_title, "person/one", set()),
                            M.authored_work_slug(long_title, "person/two", set()))
        self.assertNotEqual(first, M.authored_work_slug("ديوان شعر", "person/poet-one", {"work/" + first}))

    def test_an_authored_title_that_is_not_in_the_museum_becomes_a_work_stub(self):
        import collections
        text = "## حمد الخطابي\nمن أهل بست: له (معالم السنن - ط) مجلدان، في شرح\nسنن أبي داود."
        rel = {"predicate": "authored", "object": "معالم السنن", "object_class": "work", "quote": "له (معالم السنن - ط) مجلدان، في شرح سنن أبي داود"}
        fun, drops = collections.Counter(), []
        order = {"page_starts": [[0, 1]], "loc_style": "p. {p}", "window": 5, "source_id": "al-aalam", "source_ref": "al-Zirikli, al-A'lam", "_taken": set()}
        out = M.gate_relations(order, text, M.norm(text), "حمد الخطابي", "person", [rel], {"rows": {}, "names": {}}, fun, drops)
        self.assertEqual(out[0]["stub"], {"class": "work", "label": "معالم السنن"})          # the quote spans a line break and still finds its heading
        res = {"entities": [], "drops": []}
        M.add_relation_result(order, res, fun, "person/khattabi", out[0], {"name": "حمد الخطابي"}, False)
        self.assertEqual(res["entities"][0]["class"], "work")
        self.assertTrue(res["entities"][0]["new"])
        self.assertEqual(res["relations"][0]["object"], res["entities"][0]["record"])
        self.assertEqual(M.work_title("(التعجيز في اختصار الوجيز - خ)"), "التعجيز في اختصار الوجيز")


class TestAddRelation(unittest.TestCase):
    def test_new_block_new_line_and_enriching_an_existing_edge(self):
        y = "id: person/x\nclass: person\nsources: [source/a]\n"
        a = V.add_relation(y, "born_in", "place/bust", "source/al-aalam", "From the text: ولد في بست")
        self.assertIn("relations:\n  - { type: born_in, target: place/bust", a)
        b = V.add_relation(a, "died_in", "place/balkh", "source/al-aalam", "n")
        self.assertEqual(b.count("  - { type:"), 2)
        c = V.add_relation(b, "born_in", "place/bust", "source/other", "n")                  # same edge, a new source: enriched, not duplicated
        self.assertEqual(c.count("  - { type:"), 2)
        self.assertIn("sources: [source/al-aalam, source/other]", c)
        self.assertEqual(V.add_relation(c, "born_in", "place/bust", "source/other", "n"), c)  # idempotent
        self.assertIsNone(V.add_relation("relations:\n  - type: born_in\n    target: place/x\n", "died_in", "place/y", "s", "n"))

    def test_source_prefix_and_note_do_not_count_as_edge_citations(self):
        import yaml
        y = 'relations:\n  - { type: born_in, target: place/bust, sources: [source/book-long], note: "source/book" }\n'
        out = V.add_relation(y, "born_in", "place/bust", "source/book", "شاهد")
        self.assertEqual(yaml.safe_load(out)["relations"][0]["sources"], ["source/book-long", "source/book"])

    def test_unsupported_inline_list_is_not_a_duplicate_yaml_key(self):
        y = 'relations: [{type: born_in, target: place/bust}]\n'
        self.assertIsNone(V.add_relation(y, "died_in", "place/balkh", "source/book", "شاهد"))



if __name__ == "__main__":
    unittest.main()
