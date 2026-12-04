#!/usr/bin/env python3
"""Acquire stage of the `islamenc` lane (islam.museum).

Downloads the encyclopedia section of islamenc.com (hub: /<lang>/enc-cards) as raw
HTML into the harvest workspace, outside git. Standard library only.

    python3 harvest_islamenc.py                 # full Arabic run, resumable
    python3 harvest_islamenc.py --max-requests 40   # pilot
    python3 harvest_islamenc.py --report-only   # rebuild cards.tsv and REPORT.md from disk

What it does, in order:
  1. reads robots.txt and obeys it;
  2. tries the sitemap for in-scope URLs (a failure is logged, not fatal);
  3. reads the hub and every encyclopedia listing, trying ?page=N until a page adds no card;
  4. downloads every card, and follows the card links found on card pages
     (previous / next / related), which reaches listings that do not paginate;
  5. where a listing does not paginate, also reads its single-filter views;
  6. writes manifest.jsonl, cards.tsv and REPORT.md (found against the site's own counts).

Rules it keeps (docs/agents/lanes/web-sources.md, "Politeness"): the registered
User-Agent, a pause between requests, robots.txt respected, and a full stop on the
first 403 or 429, recorded in harvest.log. Nothing is deleted or overwritten: a page
already on disk is never fetched again unless --refresh is given.
"""
from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import os
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from collections import deque
from datetime import datetime, timezone
from html import unescape
from pathlib import Path

SOURCE_ID = "islamenc"
DEFAULT_BASE = "https://islamenc.com"
USER_AGENT = "islam-museum-harvest/0.1 (https://github.com/amado2k5/islam-museum)"
MAX_LIST_PAGES = 400          # per listing view; a guard, not a target
MAX_FILTER_VIEWS = 120        # per encyclopedia
FILTER_PARAMS = ("category", "prop")

# The site's own entry counts for the Arabic section, as shown on /ar/enc-cards on
# 2 December 2026. Used only by the report, to say how much of each set was found.
BASELINE_AR_2026_12_02 = {
    "enc/101": 1078, "enc/102": 399, "enc/103": 78, "enc/104": 104,
    "enc/105": 58, "enc/108": 291, "enc/109": 58, "enc-cards/116": 70,
    "enc-cards/110": 202, "enc-cards/113": 35, "enc-cards/114": 231,
    "enc-cards/115": 152,
}


class StopRun(Exception):
    """Raised on 403 or 429: the run stops and says why."""


def utcnow() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def resolve_root(arg: str | None) -> Path:
    if arg:
        return Path(arg).expanduser()
    env = os.environ.get("ISLAM_MUSEUM_HARVEST_ROOT")
    if env:
        return Path(env).expanduser()
    for cand in ("/Volumes/exmicroSD/islam-museum-harvest", "~/islam-museum-harvest"):
        p = Path(cand).expanduser()
        if p.is_dir():
            return p
    return Path("~/islam-museum-harvest-local").expanduser()


class Harvest:
    def __init__(self, args: argparse.Namespace) -> None:
        self.base = args.base.rstrip("/")
        self.host = urllib.parse.urlsplit(self.base).netloc
        self.lang = args.lang
        self.pause = args.pause
        self.refresh = args.refresh
        self.walk_listings = args.walk_listings
        self.max_requests = args.max_requests
        self.requests_made = 0
        self.out = resolve_root(args.root) / "sources" / SOURCE_ID
        self.raw = self.out / "raw" / self.lang
        self.raw.mkdir(parents=True, exist_ok=True)
        self.manifest = self.out / "manifest.jsonl"
        self.logfile = self.out / "harvest.log"
        self.robots: urllib.robotparser.RobotFileParser | None = None
        lang = re.escape(self.lang)
        self.re_hub = re.compile(rf"^/{lang}/enc-cards/?$")
        self.re_list = re.compile(rf"^/{lang}/(enc|enc-cards)/(\d+)/?$")
        self.re_card = re.compile(rf"^/{lang}/(enc|enc-cards)/(\d+)/card/(\d+)/?$")
        self.cards: dict[str, str] = {}          # card url -> "enc/108"
        self.listings: dict[str, str] = {}       # "enc/108" -> listing url
        self.dead_pagination: set[str] = set()
        self.errors: list[str] = []
        self.gone: set[str] = set()              # URLs that answered 404 or 410 before
        if self.manifest.exists() and not self.refresh:
            for line in self.manifest.read_text(encoding="utf-8").splitlines():
                try:
                    row = json.loads(line)
                except ValueError:
                    continue
                if row.get("status") in (404, 410):
                    self.gone.add(row.get("url"))
                elif row.get("status") == 200:
                    self.gone.discard(row.get("url"))
        self.started = time.time()

    # ---------- logging ----------
    def log(self, msg: str) -> None:
        line = f"{utcnow()} {msg}"
        print(line, flush=True)
        with self.logfile.open("a", encoding="utf-8") as fh:
            fh.write(line + "\n")

    # ---------- URL handling ----------
    def normalise(self, href: str, page_url: str) -> str | None:
        href = unescape(href.strip())
        if not href or href.startswith(("#", "mailto:", "javascript:", "tel:", "data:")):
            return None
        url = urllib.parse.urljoin(page_url, href)
        parts = urllib.parse.urlsplit(url)
        if parts.scheme not in ("http", "https") or parts.netloc != self.host:
            return None
        path = parts.path.rstrip("/") or "/"
        query = urllib.parse.parse_qsl(parts.query, keep_blank_values=False)
        keep = [(k, v) for k, v in query if k in FILTER_PARAMS or k == "page"]
        if self.re_card.match(path):
            keep = []
        base_parts = urllib.parse.urlsplit(self.base)
        return urllib.parse.urlunsplit(
            (base_parts.scheme, base_parts.netloc, path, urllib.parse.urlencode(keep), "")
        )

    def classify(self, url: str) -> tuple[str, str | None, str | None]:
        """Return (kind, enc key, card id); kind is hub, list, card or other."""
        parts = urllib.parse.urlsplit(url)
        m = self.re_card.match(parts.path)
        if m:
            return "card", f"{m.group(1)}/{m.group(2)}", m.group(3)
        m = self.re_list.match(parts.path)
        if m:
            return "list", f"{m.group(1)}/{m.group(2)}", None
        if self.re_hub.match(parts.path) and not parts.query:
            return "hub", None, None
        return "other", None, None

    def file_for(self, url: str) -> Path:
        kind, enc, card = self.classify(url)
        if kind == "hub":
            return self.raw / "hub.html"
        if kind == "card":
            return self.raw / enc / f"card-{card}.html"
        if kind == "list":
            query = urllib.parse.parse_qsl(urllib.parse.urlsplit(url).query)
            page = next((v for k, v in query if k == "page"), "1")
            filt = "-".join(f"{k}={v}" for k, v in query if k != "page")
            filt = re.sub(r"[^A-Za-z0-9=._-]+", "_", filt)
            name = f"list-{filt}-p{page}.html" if filt else f"list-p{page}.html"
            return self.raw / enc / name
        return self.raw / "_other" / (hashlib.sha1(url.encode()).hexdigest()[:16] + ".html")

    # ---------- HTTP ----------
    def allowed(self, url: str) -> bool:
        return self.robots is None or self.robots.can_fetch(USER_AGENT, url)

    def http_get(self, url: str, optional: bool = False) -> tuple[int, bytes]:
        """GET with the politeness rules. `optional` pages (robots, sitemap) get one try and are never an error."""
        if self.max_requests is not None and self.requests_made >= self.max_requests:
            raise StopRun(f"--max-requests {self.max_requests} reached")
        if self.requests_made:
            time.sleep(self.pause + (random.uniform(0, 1.0) if self.pause else 0))
        self.requests_made += 1
        req = urllib.request.Request(url, headers={
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5",
            "Accept-Language": f"{self.lang},en;q=0.5",
            "Accept-Encoding": "gzip",
        })
        last = ""
        for attempt in range(1, 2 if optional else 4):
            try:
                with urllib.request.urlopen(req, timeout=45) as resp:
                    body = resp.read()
                    if resp.headers.get("Content-Encoding", "").lower() == "gzip":
                        body = gzip.decompress(body)
                    return resp.status, body
            except urllib.error.HTTPError as err:
                if err.code in (403, 429):
                    raise StopRun(f"HTTP {err.code} on {url}: stopped, as the politeness rule requires")
                if err.code in (404, 410):
                    return err.code, b""
                last = f"HTTP {err.code}"
            except (urllib.error.URLError, TimeoutError, OSError) as err:
                last = repr(err)
            if not optional:
                time.sleep(5 * attempt)
        if optional:
            return 0, b""
        self.errors.append(f"{url}: {last}")
        self.log(f"FAIL {url} {last}")
        return 0, b""

    def fetch(self, url: str) -> str | None:
        """Return the page text, from disk when it is already there."""
        path = self.file_for(url)
        if path.exists() and path.stat().st_size > 0 and not self.refresh:
            return path.read_text(encoding="utf-8", errors="replace")
        if url in self.gone:
            return None
        if not self.allowed(url):
            self.log(f"SKIP robots {url}")
            return None
        status, body = self.http_get(url)
        entry = {"url": url, "status": status, "fetched_at": utcnow()}
        if status == 200 and body:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(body)
            entry.update(file=str(path.relative_to(self.out)), bytes=len(body),
                         sha256=hashlib.sha256(body).hexdigest())
        with self.manifest.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")
        if status != 200 or not body:
            if status in (404, 410):
                self.gone.add(url)
                self.log(f"MISS {status} {url}")
            return None
        return body.decode("utf-8", errors="replace")

    # ---------- parsing ----------
    def links(self, html: str, page_url: str) -> list[str]:
        found, seen = [], set()
        for href in re.findall(r"""href\s*=\s*["']([^"'<>]+)["']""", html, flags=re.I):
            url = self.normalise(href, page_url)
            if url and url not in seen:
                seen.add(url)
                found.append(url)
        return found

    def note_cards(self, html: str, page_url: str) -> int:
        new = 0
        for url in self.links(html, page_url):
            kind, enc, _ = self.classify(url)
            if kind == "card" and url not in self.cards:
                self.cards[url] = enc
                new += 1
        return new

    # ---------- stages ----------
    def read_robots(self) -> None:
        url = self.base + "/robots.txt"
        status, body = self.http_get(url, optional=True)
        rp = urllib.robotparser.RobotFileParser()
        if status == 200 and body:
            (self.out / "robots.txt").write_bytes(body)
            rp.parse(body.decode("utf-8", errors="replace").splitlines())
            self.robots = rp
            self.log(f"robots.txt read ({len(body)} bytes)")
        else:
            self.log(f"robots.txt not read (status {status}); continuing inside the encyclopedia paths only")

    def read_sitemap(self) -> None:
        queue, seen, added = deque([self.base + "/sitemap.xml"]), set(), 0
        while queue and len(seen) < 60:
            url = queue.popleft()
            if url in seen:
                continue
            seen.add(url)
            cache = self.out / "sitemap" / (re.sub(r"[^A-Za-z0-9._-]+", "_", urllib.parse.urlsplit(url).path.strip("/")) or "root")
            if cache.exists() and cache.stat().st_size > 0:
                status, body = 200, cache.read_bytes()
            else:
                status, body = self.http_get(url, optional=True)
                if status == 200 and body:
                    cache.parent.mkdir(parents=True, exist_ok=True)
                    cache.write_bytes(body)
            if status != 200 or not body:
                self.log(f"sitemap not read: {url} (status {status})")
                continue
            if body[:2] == b"\x1f\x8b":
                body = gzip.decompress(body)
            text = body.decode("utf-8", errors="replace")
            locs = [unescape(x.strip()) for x in re.findall(r"<loc>\s*([^<]+)\s*</loc>", text)]
            if "<sitemapindex" in text:
                children = [u for u in locs if urllib.parse.urlsplit(u).netloc == self.host]
                # only the card sitemap of this language: the Qur'an sitemaps are out of scope
                wanted = [u for u in children if re.search(rf"(^|[/_.-])cards[-_.]{re.escape(self.lang)}([/_.-]|$)", urllib.parse.urlsplit(u).path)]
                queue.extend(wanted or (children if len(children) <= 20 else []))
                self.log(f"sitemap index {url}: {len(children)} children, following {len(wanted) or min(len(children), 20)}")
                continue
            for loc in locs:
                norm = self.normalise(loc, self.base)
                if not norm:
                    continue
                kind, enc, _ = self.classify(norm)
                if kind == "card" and norm not in self.cards:
                    self.cards[norm] = enc
                    added += 1
                elif kind == "list" and not urllib.parse.urlsplit(norm).query:
                    self.listings.setdefault(enc, norm)
            self.log(f"sitemap {url}: {len(locs)} URLs")
        self.log(f"sitemap stage: {added} card URLs in scope")

    def read_listing(self, list_url: str, enc: str) -> int:
        """Walk ?page=1..N of one listing view; return the number of cards new to the run."""
        total_new, parts = 0, urllib.parse.urlsplit(list_url)
        base_q = [(k, v) for k, v in urllib.parse.parse_qsl(parts.query) if k != "page"]
        walk_seen: set[str] = set()
        for page in range(1, (MAX_LIST_PAGES if self.walk_listings else 1) + 1):
            q = base_q + ([("page", str(page))] if page > 1 else [])
            url = urllib.parse.urlunsplit((parts.scheme, parts.netloc, parts.path, urllib.parse.urlencode(q), ""))
            html = self.fetch(url)
            if html is None:
                break
            on_page = {u for u in self.links(html, url) if self.classify(u)[0] == "card"}
            fresh = on_page - walk_seen
            walk_seen |= on_page
            total_new += self.note_cards(html, url)
            if page >= 2 and not fresh:
                if page == 2 and not base_q:
                    self.dead_pagination.add(enc)
                break
        return total_new

    def read_hub_and_listings(self) -> None:
        hub = f"{self.base}/{self.lang}/enc-cards"
        html = self.fetch(hub)
        if html is None:
            raise StopRun(f"hub page not readable: {hub}")
        for url in self.links(html, hub):
            kind, enc, _ = self.classify(url)
            if kind == "list" and not urllib.parse.urlsplit(url).query:
                self.listings.setdefault(enc, url)
        self.log(f"hub: {len(self.listings)} encyclopedias: {', '.join(sorted(self.listings))}")
        for enc, url in sorted(self.listings.items()):
            new = self.read_listing(url, enc)
            mark = " (no server pagination)" if enc in self.dead_pagination else ""
            self.log(f"listing {enc}: {new} cards from pages{mark}")

    def read_cards(self) -> None:
        by_enc: dict[str, list[str]] = {}
        for u in sorted(self.cards, key=lambda u: int(u.rsplit("/", 1)[1])):
            by_enc.setdefault(self.cards[u], []).append(u)
        # lane order of work (docs/agents/lanes/islamenc.md): persons first, then places, terms, divine names, sects, hadith, ...
        priority = ["enc/108", "enc/103", "enc/105", "enc/104", "enc/109", "enc/101", "enc-cards/116",
                    "enc/102", "enc-cards/110", "enc-cards/113", "enc-cards/114", "enc-cards/115"]
        order = [u for k in priority for u in by_enc.get(k, [])]
        order += [u for u in sorted(self.cards) if u not in set(order)]
        queue, done = deque(order), set()
        while queue:
            url = queue.popleft()
            if url in done:
                continue
            done.add(url)
            html = self.fetch(url)
            if html is None:
                continue
            before = set(self.cards)
            self.note_cards(html, url)
            queue.extend(sorted(set(self.cards) - before))
            if len(done) % 50 == 0:
                self.log(f"cards: {len(done)} read, {len(self.cards)} known, {self.requests_made} requests")

    def read_filter_views(self) -> None:
        for enc in sorted(self.dead_pagination):
            html = self.fetch(self.listings[enc])
            if html is None:
                continue
            views = []
            for url in self.links(html, self.listings[enc]):
                kind, e, _ = self.classify(url)
                query = urllib.parse.parse_qsl(urllib.parse.urlsplit(url).query)
                if kind == "list" and e == enc and len(query) == 1 and query[0][0] in FILTER_PARAMS:
                    views.append(url)
            new = 0
            for url in views[:MAX_FILTER_VIEWS]:
                new += self.read_listing(url, enc)
            self.log(f"filter views {enc}: {len(views[:MAX_FILTER_VIEWS])} views, {new} further cards")

    def rebuild_from_disk(self) -> None:
        """Rediscover cards and listings from pages already saved (resume and --report-only)."""
        for path in sorted(self.raw.rglob("*.html")):
            rel = path.relative_to(self.raw).parts
            if len(rel) != 3 or rel[0] not in ("enc", "enc-cards"):
                continue
            enc = f"{rel[0]}/{rel[1]}"
            self.listings.setdefault(enc, f"{self.base}/{self.lang}/{enc}")
            m = re.fullmatch(r"card-(\d+)\.html", rel[2])
            if m:
                self.cards.setdefault(f"{self.base}/{self.lang}/{enc}/card/{m.group(1)}", enc)
            self.note_cards(path.read_text(encoding="utf-8", errors="replace"), f"{self.base}/{self.lang}/{enc}")

    # ---------- outputs ----------
    @staticmethod
    def title_of(html: str) -> str:
        for pat in (r"<h1[^>]*>(.*?)</h1>", r"<title[^>]*>(.*?)</title>"):
            m = re.search(pat, html, flags=re.I | re.S)
            if m:
                text = re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", " ", m.group(1)))).strip()
                if text:
                    return text
        return ""

    def write_outputs(self, stopped: str | None) -> None:
        rows, on_disk = [], {}
        for url, enc in sorted(self.cards.items(), key=lambda kv: (kv[1], int(kv[0].rsplit("/", 1)[1]))):
            path = self.file_for(url)
            title = ""
            if path.exists() and path.stat().st_size > 0:
                on_disk[enc] = on_disk.get(enc, 0) + 1
                title = self.title_of(path.read_text(encoding="utf-8", errors="replace"))
            card_id = url.rsplit("/", 1)[1]
            rel = str(path.relative_to(self.out)) if path.exists() else ""
            rows.append("\t".join([enc, card_id, f"{enc.split('/')[1]}/{card_id}", title.replace("\t", " "), url, rel]))
        (self.out / ("cards.tsv" if self.lang == "ar" else f"cards-{self.lang}.tsv")).write_text(
            "encyclopedia\tcard_id\tcite_anchor\ttitle\turl\tfile\n" + "\n".join(rows) + "\n", encoding="utf-8")

        known: dict[str, int] = {}
        for enc in self.cards.values():
            known[enc] = known.get(enc, 0) + 1
        baseline = BASELINE_AR_2026_12_02 if self.lang == "ar" else {}
        lines = [
            f"# islamenc harvest report ({self.lang})", "",
            f"Written {utcnow()} by harvest_islamenc.py. Requests made in this run: {self.requests_made}; "
            f"minutes: {(time.time() - self.started) / 60:.1f}.", "",
            f"Run ended: {'STOPPED EARLY: ' + stopped if stopped else 'complete (queue empty)'}.", "",
            "The site's count is the figure shown on the hub page on 2 December 2026 (Arabic only); "
            "the site may have changed since. A shortfall is a fact to investigate, not to hide.", "",
            "| Encyclopedia | Site's count | Card URLs found | Card pages on disk | Server pagination |",
            "|---|---|---|---|---|",
        ]
        for enc in sorted(set(known) | set(baseline) | set(self.listings)):
            lines.append(f"| `{enc}` | {baseline.get(enc, 'unknown')} | {known.get(enc, 0)} | {on_disk.get(enc, 0)} | "
                         f"{'no' if enc in self.dead_pagination else 'yes or not tested'} |")
        lines += ["", f"Totals: {sum(known.values())} card URLs found, {sum(on_disk.values())} card pages on disk"
                  + (f", site's total {sum(baseline.values())}." if baseline else "."), ""]
        if self.gone:
            lines += ["## Pages the site answered 404 or 410 for", ""] + [f"- {u}" for u in sorted(self.gone)] + [""]
        if self.errors:
            lines += ["## Requests that failed after three tries", ""] + [f"- {e}" for e in self.errors] + [""]
        (self.out / ("REPORT.md" if self.lang == "ar" else f"REPORT-{self.lang}.md")).write_text("\n".join(lines), encoding="utf-8")
        self.log(f"wrote cards.tsv ({len(rows)} rows) and REPORT.md in {self.out}")

    # ---------- run ----------
    def run(self, report_only: bool) -> int:
        lock = self.out / "run.lock"
        if not report_only:
            if lock.exists():
                print(f"Another run holds {lock} ({lock.read_text().strip()}). Remove it only if that run is dead.")
                return 3
            lock.write_text(f"pid {os.getpid()} started {utcnow()}\n")
        stopped = None
        try:
            self.rebuild_from_disk()
            if not report_only:
                self.log(f"start: base {self.base}, lang {self.lang}, out {self.out}, pause {self.pause}s, "
                         f"{len(self.cards)} cards already known from disk")
                self.read_robots()
                self.read_sitemap()
                self.read_hub_and_listings()
                self.read_cards()
                if self.dead_pagination and self.walk_listings:
                    self.read_filter_views()
                    self.read_cards()
        except StopRun as stop:
            stopped = str(stop)
            self.log(f"STOP {stopped}")
        except KeyboardInterrupt:
            stopped = "interrupted by the user"
            self.log("STOP interrupted")
        finally:
            self.write_outputs(stopped)
            if not report_only and lock.exists():
                lock.unlink()
        return 2 if stopped else (1 if self.errors else 0)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", help="harvest root (default: the microSD root if mounted, else ~/islam-museum-harvest-local)")
    ap.add_argument("--lang", default="ar", help="site language prefix (default ar)")
    ap.add_argument("--pause", type=float, default=2.5, help="seconds between requests, plus up to 1 s of jitter (default 2.5)")
    ap.add_argument("--max-requests", type=int, help="stop after this many requests (pilot runs)")
    ap.add_argument("--walk-listings", action="store_true", help="also walk every listing page and filter view (default: page 1 of each listing only; the card sitemap lists every card)")
    ap.add_argument("--refresh", action="store_true", help="fetch pages again even when they are on disk")
    ap.add_argument("--report-only", action="store_true", help="no network: rebuild cards.tsv and REPORT.md from disk")
    ap.add_argument("--base", default=DEFAULT_BASE, help=argparse.SUPPRESS)
    args = ap.parse_args()
    if args.pause < 1 and args.base == DEFAULT_BASE:
        ap.error("--pause below 1 second is not allowed against the live site")
    return Harvest(args).run(args.report_only)


if __name__ == "__main__":
    sys.exit(main())
