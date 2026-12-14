"""python3 -B scripts/test_quick_files.py"""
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
