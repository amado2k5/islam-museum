#!/usr/bin/env python3
"""DIVE media pack, step 1: download the originals and verify their licences.

Reads art/dive/sources.json and puts every original under media/dive/_src/<source>/<id>/ (media/ is git-ignored).
Only two hosts are used: Poly Haven (api.polyhaven.com, dl.polyhaven.org) and the Smithsonian (3d-api.si.edu,
api.si.edu). Every request carries the User-Agent "dive-dev-client" and nothing personal.

  python3 -I art/dive/fetch.py --init [--si-cache FILE]   create / refresh sources.json from the two APIs (keeps `up`, `growth_form`)
  python3 -I art/dive/fetch.py --record                   download what is missing, check licences, write bytes + sha256 back
  python3 -I art/dive/fetch.py                            verify the files against what is recorded; exit 1 on any mismatch
  options: --only ID[,ID]   restrict to some assets

Run from gaming/.
"""
import hashlib
import json
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent  # gaming/
SOURCES = HERE / "sources.json"
SRC = ROOT / "media" / "dive" / "_src"
UA = "dive-dev-client"
PH_LICENCE_PAGE = "https://polyhaven.com/license"
TEXTURE_IDS = "sand_01 coast_sand_01 aerial_beach_01 coral_gravel coral_ground_02 shell_floor_01 coral_mud_01 seaside_rock rock_pitted_mossy cliff_side rock_face_03 coral_stone_wall coral_fort_wall_02 seaworn_sandstone_brick sandstone_blocks_05 marble_01 white_plaster_02 plaster_grey_04 weathered_brown_planks green_metal_rust".split()
ROCK_IDS = "boulder_01 namaqualand_boulder_02 namaqualand_boulder_03 coast_rocks_05 coast_rocks_03 coast_land_rocks_03 coast_land_rocks_04 coastal_cliff_02 coastal_cliff_04 rock_moss_set_01 rock_moss_set_02 sand_rocks_small_01 rock_09 namaqualand_cliff_02".split()
CORALS = ["Acropora cervicornis", "Acropora tutuilensis", "Acropora pagoensis", "Seriatopora hystrix", "Pocillopora danae", "Pocillopora nobilis", "Madracis auretenra", "Millepora alcicornis", "Porites andrewsi", "Porites evermanni", "Diploria labyrinthiformis", "Meandrina meandrites", "Lobophyllia wellsi", "Favia matthaii", "Goniastrea favulus", "Astreopora tabulata", "Agaricia lamarcki", "Pavona cactus", "Echinopora reflexa", "Merulina rigida", "Pachyseris torresiana", "Montipora danae", "Fungia crassa", "Fungia papillosa", "Goniopora columna", "Tubipora musica", "Heliopora coerulea", "Mussa costata"]
TEX_MAPS = {"Diffuse": "diff", "nor_gl": "nor_gl", "Rough": "rough", "AO": "ao"}


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def http(url, retries=2):
    last = None
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(2 + attempt * 3)
    raise RuntimeError(f"{url}: {last}")


def getjson(url, cache=None):
    if cache and cache.exists():
        return json.loads(cache.read_text())
    data = http(url)
    if cache:
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(data)
    return json.loads(data)


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def md5(path):
    h = hashlib.md5()  # noqa: S324 - Poly Haven publishes md5 in its file tree; used only to confirm the download
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load():
    return json.loads(SOURCES.read_text())


def save(doc):
    SOURCES.write_text(json.dumps(doc, indent=1, ensure_ascii=False) + "\n")


# ------------------------------------------------------------------ init ----
def init(si_cache):
    old = {a["id"]: a for a in (load()["assets"] if SOURCES.exists() else [])}
    cache = ROOT / "media" / "dive" / "_src" / "_api"
    assets = []
    for kind, ids in (("texture", TEXTURE_IDS), ("rock", ROCK_IDS)):
        for i in ids:
            time.sleep(0.3)
            try:
                info = getjson(f"https://api.polyhaven.com/info/{i}", cache / f"{i}.info.json")
                tree = getjson(f"https://api.polyhaven.com/files/{i}", cache / f"{i}.files.json")
            except Exception as e:  # noqa: BLE001
                print("SKIP", i, e)
                continue
            files = []
            if kind == "texture":
                for key, tag in TEX_MAPS.items():
                    try:
                        f = tree[key]["2k"]["jpg"]
                    except KeyError:
                        print("  no", key, "for", i)
                        continue
                    files.append({"role": tag, "name": f["url"].rsplit("/", 1)[1], "url": f["url"], "md5": f["md5"], "listed_bytes": f["size"]})
            else:
                try:
                    g = tree["gltf"]["2k"]["gltf"]
                except KeyError:
                    print("SKIP no 2k gltf", i)
                    continue
                files.append({"role": "gltf", "name": g["url"].rsplit("/", 1)[1], "url": g["url"], "md5": g["md5"], "listed_bytes": g["size"]})
                for rel, f in sorted(g["include"].items()):
                    files.append({"role": "include", "name": rel, "url": f["url"], "md5": f["md5"], "listed_bytes": f["size"]})
            prev = old.get(i, {})
            a = {
                "id": i, "kind": kind, "source": "polyhaven", "title": info.get("name"),
                "urls": {"info": f"https://api.polyhaven.com/info/{i}", "files": f"https://api.polyhaven.com/files/{i}", "page": f"https://polyhaven.com/a/{i}"},
                "licence": "CC0",
                "licence_evidence": {"licence_page": PH_LICENCE_PAGE, "statement": "Poly Haven: all assets are CC0", "authors": info.get("authors"), "checked": None},
                "files": files,
            }
            for k in ("licence_evidence", "files"):
                if k in prev:  # keep recorded checks and hashes
                    if k == "files":
                        rec = {f["name"]: f for f in prev["files"]}
                        a["files"] = [dict(f, **{x: rec[f["name"]][x] for x in ("bytes", "sha256") if f["name"] in rec and x in rec[f["name"]]}) for f in a["files"]]
                    else:
                        a[k]["checked"] = prev[k].get("checked")
            assets.append(a)
    cache_si = json.loads(pathlib.Path(si_cache).read_text()) if si_cache else None
    for name in CORALS:
        i = slug(name)
        prev = old.get(i, {})
        if cache_si is None:
            if prev:
                assets.append(prev)
            continue
        low = (cache_si.get(name) or {}).get("Low")
        if not low:
            print("SKIP no Low file", name)
            continue
        a = {
            "id": i, "kind": "coral", "source": "smithsonian", "scientific_name": name,
            "urls": {"file_search": "https://3d-api.si.edu/api/v1.0/content/file/search?q=" + urllib.parse.quote(name.split()[0]) + "&file_type=glb", "package": "https://3d-api.si.edu/voyager/" + low["pkg"]},
            "package": low["pkg"], "quality": "Low",
            "licence": "CC0",
            "licence_evidence": {"api": "https://api.si.edu/openaccess/api/v1.0/search?q=" + urllib.parse.quote_plus(name + " 3d") + "&api_key=DEMO_KEY&rows=10", "checked": None},
            "files": [{"role": "glb", "name": low["uri"].rsplit("/", 1)[1], "url": low["uri"]}],
            "up": prev.get("up", [0, 0, 0]), "growth_form": prev.get("growth_form"),
        }
        if prev:
            if prev.get("licence_evidence", {}).get("checked"):
                a["licence_evidence"] = prev["licence_evidence"]
            rec = {f["name"]: f for f in prev.get("files", [])}
            a["files"] = [dict(f, **{x: rec[f["name"]][x] for x in ("bytes", "sha256") if f["name"] in rec and x in rec[f["name"]]}) for f in a["files"]]
            for k in ("up_confidence", "up_note"):
                if k in prev:
                    a[k] = prev[k]
        assets.append(a)
    doc = {"format": "im.dive.sources", "version": 1,
           "note": "Originals of the DIVE media pack. Poly Haven assets are CC0 (licence page checked by fetch.py --record). Smithsonian NMNH Invertebrate Zoology coral scans are CC0 per the Open Access API record named in licence_evidence. The files are media and are not in git; this records where each came from and exactly which bytes.",
           "assets": assets}
    save(doc)
    print("sources.json:", len(assets), "assets")


# ----------------------------------------------------------------- licence ----
def check_ph_licence(doc_cache):
    page = http(PH_LICENCE_PAGE).decode("utf-8", "replace")
    if "CC0" not in page:
        raise RuntimeError("Poly Haven licence page does not mention CC0")
    return time.strftime("%Y-%m-%d")


_SI_STOP = {"limited": False}
_SI_PENDING = []


def _si_match(rows, name, pkg_id, url):
    for r in rows:
        if r.get("title", "").strip().lower() != name.lower():
            continue
        dn = r["content"]["descriptiveNonRepeating"]
        for m in dn.get("online_media", {}).get("media", []):
            if m.get("type") == "3d_voyager" and pkg_id in (m.get("content") or ""):
                ok = (m.get("usage") or {}).get("access") == "CC0" and (dn.get("metadata_usage") or {}).get("access") == "CC0"
                usnm = [x.get("content") for x in r["content"].get("freetext", {}).get("identifier", []) if x.get("label") == "USNM Number"]
                return {
                    "api": url, "record_id": r["id"], "unitCode": r.get("unitCode"), "record_link": dn.get("record_link"), "guid": dn.get("guid"),
                    "title": r.get("title"), "usnm_number": usnm[0] if usnm else None, "media_content": m.get("content"),
                    "media_usage_access": (m.get("usage") or {}).get("access"), "metadata_usage_access": (dn.get("metadata_usage") or {}).get("access"),
                    "passed": ok, "checked": time.strftime("%Y-%m-%d"),
                }
    return None


def check_si(a):
    """Open Access record for the species whose 3d_voyager media is this very package, with usage.access CC0 on media and metadata.
    The DEMO_KEY allows about 10 requests an hour, so cached answers (any file in _api/) are searched first, and a
    genus query (rows=100) is made only when needed; on HTTP 429 the item is left 'pending', never failed or assumed."""
    name = a["scientific_name"]
    pkg_id = a["package"].split(":", 1)[1]
    cache = SRC / "smithsonian" / "_api"
    cache.mkdir(parents=True, exist_ok=True)
    for cpath in sorted(cache.glob("*.json")):
        try:
            d = json.loads(cpath.read_text())
            hit = _si_match(d.get("response", {}).get("rows", []), name, pkg_id, "cached: " + cpath.name)
        except (ValueError, KeyError):
            continue
        if hit:
            urls = json.loads((cache / "_urls.json").read_text()) if (cache / "_urls.json").exists() else {}
            hit["api"] = urls.get(cpath.name) or (cpath.name.endswith("-3d-0.json") and "https://api.si.edu/openaccess/api/v1.0/search?q=" + urllib.parse.quote_plus(d["response"]["rows"][0]["title"] + " 3d") + "&api_key=DEMO_KEY&rows=10&start=0") or hit["api"]
            return hit
    if _SI_STOP["limited"]:
        return {"passed": None, "pending": "rate limited (HTTP 429) earlier in this run", "checked": time.strftime("%Y-%m-%d")}
    # first one request for every genus still unverified (OR query, rows=1000), then, if this species is still not in it, its own genus
    genera = sorted({x["scientific_name"].split()[0] for x in _SI_PENDING} | {name.split()[0]})
    queries = [("(" + " OR ".join(genera) + ") AND 3d", 1000, "batch-" + slug("-".join(genera))[:80] + ".json"),
               (name.split()[0] + " 3d", 100, slug(name.split()[0]) + "-3d-rows100.json")]
    urls = json.loads((cache / "_urls.json").read_text()) if (cache / "_urls.json").exists() else {}
    for q, rows, fname in queries:
        cpath = cache / fname
        url = "https://api.si.edu/openaccess/api/v1.0/search?q=" + urllib.parse.quote_plus(q) + f"&api_key=DEMO_KEY&rows={rows}&start=0"
        if cpath.exists():
            continue  # already searched above
        time.sleep(1.5)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=180) as r:
                data = r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429:
                _SI_STOP["limited"] = True
                return {"passed": None, "pending": f"rate limited (HTTP 429, retry-after {e.headers.get('retry-after')} s)", "checked": time.strftime("%Y-%m-%d")}
            return {"passed": False, "error": f"HTTP {e.code}", "checked": time.strftime("%Y-%m-%d")}
        cpath.write_bytes(data)
        urls[cpath.name] = url
        (cache / "_urls.json").write_text(json.dumps(urls, indent=1))
        hit = _si_match(json.loads(data).get("response", {}).get("rows", []), name, pkg_id, url)
        if hit:
            return hit
    return {"passed": False, "error": "no Open Access record with this 3D package found in the cached searches", "checked": time.strftime("%Y-%m-%d")}


# ---------------------------------------------------------------- download ----
def run(record, only):
    doc = load()
    bad = 0
    ph_checked = None
    _SI_PENDING.extend(x for x in doc["assets"] if x["source"] == "smithsonian" and not x["licence_evidence"].get("passed") and (not only or x["id"] in only))
    for a in doc["assets"]:
        if only and a["id"] not in only:
            continue
        folder = SRC / a["source"] / a["id"]
        if record and a["source"] == "smithsonian":
            ev = check_si(a)
            a["licence_evidence"] = dict(a["licence_evidence"], **ev)
            if not ev.get("passed"):
                print("LICENCE NOT VERIFIED (item not used)", a["id"], ev.get("pending") or ev.get("error") or ev.get("media_usage_access"))
                bad += 1
                continue
        for f in a["files"]:
            p = folder / f["name"]
            have = p.exists() and (("sha256" in f and sha256(p) == f["sha256"]) or ("sha256" not in f and f.get("md5") and md5(p) == f["md5"]) or ("sha256" not in f and not f.get("md5") and p.stat().st_size > 0))
            if not have and record:
                p.parent.mkdir(parents=True, exist_ok=True)
                try:
                    data = http(f["url"])
                except Exception as e:  # noqa: BLE001
                    print("FAIL download", a["id"], f["name"], e)
                    bad += 1
                    continue
                p.write_bytes(data)
                time.sleep(0.2)
                if f.get("md5") and md5(p) != f["md5"]:
                    print("FAIL md5", a["id"], f["name"])
                    p.unlink()
                    bad += 1
                    continue
            if not p.exists():
                print("MISSING", a["id"], f["name"])
                bad += 1
                continue
            if record:
                f["bytes"], f["sha256"] = p.stat().st_size, sha256(p)
            elif f.get("sha256") != sha256(p) or f.get("bytes") != p.stat().st_size:
                print("MISMATCH", a["id"], f["name"])
                bad += 1
        if record and a["source"] == "polyhaven":
            ph_checked = ph_checked or check_ph_licence(None)
            a["licence_evidence"]["checked"] = ph_checked
        elif a["source"] == "smithsonian" and not a["licence_evidence"].get("passed"):
            print("LICENCE NOT RECORDED AS PASSED", a["id"])
            bad += 1
    if record:  # merge into the file as it is now: only files + licence_evidence are ours, `up` and the rest may have been edited meanwhile
        cur = load()
        mine = {x["id"]: x for x in doc["assets"]}
        for x in cur["assets"]:
            if x["id"] in mine:
                x["files"], x["licence_evidence"] = mine[x["id"]]["files"], mine[x["id"]]["licence_evidence"]
        save(cur)
    print("done;", "problems:", bad)
    return bad


if __name__ == "__main__":
    args = sys.argv[1:]
    only = set(args[args.index("--only") + 1].split(",")) if "--only" in args else None
    if "--init" in args:
        init(args[args.index("--si-cache") + 1] if "--si-cache" in args else None)
    else:
        sys.exit(1 if run("--record" in args, only) else 0)
