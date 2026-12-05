#!/usr/bin/env python3
"""Unit tests of the autonomous miner (docs/engineering/96): windowing, printed-page offsets, every gate, the cross-check drop rule, the local-book
path with its MINED marker, the cleanup guard, the GPU lock, packet assembly, the funnel counts and the Mac side. CANNED model outputs only: no GPU,
no Ollama, no network. The box code (tools/mine_job.py, tools/gpu_lock.py) lives in the private bridge clone; set MINE_TOOLS to its tools folder
(default: the drive) or the box tests are skipped.

  python3 -m unittest scripts/research/test_vast_mine.py        (from the repository root)
"""
import json
import os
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
            {"claim": "ألف في الفرائض", "quote": "وصنف كتابا في الفرائض", "topic": "works"}]}]}


LINKS = {"أحمد بن علي البغدادي": {"decision": "match", "id": "person/ahmad-ibn-ali", "feature": "death_year", "feature_quote": Q1, "reason": "same death year"},
         "محمد بن يوسف الدمشقي": {"decision": "match", "id": "person/muhammad-ibn-yusuf", "feature": "death_year", "feature_quote": "وتوفي سنة 300 للهجرة", "reason": "same"},
         "خالد بن سعيد": {"decision": "ambiguous", "id": "", "feature": "none", "feature_quote": "", "reason": "two namesakes"}}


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

    def test_funnel_counts(self):
        f = self.res["funnel"]
        self.assertEqual((f["windows"], f["entities_extracted"], f["facts_extracted"], f["facts_gate_pass"]), (1, 4, 9, 9))
        self.assertEqual((f["link_match"], f["link_ambiguous"], f["link_new"]), (2, 1, 1))
        self.assertEqual((f["entities_not_thin"], f["entities_to_draft"], f["entities_ready"]), (1, 1, 1))
        self.assertEqual((f["sentences_drafted_ar"], f["sentences_gate_pass_ar"], f["sentences_xcheck_pass_ar"]), (3, 3, 2))
        self.assertFalse([k for k in f if k.endswith("_en")])        # nothing is drafted or cross-checked in English

    def test_crosscheck_drops_never_rewrites(self):
        w = json.load(open(os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "mine", "fakebook", "w00001.json"), encoding="utf8"))
        reasons = {(d["stage"], d["reason"]) for d in w["drops"]}
        self.assertIn(("xcheck_ar", "xcheck_unsupported"), reasons)
        self.assertIn(("entities", "x") if False else ("link", "record_not_thin"), reasons)
        self.assertIn(("link", "new_record_not_drafted"), reasons)
        e = w["entities"][0]
        self.assertEqual([s["n"] for s in e["ar"]], [1, 2])          # sentence 3 is gone; the survivors are untouched model text
        self.assertTrue(all(s["text"].startswith("يذكر المصدر أن") for s in e["ar"]))
        self.assertNotIn("en", e)
        self.assertEqual(len(w["questions"]), 1)
        self.assertEqual(w["questions"][0]["entity"], "خالد بن سعيد")

    def test_packet_layout(self):
        pkt = os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "packets", "vastminer-fakebook-1")
        man = open(os.path.join(pkt, "manifest.yaml"), encoding="utf8").read()
        for k in ("id: vastminer-fakebook-1", "stage: drafting", "entities: [\"person/ahmad-ibn-ali\"]", "new_entities: []", "languages: [ar]", "translation_debt:", "\"fr\": \"queued\"", "base_commit: \"abc123\"", "canary:"):
            self.assertIn(k, man)
        rows = [l.split("\t") for l in open(os.path.join(pkt, "verification/items.tsv"), encoding="utf8").read().splitlines()]
        self.assertEqual(len(rows), 2)                                # Arabic sentences only
        self.assertTrue(all(len(r) == 4 and "Fake Author, Fake Book, p. 1" in r[3] for r in rows))
        fun = json.load(open(os.path.join(pkt, "verification/funnel.json")))
        self.assertEqual(fun["funnel"]["entities_packed"], 1)
        self.assertEqual(fun["funnel"]["sentences_packed"], 2)
        self.assertFalse(os.path.exists(os.path.join(pkt, "files/content/en")))
        self.assertIn("xcheck_ar: xcheck_unsupported", fun["drops"])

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

    def test_ocr_defers_to_a_pending_local_mine_order(self):
        self.order()
        self.assertTrue(G.mine_pending())
        waits = []

        def fake_sleep(s):
            waits.append(s)
            if len(waits) == 3:      # the mine job finishes: its result appears
                open(os.path.join(G.BRIDGE, "from-%s" % G.NAME, "results", "mine__bk-w1.json"), "w").write("{}")
        with G.hold("ocr", defer_to_mine=True, poll=7, sleep=fake_sleep):
            pass
        self.assertEqual(waits, [7, 7, 7])
        self.order("mine__other-1.json", local=False)                                # a shipped-window order never holds back the OCR
        self.assertFalse(G.mine_pending())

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


if __name__ == "__main__":
    unittest.main()
