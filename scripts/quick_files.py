"""Build and publish only tracked podcast, discovery and Discord Games legal files."""
from email.utils import parsedate_to_datetime
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from urllib.error import HTTPError
from urllib.request import Request, urlopen
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

PUBLIC = Path("site/public")
ROOT = {"robots.txt", "BingSiteAuth.xml"}
MANIFEST = "_r2-sync/manifest.json"
SITES = {"uat": ("islam-museum-uat", "https://uat.islam.museum"),
         "production": ("islam-museum-search", "https://islam.museum")}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def selection(value):
    paths = set()
    for part in value.split(","):
        key = part.strip().removeprefix("/").removeprefix("site/public/")
        if key == "podcasts":
            paths.update(p.relative_to(PUBLIC).as_posix() for p in (PUBLIC / "podcast").glob("*.xml"))
        else:
            paths.add(key)
    require(0 < len(paths) <= 30, "Select 1–30 quick files")
    for key in paths:
        require(key in ROOT or re.fullmatch(r"podcast/[a-z0-9-]+\.(xml|jpg|png)", key)
                or re.fullmatch(r"discord-games/(index|terms|privacy)\.html", key),
                "Use podcasts, podcast/<filename>.xml/.jpg/.png, discord-games/(index|terms|privacy).html, robots.txt or BingSiteAuth.xml")
    return sorted(paths, key=lambda k: (k.endswith(".xml"), k))


def validate(key, data):
    require(0 < len(data) <= 5 * 1024**2, f"{key}: expected 1 byte to 5 MiB")
    if key.endswith(".jpg"):
        require(data.startswith(b"\xff\xd8\xff"), "Invalid JPEG")
    elif key.endswith(".png"):
        require(data.startswith(b"\x89PNG\r\n\x1a\n"), "Invalid PNG")
    elif key.endswith(".html"):
        text = data.decode("utf-8")
        require(text.lstrip().lower().startswith("<!doctype html") and "<title>" in text.lower()
                and "</html>" in text.lower(), f"{key}: expected a complete HTML page")
        return
    elif key == "robots.txt":
        lines = [s.strip().lower() for s in data.decode().splitlines()]
        require("user-agent: *" in lines and "allow: /" in lines and "disallow: /" not in lines
                and "sitemap: https://islam.museum/sitemap.xml" in lines, "Check robots access and sitemap")
    else:
        xml = data.decode("utf-8-sig")
        require("<!DOCTYPE" not in xml, "Unexpected XML doctype")
        root = ET.fromstring(xml)
        if key == "BingSiteAuth.xml":
            require(root.findtext("user"), "Missing Bing identifier")
            return
        items = root.findall("channel/item")
        require(root.tag == "rss" and root.findtext("channel/title") and items, f"{key}: empty RSS channel")
        ids = set()
        for i, item in enumerate(items, 1):
            guid = item.findtext("guid", "").strip()
            require(guid and guid not in ids and item.findtext("title", "").strip(),
                    f"{key} item {i}: missing title or missing/duplicate GUID")
            ids.add(guid)
            require(parsedate_to_datetime(item.findtext("pubDate", "")).tzinfo, f"{key} item {i}: missing time zone")
            enc = item.findall("enclosure")
            require(len(enc) == 1, f"{key} item {i}: expected one enclosure")
            media = enc[0]
            url = urlsplit(media.get("url", ""))
            require(url.scheme == "https" and url.hostname and media.get("type", "").startswith("audio/")
                    and int(media.get("length", "0")) > 0, f"{key} item {i}: invalid audio enclosure")
        print(f"{key}: {len(ids)} episodes")


def bundle(files, revision, folder):
    records = {}
    for key in selection(files):
        src = PUBLIC / key
        require(src.resolve() == src.absolute() and src.is_file(), f"Missing or indirect source: {key}")
        data = src.read_bytes()
        validate(key, data)
        records[key] = sha256(data).hexdigest()
        dst = folder / key
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(data)
    (folder / "bundle.json").write_text(json.dumps({"commit": revision, "files": records}, indent=2))
    print("Selected:", ", ".join(records))


def checked(folder, revision):
    spec = json.loads((folder / "bundle.json").read_text())
    require(spec["commit"] == revision and isinstance(spec["files"], dict), "Wrong build commit or manifest")
    files = {}
    for key in selection(",".join(spec["files"])):
        src = PUBLIC / key
        data = (folder / key).read_bytes()
        require(src.resolve() == src.absolute() and src.read_bytes() == data and
                sha256(data).hexdigest() == spec["files"][key], f"{key}: differs from main or build. Rebuild.")
        validate(key, data)
        files[key] = data
    require(files.keys() == spec["files"].keys(), "Unexpected keys")
    return files


def aws(*args):
    endpoint = "https://" + os.environ["ACCOUNT_ID"] + ".r2.cloudflarestorage.com"
    return json.loads(subprocess.check_output([
        "aws", "--endpoint-url", endpoint, "--output", "json", "s3api", args[0],
        "--bucket", os.environ["BUCKET"], *args[1:]], stderr=subprocess.PIPE))


def publish(files, temp):
    # Keep unrelated entries and release metadata intact. Never infer deletions from this tiny bundle.
    path = temp / "manifest.json"
    meta = aws("get-object", "--key", MANIFEST, str(path))
    state = json.loads(path.read_bytes())
    require(isinstance(state["files"], dict) and state["files"] and meta.get("ETag"), "Missing live manifest")
    changed = {}
    for key, data in files.items():
        digest = sha256(data).hexdigest()
        if state["files"].get(key) == digest:
            # The previous run could have stopped after a PUT but before the manifest write.
            try:
                aws("get-object", "--key", key, str(temp / "verify"))
            except subprocess.CalledProcessError as err:
                if "NoSuchKey" not in str(err.stderr):
                    raise
            else:
                if (temp / "verify").read_bytes() == data:
                    continue
        changed[key] = digest
    for key in changed:
        file = temp / "object"
        file.write_bytes(files[key])
        mime = {"xml": "application/xml", "txt": "text/plain", "jpg": "image/jpeg", "png": "image/png",
                "html": "text/html; charset=utf-8"}
        aws("put-object", "--key", key, "--body", str(file), "--cache-control", "no-store",
            "--content-type", mime[key.split(".")[-1]])
        aws("get-object", "--key", key, str(temp / "verify"))
        require((temp / "verify").read_bytes() == files[key], f"R2 verification failed for {key}")
        print("Verified R2:", key)
    if changed:
        state["files"].update(changed)
        path.write_text(json.dumps(state, separators=(",", ":")))
        aws("put-object", "--key", MANIFEST, "--if-match", meta["ETag"], "--body", str(path),
            "--content-type", "application/json")
    print(f"Updated {len(changed)} of {len(files)} selected files")


def check_route(site, key):
    with urlopen(Request(site + "/" + key, method="HEAD"), timeout=20) as page:
        require(page.status == 200 and page.headers.get("x-museum-quick-file") == "r2",
                f"{key}: quick-file Worker not active at {site}. No R2 writes made. "
                "Build shared from current main and deploy shared parts to this environment first.")


# Cloudflare injects its WebMCP bridge script into every HTML response at the
# edge, so a quick HTML page's public bytes are the R2 object plus exactly this
# one tag (observed live 19 Dec 2026 on all three discord-games pages; removing
# it restores byte equality). Verification stays exact apart from that tag:
# any other difference, a second copy, or a changed attribute still fails.
WEBMCP_BRIDGE = re.compile(
    rb'<script type="module" async fetchpriority="low" '
    rb'src="https://(?:uat\.)?islam\.museum/\.webmcp/bridge\.js" '
    rb'data-packs="mcp-server-client" data-mcp-url="/v1/graph/mcp"></script>')


def public_bytes_match(key, data, live):
    if live == data:
        return True
    if not key.endswith(".html"):
        return False
    stripped, count = WEBMCP_BRIDGE.subn(b"", live, count=1)
    return count == 1 and stripped == data


def deploy(files):
    bucket, site = SITES[os.environ["TARGET"]]
    require(os.environ["BUCKET"] == bucket and os.environ["SITE_URL"].rstrip("/") == site,
            "Environment bucket or site URL mismatch")
    require(re.fullmatch("[a-fA-F0-9]{32}", os.environ["ACCOUNT_ID"]), "Missing Cloudflare account ID")
    # Probe the ordinary URLs before changing any object or the manifest. An old
    # Worker can keep serving yesterday's feed even after a successful R2 write.
    for key in files:
        try:
            check_route(site, key)
        except HTTPError as error:
            if error.code != 404 or key in ROOT:
                raise
            # A new podcast path has no object or marker yet. Check an established
            # feed on the same route instead, without publishing a probe object.
            error.close()
            check_route(site, "podcast/feed.xml" if key != "podcast/feed.xml" else "podcast/feed-ar.xml")
    with TemporaryDirectory() as folder:
        publish(files, Path(folder))
    for key, data in files.items():
        with urlopen(site + "/" + key, timeout=30) as page:
            require(page.status == 200 and public_bytes_match(key, data, page.read(len(data) + 512)),
                    f"{key}: R2 verified but public bytes differ at {site}/{key}. "
                    f"Cache status: {page.headers.get('cf-cache-status', 'unknown')}. "
                    "Check the active shared Worker before retrying.")
            require(page.headers.get("x-museum-quick-file") == "r2",
                    f"{key}: quick-file Worker marker missing after publication. Check the shared deployment.")
            print("Verified public URL:", site + "/" + key)


if __name__ == "__main__":
    folder = Path("quick")
    if sys.argv[1] == "build":
        bundle(os.environ["FILES"], os.environ["GITHUB_SHA"], folder)
    elif sys.argv[1] == "deploy":
        try:
            deploy(checked(folder, os.environ["BUILD_SHA"]))
        except subprocess.CalledProcessError as err:
            sys.exit("AWS CLI failed: " + err.stderr.decode(errors="replace"))
    else:
        sys.exit("Expected build or deploy")
