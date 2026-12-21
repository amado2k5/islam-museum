#!/usr/bin/env python3
"""Tests for the opt-in simulator conformance trace."""
from __future__ import annotations

import importlib.util
import json
import os
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("islam_o_polee_sim", HERE / "islam_o_polee_sim.py")
sim = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sim)


class TraceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rules = sim.Rules()

    def run_traced(self, games=2, seed=123):
        fd, path = tempfile.mkstemp(prefix="polee-trace-", suffix=".jsonl", dir=HERE)
        os.close(fd)
        try:
            with sim.TraceWriter(path) as writer:
                result = sim.run_table(self.rules, 2, games, seed, trace_writer=writer)
            with open(path, encoding="utf-8") as f:
                lines = [json.loads(x) for x in f]
        finally:
            os.unlink(path)
        return result, lines

    def test_trace_does_not_change_the_simulation_result(self):
        plain = sim.run_table(self.rules, 2, 2, 123)
        traced, lines = self.run_traced(games=2, seed=123)
        self.assertEqual(plain, traced)
        self.assertEqual(2, len(lines))

    def test_one_json_line_per_game_with_required_parts(self):
        _, lines = self.run_traced(games=1, seed=99)
        game = lines[0]
        self.assertEqual("islam-o-polee-trace", game["type"])
        self.assertEqual(1, game["format"])
        self.assertEqual(99, game["seed"])
        self.assertEqual(0, game["game_index"])
        for key in ("players", "mode", "rules_version", "houses", "styles"):
            self.assertIn(key, game["config"])
        self.assertGreater(len(game["draws"]), 100)
        self.assertGreater(len(game["commands"]), 50)
        self.assertEqual(game["result"]["turns"] + 1, len(game["states"]))  # turn 0 plus each turn
        self.assertEqual(game["result"]["turns"], game["states"][-1]["turn"])
        self.assertTrue(all(len(x["sha256"]) == 64 for x in game["states"]))
        self.assertTrue(all("kind" in x and "result" in x for x in game["draws"]))
        self.assertTrue(all("command" in x and "seat" in x for x in game["commands"]))
        self.assertEqual(64, len(game["result"]["final_state_sha256"]))

    def test_traces_are_reproducible(self):
        _, one = self.run_traced(games=2, seed=77)
        _, two = self.run_traced(games=2, seed=77)
        self.assertEqual(one, two)

    def test_command_and_draw_sequences_are_ordered(self):
        _, lines = self.run_traced(games=1, seed=123)
        game = lines[0]
        seqs = [x["seq"] for x in game["draws"]] + [x["seq"] for x in game["commands"]]
        self.assertEqual(len(seqs), len(set(seqs)))
        self.assertEqual(sorted(seqs), list(range(1, max(seqs) + 1)))
        self.assertIn("shuffle", {x["kind"] for x in game["draws"]})
        self.assertIn("randint", {x["kind"] for x in game["draws"]})
        self.assertIn("move-choice", {x["command"] for x in game["commands"]})


if __name__ == "__main__":
    unittest.main()
