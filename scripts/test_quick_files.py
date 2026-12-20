"""python3 -B scripts/test_quick_files.py"""
from io import BytesIO
from pathlib import Path
import json
import tempfile
import unittest
from unittest.mock import patch

import quick_files as q


class QuickFiles(unittest.TestCase):
    def test_real_feeds_and_tampered_promotion(self):
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            q.bundle("podcasts,robots.txt,BingSiteAuth.xml,podcast/university-cover.jpg", "abc", folder)
            selected = q.checked(folder, "abc")
            self.assertIn("podcast/university-feed.xml", selected)
            with self.assertRaises(ValueError):
                q.checked(folder, "other")
            (folder / "robots.txt").write_text("tampered")
            with self.assertRaises(ValueError):
                q.checked(folder, "abc")

    def test_paths(self):
        for invalid in ["", "podcast/../robots.txt", "index.html", "feed.xml", ".github/test", "_r2-sync/manifest.json"]:
            with self.assertRaises(ValueError):
                q.selection(invalid)
        self.assertEqual(q.selection("podcast/feed-ar.xml, /robots.txt,robots.txt"), ["robots.txt", "podcast/feed-ar.xml"])
        self.assertEqual(q.selection("discord-games/terms.html,discord-games/privacy.html"),
                         ["discord-games/privacy.html", "discord-games/terms.html"])
        with self.assertRaises(ValueError):
            q.selection("discord-games/other.html")

    def test_discord_games_pages(self):
        for key in ["discord-games/index.html", "discord-games/terms.html", "discord-games/privacy.html"]:
            q.validate(key, (q.PUBLIC / key).read_bytes())
        with self.assertRaises(ValueError):
            q.validate("discord-games/terms.html", b"<p>no doctype or title</p>")

    def test_public_html_bytes_allow_only_webmcp_bridge(self):
        key = "discord-games/terms.html"
        data = (q.PUBLIC / key).read_bytes()
        bridge = (b'<script type="module" async fetchpriority="low" '
                  b'src="https://islam.museum/.webmcp/bridge.js" '
                  b'data-packs="mcp-server-client" data-mcp-url="/v1/graph/mcp"></script>')
        live = data.replace(b"</title>", b"</title>" + bridge, 1)
        self.assertTrue(q.public_bytes_match(key, data, data))
        self.assertTrue(q.public_bytes_match(key, data, live))
        self.assertFalse(q.public_bytes_match(key, data, live + bridge))
        self.assertFalse(q.public_bytes_match(key, data, live.replace(b"bridge.js", b"other.js")))
        self.assertFalse(q.public_bytes_match(key, data, live.replace(b"Terms", b"Changed", 1)))
        self.assertFalse(q.public_bytes_match("podcast/feed.xml", b"x", b"x" + bridge))

    def test_bad_feed(self):
        data = (q.PUBLIC / "podcast/feed.xml").read_bytes()
        one = data[data.index(b"<item>"):data.index(b"</item>") + 7]
        for bad in [data.replace(one, one * 2), data.replace(b"<enclosure ", b"<other "), b"<rss/>"]:
            with self.assertRaises(ValueError):
                q.validate("podcast/feed.xml", bad)

    def test_environment(self):
        with patch.dict(q.os.environ, TARGET="uat", BUCKET="islam-museum-search", SITE_URL="https://uat.islam.museum"):
            with self.assertRaises(ValueError):
                q.deploy({})

    def deploy_with_responses(self, files, responses):
        bucket, site = q.SITES["production"]
        with patch.dict(q.os.environ, TARGET="production", BUCKET=bucket, SITE_URL=site, ACCOUNT_ID="a"*32), \
                patch.object(q, "urlopen", side_effect=responses) as opened, \
                patch.object(q, "publish") as publish:
            self.opened = opened
            self.publish = publish
            q.deploy(files)

    def response(self, body=b"", marker="r2"):
        page = BytesIO(body)
        page.status = 200
        page.headers = {"x-museum-quick-file": marker} if marker else {"cf-cache-status": "HIT"}
        return page

    def test_stale_podcast_blocks_entire_bundle_before_writes(self):
        files = {"robots.txt": b"ok", "podcast/university-feed.xml": b"new"}
        with self.assertRaisesRegex(ValueError, "No R2 writes"):
            self.deploy_with_responses(files, [self.response(), self.response(marker=None)])
        self.publish.assert_not_called()
        self.assertEqual([c.args[0].method for c in self.opened.call_args_list], ["HEAD", "HEAD"])

    def test_new_podcast_checks_sibling_and_verifies_ordinary_url(self):
        key = "podcast/new.xml"
        missing = q.HTTPError(key, 404, "missing", {}, None)
        self.deploy_with_responses({key: b"new"}, [missing, self.response(), self.response(b"new")])
        self.publish.assert_called_once()
        calls = self.opened.call_args_list
        self.assertEqual(calls[1].args[0].full_url, "https://islam.museum/podcast/feed.xml")
        self.assertEqual(calls[2].args[0], "https://islam.museum/" + key)

    def test_missing_root_and_service_errors_are_not_new_podcasts(self):
        for key, code in [("robots.txt", 404), ("podcast/feed.xml", 503)]:
            with self.assertRaises(q.HTTPError):
                self.deploy_with_responses({key: b"x"}, [q.HTTPError(key, code, "error", {}, None)])
            self.publish.assert_not_called()

    def test_post_publish_still_requires_exact_bytes_and_marker(self):
        for page, message in [(self.response(b"extra"), "public bytes differ"),
                              (self.response(b"ex", marker=None), "marker missing")]:
            with self.assertRaisesRegex(ValueError, message):
                self.deploy_with_responses({"podcast/feed.xml": b"ex"}, [self.response(), page])
            self.publish.assert_called_once()

    def test_publish_recovery(self):
        state = {"commit": "old", "langs": {"fr": "stable"}, "files": {"en/index.html": "keep"}}
        store = {q.MANIFEST: json.dumps(state).encode()}
        puts = []
        def fake(op, _, key, *args):
            if op == "get-object":
                Path(args[0]).write_bytes(store[key])
                return {"ETag": '"version"'}
            self.assertEqual(op, "put-object")
            if key == q.MANIFEST:
                self.assertEqual(args[:2], ("--if-match", '"version"'))
            puts.append(key)
            store[key] = Path(args[args.index("--body") + 1]).read_bytes()

        files = {"podcast/feed.xml": b"fixture"}
        with tempfile.TemporaryDirectory() as d, patch.object(q, "aws", fake):
            q.publish(files, Path(d))
            q.publish(files, Path(d))
            self.assertEqual(puts, ["podcast/feed.xml", q.MANIFEST])
            saved = json.loads(store[q.MANIFEST])
            self.assertEqual(saved["files"].pop("podcast/feed.xml"), q.sha256(b"fixture").hexdigest())
            self.assertEqual(saved, state)
            store["podcast/feed.xml"] = b"interrupted"
            q.publish(files, Path(d))
            self.assertEqual(store["podcast/feed.xml"], b"fixture")

    def test_upload_failure_does_not_advance_manifest(self):
        def fail(op, _, key, *args):
            if op == "get-object":
                Path(args[0]).write_text('{"files":{"existing":"keep"}}')
                return {"ETag": "old"}
            self.assertNotEqual(key, q.MANIFEST)
            raise RuntimeError("interrupted")

        with tempfile.TemporaryDirectory() as d, patch.object(q, "aws", fail):
            with self.assertRaises(RuntimeError):
                q.publish({"robots.txt": b"test"}, Path(d))


if __name__ == "__main__":
    unittest.main()
