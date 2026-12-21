#!/usr/bin/env python3
"""Export the Islam-o-polee board geometry for the digital edition.

The print board is the source of truth.  This exporter loads ``boardgame/build/board.py``
with a small stand-in for its drawing kit (so no image dependencies are needed), reads the
same constants and route data the print builder uses, and lifts the numeric positions that
are written in ``board.py``.  It never traces the rendered PNG and it never retypes the
board measurements.

Run from the repository root:

    python3 boardgame/digital/export_board_geometry.py
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import math
import os
import re
import sys
import types
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
REPO = ROOT.parent
BUILD_BOARD = ROOT / "build" / "board.py"
DEFAULT_OUT = HERE / "board-geometry.json"


def _load_print_board():
    """Import build/board.py without importing the real art module.

    board.py only reads its measurements and calls ``load`` at import time; the drawing
    functions are compiled but not run.  The stand-in supplies those names.  ``load`` is
    real, so the route and city data are exactly the objects board.py uses.
    """
    art = types.ModuleType("art")

    def load(name):
        with open(ROOT / "data" / f"{name}.yaml", encoding="utf-8") as f:
            return yaml.safe_load(f)

    def dummy(*args, **kwargs):
        return ""

    art.load = load
    art.esc = str
    art.pt = lambda n: n
    art.C = type("MissingColours", (dict,), {"__missing__": lambda self, key: "#000000"})()
    art.REGION = {}
    art.ROMAN = []
    art.OUT = str(ROOT)
    art.REPO = str(REPO)
    art.URL_GAME = ""
    for name in ("icon", "shape_name", "girih", "gold", "star", "logo", "qr", "page", "render", "wordmark"):
        setattr(art, name, dummy)

    old = sys.modules.get("art")
    sys.modules["art"] = art
    try:
        spec = importlib.util.spec_from_file_location("islam_o_polee_print_board", BUILD_BOARD)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        return mod
    finally:
        if old is None:
            sys.modules.pop("art", None)
        else:
            sys.modules["art"] = old


def _numbers(source: str, pattern: str, count: int, what: str) -> list[float]:
    m = re.search(pattern, source, re.MULTILINE)
    if not m:
        raise RuntimeError(f"board.py layout changed: cannot find {what}")
    if len(m.groups()) != count:
        raise RuntimeError(f"board.py layout changed: {what} has {len(m.groups())} numbers, expected {count}")
    return [float(x) for x in m.groups()]


def _norm_angle(a: float) -> float:
    a = math.fmod(a, 360.0)
    return a + 360.0 if a < 0 else a


def _round(x: float) -> float:
    return round(float(x), 4)


def _point(angle: float, radius: float, tangent: float = 0.0) -> dict:
    """A point in the board's centred print coordinates.

    Angles are degrees clockwise from the top of the print; x grows right and y grows down
    from the board centre.  ``tangent`` is a positive offset in board.py's local x direction
    (counter-clockwise on the ring) from the radial point.
    """
    th = math.radians(angle)
    x = radius * math.sin(th) - tangent * math.cos(th)
    y = -radius * math.cos(th) - tangent * math.sin(th)
    rr = math.hypot(x, y)
    aa = math.degrees(math.atan2(x, -y)) if rr else 0.0
    return {"angle": _round(_norm_angle(aa)), "radius": _round(rr), "x": _round(x), "y": _round(y)}


def _polar_from_xy(x: float, y: float) -> tuple[float, float]:
    r = math.hypot(x, y)
    a = math.degrees(math.atan2(x, -y)) if r else 0.0
    return _norm_angle(a), r


def _xy_point(x: float, y: float) -> dict:
    a, r = _polar_from_xy(x, y)
    return {"angle": _round(a), "radius": _round(r), "x": _round(x), "y": _round(y)}


def _ring_slots(angle: float, radius: float, ring_width: float) -> list[dict]:
    # The print has no pawn marks: these are the digital table's stable placements, derived
    # from the ring measurements rather than space-specific hand tuning.  Two radial rows by
    # three tangential columns give every seat a distinct slot inside the printed space.
    radial = ring_width * 0.11
    tangent = radius * math.radians(8.3) * 0.25
    out = []
    for dr in (-radial, radial):
        for dt in (-tangent, 0.0, tangent):
            out.append(_point(angle, radius + dr, dt))
    return out


def _tile_slots(x0: float, y0: float, width: float, height: float) -> list[dict]:
    # board.py says pawns stand in the lower part of a spine tile.  Again these are stable
    # digital placements within that printed area, not extra print artwork.
    xs = (x0 + width * 0.25, x0 + width * 0.5, x0 + width * 0.75)
    ys = (y0 + height * 0.72, y0 + height * 0.87)
    return [_xy_point(x, y) for y in ys for x in xs]


def _local_ring_point(angle: float, x: float, y: float) -> dict:
    return _point(angle, y, x)


def export_geometry() -> dict:
    board = _load_print_board()
    source = BUILD_BOARD.read_text(encoding="utf-8")

    # Numeric layout written in board.py.  The exporter fails loudly if the print layout is
    # edited, rather than silently carrying stale numbers.
    tile_x0, tile_w = _numbers(source, r"x0,\s*w\s*=\s*(-?\d+),\s*(\d+)", 2, "spine tile x0 and width")
    tile_h = _numbers(source, r'width="\{w\}"\s+height="(\d+)"', 1, "spine tile height")[0]
    spine_start, spine_step = _numbers(source, r"y0\s*=\s*(\d+)\s*-\s*i\s*\*\s*(\d+)", 2, "spine tile positions")
    sq_x, sq_y = _numbers(source, r"spot_square\((-?\d+),\s*(\d+)\)", 2, "patron-marker spot")
    chit_x, chit_y = _numbers(source, r"spot_circle\((-?\d+),\s*(\d+)\)", 2, "chit spot")
    spine_chit_x, spine_chit_dy = _numbers(source, r"spot_circle\((-?\d+),\s*y0\s*\+\s*(\d+)\)", 2, "spine chit spot")
    spine_sq_x, spine_sq_dy = _numbers(source, r"spot_square\((-?\d+),\s*y0\s*\+\s*(\d+)\)", 2, "spine patron-marker spot")

    core = board.core
    route = core["route"]
    ring_mid = (board.RING_IN + board.RING_OUT) / 2
    ring_width = board.RING_OUT - board.RING_IN
    spaces = []

    def add_space(sp, road, route_index, center, shape, slots, chit=None, patron=None, label=None):
        item = {
            "id": sp["id"],
            "kind": sp["kind"],
            "label": label or sp.get("name") or sp["id"],
            "road": road,
            "route_index": route_index,
            "angle": center["angle"],
            "radius": center["radius"],
            "center": {"x": center["x"], "y": center["y"]},
            "shape": shape,
            "pawn_slots": slots,
            "chit_spot": chit,
            "patron_marker_spot": patron,
        }
        if sp.get("title"):
            item["title"] = sp["title"]
        if sp.get("museum"):
            item["museum"] = sp["museum"]
        spaces.append(item)

    def ring_shape(angle, half_width):
        start = _norm_angle(angle - half_width)
        end = _norm_angle(angle + half_width)
        return {
            "type": "annular-wedge",
            "inner_radius": _round(board.RING_IN),
            "outer_radius": _round(board.RING_OUT),
            "angle_start": _round(start),
            "angle_end": _round(end),
            "crosses_zero": start > end,
        }

    spine = route["spine"]
    for idx, sp in enumerate(spine):
        sid = sp["id"]
        if idx == 0:  # Makkah, the bottom junction
            angle, rr = 180.0, ring_mid
            center = _point(angle, rr)
            shape = ring_shape(angle, board.AJ)
            slots = _ring_slots(angle, rr, ring_width)
            label = "Makkah"
            add_space(sp, "spine", idx, center, shape, slots, label=label)
        elif idx == len(spine) - 1:  # the Crossroads, the top junction
            angle, rr = 0.0, ring_mid
            center = _point(angle, rr)
            shape = ring_shape(angle, board.AJ)
            slots = _ring_slots(angle, rr, ring_width)
            add_space(sp, "spine", idx, center, shape, slots, label="Crossroads")
        else:
            tile_index = idx - 1
            y0 = spine_start - tile_index * spine_step
            cx = tile_x0 + tile_w / 2
            cy = y0 + tile_h / 2
            center = _xy_point(cx, cy)
            shape = {
                "type": "rect",
                "x": _round(tile_x0),
                "y": _round(y0),
                "width": _round(tile_w),
                "height": _round(tile_h),
            }
            slots = _tile_slots(tile_x0, y0, tile_w, tile_h)
            chit = patron = None
            if sp["kind"] == "city":
                chit = _xy_point(spine_chit_x, y0 + spine_chit_dy)
                patron = _xy_point(spine_sq_x, y0 + spine_sq_dy)
            label = core["cities"][sid]["name"] if sp["kind"] == "city" else sp.get("name", sid)
            add_space(sp, "spine", idx, center, shape, slots, chit, patron, label)

    for road, sign in (("west", -1.0), ("east", 1.0)):
        for i, sp in enumerate(route[road], 1):
            angle = sign * (board.AJ + (i - 0.5) * board.U)
            centre = _point(angle, ring_mid)
            shape = ring_shape(angle, board.U / 2)
            slots = _ring_slots(angle, ring_mid, ring_width)
            sid, kind = sp["id"], sp["kind"]
            chit = patron = None
            if kind == "city":
                chit = _local_ring_point(angle, chit_x, chit_y)
                patron = _local_ring_point(angle, sq_x, sq_y)
                label = core["cities"][sid]["name"]
            elif kind == "harbour":
                patron = _local_ring_point(angle, sq_x, sq_y)
                label = core["harbours"][sid]["name"]
            elif kind == "quest":
                label = "Oasis"
            elif kind == "court":
                label = "Court of Learning"
            else:
                label = sp.get("name", sid)
            add_space(sp, road, i - 1, centre, shape, slots, chit, patron, label)

    return {
        "schema": "islam-o-polee-board-geometry/1",
        "source": {
            "file": "boardgame/build/board.py",
            "data": "boardgame/data/core.yaml",
            "note": "measurements and positions are read from the print-board source; pawn slots are stable digital placements inside the printed spaces",
        },
        "coordinate_system": {
            "units": "css_px",
            "origin": "board centre",
            "x": "right",
            "y": "down",
            "angle": "degrees clockwise from the top of the printed board",
        },
        "board": {
            "size": _round(board.S),
            "centre": _round(board.S / 2),
            "print_dpi": 300,
            "print_size_inches": _round(board.S / 100),
            "limb": {"outer_radius": _round(board.LIMB_OUT), "inner_radius": _round(board.LIMB_IN)},
            "ring": {"outer_radius": _round(board.RING_OUT), "inner_radius": _round(board.RING_IN), "centre_radius": _round(ring_mid)},
            "disc_radius": _round(board.DISC),
            "junction_half_angle": _round(board.AJ),
            "ring_space_angle": _round(board.U),
        },
        "spaces": spaces,
    }


def write_geometry(path: Path) -> dict:
    geo = export_geometry()
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(geo, f, ensure_ascii=False, indent=1, sort_keys=True)
        f.write("\n")
    return geo


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--output", default=str(DEFAULT_OUT), help="where to write board-geometry.json")
    a = ap.parse_args(argv)
    geo = write_geometry(Path(a.output))
    print(f"board geometry: {len(geo['spaces'])} spaces -> {a.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
