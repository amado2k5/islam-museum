#!/usr/bin/env python3
"""Islam-o-polee — balance simulator.

Plays the game with heuristic bots, straight from the rules data in boardgame/data, and reports
the numbers the design is held to: seat advantage, house win rates, runaway leaders, game length,
money trouble and where Legacy comes from.

    python3 boardgame/sim/islam_o_polee_sim.py --games 10000            # the full report
    python3 boardgame/sim/islam_o_polee_sim.py --games 2000 --players 4 # one table size
    python3 boardgame/sim/islam_o_polee_sim.py --json out.json          # machine-readable results

What the bots do not model (stated in the report as well): free trading between players, Pact cards,
sailing between harbours, and table talk. Everything else on the cards is played as printed.
"""
from __future__ import annotations

import argparse
import collections
import hashlib
import itertools
import json
import os
import random
import statistics
import sys
import time

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")


def load(name):
    with open(os.path.join(DATA, name + ".yaml"), encoding="utf-8") as f:
        return yaml.safe_load(f)


# ------------------------------------------------------------------------------------------
# Static data
# ------------------------------------------------------------------------------------------
class Rules:
    def __init__(self, overrides=None):
        self.overrides = dict(overrides or {})
        self.core = load("core")
        self.chronicle = load("chronicle")
        self.quests = load("quests")
        self.luminaries = load("luminaries")
        self.misc = load("misc")
        self.eco = dict(self.core["economy"])
        if overrides:
            self.eco.update(overrides)
        r = self.core["route"]
        self.spaces = r["spine"] + r["west"] + r["east"]
        self.n_spine, self.n_west, self.n_east = len(r["spine"]), len(r["west"]), len(r["east"])
        self.idx = {s["id"]: i for i, s in enumerate(self.spaces)}
        self.kind = [s["kind"] for s in self.spaces]
        self.sid = [s["id"] for s in self.spaces]
        self.fork = self.idx["crossroads"]
        self.west0 = self.n_spine
        self.east0 = self.n_spine + self.n_west
        self.west_end = self.east0 - 1
        self.east_end = len(self.spaces) - 1
        self.cities = self.core["cities"]
        self.harbours = self.core["harbours"]
        self.regions = {}
        for cid, c in self.cities.items():
            self.regions.setdefault(c["region"], []).append(cid)
        self.by_era = collections.defaultdict(list)
        for c in self.chronicle:
            self.by_era[c["era"]].append(c)
        self.tier_inc = [self.eco["tier_legacy"][0]] + [
            self.eco["tier_legacy"][i] - self.eco["tier_legacy"][i - 1] for i in range(1, 5)]
        self.qmap = {q["id"]: q for q in self.quests}
        # House knobs: numbers behind each House's printed power (core.yaml houses.<id>.knobs)
        self.knobs = {h: dict(v.get("knobs", {})) for h, v in self.core["houses"].items()}
        for key in list(self.eco):
            if key.startswith("house."):
                _, h, k = key.split(".")
                self.knobs[h][k] = self.eco.pop(key)
        self.knobs["curator"] = {}

    def step(self, pos, road):
        """One step along the route. Returns (new position, passed the Heart?)."""
        if pos == self.fork:
            return (self.west0 if road == "w" else self.east0), False
        if pos == self.west_end or pos == self.east_end:
            return 0, True
        return pos + 1, False

    def advance(self, pos, k, road):
        passed = False
        for _ in range(k):
            pos, h = self.step(pos, road)
            passed = passed or h
        return pos, passed

    def crosses_fork(self, pos, k):
        """Does a move of k steps from pos leave the Crossroads (so the road matters)?"""
        return pos <= self.fork and pos + k > self.fork


QUIET = {"id": "quiet", "ops": []}   # Grand Caliphate: a turn with no Chronicle card

STYLES = {
    # w_city: appetite for charters; w_build: for institutions; w_quest: for quests; reserve: dinars kept back
    "balanced": dict(w_city=1.0, w_build=1.0, w_quest=1.0, w_lum=1.0, reserve=2, noise=0.6),
    "builder":  dict(w_city=0.7, w_build=1.5, w_quest=0.7, w_lum=0.8, reserve=1, noise=0.6),
    "expander": dict(w_city=1.6, w_build=0.7, w_quest=0.7, w_lum=0.6, reserve=0, noise=0.6),
    "quester":  dict(w_city=0.7, w_build=0.8, w_quest=1.8, w_lum=1.4, reserve=2, noise=0.6),
    "cautious": dict(w_city=0.9, w_build=0.9, w_quest=1.0, w_lum=1.0, reserve=5, noise=0.6),
    "novice":   dict(w_city=0.8, w_build=0.8, w_quest=0.8, w_lum=0.8, reserve=1, noise=4.0),
}


# ------------------------------------------------------------------------------------------
# Optional conformance tracing
# ------------------------------------------------------------------------------------------
def trace_safe(obj):
    """Canonical, JSON-safe form used by trace records and state hashes."""
    if isinstance(obj, dict):
        return {str(k): trace_safe(obj[k]) for k in sorted(obj, key=lambda x: str(x))}
    if isinstance(obj, (list, tuple)):
        return [trace_safe(x) for x in obj]
    if isinstance(obj, (set, frozenset)):
        return sorted(trace_safe(x) for x in obj)
    return obj


def compact_draw(obj):
    """Keep a random result compact while preserving the order drawn.  Cards are their ids."""
    if isinstance(obj, list):
        return [compact_draw(x) for x in obj]
    if isinstance(obj, tuple):
        return [compact_draw(x) for x in obj]
    if isinstance(obj, dict):
        if "id" in obj:
            return obj["id"]
        return trace_safe(obj)
    return obj


class GameTrace:
    """The one-line JSON trace of a single game."""

    def __init__(self, seed, game_index, config):
        self.seq = 0
        self.data = {
            "type": "islam-o-polee-trace",
            "format": 1,
            "seed": seed,
            "game_index": game_index,
            "config": trace_safe(dict(config)),
            "draws": [],
            "commands": [],
            "states": [],
        }

    def _next(self):
        self.seq += 1
        return self.seq

    def draw(self, kind, args, result):
        self.data["draws"].append({
            "seq": self._next(), "kind": kind, "args": trace_safe(args),
            "result": compact_draw(result),
        })

    def command(self, turn, seat, command, **fields):
        item = {"seq": self._next(), "turn": turn, "seat": seat, "command": command}
        item.update(trace_safe(fields))
        self.data["commands"].append(item)

    def state(self, turn, state_hash):
        self.data["states"].append({"turn": turn, "sha256": state_hash})

    def finish(self, game, winners, totals):
        cfg = self.data["config"]
        cfg["houses"] = [q.house for q in game.players]
        cfg["styles"] = [q.style for q in game.players]
        self.data["result"] = {
            "winners": list(winners),
            "totals": [list(t) for t in totals],
            "turns": game.turn,
            "final_state_sha256": game.state_hash(),
        }


class TraceWriter:
    """Writes one compact JSON object per line, one line per game."""

    def __init__(self, path):
        self.path = path
        self.file = open(path, "w", encoding="utf-8") if path else None

    def begin(self, seed, game_index, config):
        return GameTrace(seed, game_index, config)

    def finish(self, trace):
        if not self.file:
            return
        json.dump(trace.data, self.file, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
        self.file.write("\n")
        self.file.flush()

    def close(self):
        if self.file:
            self.file.close()

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        self.close()


class TracingRandom:
    """A random.Random wrapper that records every draw while delegating exactly to it."""

    def __init__(self, base, trace):
        self.base = base
        self.trace = trace

    def sample(self, population, k):
        result = self.base.sample(population, k)
        self.trace.draw("sample", {"population_size": len(population), "k": k}, result)
        return result

    def shuffle(self, x):
        self.base.shuffle(x)
        self.trace.draw("shuffle", {"length": len(x)}, list(x))

    def choice(self, seq):
        result = self.base.choice(seq)
        self.trace.draw("choice", {"population_size": len(seq)}, result)
        return result

    def random(self):
        result = self.base.random()
        self.trace.draw("random", {}, result)
        return result

    def gauss(self, mu, sigma):
        result = self.base.gauss(mu, sigma)
        self.trace.draw("gauss", {"mu": mu, "sigma": sigma}, result)
        return result

    def randint(self, a, b):
        result = self.base.randint(a, b)
        self.trace.draw("randint", {"a": a, "b": b}, result)
        return result


class Player:
    __slots__ = ("seat", "house", "style", "w", "coins", "legacy", "pos", "cities", "harbours", "hand",
                 "scored", "lums", "truce", "relief", "loans", "journey", "src", "shortfalls",
                 "powers", "first_market_free", "is_curator", "turns", "tolls_paid", "tolls_got", "k")

    def __init__(self, seat, house, style):
        self.seat, self.house, self.style = seat, house, style
        self.k = {}
        self.w = STYLES[style]
        self.coins = 0
        self.legacy = 0
        self.pos = 0
        self.cities = {}       # city id -> level
        self.harbours = set()
        self.hand = []         # quest ids
        self.scored = []       # quest ids
        self.lums = []
        self.truce = 0
        self.relief = 0
        self.loans = 0
        self.journey = {}
        self.src = collections.Counter()
        self.shortfalls = 0
        self.powers = {}
        self.first_market_free = False
        self.is_curator = False
        self.turns = 0
        self.tolls_paid = 0
        self.tolls_got = 0


class Game:
    def __init__(self, rules, n, rng, mode="standard", houses=None, styles=None, solo=None, trace=None):
        self.R, self.n, self.rng, self.mode = rules, n, rng, mode
        self.trace = trace
        self.eco = rules.eco
        self.solo = solo                      # None or a difficulty: "apprentice" | "curator" | "grand"
        all_houses = list(rules.core["houses"].keys())
        if houses is None:
            houses = rng.sample(all_houses, n)
        if styles is None:
            styles = ["balanced"] * n
        self.players = [Player(i, houses[i], styles[i]) for i in range(n)]
        for q in self.players:
            q.k = rules.knobs[q.house]
        self.owner = {}                       # city or harbour id -> Player
        self.stricken = set()
        self.era = 0
        self.fund = 0
        self.turn = 0
        self.tollfree_until = -1
        self.relief_left = len(rules.misc["relief"]["cards"])
        self.qdeck = [q["id"] for q in rules.quests]
        rng.shuffle(self.qdeck)
        self.qdiscard = []
        self.ldeck = list(rules.luminaries)
        rng.shuffle(self.ldeck)
        self.display = [self.ldeck.pop() for _ in range(3)]
        self.snap = {}                        # era -> legacy list at the end of that era
        self.events = collections.Counter()
        self.built_this_turn = None
        self.curator = None
        if solo:
            self.curator = Player(99, "curator", "balanced")
            self.curator.is_curator = True
            self.curator.legacy = rules.misc["curator"]["levels"][solo].get("head", 0)
            self.kdeck = []

    # ---- conformance trace and canonical state ------------------------------------------
    def log_command(self, p, command, **fields):
        if self.trace:
            self.trace.command(self.turn, getattr(p, "seat", None), command, **fields)

    def _player_state(self, q):
        return {
            "seat": q.seat, "house": q.house, "style": q.style,
            "coins": q.coins, "legacy": q.legacy, "pos": q.pos,
            "cities": dict(sorted(q.cities.items())), "harbours": sorted(q.harbours),
            "hand": list(q.hand), "scored": list(q.scored),
            "lums": [l["id"] for l in q.lums],
            "truce": q.truce, "relief": q.relief, "loans": q.loans,
            "journey": {k: sorted(v) for k, v in q.journey.items()},
            "src": dict(q.src), "shortfalls": q.shortfalls,
            "powers": q.powers, "first_market_free": q.first_market_free,
            "is_curator": q.is_curator, "turns": q.turns,
            "tolls_paid": q.tolls_paid, "tolls_got": q.tolls_got,
        }

    def canonical_state(self):
        """The complete serializable game state, independent of object identity and ordering."""
        return trace_safe({
            "mode": self.mode, "solo": self.solo, "era": self.era, "fund": self.fund,
            "turn": self.turn, "tollfree_until": self.tollfree_until,
            "relief_left": self.relief_left,
            "cards_left_in_era": getattr(self, "cards_left_in_era", None),
            "owner": {cid: q.seat for cid, q in self.owner.items()},
            "stricken": sorted(self.stricken),
            "qdeck": list(self.qdeck), "qdiscard": list(self.qdiscard),
            "ldeck": [l["id"] for l in self.ldeck],
            "display": [l["id"] for l in self.display],
            "snap": dict(self.snap), "events": dict(self.events),
            "built_this_turn": sorted(self.built_this_turn) if self.built_this_turn is not None else None,
            "players": [self._player_state(q) for q in self.players],
            "kdeck": [c["id"] for c in self.kdeck] if self.curator is not None else [],
            "curator": self._player_state(self.curator) if self.curator is not None else None,
        })

    def state_hash(self):
        text = json.dumps(self.canonical_state(), ensure_ascii=False, sort_keys=True, separators=(",", ":"))
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    def decide_charter(self, p, cid, price, context):
        accepted = self.wants_charter(p, cid, price)
        self.log_command(p, "charter-decision", context=context, city=cid, price=price, accepted=accepted)
        return accepted

    # ---- helpers ---------------------------------------------------------------------
    def has(self, p, power):
        return p.powers.get(power)

    def add_legacy(self, p, n, why):
        if n:
            p.legacy += n
            p.src[why] += n

    def pay_bank(self, p, n):
        n = min(n, p.coins)
        p.coins -= n
        return n

    def open_now(self, cid):
        era = self.R.cities[cid]["era"] if cid in self.R.cities else self.R.harbours[cid]["era"]
        if self.mode == "sprint":
            era -= 1
        return self.era >= era

    def unlocked_tier(self):
        return min(5, self.era)

    def last_player(self):
        return min(self.players, key=lambda q: (q.legacy, q.coins, -q.seat))

    def seals(self, p):
        """Regions whose Seal p holds, with the number of cities held there."""
        out = {}
        cnt = collections.Counter(self.R.cities[c]["region"] for c in p.cities)
        for r, k in cnt.items():
            if k >= 2:
                out[r] = k
        return out

    def seal_value(self, held):
        sl = self.eco["seal_legacy"]
        return sl.get(held) or sl.get(str(held)) or 0

    def draw_quest(self, p, k=1):
        limit = self.eco["quest_hand"] + (1 if self.has(p, "quest_hand") else 0)
        for _ in range(k):
            picks = []
            for _ in range(2 if self.has(p, "quest_choice") else 1):
                if not self.qdeck:
                    self.qdeck, self.qdiscard = self.qdiscard, []
                    self.rng.shuffle(self.qdeck)
                if self.qdeck:
                    picks.append(self.qdeck.pop())
            if not picks:
                return
            picks.sort(key=lambda q: self.quest_worth(p, q), reverse=True)
            if len(picks) > 1:
                self.log_command(p, "quest-draw-choice", kept=picks[0], declined=picks[1:])
            p.hand.append(picks[0])
            self.qdiscard.extend(picks[1:])
            if len(p.hand) > limit:
                worst = min(p.hand, key=lambda q: self.quest_worth(p, q))
                self.log_command(p, "quest-discard-choice", quest=worst, hand=list(p.hand))
                p.hand.remove(worst)
                p.journey.pop(worst, None)
                self.qdiscard.append(worst)

    def quest_worth(self, p, qid):
        q = self.R.qmap[qid]
        v = q["legacy"] * 2.0 + q["dinars"] * 0.5
        if q["wing"] not in {self.R.qmap[s]["wing"] for s in p.scored}:
            v += 0.8
        if self.quest_met(p, q):
            v += 5
        return v

    # ---- quests ----------------------------------------------------------------------
    def quest_met(self, p, q, at=None):
        need = q["need"]
        if "visit" in need:
            return at is not None and at in need["visit"]
        if "journey" in need:
            done = p.journey.get(q["id"], set())
            return len(done) == 2
        if "cities" in need:
            return len(p.cities) >= need["cities"]
        if "regions" in need:
            return len({self.R.cities[c]["region"] for c in p.cities}) >= need["regions"]
        if "eras" in need:
            return len({self.R.cities[c]["era"] for c in p.cities}) >= need["eras"]
        if "tier" in need:
            t, c = need["tier"]
            return sum(1 for lv in p.cities.values() if lv >= t) >= c
        if "in_regions" in need:
            regs, c = need["in_regions"]
            return sum(1 for x in p.cities if self.R.cities[x]["region"] in regs) >= c
        if "harbours" in need:
            return len(p.harbours) >= need["harbours"]
        if "luminaries" in need:
            return len(p.lums) >= need["luminaries"]
        if "students" in need:
            return sum(1 for l in p.lums if l["student"]) >= need["students"]
        if "relief" in need:
            return p.relief >= need["relief"]
        if "quests" in need:
            return len(p.scored) >= need["quests"]
        if "endow" in need:
            return False  # handled as an action
        return False

    def score_quest(self, p, qid):
        q = self.R.qmap[qid]
        self.log_command(p, "score-quest", quest=qid)
        p.hand.remove(qid)
        p.journey.pop(qid, None)
        p.scored.append(qid)
        self.add_legacy(p, q["legacy"], "quests")
        p.coins += q["dinars"]
        if self.has(p, "quest_coin"):
            p.coins += 1
        self.events["quests_scored"] += 1

    def check_quests(self, p, at=None):
        changed = True
        while changed:
            changed = False
            for qid in list(p.hand):
                q = self.R.qmap[qid]
                need = q["need"]
                if "journey" in need and at is not None:
                    for part in (0, 1):
                        if at in need["journey"][part]:
                            p.journey.setdefault(qid, set()).add(part)
                if "endow" in need:
                    accepted = p.coins >= need["endow"] + p.w["reserve"] + 2
                    self.log_command(p, "endow-quest", quest=qid, cost=need["endow"], accepted=accepted)
                    if accepted:
                        p.coins -= need["endow"]
                        self.fund += need["endow"]
                        self.score_quest(p, qid)
                        changed = True
                    continue
                if self.quest_met(p, q, at):
                    self.score_quest(p, qid)
                    changed = True

    # ---- prices ----------------------------------------------------------------------
    def charter_price(self, p, cid, discount=0):
        if cid in self.R.harbours:
            price = self.eco["harbour_price"]
        else:
            price = self.R.cities[cid]["price"]
        if self.era == 1:
            price -= 1
        if p.k.get("charter_discount"):
            price = max(3, price - p.k["charter_discount"])
        return max(1, price - discount)

    def tier_price(self, p, level_to, at_home=False, discount=0, free=False):
        if free:
            return 0
        price = self.eco["tier_cost"][level_to - 1]
        if at_home:
            price -= self.eco["home_build_discount"]
        if level_to >= 3:
            price -= p.k.get("tier3_discount", 0)
        if level_to >= 4:
            price -= p.k.get("tier4_discount", 0)
        bd = self.has(p, "build_discount")
        if bd:
            for d in bd:
                if d["tier"] == level_to:
                    price -= d["n"]
        if level_to == 1 and p.first_market_free:
            return 0
        return max(0, price - discount)

    def lum_price(self, p, lum, discount=0):
        price = lum["stipend"]
        if self.era == 3:
            price -= 1
        price -= p.k.get("lum_discount", 0)
        return max(1, price - discount)

    def lum_slots(self, p):
        s = self.eco["luminary_base_slots"] + sum(1 for lv in p.cities.values() if lv >= 3)
        s = min(4, s)
        return s + p.k.get("extra_slot", 0)

    def toll(self, owner, cid):
        if cid in self.stricken:
            return 0
        t = self.eco["hospitality_guest"]
        if cid in self.R.harbours:
            return t
        lv = owner.cities[cid]
        if self.R.cities[cid]["region"] in self.seals(owner):
            t += self.eco["seal_toll_bonus"]
        if lv >= 3 and self.has(owner, "toll_bonus_tier3"):
            t += 1
        return t

    def bank_share(self, owner, cid):
        """What the bank adds to the host's purse when a guest stops: 1 dinar per institution, or per harbour held."""
        if cid in self.stricken:
            return 0
        if cid in self.R.harbours:
            return self.eco["hospitality_bank_per_harbour"] * len(owner.harbours)
        return self.eco["hospitality_bank_per_tier"] * owner.cities[cid]

    # ---- actions ---------------------------------------------------------------------
    def charter(self, p, cid, discount=0, force_price=None):
        price = self.charter_price(p, cid, discount) if force_price is None else force_price
        if p.coins < price:
            return False
        cap = self.eco.get("city_cap_by_era")
        if self.era >= 1 and cap and cid in self.R.cities and len(p.cities) >= cap[self.era - 1]:
            return False
        p.coins -= price
        self.owner[cid] = p
        if cid in self.R.harbours:
            p.harbours.add(cid)
            self.add_legacy(p, self.eco["harbour_legacy"], "harbours")
        else:
            p.cities[cid] = 0
            self.add_legacy(p, self.R.cities[cid]["charter_legacy"], "charters")
        self.events["charters"] += 1
        return True

    def wants_charter(self, p, cid, price):
        if p.coins < price:
            return False
        cap = self.eco.get("city_cap_by_era")
        if cap and cid in self.R.cities and len(p.cities) >= cap[self.era - 1]:
            return False
        left = p.coins - price
        need = p.w["reserve"] / max(0.5, p.w["w_city"])
        if left < need:
            # a Seal or a prized city is worth dipping into the reserve for
            reg = self.R.cities[cid]["region"] if cid in self.R.cities else None
            mine = sum(1 for c in p.cities if reg and self.R.cities[c]["region"] == reg)
            if not (mine >= 1 or (cid in self.R.cities and self.R.cities[cid]["charter_legacy"] >= 1)):
                return False
        if p.style == "novice" and self.rng.random() < 0.35:
            return False
        # near the end a bare city is poor value
        if self.era == 6 and self.cards_left_in_era <= self.n and cid in self.R.cities \
                and self.R.cities[cid]["charter_legacy"] == 0:
            return False
        return True

    def build_options(self, p, discount=0, free=False, max_tier=5, only_tier=None):
        out = []
        cap = min(self.unlocked_tier(), max_tier)
        here = self.R.sid[p.pos]
        for cid, lv in p.cities.items():
            if cid in self.stricken or lv >= cap:
                continue
            if self.built_this_turn is not None and cid in self.built_this_turn:
                continue          # one institution per city per turn
            nxt = lv + 1
            if only_tier and nxt != only_tier:
                continue
            price = self.tier_price(p, nxt, at_home=(cid == here), discount=discount, free=free)
            out.append((cid, nxt, price))
        return out

    def do_build(self, p, cid, nxt, price):
        p.coins -= price
        p.cities[cid] = nxt
        if nxt == 1 and p.first_market_free:
            p.first_market_free = False
        self.add_legacy(p, self.R.tier_inc[nxt - 1], "institutions")
        if nxt == 4 and self.has(p, "tier4_legacy"):
            self.add_legacy(p, 1, "luminaries")
        if self.has(p, "build_coin"):
            p.coins += 1
        self.events["builds"] += 1
        self.events[f"tier{nxt}"] += 1

    def try_build(self, p, discount=0, free=False, max_tier=5, only_tier=None, reserve=None):
        opts = self.build_options(p, discount, free, max_tier, only_tier)
        if not opts:
            return False
        if reserve is None:
            reserve = p.w["reserve"] / max(0.5, p.w["w_build"])
        best, best_v = None, -1
        for cid, nxt, price in opts:
            if p.coins - price < reserve and price > 0:
                continue
            v = (self.R.tier_inc[nxt - 1] * 2.0 + 0.6 * (6 - self.era)) / (price + 1.0)
            if v > best_v:
                best, best_v = (cid, nxt, price), v
        if best is None:
            self.log_command(p, "build-decision", accepted=False)
            return False
        if p.style == "novice" and self.rng.random() < 0.3:
            self.log_command(p, "build-decision", accepted=False, city=best[0], tier=best[1], price=best[2], reason="novice-pass")
            return False
        if p.coins < best[2]:
            self.log_command(p, "build-decision", accepted=False, city=best[0], tier=best[1], price=best[2], reason="cannot-pay")
            return False
        self.log_command(p, "build-decision", accepted=True, city=best[0], tier=best[1], price=best[2])
        self.do_build(p, *best)
        if self.built_this_turn is not None:
            self.built_this_turn.add(best[0])
        return True

    def try_host(self, p, discount=0):
        if len(p.lums) >= self.lum_slots(p) or not self.display:
            return False
        best, best_v = None, 0
        for lum in self.display:
            price = self.lum_price(p, lum, discount)
            if p.coins - price < p.w["reserve"] / max(0.5, p.w["w_lum"]):
                continue
            v = (lum["legacy"] * 2.0 + (2.5 if lum["power"] else 0) * (7 - self.era) / 4.0) / (price + 0.5)
            if any(self.R.qmap[q]["need"].get("students") for q in p.hand) and lum["student"]:
                v += 1
            if any(self.R.qmap[q]["need"].get("luminaries") for q in p.hand):
                v += 0.5
            if v > best_v:
                best, best_v = lum, v
        if best is None or best_v < 0.55 / p.w["w_lum"]:
            self.log_command(p, "host-decision", accepted=False)
            return False
        price = self.lum_price(p, best, discount)
        if p.coins < price:
            self.log_command(p, "host-decision", accepted=False, luminary=best["id"], price=price, reason="cannot-pay")
            return False
        self.log_command(p, "host-decision", accepted=True, luminary=best["id"], price=price)
        p.coins -= price
        self.display.remove(best)
        if self.ldeck:
            self.display.append(self.ldeck.pop())
        p.lums.append(best)
        for k, v in best["power"].items():
            if k == "build_discount":
                p.powers.setdefault("build_discount", []).append(v)
            else:
                p.powers[k] = v
        if best["power"].get("truce_dawn"):
            p.truce = min(self.eco["truce_max"], p.truce + 1)
        if best["power"].get("quest_now"):
            self.draw_quest(p)
        self.events["hosted"] += 1
        return True

    def rebuild_cost_owner(self, p):
        c = self.eco["relief_cost"]
        if self.era == 4:
            c = max(1, c - 1)
        return c

    def relief_cost_other(self, p):
        c = self.eco["relief_cost"]
        if self.has(p, "relief_discount"):
            c -= 1
        c -= p.k.get("relief_discount", 0)
        return max(0, c)

    def wants_rebuild(self, p, cid, cost):
        return p.coins >= cost

    def rebuild_own(self, p):
        for cid in sorted([c for c in p.cities if c in self.stricken] + [h for h in p.harbours if h in self.stricken]):
            cost = 0 if p.k.get("own_rebuild_free") else self.rebuild_cost_owner(p)
            if p.coins < cost:
                continue
            accepted = self.wants_rebuild(p, cid, cost)
            self.log_command(p, "rebuild-decision", city=cid, cost=cost, accepted=accepted)
            if not accepted:
                continue
            p.coins -= cost
            self.stricken.discard(cid)
            self.events["rebuilt_own"] += 1

    def give_relief(self, p, rebate=0):
        """p rebuilds one stricken city of another player and takes a Relief card."""
        if self.relief_left <= 0:
            return False
        targets = sorted(c for c in self.stricken if self.owner.get(c) is not None and self.owner[c] is not p)
        if not targets:
            self.log_command(p, "relief-decision", accepted=False, reason="no-target")
            return False
        cost = self.relief_cost_other(p)
        if p.coins - cost < max(0, p.w["reserve"] - 1):
            self.log_command(p, "relief-decision", accepted=False, reason="reserve", cost=cost)
            return False
        # help the player furthest behind first
        cid = min(targets, key=lambda c: self.owner[c].legacy)
        self.log_command(p, "relief-decision", accepted=True, city=cid, cost=cost)
        p.coins -= cost
        p.coins += rebate + p.k.get("relief_coin", 0)
        self.stricken.discard(cid)
        p.relief += 1
        self.relief_left -= 1
        self.add_legacy(p, self.eco["relief_legacy"], "relief")
        self.events["relief_given"] += 1
        return True

    # ---- chronicle -------------------------------------------------------------------
    def who(self, key, active, city=None):
        if key == "all":
            return self.players
        if key == "active":
            return [active]
        if key == "others":
            return [q for q in self.players if q is not active]
        if key == "last":
            return [self.last_player()]
        if key == "nonowner":
            o = self.owner.get(city)
            return [q for q in self.players if q is not o]
        if key == "tier3plus_owner":
            return [q for q in self.players if any(lv >= 3 for lv in q.cities.values())]
        if key == "tier4plus_owner":
            return [q for q in self.players if any(lv >= 4 for lv in q.cities.values())]
        if key == "tier5_owner":
            return [q for q in self.players if any(lv >= 5 for lv in q.cities.values())]
        raise ValueError(key)

    def count(self, p, what):
        if what == "tier1plus":
            return sum(1 for lv in p.cities.values() if lv >= 1)
        if what == "tier3plus":
            return sum(1 for lv in p.cities.values() if lv >= 3)
        if what == "city":
            return len(p.cities)
        if what == "region":
            return len({self.R.cities[c]["region"] for c in p.cities})
        if what == "patron":
            return len(p.lums)
        if what == "harbour":
            return len(p.harbours)
        if what.startswith("regions:"):
            regs = what.split(":")[1].split(",")
            return sum(1 for c in p.cities if self.R.cities[c]["region"] in regs)
        raise ValueError(what)

    def wants_truce(self, p, cid):
        return True

    def immune(self, p, kind):
        return kind in ("plague", "famine") and (p.k.get("plague_immune") or self.has(p, "plague_immune"))

    def chronicle(self, p, card):
        """Resolve a Chronicle card. Returns a space id if the active player moves instead of rolling."""
        moved_to = None
        order = self.players[p.seat:] + self.players[:p.seat]
        for op in card["ops"]:
            k = op["op"]
            if k == "tollfree":
                self.tollfree_until = self.turn + self.n
            elif k == "truce":
                for q in self.who(op["who"], p):
                    q.truce = min(self.eco["truce_max"], q.truce + 1)
            elif k == "gain":
                for q in self.who(op["who"], p, op.get("city")):
                    q.coins += op["n"]
            elif k == "per":
                for q in self.who(op["who"], p):
                    q.coins += min(op["max"], self.count(q, op["what"]) * op["n"])
            elif k == "quest":
                for q in self.who(op["who"], p):
                    self.draw_quest(q, op.get("n", 1))
            elif k == "strike":
                targets = list(op.get("cities", []))
                regs = op.get("regions", []) + ([op["region"]] if "region" in op else [])
                for r in regs:
                    targets += self.R.regions[r]
                lose_all = op.get("lose_tier", 0)
                lose_some = set(op.get("lose_tier_cities", []))
                for cid in targets:
                    o = self.owner.get(cid)
                    if o is None or cid in self.stricken:
                        continue
                    self.events["strikes_aimed"] += 1
                    if o.truce > 0:
                        use_truce = self.wants_truce(o, cid)
                        self.log_command(o, "truce-decision", city=cid, accepted=use_truce)
                        if use_truce:
                            o.truce -= 1
                            self.events["strikes_averted"] += 1
                            continue
                    self.stricken.add(cid)
                    self.events["cities_stricken"] += 1
                    if (lose_all or cid in lose_some) and o.cities.get(cid, 0) > 0:
                        lv = o.cities[cid]
                        o.cities[cid] = lv - 1
                        o.legacy -= self.R.tier_inc[lv - 1]
                        o.src["institutions"] -= self.R.tier_inc[lv - 1]
                        self.events["institutions_lost"] += 1
            elif k == "lose":
                kind = op.get("kind", "")
                for q in self.who(op["who"], p):
                    if self.immune(q, kind):
                        continue
                    if kind == "war" and q.truce > 0 and q.coins < 6:
                        q.truce -= 1
                        continue
                    self.fund += self.pay_bank(q, op["n"])
            elif k == "plague":
                kind = op.get("kind", "plague")
                for q in self.players:
                    if self.immune(q, kind):
                        continue
                    cnt = sum(1 for lv in q.cities.values() if kind != "plague" or lv < 4)
                    self.fund += self.pay_bank(q, cnt // op["per"])
            elif k == "relief_call":
                for q in order:
                    self.rebuild_own(q) if q is p else None
                for q in order:
                    self.give_relief(q, op.get("rebate", 0))
            elif k == "move":
                moved_to = self.pick_move_target(p, op["to"])
            elif k == "found":
                done = False
                for cid in sorted(op["cities"], key=lambda c: -self.city_value(p, c)):
                    if cid in self.owner or not self.open_now(cid):
                        continue
                    price = self.charter_price(p, cid, op.get("discount", 0))
                    if self.decide_charter(p, cid, price, "chronicle-found"):
                        done = self.charter(p, cid, op.get("discount", 0))
                        break
                if not done and op.get("pass_on"):
                    for q in order[1:]:
                        for cid in op["cities"]:
                            if cid in self.owner:
                                continue
                            price = self.charter_price(q, cid)
                            if self.decide_charter(q, cid, price, "chronicle-found-pass-on") and self.charter(q, cid):
                                break
            elif k == "build":
                for q in self.who(op["who"], p):
                    self.try_build(q, op.get("discount", 0), op.get("free", False),
                                   op.get("max_tier", 5), op.get("only_tier"))
            elif k == "patron":
                for q in self.who(op["who"], p):
                    self.try_host(q, op.get("discount", 0))
            elif k == "owner_legacy":
                o = self.owner.get(op["city"])
                if o is not None:
                    self.add_legacy(o, op["n"], "chronicle")
                elif "else_found" in op and self.open_now(op["city"]):
                    price = self.charter_price(p, op["city"], op["else_found"])
                    if self.decide_charter(p, op["city"], price, "chronicle-owner-legacy"):
                        self.charter(p, op["city"], op["else_found"])
            elif k == "owner_build":
                o = self.owner.get(op["city"])
                if o is not None and op["city"] not in self.stricken:
                    lv = o.cities[op["city"]]
                    if lv < self.unlocked_tier():
                        price = self.tier_price(o, lv + 1, discount=op.get("discount", 0))
                        if o.coins >= price:
                            self.do_build(o, op["city"], lv + 1, price)
            elif k == "owner_gain":
                for cid in op["cities"]:
                    o = self.owner.get(cid)
                    if o is not None:
                        o.coins += op["n"]
            elif k == "legacy":
                for q in self.who(op["who"], p):
                    self.add_legacy(q, op["n"], "chronicle")
            elif k == "rebuild_one":
                mine = sorted(c for c in self.stricken if self.owner.get(c) is p)
                pool = mine or sorted(self.stricken)
                if pool:
                    self.stricken.discard(pool[0])
            elif k == "rebuild_region":
                for r in op["regions"]:
                    for cid in self.R.regions[r]:
                        self.stricken.discard(cid)
            elif k == "rebuild_own_one":
                for q in self.players:
                    mine = sorted(c for c in self.stricken if self.owner.get(c) is q)
                    if mine:
                        self.stricken.discard(mine[0])
            elif k == "fund_share":
                share, rest = divmod(self.fund, self.n)
                for q in self.players:
                    q.coins += share
                self.last_player().coins += rest
                self.fund = 0
            elif k == "museum_call":
                for q in self.players:
                    for _ in range(op.get("times", 1)):
                        if q.coins >= op["cost"] + (0 if self.cards_left_in_era <= self.n else q.w["reserve"]):
                            q.coins -= op["cost"]
                            self.add_legacy(q, 1, "museum")
            else:
                raise ValueError(k)
        return moved_to

    def pick_move_target(self, p, to):
        if to == "any":
            cands = [i for i, k in enumerate(self.R.kind) if k in ("city", "harbour")]
        else:
            cands = [self.R.idx[to]]
        best, best_v = None, 0.8
        for i in cands:
            v = self.space_value(p, i)
            if v > best_v:
                best, best_v = i, v
        self.log_command(p, "chronicle-move-choice", target=to, space=(self.R.sid[best] if best is not None else None))
        return best

    # ---- movement --------------------------------------------------------------------
    def city_value(self, p, cid):
        if cid in self.R.harbours:
            return 2.2 + 0.8 * len(p.harbours)
        c = self.R.cities[cid]
        v = 3.0 + 1.6 * c["charter_legacy"] + 0.5 * (6 - self.era)
        mine = sum(1 for x in p.cities if self.R.cities[x]["region"] == c["region"])
        if mine >= 1:
            v += 2.0
        return v * p.w["w_city"]

    def space_value(self, p, i):
        kind, sid = self.R.kind[i], self.R.sid[i]
        v = 0.0
        if kind == "honoured":
            if sid == "madinah":
                v = 1.6 * p.w["w_quest"] if len(p.hand) < self.eco["quest_hand"] else 0.3
            elif sid == "jerusalem":
                v = 1.2 if p.truce < self.eco["truce_max"] else 0.0
        elif kind == "quest":
            v = self.trade_pay() + (1.6 * p.w["w_quest"] if len(p.hand) < self.eco["quest_hand"] else 0.3)
        elif kind == "court":
            if len(p.lums) < self.lum_slots(p) and any(p.coins >= self.lum_price(p, l) + 1 for l in self.display):
                v = 1.8 * p.w["w_lum"]
            if self.has(p, "court_coin"):
                v += 2
        elif kind == "hazard":
            v = (0.7 + p.k.get("hazard_gain", 0) / 3.0) if (p.k.get("hazard_safe") or self.has(p, "hazard_safe")) else 0.0
        elif kind in ("city", "harbour"):
            o = self.owner.get(sid)
            if o is None:
                if self.open_now(sid):
                    price = self.charter_price(p, sid)
                    v = self.city_value(p, sid) if p.coins >= price else 0.2
                else:
                    v = self.trade_pay()
            elif o is p:
                v = self.eco["home_stop"] + (1 if self.has(p, "home_bonus") else 0)
                if kind == "city" and p.cities[sid] < self.unlocked_tier() and sid not in self.stricken:
                    v += 0.8 * p.w["w_build"]
                if kind == "city" and p.cities[sid] >= 3 and len(p.lums) < self.lum_slots(p):
                    v += 0.6
            else:
                if self.turn >= self.tollfree_until:
                    v = -float(self.toll(o, sid))
                # feeding a rival's purse is a cost too, more so when the host is ahead
                v -= 0.25 * self.bank_share(o, sid) * (1.3 if o.legacy > p.legacy else 0.7)
        for qid in p.hand:
            need = self.R.qmap[qid]["need"]
            if "visit" in need and sid in need["visit"]:
                v += (self.R.qmap[qid]["legacy"] * 2.2 + self.R.qmap[qid]["dinars"]) * p.w["w_quest"]
            elif "journey" in need:
                done = p.journey.get(qid, set())
                for part in (0, 1):
                    if part not in done and sid in need["journey"][part]:
                        v += (2.0 if not done else self.R.qmap[qid]["legacy"] * 2.2) * p.w["w_quest"]
        return v

    def trade_pay(self):
        return 2 if self.era == 2 else self.eco["trade_stop"]

    def choose_move(self, p, options):
        """options: list of step counts. Returns (steps, road)."""
        best, best_v = None, -1e9
        for k in options:
            roads = ("w", "e") if self.R.crosses_fork(p.pos, k) else ("w",)
            for road in roads:
                pos, passed = self.R.advance(p.pos, k, road)
                v = self.space_value(p, pos) + (1.5 if passed else 0.0) + 0.04 * k
                v += self.rng.gauss(0, p.w["noise"])
                if v > best_v:
                    best, best_v = (k, road), v
        self.log_command(p, "move-choice", options=list(options), steps=best[0], road=best[1])
        return best

    def move(self, p, k, road):
        pos, passed = self.R.advance(p.pos, k, road)
        p.pos = pos
        if passed:
            inc = self.eco["heart_income"] + p.k.get("heart", 0)
            if self.has(p, "heart_bonus"):
                inc += 1
            p.coins += inc
            if self.has(p, "heart_quest"):
                self.draw_quest(p)
        self.arrive(p)

    def maybe_sail(self, p):
        """From a harbour a pawn may sail to any other harbour and act there too."""
        free = p.k.get("sail_free") or self.has(p, "sail_free")
        cost = 0 if free else self.eco["sail_cost"]
        if p.coins < cost:
            return
        here = p.pos
        best, best_v = None, 1.0 + cost
        for hid in self.R.harbours:
            i = self.R.idx[hid]
            if i == here:
                continue
            v = self.space_value(p, i)
            # sailing on toward the Heart is worth something; sailing back costs a lap
            ahead = (i > here) if (here >= self.R.east0) == (i >= self.R.east0) else (i >= self.R.east0)
            v += 0.8 if ahead else -1.5
            if v > best_v:
                best, best_v = i, v
        if best is not None:
            self.log_command(p, "sail-decision", accepted=True, harbour=self.R.sid[best], cost=cost)
            p.coins -= cost
            p.pos = best
            self.events["sailed"] += 1
            self.arrive(p, sailed=True)
        else:
            self.log_command(p, "sail-decision", accepted=False, cost=cost)

    def arrive(self, p, sailed=False):
        i = p.pos
        kind, sid = self.R.kind[i], self.R.sid[i]
        order = self.players[p.seat:] + self.players[:p.seat]
        if kind == "honoured":
            if sid == "madinah":
                self.draw_quest(p)
            elif sid == "jerusalem":
                p.truce = min(self.eco["truce_max"], p.truce + 1)
        elif kind == "quest":
            p.coins += self.trade_pay() + p.k.get("port_coin", 0)
            self.draw_quest(p)
        elif kind == "court":
            if self.has(p, "court_coin"):
                p.coins += 2
            self.try_host(p)
        elif kind == "hazard":
            d = self.rng.randint(1, 6)
            hz = self.eco["hazard"]
            if d in hz["bad"]:
                if not (p.k.get("hazard_safe") or self.has(p, "hazard_safe")):
                    self.fund += self.pay_bank(p, hz["lose"])
            elif d in hz["good"]:
                p.coins += hz["gain"]
            p.coins += p.k.get("hazard_gain", 0)
        elif kind in ("city", "harbour"):
            o = self.owner.get(sid)
            if o is None:
                if self.open_now(sid):
                    price = self.charter_price(p, sid)
                    if self.decide_charter(p, sid, price, "arrival"):
                        self.charter(p, sid)
                    else:
                        for q in order[1:]:
                            price = self.charter_price(q, sid)
                            # the others may charter at the full price
                            if q.coins >= price and self.decide_charter(q, sid, price, "arrival-pass-on"):
                                self.charter(q, sid)
                                self.events["charter_passed_on"] += 1
                                break
                else:
                    p.coins += self.trade_pay()
            elif o is p:
                p.coins += self.eco["home_stop"] + (1 if self.has(p, "home_bonus") else 0)
                if kind == "city" and p.cities[sid] >= 3:
                    self.try_host(p)
            elif o.is_curator:
                if self.turn >= self.tollfree_until:
                    self.pay_bank(p, self.toll(o, sid))
            else:
                if sid not in self.stricken:
                    self.events["toll_visits"] += 1
                    bank = self.bank_share(o, sid)
                    o.coins += bank
                    o.tolls_got += bank
                    if self.turn >= self.tollfree_until:
                        due = self.toll(o, sid)
                        paid = min(due, p.coins)      # a guest who cannot pay is forgiven the rest
                        p.coins -= paid
                        o.coins += paid
                        p.tolls_paid += paid
                        o.tolls_got += paid
                        if paid < due:
                            p.shortfalls += 1
                            self.events["shortfalls"] += 1
        if kind == "harbour":
            p.coins += p.k.get("port_coin", 0)
            if not sailed:
                self.maybe_sail(p)
        self.check_quests(p, sid)

    # ---- a turn ----------------------------------------------------------------------
    def take_turn(self, p, card):
        p.turns += 1
        target = self.chronicle(p, card)
        if target is not None:
            p.pos = target
            self.arrive(p)
        else:
            d1, d2 = self.rng.randint(1, 6), self.rng.randint(1, 6)
            if p.k.get("reroll") or self.has(p, "reroll"):
                # re-roll the lower die if no option looks good
                opts = {d1, d2, d1 + d2}
                looks_bad = max(max(self.space_value(p, self.R.advance(p.pos, k, rd)[0]) for rd in "we") for k in opts) < 1.6
                self.log_command(p, "reroll-decision", accepted=looks_bad, first_die=d1, second_die=d2,
                                 looks_bad=looks_bad)
                if looks_bad:
                    if d1 <= d2:
                        d1 = self.rng.randint(1, 6)
                    else:
                        d2 = self.rng.randint(1, 6)
            options = {d1, d2, d1 + d2}
            if p.k.get("nudge") or self.has(p, "nudge"):
                deltas = (1,) if (p.k.get("nudge") == 2 and not self.has(p, "nudge")) else (-1, 1)
                for a, b in ((d1, d2), (d2, d1)):
                    for delta in deltas:
                        if 1 <= a + delta <= 6:
                            options.add(a + delta)
                            options.add(a + delta + b)
            if d1 == d2:
                # Fair Wind: two stops
                if self.has(p, "doubles_coin"):
                    p.coins += self.has(p, "doubles_coin")
                k, road = self.choose_move(p, sorted(options - {d1 + d2}) or [d1])
                self.move(p, k, road)
                k, road = self.choose_move(p, [d2])
                self.move(p, k, road)
                self.events["doubles"] += 1
            else:
                k, road = self.choose_move(p, sorted(options))
                self.move(p, k, road)
        # any time on your turn
        self.rebuild_own(p)
        self.built_this_turn = set()
        for _ in range(self.eco.get("builds_per_turn", 1)):
            if not self.try_build(p):
                break
        self.built_this_turn = None
        self.give_relief(p)
        self.check_quests(p, None)
        if self.era == 6:
            g = self.eco["museum_gift"]
            last_round = self.cards_left_in_era < self.n
            if p.coins >= g["cost"] + (0 if last_round else p.w["reserve"] + 3):
                self.log_command(p, "museum-gift", accepted=True, cost=g["cost"])
                p.coins -= g["cost"]
                self.add_legacy(p, g["legacy"], "museum")
            else:
                self.log_command(p, "museum-gift", accepted=False, cost=g["cost"])

    def dawn(self, era):
        first = (self.era == 0)
        if not first:
            # 1. the Relief Fund goes to whoever is last
            if self.fund:
                self.last_player().coins += self.fund
                self.events["fund_paid"] += self.fund
                self.fund = 0
            # 2. income (under the law of the era that is ending)
            for q in self.players:
                inc = self.eco["dawn_base"]
                inc += self.eco["dawn_per_tier"] * sum(lv for c, lv in q.cities.items() if c not in self.stricken)
                inc += self.eco["dawn_per_harbour"] * sum(1 for h in q.harbours if h not in self.stricken)
                inc += q.k.get("dawn", 0)
                if self.has(q, "dawn_bonus"):
                    inc += self.has(q, "dawn_bonus")
                if self.era == 5:
                    inc += len(self.seals(q))
                if self.has(q, "truce_dawn"):
                    q.truce = min(self.eco["truce_max"], q.truce + 1)
                q.coins += inc
        self.era = era

    def curator_turn(self):
        level = self.R.misc["curator"]["levels"][self.solo]
        for _ in range(level["cards"]):
            self.curator_card(level)

    def curator_card(self, level):
        cur = self.curator
        if not self.kdeck:
            self.kdeck = list(self.R.misc["curator"]["cards"])
            self.rng.shuffle(self.kdeck)
        card = self.kdeck.pop()
        act = card["act"]
        done = False
        if act == "charter":
            for r in card["regions"]:
                for cid in self.R.regions[r]:
                    if cid not in self.owner and self.open_now(cid):
                        self.log_command(cur, "curator-charter", city=cid)
                        self.owner[cid] = cur
                        cur.cities[cid] = 0
                        cur.legacy += self.R.cities[cid]["charter_legacy"]
                        done = True
                        break
                if done:
                    break
            if not done:
                act = "build"
        if act == "build":
            opts = [(lv, c) for c, lv in cur.cities.items() if lv < self.unlocked_tier()]
            if opts:
                lv, c = min(opts)
                self.log_command(cur, "curator-build", city=c, tier=lv + 1)
                cur.cities[c] = lv + 1
                cur.legacy += self.R.tier_inc[lv]
        cur.legacy += card["gather"] + level["bonus"]

    def play(self):
        R, eco = self.R, self.eco
        per_era = (R.core["clock"][self.mode][self.n] if not self.solo else 6)
        if eco.get("clock") and self.mode == "standard" and not self.solo:
            per_era = eco["clock"][self.n - 2]
        for q in self.players:
            sb = eco["seat_bonus"]
            if isinstance(sb, dict):
                sb = sb.get(self.n) or sb.get(str(self.n)) or [0] * self.n
            q.coins = eco["start_coins"] + sb[q.seat] + (4 if self.mode == "sprint" else 0)
            self.draw_quest(q, eco["quest_hand"])
            k = q.k
            q.coins += k.get("start_coins", 0)
            q.truce = min(eco["truce_max"], k.get("start_truce", 0))
            q.first_market_free = bool(k.get("first_market_free"))
            for _ in range(k.get("start_quest", 0)):
                self.draw_quest(q)
            for _ in range(k.get("start_relief", 0)):
                q.relief += 1
                self.relief_left -= 1
                self.add_legacy(q, eco["relief_legacy"], "relief")
            if k.get("start_lum"):
                picks = [self.ldeck.pop(), self.ldeck.pop()]
                picks.sort(key=lambda l: l["legacy"] + (2 if l["power"] else 0), reverse=True)
                keep = picks[0]
                self.log_command(q, "start-luminary-choice", kept=keep["id"], declined=picks[1]["id"])
                self.ldeck.insert(0, picks[1])
                q.lums.append(keep)
                for pk, pv in keep["power"].items():
                    if pk == "build_discount":
                        q.powers.setdefault("build_discount", []).append(pv)
                    else:
                        q.powers[pk] = pv
        start = 0
        self.era = 1
        if eco.get("founding_draft") and self.n >= eco.get("founding_from", 2):
            # the last player in turn order chooses first
            for q in reversed(self.players):
                opts = [c for c in R.cities if c not in self.owner and self.open_now(c)]
                if not opts:
                    break
                opts.sort(key=lambda c: -self.city_value(q, c))
                self.log_command(q, "founding-draft-choice", city=opts[0], choices=list(opts))
                self.charter(q, opts[0])
        self.era = 0
        if self.trace:
            self.trace.state(0, self.state_hash())
        for era in range(1, 7):
            self.dawn(era)
            if era > 1 and eco.get("rotate_first"):
                start = self.last_player().seat
            cards = list(R.by_era[era])
            self.rng.shuffle(cards)
            cards = cards[:per_era]
            cards += [QUIET] * (per_era - len(cards))
            for ci, card in enumerate(cards):
                self.cards_left_in_era = len(cards) - ci
                seat = (start + ci) % self.n
                if era == 1 and eco.get("snake_era1") and (ci // self.n) % 2 == 1:
                    seat = (start + self.n - 1 - (ci % self.n)) % self.n
                p = self.players[seat] if eco.get("rotate_first") else self.players[self.turn % self.n]
                self.take_turn(p, card)
                if self.solo:
                    self.curator_turn()
                self.turn += 1
                if self.trace:
                    self.trace.state(self.turn, self.state_hash())
            self.snap[era] = [q.legacy for q in self.players]
        return self.final()

    def final(self):
        eco = self.eco
        totals = []
        for q in self.players:
            seal_pts = sum(self.seal_value(k) for k in self.seals(q).values())
            self.add_legacy(q, seal_pts, "seals")
            lum_pts = sum(l["legacy"] for l in q.lums)
            if self.has(q, "end_per_tier3"):
                lum_pts += min(4, sum(1 for lv in q.cities.values() if lv >= 3))
            if self.has(q, "end_per_quest"):
                lum_pts += len(q.scored) // 2
            self.add_legacy(q, lum_pts, "luminaries")
            wings = len({self.R.qmap[s]["wing"] for s in q.scored})
            wb = 0
            for need, pts in sorted(eco["wing_bonus"].items(), key=lambda kv: int(kv[0])):
                if wings >= int(need):
                    wb = pts
            self.add_legacy(q, wb, "wings")
            self.add_legacy(q, q.coins // eco["coins_per_legacy"], "dinars")
            totals.append((q.legacy, wings, q.coins))
        best = max(totals)
        winners = [i for i, t in enumerate(totals) if t == best]
        if self.solo and self.curator is not None:
            best_legacy = max(t[0] for t in totals)
            if self.curator.legacy > best_legacy:
                winners = [self.curator.seat]
            elif self.curator.legacy == best_legacy:
                winners = winners + [self.curator.seat]
        return winners, totals


# ------------------------------------------------------------------------------------------
# Experiments
# ------------------------------------------------------------------------------------------
def minutes(g):
    """A rough clock for a table that knows the rules: seconds per kind of action."""
    ev = g.events
    secs = g.turn * 38 + (ev["charters"] + ev["builds"] + ev["hosted"]) * 14 + ev["quests_scored"] * 8 \
        + ev["toll_visits"] * 5 + ev["relief_given"] * 8 + 5 * 60 + g.n * 20
    return secs / 60.0


def run_table(rules, n, games, seed, mode="standard", styles=None, houses=None, trace_writer=None):
    rng = random.Random(seed)
    seat_wins = [0.0] * n
    house_wins = collections.Counter()
    house_games = collections.Counter()
    style_wins = collections.Counter()
    style_games = collections.Counter()
    scores, margins, mins, spreads = [], [], [], []
    lead3 = lead4 = 0.0
    blow = 0
    src = collections.Counter()
    ev = collections.Counter()
    short_games = 0
    unowned = []
    last_ratio = []
    coins_end = []
    for gi in range(games):
        trace = None
        game_rng = rng
        if trace_writer:
            trace = trace_writer.begin(seed, gi, {
                "players": n, "mode": mode, "solo": None,
                "rules_version": rules.core["version"], "overrides": rules.overrides,
                "styles_argument": styles if isinstance(styles, list) or styles == "mixed" else None,
            })
            game_rng = TracingRandom(rng, trace)
        st = None
        if styles == "mixed":
            st = [game_rng.choice(list(STYLES)) for _ in range(n)]
        elif styles:
            st = styles
        g = Game(rules, n, game_rng, mode=mode, styles=st,
                 houses=(houses(game_rng) if callable(houses) else houses), trace=trace)
        winners, totals = g.play()
        if trace:
            trace.finish(g, winners, totals)
            trace_writer.finish(trace)
        share = 1.0 / len(winners)
        for w in winners:
            seat_wins[w] += share
            house_wins[g.players[w].house] += share
            style_wins[g.players[w].style] += share
        for q in g.players:
            house_games[q.house] += 1
            style_games[q.style] += 1
            src.update(q.src)
            coins_end.append(q.coins)
        leg = sorted((t[0] for t in totals), reverse=True)
        scores.extend(leg)
        margins.append(leg[0] - leg[1])
        spreads.append(leg[0] - leg[-1])
        last_ratio.append(leg[-1] / leg[0] if leg[0] > 0 else 1)
        if leg[0] > 0 and (leg[0] - leg[1]) / leg[0] > 0.25:
            blow += 1
        for era, acc in ((3, "l3"), (4, "l4")):
            s = g.snap[era]
            top = max(s)
            leaders = [i for i, v in enumerate(s) if v == top]
            hit = sum(1.0 / len(leaders) for i in leaders if i in winners) / len(winners) * len(winners)
            hit = sum(1 for i in leaders if i in winners) / len(leaders)
            if era == 3:
                lead3 += hit
            else:
                lead4 += hit
        ev.update(g.events)
        if g.events["shortfalls"]:
            short_games += 1
        unowned.append(len(rules.cities) + len(rules.harbours) - len(g.owner))
        mins.append(minutes(g))
    tot_src = sum(v for v in src.values())
    return {
        "players": n, "mode": mode, "games": games, "turns": g.turn,
        "seat_win": [round(w / games, 4) for w in seat_wins],
        "house_win_index": {h: round(house_wins[h] / house_games[h] * n, 3) for h in sorted(house_games)},
        "house_win_rate": {h: round(house_wins[h] / house_games[h], 4) for h in sorted(house_games)},
        "style_win_index": {s: round(style_wins[s] / style_games[s] * n, 3) for s in sorted(style_games)},
        "score_mean": round(statistics.mean(scores), 2),
        "score_p10_p50_p90": [round(x, 1) for x in (
            statistics.quantiles(scores, n=10)[0], statistics.median(scores), statistics.quantiles(scores, n=10)[8])],
        "winner_margin_mean": round(statistics.mean(margins), 2),
        "spread_first_to_last": round(statistics.mean(spreads), 2),
        "last_over_first": round(statistics.mean(last_ratio), 3),
        "blowout_rate": round(blow / games, 4),
        "leader_after_era3_wins": round(lead3 / games, 4),
        "leader_after_era4_wins": round(lead4 / games, 4),
        "minutes_p10_p50_p90": [round(x) for x in (
            statistics.quantiles(mins, n=10)[0], statistics.median(mins), statistics.quantiles(mins, n=10)[8])],
        "legacy_sources_pct": {k: round(100.0 * v / tot_src, 1) for k, v in src.most_common()},
        "per_game": {k: round(v / games, 2) for k, v in sorted(ev.items())},
        "games_with_a_shortfall": round(short_games / games, 4),
        "eliminations": 0,
        "unchartered_at_end_mean": round(statistics.mean(unowned), 2),
        "dinars_at_end_mean": round(statistics.mean(coins_end), 2),
    }


def run_duels(rules, games_per_pair, seed, trace_writer=None):
    """Every pair of Houses head to head, both seat orders. A House's rate is over all its duels."""
    rng = random.Random(seed)
    houses = list(rules.core["houses"].keys())
    wins = collections.Counter()
    played = collections.Counter()
    pair = {}
    for a, b in itertools.combinations(houses, 2):
        aw = 0.0
        for i in range(games_per_pair):
            order = [a, b] if i % 2 == 0 else [b, a]
            trace = None
            game_rng = rng
            if trace_writer:
                trace = trace_writer.begin(seed, i, {
                    "players": 2, "mode": "standard", "solo": None, "houses": list(order),
                    "duel": f"{a} v {b}", "rules_version": rules.core["version"], "overrides": rules.overrides,
                })
                game_rng = TracingRandom(rng, trace)
            g = Game(rules, 2, game_rng, houses=order, trace=trace)
            winners, totals = g.play()
            if trace:
                trace.finish(g, winners, totals)
                trace_writer.finish(trace)
            for w in winners:
                wins[order[w]] += 1.0 / len(winners)
                if order[w] == a:
                    aw += 1.0 / len(winners)
            played[a] += 1
            played[b] += 1
        pair[f"{a} v {b}"] = round(aw / games_per_pair, 4)
    return {"games_per_pair": games_per_pair,
            "house_rate": {h: round(wins[h] / played[h], 4) for h in houses},
            "pairs_first_named_wins": pair}


def run_solo(rules, games, seed, trace_writer=None):
    out = {}
    for diff in rules.misc["curator"]["levels"]:
        rng = random.Random(seed)
        w = 0
        ps, cs = [], []
        for gi in range(games):
            trace = None
            game_rng = rng
            if trace_writer:
                trace = trace_writer.begin(seed, gi, {
                    "players": 1, "mode": "standard", "solo": diff,
                    "rules_version": rules.core["version"], "overrides": rules.overrides,
                })
                game_rng = TracingRandom(rng, trace)
            g = Game(rules, 1, game_rng, solo=diff, trace=trace)
            winners, totals = g.play()
            if trace:
                trace.finish(g, winners, totals)
                trace_writer.finish(trace)
            cur = g.curator.legacy + sum(g.seal_value(k) for k in g.seals(g.curator).values())
            ps.append(totals[0][0])
            cs.append(cur)
            if totals[0][0] > cur:
                w += 1
        out[diff] = {"player_wins": round(w / games, 4), "player_mean": round(statistics.mean(ps), 1),
                     "curator_mean": round(statistics.mean(cs), 1)}
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--games", type=int, default=10000)
    ap.add_argument("--players", type=int, default=0, help="one table size only")
    ap.add_argument("--seed", type=int, default=20261219)
    ap.add_argument("--json", default="")
    ap.add_argument("--trace", default="", help="write one conformance-trace JSON line per game to this file")
    ap.add_argument("--quick", action="store_true", help="skip duels, modes, styles and solo")
    ap.add_argument("--set", action="append", default=[], help="override an economy number, e.g. heart_income=4")
    a = ap.parse_args()
    ov = {}
    for s in a.set:
        k, v = s.split("=")
        ov[k] = json.loads(v)
    rules = Rules(ov)
    trace_writer = TraceWriter(a.trace) if a.trace else None
    t0 = time.time()
    res = {"version": rules.core["version"], "seed": a.seed, "overrides": ov, "tables": {}}
    sizes = [a.players] if a.players else [2, 3, 4, 5, 6]
    for n in sizes:
        res["tables"][str(n)] = run_table(rules, n, a.games, a.seed + n, trace_writer=trace_writer)
    if not a.quick:
        res["duels"] = run_duels(rules, max(200, a.games // 5), a.seed + 50, trace_writer=trace_writer)
        res["mixed_styles_4p"] = run_table(rules, 4, a.games, a.seed + 60, styles="mixed", trace_writer=trace_writer)
        res["sprint"] = {str(n): run_table(rules, n, max(1000, a.games // 4), a.seed + 70 + n, mode="sprint", trace_writer=trace_writer)
                         for n in (2, 4, 6)}
        res["grand"] = {str(n): run_table(rules, n, max(1000, a.games // 4), a.seed + 80 + n, mode="grand", trace_writer=trace_writer)
                        for n in (2, 4, 6)}
        res["solo"] = run_solo(rules, max(1000, a.games // 4), a.seed + 90, trace_writer=trace_writer)
    res["seconds"] = round(time.time() - t0, 1)
    if a.json:
        with open(a.json, "w", encoding="utf-8") as f:
            json.dump(res, f, indent=1)
    for n, t in res["tables"].items():
        print(f"\n== {n} players, {t['games']} games, {t['turns']} turns ==")
        for k, v in t.items():
            if k not in ("players", "mode", "games", "turns"):
                print(f"  {k}: {v}")
    for k in ("duels", "solo"):
        if k in res:
            print(f"\n== {k} ==\n  {res[k]}")
    if "mixed_styles_4p" in res:
        print("\n== mixed styles, 4 players ==\n ", res["mixed_styles_4p"]["style_win_index"])
    for k in ("sprint", "grand"):
        if k in res:
            for n, t in res[k].items():
                print(f"\n== {k}, {n} players == turns {t['turns']} minutes {t['minutes_p10_p50_p90']} "
                      f"seat {t['seat_win']} score {t['score_p10_p50_p90']}")
    if trace_writer:
        trace_writer.close()
    print(f"\n{res['seconds']} s")


if __name__ == "__main__":
    main()
