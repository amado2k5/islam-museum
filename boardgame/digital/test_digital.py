#!/usr/bin/env python3
"""Tests for the digital-edition board geometry exporter and rules-pack builder."""
from __future__ import annotations

import hashlib
import importlib.util
import json
import math
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent


def load_script(name):
    spec = importlib.util.spec_from_file_location(name, HERE / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


geometry_builder = load_script("export_board_geometry")
pack_builder = load_script("build_rules_pack")


class BoardGeometryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.geo = geometry_builder.export_geometry()
        cls.spaces = cls.geo["spaces"]

    def test_all_46_spaces_are_present_once(self):
        self.assertEqual(46, len(self.spaces))
        self.assertEqual(46, len({s["id"] for s in self.spaces}))
        kinds = {}
        for s in self.spaces:
            kinds[s["kind"]] = kinds.get(s["kind"], 0) + 1
        self.assertEqual({"city": 27, "quest": 5, "hazard": 4, "harbour": 4,
                          "honoured": 3, "court": 3}, kinds)

    def test_required_fields_and_pawn_slots(self):
        for s in self.spaces:
            with self.subTest(space=s["id"]):
                self.assertTrue(s["label"])
                self.assertIsInstance(s["angle"], (int, float))
                self.assertGreaterEqual(s["angle"], 0)
                self.assertLess(s["angle"], 360)
                self.assertGreater(s["radius"], 0)
                self.assertEqual(6, len(s["pawn_slots"]))
                for p in s["pawn_slots"]:
                    self.assertIn("angle", p)
                    self.assertIn("radius", p)
                    self.assertIn("x", p)
                    self.assertIn("y", p)
                    self.assertTrue(all(math.isfinite(float(v)) for v in p.values()))

    def test_ring_positions_come_from_print_constants(self):
        board = self.geo["board"]
        self.assertEqual(2025, board["size"])
        self.assertEqual({"outer_radius": 962, "inner_radius": 908}, board["limb"])
        self.assertEqual({"outer_radius": 900, "inner_radius": 646, "centre_radius": 773}, board["ring"])
        self.assertEqual(640, board["disc_radius"])
        self.assertEqual(7, board["junction_half_angle"])
        self.assertEqual(8.3, board["ring_space_angle"])
        by_id = {s["id"]: s for s in self.spaces}
        self.assertEqual((180.0, 773.0), (by_id["makkah"]["angle"], by_id["makkah"]["radius"]))
        self.assertEqual((0.0, 773.0), (by_id["crossroads"]["angle"], by_id["crossroads"]["radius"]))
        self.assertAlmostEqual(11.15, by_id["baghdad"]["angle"])
        self.assertAlmostEqual(348.85, by_id["aleppo"]["angle"])

    def test_ownership_spots_only_where_the_print_has_them(self):
        by_id = {s["id"]: s for s in self.spaces}
        cities = [s for s in self.spaces if s["kind"] == "city"]
        harbours = [s for s in self.spaces if s["kind"] == "harbour"]
        self.assertTrue(all(s["chit_spot"] for s in cities))
        self.assertTrue(all(s["patron_marker_spot"] for s in cities + harbours))
        self.assertTrue(all(not s["chit_spot"] for s in harbours))
        for sid in ("makkah", "madinah", "jerusalem"):
            self.assertIsNone(by_id[sid]["chit_spot"])
            self.assertIsNone(by_id[sid]["patron_marker_spot"])
        self.assertEqual(-62.0, by_id["damascus"]["chit_spot"]["x"])
        self.assertEqual(-530.0, by_id["damascus"]["chit_spot"]["y"])

    def test_ring_shape_angles_are_normalized_and_mark_zero_crossings(self):
        by_id = {s["id"]: s for s in self.spaces}
        for s in self.spaces:
            shape = s["shape"]
            if shape["type"] != "annular-wedge":
                continue
            with self.subTest(space=s["id"]):
                self.assertGreaterEqual(shape["angle_start"], 0)
                self.assertLess(shape["angle_start"], 360)
                self.assertGreaterEqual(shape["angle_end"], 0)
                self.assertLess(shape["angle_end"], 360)
                self.assertEqual(shape["angle_start"] > shape["angle_end"], shape["crosses_zero"])
        self.assertEqual((353.0, 7.0, True), (by_id["crossroads"]["shape"]["angle_start"],
                                              by_id["crossroads"]["shape"]["angle_end"],
                                              by_id["crossroads"]["shape"]["crosses_zero"]))
        self.assertEqual((344.7, 353.0, False), (by_id["aleppo"]["shape"]["angle_start"],
                                                 by_id["aleppo"]["shape"]["angle_end"],
                                                 by_id["aleppo"]["shape"]["crosses_zero"]))

    def test_output_is_deterministic(self):
        again = geometry_builder.export_geometry()
        self.assertEqual(json.dumps(self.geo, sort_keys=True), json.dumps(again, sort_keys=True))


class RulesPackTests(unittest.TestCase):
    def test_pack_contains_all_sources_version_counts_and_hash(self):
        pack = pack_builder.build_pack("")
        self.assertEqual("islam-o-polee-rules-pack/1", pack["schema"])
        self.assertEqual("0.5.0", pack["version"])
        self.assertEqual({"core", "chronicle", "quests", "luminaries", "charters", "misc"}, set(pack["data"]))
        self.assertEqual(216, pack["counts"]["cards"])
        self.assertEqual(72, pack["counts"]["chronicle"])
        self.assertEqual(36, pack["counts"]["quests"])
        self.assertEqual(24, pack["counts"]["luminaries"])
        want = pack_builder.sha256_text(pack_builder.canonical_json(
            {"data": pack["data"], "ordering": pack["ordering"]}))
        self.assertEqual(f"sha256:{want}", pack["content_hash"])
        self.assertEqual("damascus", pack["ordering"]["cities"][0])
        self.assertEqual("caravan", pack["ordering"]["houses"][0])
        self.assertEqual(27, len(pack["ordering"]["cities"]))
        self.assertEqual(4, len(pack["ordering"]["harbours"]))
        self.assertEqual(6, len(pack["ordering"]["houses"]))
        self.assertEqual(6, len(pack["source_files"]))
        for meta in pack["source_files"].values():
            self.assertEqual(64, len(meta["sha256"]))
            self.assertGreater(meta["bytes"], 0)

    def test_pack_is_deterministic(self):
        one = pack_builder.build_pack("")
        two = pack_builder.build_pack("")
        self.assertEqual(one["content_hash"], two["content_hash"])
        self.assertEqual(json.dumps(one["data"], sort_keys=True), json.dumps(two["data"], sort_keys=True))

    def test_write_pack_after_data_check(self):
        # This test runs the real check when the whole museum checkout is present.  In a
        # minimal fixture checkout check_data.py is absent, so the test is skipped there.
        if not pack_builder.CHECK.exists():
            self.skipTest("boardgame/sim/check_data.py is not present")
        with tempfile.TemporaryDirectory(dir=HERE) as td:
            out = Path(td) / "rules-pack.json"
            pack = pack_builder.write_pack(out)
            written = json.loads(out.read_text(encoding="utf-8"))
            self.assertEqual(pack["content_hash"], written["content_hash"])
            self.assertEqual("passed", written["validation"]["status"])
            self.assertIn("OK: every check passed", written["validation"]["output"])


if __name__ == "__main__":
    unittest.main()
