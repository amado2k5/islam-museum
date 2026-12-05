#!/usr/bin/env python3
"""Polite page reader for the enc-family lane (founder's instruction of 4 Dec 2026: HTML pages only, no API).

  python3 scripts/harvest/enc-family/acquire.py <site> [--max N] [--langs ar,en]

Sites: hadeethenc (pages /<lang>/browse/hadith/<id>, list from each language's own /browse/sitemap),
terminologyenc (pages /<lang>/browse/term/<id>, list from the category pages), more sites are added as their stage opens.
Only the museum's seven languages are ever requested or saved (ar en ur fr es tr id). Honours robots.txt (never /*ajax,
/*/export/, /assets/, search, /api/), the museum User-Agent, 2.5 to 3.5 s between requests, stops on the first 403,
429 or challenge page, never fetches a page twice (resumable). Writes under <harvest-root>/sources/enc-family/<site>/raw/<lang>/.
Chrome could not be used as the transport: it holds a cross-origin request to 127.0.0.1 behind a local-network permission only the user can grant.
"""
import os, re, sys, time, random, json, urllib.request, urllib.error

ROOT = "/Volumes/exmicroSD/islam-museum-harvest" if os.path.isdir("/Volumes/exmicroSD/islam-museum-harvest") else os.path.expanduser("~/islam-museum-harvest-local")
BASE = os.path.join(ROOT, "sources", "enc-family")
UA = "islam-museum-harvest/0.1 (https://github.com/amado2k5/islam-museum)"
LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"]
HOST = {"hadeethenc": "https://hadeethenc.com", "terminologyenc": "https://terminologyenc.com"}
BLOCK = re.compile(r"/api/|ajax|/export/|^/assets/|search")

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/xml"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e: return e.code, ""
    except Exception as e: return 0, str(e)

OTHER_LANG_BLOCK = re.compile(r'<div class="softhide trans-([a-z]{2,3})"[^>]*>.*?</div>\s*</div>', re.S)

def keep_museum_languages(html):
    """TerminologyEnc pages carry every translation of a term in one page whatever the interface language (the Arabic page
    alone is enough, the other language pages are redundant); blocks of any language outside the museum's seven are cut
    before a page is saved (founder: never save other languages)."""
    return OTHER_LANG_BLOCK.sub(lambda m: m.group(0) if m.group(1) in LANGS else "", html)

def pause(): time.sleep(random.uniform(2.5, 3.5))

def stop(msg, log):
    log(f"STOP {msg}"); sys.exit(3)

def run(site, langs, maxn):
    host = HOST[site]; out = os.path.join(BASE, site); os.makedirs(out, exist_ok=True)
    lf = open(os.path.join(out, "harvest.log"), "a")
    def log(m): lf.write(time.strftime("%F %T ") + m + "\n"); lf.flush(); print(m, flush=True)
    n = 0
    for lang in langs:
        d = os.path.join(out, "raw", lang); os.makedirs(d, exist_ok=True)
        listf = os.path.join(out, f"urls-{lang}.txt")
        if not os.path.exists(listf):
            urls = []
            if site == "hadeethenc":
                st, t = get(f"{host}/{lang}/browse/sitemap"); pause()
                if st in (403, 429): stop(f"{st} on sitemap {lang}", log)
                urls = [u for u in re.findall(r"<loc>([^<]+)", t) if "/browse/hadith/" in u or "/browse/category/" in u]
            elif site == "terminologyenc":
                ar_list = os.path.join(out, "urls-ar.txt")
                if lang != "ar" and os.path.exists(ar_list):  # term ids are shared by every language: reuse the Arabic list
                    urls = [u.replace(f"{host}/ar/", f"{host}/{lang}/") for u in open(ar_list).read().split()]
                else:
                    urls = terminology_urls(host, lang, log)
            open(listf, "w").write("\n".join(urls)); log(f"{lang}: {len(urls)} urls listed")
        urls = open(listf).read().split()
        for u in urls:
            path = u.replace(host, "")
            assert path.startswith(f"/{lang}/") and not BLOCK.search(path), path
            fp = os.path.join(d, re.sub(r"[^A-Za-z0-9._-]+", "_", path.split(f"/{lang}/", 1)[1]) + ".html")
            if os.path.exists(fp): continue
            st, t = get(u); n += 1
            if st in (403, 429) or (st == 200 and re.search(r"cf-challenge|Just a moment|captcha", t[:4000], re.I)): stop(f"{st} or challenge at {u}", log)
            if st == 200: open(fp, "w", encoding="utf-8").write(keep_museum_languages(t) if site == "terminologyenc" else t)
            else: log(f"{st} {u}")
            if n % 100 == 0: log(f"{lang}: {len(os.listdir(d))} on disk")
            if maxn and n >= maxn: log("max reached"); return
            pause()
        log(f"{lang}: done, {len(os.listdir(d))} on disk of {len(urls)} listed")

def terminology_urls(host, lang, log):
    urls = []
    st, t = get(f"{host}/{lang}/home"); pause()
    cats = sorted(set(re.findall(rf"{re.escape(host)}/{lang}/browse/category/(\d+)", t)), key=int)
    seen = set()
    queue = list(cats)
    while queue:
        c = queue.pop(0)
        if c in seen: continue
        seen.add(c); st, t = get(f"{host}/{lang}/browse/category/{c}"); pause()
        if st in (403, 429): stop(f"{st} on category {c}", log)
        for tid in re.findall(rf"{re.escape(host)}/{lang}/browse/term/(\d+)", t):
            u = f"{host}/{lang}/browse/term/{tid}"
            if u not in urls: urls.append(u)
        for cc in re.findall(rf"{re.escape(host)}/{lang}/browse/category/(\d+)", t):
            if cc not in seen: queue.append(cc)
    return urls

if __name__ == "__main__":
    a = sys.argv[1:]; site = a[0]
    langs = a[a.index("--langs") + 1].split(",") if "--langs" in a else LANGS
    assert set(langs) <= set(LANGS)
    run(site, langs, int(a[a.index("--max") + 1]) if "--max" in a else 0)
