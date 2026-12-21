#!/usr/bin/env python3
"""Build the versioned Islam-o-polee rules pack for the digital edition.

The YAML files under ``boardgame/data/`` stay the single source of truth.  This builder
first runs ``boardgame/sim/check_data.py`` and then writes one deterministic JSON document
with the rules version, the hash of every source file and a content hash of the canonical
data.  A consumer can therefore tell exactly which print rules it is holding.

Run from the repository root:

    python3 boardgame/digital/build_rules_pack.py
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
REPO = ROOT.parent
DATA = ROOT / "data"
CHECK = ROOT / "sim" / "check_data.py"
DEFAULT_OUT = HERE / "rules-pack.json"
SOURCES = ("core", "chronicle", "quests", "luminaries", "charters", "misc")


def canonical(obj):
    """JSON-canonical form: UTF-8 data, string keys, dictionaries in key order."""
    if isinstance(obj, dict):
        return {str(k): canonical(obj[k]) for k in sorted(obj, key=lambda x: str(x))}
    if isinstance(obj, (list, tuple)):
        return [canonical(x) for x in obj]
    return obj


def canonical_json(obj) -> str:
    return json.dumps(canonical(obj), ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def load_sources() -> dict:
    data = {}
    for name in SOURCES:
        with open(DATA / f"{name}.yaml", encoding="utf-8") as f:
            data[name] = yaml.safe_load(f)
    return data


def run_data_check() -> str:
    cp = subprocess.run([sys.executable, str(CHECK)], cwd=REPO, text=True,
                        stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    if cp.returncode:
        raise RuntimeError("boardgame data check failed:\n" + cp.stdout)
    return cp.stdout


def counts(data: dict) -> dict:
    core, misc = data["core"], data["misc"]
    out = {
        "chronicle": len(data["chronicle"]),
        "quests": len(data["quests"]),
        "luminaries": len(data["luminaries"]),
        "city_charters": len(core["cities"]),
        "harbour_charters": len(core["harbours"]),
        "honoured_charters": len(data["charters"]["honoured"]),
        "eras": len(core["eras"]),
        "relief": len(misc["relief"]["cards"]),
        "pacts": len(misc["pacts"]["cards"]),
        "houses": len(core["houses"]),
        "reference": len(misc["reference"]),
        "modes": len(misc["modes"]),
        "curator": len(misc["curator"]["cards"]),
    }
    # The printed deck total counts the city and harbour charters as one group and the three
    # honoured cards separately, exactly as check_data.py does.
    out["cards"] = (out["chronicle"] + out["quests"] + out["luminaries"] + out["city_charters"]
                    + out["harbour_charters"] + out["honoured_charters"] + out["eras"] + out["relief"]
                    + out["pacts"] + out["houses"] + out["reference"] + out["modes"] + out["curator"])
    return out


def build_pack(check_output: str | None = None) -> dict:
    data = load_sources()
    canonical_data = canonical(data)
    # JSON object members are unordered, while the print files use the order of cities,
    # harbours and Houses for ordering-sensitive rules (for example the Curator's "first"
    # city and the House sample).  Record that order explicitly before canonicalising.
    ordering = canonical({
        "cities": list(data["core"]["cities"]),
        "harbours": list(data["core"]["harbours"]),
        "houses": list(data["core"]["houses"]),
    })
    content_hash = sha256_text(canonical_json({"data": canonical_data, "ordering": ordering}))
    sources = {}
    for name in SOURCES:
        raw = (DATA / f"{name}.yaml").read_bytes()
        sources[f"{name}.yaml"] = {"sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    return {
        "schema": "islam-o-polee-rules-pack/1",
        "version": data["core"]["version"],
        "content_hash": f"sha256:{content_hash}",
        "source_files": sources,
        "counts": counts(data),
        "data": canonical_data,
        "ordering": ordering,
        "validation": {
            "command": "python3 boardgame/sim/check_data.py",
            "status": "passed",
            "output": (check_output or "").strip(),
        },
    }


def write_pack(path: Path) -> dict:
    output = run_data_check()
    pack = build_pack(output)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, indent=1, sort_keys=True)
        f.write("\n")
    return pack


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--output", default=str(DEFAULT_OUT), help="where to write rules-pack.json")
    ap.add_argument("--no-write", action="store_true", help="validate and print the content hash without writing")
    a = ap.parse_args(argv)
    if a.no_write:
        pack = build_pack(run_data_check())
    else:
        pack = write_pack(Path(a.output))
    print(f"rules pack: version {pack['version']}, {pack['counts']['cards']} cards, {pack['content_hash']}")
    if not a.no_write:
        print(f"wrote {a.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
