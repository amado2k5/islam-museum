#!/usr/bin/env python3
"""Offline tests of the harvest + mine box (docs/engineering/99): the stop rules, the title screen, the one-page-at-a-time pacing, resume, the backlog
cap, the marker handshake, the page layout the miner reads, and a dry run fetch -> mine (canned models) -> packet -> ingest -> LANDED -> raw deleted.
A local http.server serves canned pages: no real website, no network, no GPU, no browser (the fetcher is the urllib stand-in; the same Resp contract
as the Playwright one). The box code (tools/crawl_job.py, tools/mine_job.py) is in the private bridge clone; set MINE_TOOLS to its tools folder.

  python3 -m unittest scripts/research/test_vast_crawl.py        (from the repository root; run it alone, not in one process with test_vast_mine.py)
"""
import json
import os
import sys
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import test_vast_mine as T  # noqa: E402  (sets the temporary harvest, bridge and box environment, and the canned models)

ROOT = T.ROOT
BOX = T.BOX
os.environ.update(CRAWL_TEST="1", CRAWL_FETCHER="urllib", CRAWL_JITTER="0.02,0.04", CRAWL_HOME=os.path.join(ROOT, "crawlhome"), CRAWL_CHUNK="4",
                  CRAWL_POLL="0.01", LOCAL_WORK=os.path.join(ROOT, "local-work"), CRAWL_RAW=os.path.join(ROOT, "harvest", "raw"),
                  CRAWL_DIR=os.path.join(ROOT, "harvest", "prose-gaps", "vast", "crawl"))
HAVE = T.HAVE_BOX and os.path.exists(os.path.join(T.TOOLS, "crawl_job.py"))
if HAVE:
    import crawl_job as CJ
    import vast_crawl as VC
    M, V = T.M, T.V

class Canned(T.Canned):
    """test_vast_mine's canned models plus the two prompts of the miner's NEW-record step (slug, one-line summary)."""
    def __call__(self, model, prompt, fmt=None):
        if "Latin (English-letter) transliteration" in prompt:
            return json.dumps({"slug": "ali-ibn-zayd-al-halabi"}), 1.0, 5
        if "one-line summary of a museum record" in prompt:
            return json.dumps({"summary": "فقيه من حلب تفقه فيها وألف كتابا في الفرائض"}, ensure_ascii=False), 1.0, 5
        return super().__call__(model, prompt, fmt)


ID = ["a1b2c3"]


def bid():
    ID[0] = "%d" % (int(ID[0], 16) + 1 if False else (int(time.time() * 1000) % 10 ** 9))
    time.sleep(0.002)
    return ID[0]


PAGES = {1: "كتاب الطبقات الصغرى\nتأليف مؤلف تجريبي", 2: "مقدمة الكتاب في ذكر العلماء",
         3: "1 - أحمد بن علي البغدادي: كان فقيها ورعا ولد ببغداد سنة 200 وتوفي سنة 270 للهجرة وسمع من سفيان بن عيينة وروى عنه جماعة من أهل بغداد.\nوكان يقول إنه أخذ الفقه عن شيوخ كثيرين في العراق وغيره.",
         4: "2 - محمد بن يوسف الدمشقي: نزل دمشق وحدث بها وتوفي سنة 300 للهجرة ودفن بباب الصغير في دمشق.\n3 - خالد بن سعيد: من أهل البصرة روى عنه جماعة وله كتاب في الزهد والرقائق جمع فيه أخبارا كثيرة.",
         5: "4 - علي بن زيد الحلبي: تفقه بحلب وصنف كتابا في الفرائض وتوفي بها في آخر عمره ودفن عند أهله.\nوختم الكتاب بذكر طائفة من أهل العلم في الأمصار.",
         6: "وهذه خاتمة الطبقات الصغرى والحمد لله على التمام.", 7: "فهرس الأعلام", 8: "فهرس الكتب"}
CF = '<script src="/cdn-cgi/challenge-platform/scripts/jsd/main.js"></script><script>/* challenge-platform */</script>'   # Cloudflare's background script: on every page, NOT a challenge


class Fake:
    """The canned websites. override[path] = fn(handler) -> (status, headers, body) or None for the default page."""
    def __init__(self):
        self.lock = threading.Lock()
        self.inflight = self.max_inflight = 0
        self.log = []                      # (time, path, user agent)
        self.override = {}
        self.pages = 8
        self.after = {}                    # path -> callback run after serving it

    def reset(self):
        self.log.clear()
        self.override.clear()
        self.after.clear()
        self.max_inflight = 0

    def shamela(self, path):
        bid_, n = path.strip("/").split("/")[1:3]
        n = int(n)
        if n > self.pages + 5:
            return 404, {}, "<html><body>not found</body></html>"
        text = PAGES.get(n, "صفحة رقم %d من الكتاب التجريبي وفيها كلام كثير يملأ السطر" % n)
        nav = "".join('<a class="btn btn-default" href="/book/%s/%s">x</a>' % (bid_, k) for k in (1, max(1, n - 1), n + 1, self.pages))
        body = '<html><head>%s<title>reader</title></head><body>%s<div class="nass"><p>%s <a class="btn_tag" href="#">نسخ</a></p></div></body></html>' % (CF, nav, text.replace("\n", "</p><p>"))
        return 200, {}, body

    def dorar(self, path):
        parts = path.strip("/").split("/")
        if len(parts) == 1:
            links = "".join('<li><a href="/%s/%d">%s</a></li>' % (parts[0], i, t) for i, t in self.toc)
            return 200, {}, "<html><body><ul>%s</ul></body></html>" % links
        n = int(parts[1].split("-")[0])
        if n in self.gone:
            return 404, {}, "<html><body>404</body></html>"
        if "-" not in parts[1]:
            return 302, {"Location": "/%s/%d-slug" % (parts[0], n)}, ""
        return 200, {}, "<html><head><title>باب %d | الموسوعة - الدرر السنية</title></head><body><div id=\"cntnt\"><h1>باب %d</h1><p>نص المدخل رقم %d وفيه كلام كثير عن العقيدة.</p></div></body></html>" % (n, n, n)

    toc = [(1, "مقدمة"), (5, "الخامس"), (3, "الثالث"), (4, "الرابع المفقود"), (9, "تنظيم الدولة وأخواتها")]
    gone = {4}


FAKE = Fake()


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        with FAKE.lock:
            FAKE.inflight += 1
            FAKE.max_inflight = max(FAKE.max_inflight, FAKE.inflight)
            FAKE.log.append((time.time(), self.path, self.headers.get("User-Agent", "")))
        try:
            time.sleep(0.01)
            fn = FAKE.override.get(self.path)
            r = fn(self) if fn else None
            if r is None:
                if self.path.startswith("/book/"):
                    r = FAKE.shamela(self.path)
                elif self.path.startswith("/history/event/"):
                    n = int(self.path.rsplit("/", 1)[1])
                    r = FAKE.dorar("/x/%d-s" % n) if n <= 3 else (404, {}, "404")
                elif self.path.startswith("/robots") or self.path.startswith("/api/"):
                    r = (404, {}, "")
                else:
                    r = FAKE.dorar(self.path.split("?")[0])
            status, headers, body = r
            b = body.encode("utf8")
            self.send_response(status)
            for k, v in headers.items():
                self.send_header(k, v)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)
            cb = FAKE.after.get(self.path)
            if cb:
                cb()
        finally:
            with FAKE.lock:
                FAKE.inflight -= 1


SRV = ThreadingHTTPServer(("127.0.0.1", 0), H)
threading.Thread(target=SRV.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d" % SRV.server_address[1]
os.environ["CRAWL_BASE_SHAMELA"] = BASE
os.environ["CRAWL_BASE_DORAR"] = BASE


def sh_order(book, pages=8, **kw):
    o = {"id": "crawl__shamela-%s" % book, "job": "crawl", "site": "shamela", "book": book, "limit_pages": 0, "backlog_cap": 200,
         "plan_row": {"id": book, "title": "الطبقات الصغرى", "author": "مؤلف تجريبي", "expected_pages": pages},
         "source": "source/fakebook", "source_id": "fakebook", "source_ref": "Fake Author, Fake Book"}
    o.update(kw)
    return o


def dr_order(section="aqeeda", **kw):
    o = {"id": "crawl__dorar-%s" % section, "job": "crawl", "site": "dorar", "book": section, "limit_pages": 0, "backlog_cap": 200,
         "plan_row": {"id": "dorar-" + section, "section": section, "title": "الموسوعة العقدية", "author": "فريق"},
         "source": "source/dorar", "source_id": "dorar", "source_ref": "Dorar al-Saniyya, Creed"}
    o.update(kw)
    return o


def clear_block():
    for s in ("shamela", "dorar"):
        p = os.path.join(CJ.HOME, "BLOCKED-" + s)
        if os.path.exists(p):
            os.remove(p)


def paths(prefix="/"):
    return [p for _, p, _ in FAKE.log if p.startswith(prefix)]


@unittest.skipUnless(HAVE, "bridge tools not found (set MINE_TOOLS to the bridge tools folder; needs crawl_job.py)")
class Base(unittest.TestCase):
    def setUp(self):
        FAKE.reset()
        FAKE.pages = 8
        clear_block()
        M.ask = Canned()


class TestStopRules(Base):
    def stops(self, override, why):
        b = bid()
        for k, v in override(b).items():
            FAKE.override[k] = v
        r = CJ.do(sh_order(b, 8))
        self.assertFalse(r["ok"], r)
        self.assertEqual(r["status"], "blocked", r)
        self.assertTrue(r["blocked"])
        self.assertIn(why, r["error"].lower())
        n = len(FAKE.log)
        self.assertTrue(os.path.exists(os.path.join(CJ.HOME, "BLOCKED-shamela")))
        self.assertFalse(os.path.exists(os.path.join(CJ.ROOT, "shamela-" + b, "CRAWLED")))
        # nothing more is fetched or written: a second order of the site is refused without one request, and never retried
        r2 = CJ.do(sh_order(bid(), 8))
        self.assertEqual(r2["status"], "refused")
        self.assertEqual(len(FAKE.log), n)
        return b, r

    def test_403_stops_at_once_and_writes_nothing_more(self):
        b, r = self.stops(lambda b: {"/book/%s/3" % b: lambda h: (403, {}, "forbidden")}, "http 403")
        self.assertEqual(paths("/book/"), ["/book/%s/%d" % (b, i) for i in (1, 2, 3)])       # page 3 was the last request; no retry
        files = sorted(os.listdir(os.path.join(CJ.ROOT, "shamela-" + b, "out", b)))
        self.assertEqual(files, ["0001.txt", "0002.txt"])

    def test_429_stops(self):
        self.stops(lambda b: {"/book/%s/2" % b: lambda h: (429, {}, "slow down")}, "http 429")

    def test_503_stops(self):
        self.stops(lambda b: {"/book/%s/2" % b: lambda h: (503, {}, "down")}, "http 503")

    def test_captcha_text_stops(self):
        self.stops(lambda b: {"/book/%s/2" % b: lambda h: (200, {}, "<html><body><h1>Verify you are human</h1><div class=g-recaptcha>captcha</div></body></html>")}, "challenge")

    def test_just_a_moment_stops(self):
        self.stops(lambda b: {"/book/%s/2" % b: lambda h: (200, {}, "<html><body>Just a moment...</body></html>")}, "challenge")

    def test_login_wall_stops(self):
        self.stops(lambda b: {"/book/%s/2" % b: lambda h: (302, {"Location": "/login"}, "")}, "login")

    def test_login_form_without_text_element_stops(self):
        self.stops(lambda b: {"/book/%s/2" % b: lambda h: (200, {}, "<html><body><form><input type=password></form></body></html>")}, "no .nass")

    def test_redirect_off_the_site_stops(self):
        other = "http://localhost:%d/elsewhere" % SRV.server_address[1]
        self.stops(lambda b: {"/book/%s/2" % b: lambda h: (302, {"Location": other}, "")}, "off the site")

    def test_cloudflare_script_tag_is_not_a_challenge(self):
        b = bid()
        r = CJ.do(sh_order(b, 8))
        self.assertTrue(r["ok"], r)
        self.assertEqual(r["status"], "complete")
        self.assertEqual(r["pages_fetched"], 8)
        self.assertFalse(os.path.exists(os.path.join(CJ.HOME, "BLOCKED-shamela")))

    def test_404_on_shamela_stops_without_a_lock(self):
        b = bid()
        FAKE.override["/book/%s/3" % b] = lambda h: (404, {}, "nf")
        r = CJ.do(sh_order(b, 8))
        self.assertEqual((r["ok"], r["status"], r["blocked"]), (False, "stopped", False))

    def test_stop_crawl_file_stops_at_the_next_page_and_refuses_new_orders(self):
        b = bid()
        stop = os.path.join(CJ.ROOT, "shamela-" + b, "STOP-CRAWL")
        FAKE.after["/book/%s/3" % b] = lambda: open(stop, "w").write("x")
        r = CJ.do(sh_order(b, 8))
        self.assertEqual(r["status"], "stopped")
        self.assertEqual(paths("/book/")[-1], "/book/%s/3" % b)
        self.assertEqual(CJ.do(sh_order(b, 8))["status"], "refused")
        os.remove(stop)

    def test_one_session_per_site(self):
        s = CJ.Site("shamela", BASE)
        try:
            with self.assertRaises(RuntimeError):
                CJ.Site("shamela", BASE)
            CJ.Site("dorar", BASE).close()                       # another site is allowed beside it
        finally:
            s.close()


class TestTitleScreen(Base):
    def test_matches_and_not_matches(self):
        for t in ("تنظيم الدولة وأخواتها", "داعش", "كتائب القسام", "طالبان وأفغانستان", "الرد على الشيعة", "الزيدية في اليمن", "الإباضية", "القاديانية", "Hezbollah today", "ISIS ideology"):
            self.assertTrue(CJ.screen_title(t), t)
        for t in ("حماسة الشجاع", "شعر الحماسة", "ابن حماس", "مرج دابق", "تفسير المنار", "القواعد الفقهية", "القاعدة الذهبية في الفقه", "طلبة العلم", "الشباب والشيخوخة", "الدولة الأموية"):
            self.assertEqual(CJ.screen_title(t), "", t)

    def test_blocked_title_never_fetched_title_only_listed(self):
        b = bid()
        o = sh_order(b, 8)
        o["plan_row"]["title"] = "تنظيم الدولة: دراسة"
        r = CJ.do(o)
        self.assertEqual(r["status"], "refused")
        self.assertEqual(len(FAKE.log), 0)
        self.assertEqual(r["skipped_titles"], ["تنظيم الدولة: دراسة"])
        self.assertIn("تنظيم الدولة: دراسة", open(os.path.join(CJ.HOME, "skipped-shamela.tsv"), encoding="utf8").read())
        self.assertFalse(os.path.exists(os.path.join(CJ.ROOT, "shamela-" + b)))

    def test_dorar_entry_with_blocked_title_is_not_requested(self):
        r = CJ.do(dr_order("aqeeda"))
        self.assertTrue(r["ok"], r)
        self.assertNotIn("/aqeeda/9", paths())
        self.assertEqual(r["skipped_titles"], ["تنظيم الدولة وأخواتها"])
        rows = {l.split("\t")[0]: l.split("\t")[1] for l in open(os.path.join(CJ.ROOT, "dorar-aqeeda", "index.tsv"), encoding="utf8").read().splitlines()[1:]}
        self.assertEqual(rows, {"1": "ok", "3": "ok", "4": "notfound", "5": "ok", "9": "skipped-title"})
        self.assertNotIn("تنظيم الدولة", open(os.path.join(CJ.ROOT, "dorar-aqeeda", "index.tsv"), encoding="utf8").read())   # title only in the skip list, not in the index

    def test_mac_queue_applies_the_screen_again(self):
        plan = os.path.join(os.environ["CRAWL_RAW"], "shamela")
        os.makedirs(plan, exist_ok=True)
        head = "id\ttitle\tauthor\tcategory\tstart_url\tnext_page_pattern\texpected_pages\n"
        rows = [("9001", "كتاب عادي", "مؤلف", "x", "u", "p", "12"), ("9002", "حزب الله والفتنة", "مؤلف", "x", "u", "p", "12"), ("9003", "ضخم", "مؤلف", "x", "u", "p", "21641"),
                ("9004", "كتاب ثان", "مؤلف", "x", "u", "p", "30")]
        open(os.path.join(plan, "fetch-plan.tsv"), "w", encoding="utf8").write(head + "\n".join("\t".join(r) for r in rows) + "\n")
        os.makedirs(os.path.join(os.environ["BRIDGE"], "to-" + BOX, "work"), exist_ok=True)
        made = VC.queue_cmd("shamela", 5, BOX)
        self.assertEqual([o["book"] for o in made], ["9001", "9004"])
        self.assertIn("حزب الله", open(os.path.join(VC.CRAWL, "skipped-titles.tsv"), encoding="utf8").read())
        for o in made:
            os.remove(os.path.join(os.environ["BRIDGE"], "to-" + BOX, "work", o["id"] + ".json"))

    def test_mac_queue_refuses_when_stopped_or_blocked(self):
        os.makedirs(VC.CRAWL, exist_ok=True)
        p = os.path.join(VC.CRAWL, "STOP-CRAWL")
        open(p, "w").write("x")
        try:
            self.assertEqual(VC.queue_cmd("shamela", 1, BOX), [])
        finally:
            os.remove(p)
        rd = os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "results")
        os.makedirs(rd, exist_ok=True)
        f = os.path.join(rd, "crawl__shamela-block.json")
        json.dump({"book": "shamela-block", "blocked": True, "error": "stopped: HTTP 403"}, open(f, "w"))
        try:
            self.assertEqual(VC.queue_cmd("shamela", 1, BOX), [])
            open(os.path.join(VC.CRAWL, "UNBLOCKED-shamela"), "w").write("founder")
            os.utime(os.path.join(VC.CRAWL, "UNBLOCKED-shamela"), (time.time() + 5, time.time() + 5))
            self.assertIsNone(VC.block_on_record("shamela") or None)
        finally:
            os.remove(f)
            os.remove(os.path.join(VC.CRAWL, "UNBLOCKED-shamela"))


class TestPacingBrowserRules(Base):
    def test_one_page_at_a_time_with_a_pause_and_a_normal_user_agent(self):
        b = bid()
        CJ.do(sh_order(b, 8))
        self.assertEqual(FAKE.max_inflight, 1)                                      # never two requests at once
        t = [x[0] for x in FAKE.log]
        gaps = [b_ - a for a, b_ in zip(t, t[1:])]
        self.assertGreaterEqual(min(gaps), 0.02 - 0.003)                            # the jitter floor (2.5 s in production, CRAWL_JITTER only under CRAWL_TEST)
        self.assertTrue(all(ua.startswith("Mozilla/5.0") and "Chrome/" in ua and "Headless" not in ua and "claude" not in ua.lower() and "bot" not in ua.lower() for _, _, ua in FAKE.log))
        self.assertEqual([p for p in paths() if "/api/" in p], [])                  # browser only: never an API endpoint

    def test_production_pacing_and_user_agent_constants(self):
        env = {k: v for k, v in os.environ.items()}
        import subprocess
        out = subprocess.run([sys.executable, "-c", "import sys;sys.path.insert(0,%r);import crawl_job as C;print(C.JITTER, C.UA_TEMPLATE)" % T.TOOLS],
                             capture_output=True, text=True, env=dict(env, CRAWL_TEST="0")).stdout
        self.assertIn("(2.5, 3.5)", out)
        self.assertNotIn("Headless", out)

    def test_sites_may_run_side_by_side_but_each_is_serial(self):
        res = {}
        b = bid()
        ts = [threading.Thread(target=lambda: res.setdefault("s", CJ.do(sh_order(b, 8)))), threading.Thread(target=lambda: res.setdefault("d", CJ.do(dr_order("adyan"))))]
        [t.start() for t in ts]
        [t.join() for t in ts]
        self.assertTrue(res["s"]["ok"] and res["d"]["ok"], res)
        self.assertEqual(FAKE.max_inflight, 1)                                      # this process serialises loads; two worker processes (one per site) are the box's way to overlap


class TestResumeLayoutBacklog(Base):
    def test_resume_continues_without_refetching(self):
        b = bid()
        stop = os.path.join(CJ.ROOT, "shamela-" + b, "STOP-CRAWL")
        FAKE.after["/book/%s/4" % b] = lambda: open(stop, "w").write("x")
        r1 = CJ.do(sh_order(b, 8))
        self.assertEqual((r1["status"], r1["pages_fetched"]), ("stopped", 4))
        os.remove(stop)
        r2 = CJ.do(sh_order(b, 8))
        self.assertTrue(r2["ok"], r2)
        fetched = [p for p in paths("/book/")]
        self.assertEqual(fetched, ["/book/%s/%d" % (b, i) for i in range(1, 9)])      # each page exactly once
        self.assertEqual(r2["pages_total"], 8)

    def test_pages_in_the_layout_the_miner_reads(self):
        b = bid()
        r = CJ.do(sh_order(b, 8))
        pages = M.load_pages(os.path.join(CJ.ROOT, "shamela-" + b))
        self.assertEqual([p["pdf"] for p in pages], list(range(1, 9)))
        self.assertIn("ولد ببغداد سنة 200", pages[2]["text"])
        self.assertNotIn("نسخ", pages[2]["text"])                                   # the .btn_tag copy button is removed
        d = os.path.join(CJ.ROOT, "shamela-" + b)
        meta = json.load(open(os.path.join(d, "meta.json"), encoding="utf8"))
        self.assertEqual((meta["pages_fetched"], meta["pages_expected"]), (8, 8))
        rows = open(os.path.join(d, "index.tsv"), encoding="utf8").read().splitlines()
        self.assertEqual(len(rows), 9)
        import hashlib
        self.assertEqual(rows[3].split("\t")[4], hashlib.sha256(open(os.path.join(d, "out", b, "0003.txt"), "rb").read()).hexdigest())      # the index carries the sha256 of every page
        for m in ("CRAWLED",):
            self.assertTrue(os.path.exists(os.path.join(d, m)))
        self.assertFalse(os.path.exists(os.path.join(d, "MINED")))                  # MINED is the mine job's, after the final order

    def test_page_count_comes_from_the_last_page_control(self):
        b = bid()
        FAKE.pages = 6
        r = CJ.do(sh_order(b, 0))                                                   # no plan count at all
        self.assertEqual(r["pages_fetched"], 6, r)

    def test_backlog_cap_pauses_the_crawl_and_a_stop_ends_the_pause(self):
        b = bid()
        FAKE.pages = 30
        stop = os.path.join(CJ.ROOT, "shamela-" + b, "STOP-CRAWL")
        calls = []
        orig = CJ.sleep

        def fake_sleep(s):
            if s == CJ.POLL:
                calls.append(1)
                if len(calls) == 3:
                    open(stop, "w").write("x")
            else:
                orig(s)
        CJ.sleep = fake_sleep
        try:
            r = CJ.do(sh_order(b, 30, backlog_cap=12))
        finally:
            CJ.sleep = orig
        self.assertEqual(r["status"], "stopped", r)
        self.assertEqual(r["pages_fetched"], 20)                                    # the check runs every 10 pages: paused at 20 unmined pages (cap 12), 10 pages later were never fetched
        self.assertGreaterEqual(len(calls), 3)
        os.remove(stop)

    def test_chunks_create_growing_mine_orders_outside_the_bridge_repository(self):
        b = bid()
        FAKE.pages = 45
        r = CJ.do(sh_order(b, 45))
        self.assertTrue(r["ok"], r)
        orders = sorted(f for f in os.listdir(CJ.LOCAL_WORK) if f.startswith("mine__shamela-%s-g" % b))
        self.assertTrue(orders)
        last = json.load(open(os.path.join(CJ.LOCAL_WORK, orders[-1])))
        self.assertFalse(last["growing"])                                           # the final order: the last window and the MINED marker
        self.assertTrue(all(json.load(open(os.path.join(CJ.LOCAL_WORK, f)))["local"] for f in orders))
        self.assertEqual(last["offset"], 0)
        self.assertIn(last["preset"], list(M.PRESETS) + ["fallback"])
        self.assertEqual([f for f in os.listdir(os.path.join(os.environ["BRIDGE"], "to-" + BOX, "work")) if "shamela-%s" % b in f], [])   # nothing box-local in the bridge folder


class TestHandshake(Base):
    def mkbook(self, **markers):
        b = "shamela-hs%s" % bid()
        d = os.path.join(CJ.ROOT, b, "out", "x")
        os.makedirs(d)
        open(os.path.join(d, "0001.txt"), "w").write("نص\n")
        for k, v in markers.items():
            open(os.path.join(CJ.ROOT, b, k), "w").write(v)
        return b, os.path.join(CJ.ROOT, b)

    def clean(self, b, **kw):
        return CJ.do(dict({"id": "rawclean__" + b, "job": "rawclean", "book": b, "landed": {"ingested_at": "2026-12-05T00:00:00Z", "packets": ["p"]}}, **kw))

    def test_nothing_deleted_without_the_macs_landed_record(self):
        b, d = self.mkbook(CRAWLED="{}", MINED="x")
        r = CJ.do({"id": "rawclean__" + b, "job": "rawclean", "book": b})
        self.assertFalse(r["ok"])
        self.assertTrue(os.path.exists(os.path.join(d, "out")))
        r = CJ.do({"id": "rawclean__" + b, "job": "rawclean", "book": b, "landed": {"packets": []}})
        self.assertFalse(r["ok"])

    def test_nothing_deleted_before_mined_or_before_the_crawl_ends(self):
        b, d = self.mkbook(CRAWLED="{}")
        self.assertIn("MINED", self.clean(b)["error"])
        self.assertTrue(os.path.exists(os.path.join(d, "out")))
        b, d = self.mkbook(MINED="x")
        self.assertIn("CRAWLED", self.clean(b)["error"])
        self.assertTrue(os.path.exists(os.path.join(d, "out")))

    def test_partial_mining_keeps_the_text(self):
        b, d = self.mkbook(CRAWLED="{}", MINED="x")
        json.dump({"unmined_windows": [3], "unmined_reason": "failed_or_missing"}, open(os.path.join(d, "mine-ranges.json"), "w"))
        r = self.clean(b)
        self.assertFalse(r["ok"])
        self.assertIn("partial", r["error"])
        self.assertTrue(os.path.exists(os.path.join(d, "out")))
        r = self.clean(b, allow_partial=True)
        self.assertTrue(r["ok"])

    def test_deleted_only_after_all_conditions_and_the_register_data_is_kept(self):
        b, d = self.mkbook(CRAWLED="{}", MINED="x")
        open(os.path.join(d, "index.tsv"), "w").write("n\tstatus\n")
        open(os.path.join(d, "meta.json"), "w").write("{}")
        r = self.clean(b)
        self.assertTrue(r["ok"], r)
        self.assertEqual(r["deleted_files"], 1)
        self.assertFalse(os.path.exists(os.path.join(d, "out")))
        for k in ("LANDED", "index.tsv", "meta.json", "MINED", "CRAWLED"):
            self.assertTrue(os.path.exists(os.path.join(d, k)), k)

    def test_refuses_a_book_key_that_is_not_a_crawled_book(self):
        r = CJ.do({"id": "rawclean__x", "job": "rawclean", "book": "../fakebook", "landed": {"ingested_at": "x"}})
        self.assertFalse(r["ok"])


class TestDorar(Base):
    def test_toc_numeric_order_files_by_entry_id_and_the_title_line(self):
        r = CJ.do(dr_order("osolfeqh"))
        self.assertTrue(r["ok"], r)
        self.assertEqual([p for p in paths() if p.count("/") == 2 and "-" not in p], ["/osolfeqh/1", "/osolfeqh/3", "/osolfeqh/4", "/osolfeqh/5"])
        d = os.path.join(CJ.ROOT, "dorar-osolfeqh", "out", "osolfeqh")
        self.assertEqual(sorted(os.listdir(d)), ["0001.txt", "0003.txt", "0005.txt"])
        t = open(os.path.join(d, "0003.txt"), encoding="utf8").read()
        self.assertTrue(t.startswith("باب 3\n"))
        self.assertNotIn("الدرر السنية", t.splitlines()[0])
        self.assertEqual(len(M.load_pages(os.path.join(CJ.ROOT, "dorar-osolfeqh"))), 3)

    def test_skip_ids_already_filed_are_not_fetched(self):
        r = CJ.do(dr_order("qfiqhia", skip_ids=[1, 3]))
        self.assertTrue(r["ok"], r)
        self.assertNotIn("/qfiqhia/1", paths())
        self.assertNotIn("/qfiqhia/3", paths())
        self.assertIn("/qfiqhia/5", paths())

    def test_probe_section_ends_after_five_consecutive_404s(self):
        r = CJ.do(dr_order("history"))
        self.assertTrue(r["ok"], r)
        self.assertEqual(paths("/history/event/"), ["/history/event/%d" % i for i in range(1, 9)])      # ids 1-3 exist, 4-8 are the five 404s
        self.assertEqual(r["pages_fetched"], 3)

    def test_dorar_403_stops_and_locks_dorar_only(self):
        FAKE.override["/adyan/3"] = lambda h: (403, {}, "no")
        r = CJ.do(dr_order("adyan"))
        self.assertEqual((r["status"], r["blocked"]), ("blocked", True))
        self.assertTrue(os.path.exists(os.path.join(CJ.HOME, "BLOCKED-dorar")))
        self.assertTrue(CJ.do(sh_order(bid(), 8))["ok"])                            # shamela is a different site


class TestDryRun(Base):
    """fetch -> (canned) mine -> packet -> Mac ingest -> LANDED -> raw pages deleted, on the fake site."""
    def worker_once(self, only="shamela-7777"):
        wd = os.path.join(os.environ["BRIDGE"], "to-%s" % BOX, "work")
        rd = os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "results")
        os.makedirs(rd, exist_ok=True)
        ran = []
        for _ in range(20):
            todo = {}
            for d in (CJ.LOCAL_WORK, wd):
                for f in os.listdir(d) if os.path.isdir(d) else []:
                    if f.endswith(".json") and only in f and not os.path.exists(os.path.join(rd, f)):
                        todo[f] = d
            if not todo:
                break
            f = sorted(todo, key=lambda n: (0 if n.startswith("mine__") else 1, n))[0]
            o = json.load(open(os.path.join(todo[f], f), encoding="utf8"))
            res = M.do(o) if o["job"] == "mine" else CJ.do(o)
            json.dump(res, open(os.path.join(rd, f), "w", encoding="utf8"), ensure_ascii=False)
            ran.append((f, res.get("ok"), res.get("error", "")))
        return ran

    def test_end_to_end(self):
        repo, _ = T.make_world(os.path.join(ROOT, "crawl-e2e"))
        cwd = os.getcwd()
        os.chdir(repo)
        try:
            V.index_cmd(repo, ["person"], False)
            M.ask = Canned()
            plan = os.path.join(os.environ["CRAWL_RAW"], "shamela")
            os.makedirs(plan, exist_ok=True)
            open(os.path.join(plan, "fetch-plan.tsv"), "w", encoding="utf8").write(
                "id\ttitle\tauthor\tcategory\tstart_url\tnext_page_pattern\texpected_pages\n7777\tالطبقات الصغرى\tمؤلف تجريبي\t26-tarajim\tu\tp\t8\n")
            FAKE.pages = 8
            made = VC.queue_cmd("shamela", 1, BOX, backlog_cap=200)
            self.assertEqual([o["book"] for o in made], ["7777"])
            wd = os.path.join(os.environ["BRIDGE"], "to-%s" % BOX, "work")
            op = os.path.join(wd, "crawl__shamela-7777.json")
            o = json.load(open(op))
            o.update(source="source/fakebook", source_id="fakebook")                  # a source record that exists in the fake repository
            json.dump(o, open(op, "w"))
            ran = self.worker_once()
            names = [n for n, _, _ in ran]
            self.assertEqual(names[0], "crawl__shamela-7777.json")
            self.assertTrue(all(ok for _, ok, _ in ran), ran)
            d = os.path.join(CJ.ROOT, "shamela-7777")
            for k in ("CRAWLED", "MINED"):
                self.assertTrue(os.path.exists(os.path.join(d, k)), k)
            pk = os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "packets", "vastminer-shamela-7777-1")
            self.assertTrue(os.path.isdir(pk), os.listdir(os.path.join(os.environ["BRIDGE"], "from-%s" % BOX, "packets")))
            md = open(os.path.join(pk, "files/content/ar/person/ahmad-ibn-ali.md"), encoding="utf8").read()
            self.assertIn("reader page 3", md)
            self.assertNotIn("scan p.", md)
            # the handshake: refused before the packet is ingested on the Mac, then LANDED and the raw pages go
            with self.assertRaises(SystemExit):
                VC.landed_cmd("shamela-7777")
            self.assertEqual(V.ingest([BOX], repo), 1)
            fun = json.load(open(os.path.join(V.PACKETS, "drafting", "vastminer-shamela-7777-1", "verification", "funnel.json")))
            self.assertGreaterEqual(fun["funnel"]["entities_packed"], 1)
            self.assertIn("box only", fun["mac_regate_quote_check"])
            self.assertEqual(fun["mac_regate_removed"], {})                           # the Mac re-gate kept the entity (its other checks passed)
            self.assertTrue(os.path.exists(os.path.join(d, "out", "7777", "0003.txt")))
            VC.landed_cmd("shamela-7777")
            ran2 = self.worker_once()
            self.assertEqual([n for n, _, _ in ran2], ["rawclean__shamela-7777.json"])
            self.assertTrue(ran2[0][1], ran2)
            self.assertTrue(os.path.exists(os.path.join(d, "LANDED")))
            self.assertFalse(os.path.exists(os.path.join(d, "out")))
            self.assertTrue(os.path.exists(os.path.join(d, "index.tsv")))
            VC.status()
            funnel = {"pages": len(open(os.path.join(d, "index.tsv")).read().splitlines()) - 1, "mine_orders": len([n for n in names if n.startswith("mine__")]),
                      "packets": 1, "entities": fun["funnel"]["entities_packed"], "sentences": fun["funnel"]["sentences_packed"]}
            print("\nDRY RUN funnel:", funnel)
        finally:
            os.chdir(cwd)


if __name__ == "__main__":
    unittest.main()
