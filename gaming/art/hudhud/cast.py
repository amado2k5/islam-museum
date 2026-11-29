"""Hudhud's cast, ChatGPT's character sets (AI-painted, draft), made into the frames the game loads.

The same method as bird.py, generalised: every pose of one character is scaled by ONE factor and set on ONE
baseline, so the character keeps its size and stands on the same ground from frame to frame. The frames are
256×384 transparent PNG parts for art/hudhud/pack.ts (one 2048×2048 atlas per character); the talk portraits are
256×256. The feet line of each frame, which the game needs, is measured from the picture's own transparency and
written to <name>.feet.json beside the parts.

Sizes: the Storykeeper stands as tall as the painted explorer does in its 512 frame (about 250 px of figure here);
a scholar stands about 1.3 times that. Pass --figure to override, or the table below by character id.

Usage: python3 -I art/hudhud/cast.py <folder of one character's ChatGPT PNGs> <parts out folder> [--figure PX] [--name ID]
"""
import argparse
import json
import os

from PIL import Image

W, H = 256, 384
BUST = 256
# ChatGPT draws every pose 1024×1536 with the feet on a common baseline 6% above the bottom edge.
BASELINE_SRC = 1443
BASELINE_OUT = 360  # the same fraction of the 384-high frame
# Figure heights in output pixels, by the kind of character (the id's first word before any "-" decides).
FIGURE = {
    "storykeeper": 250,  # the explorer's own size
    "cat": 200,
    "hudhud": 250,
}
SCHOLAR_FIGURE = 325  # about 1.3 times the explorer
TOWN_FIGURE = 250

POSE_SIZE = "-1024x1536.png"
BUST_SIZE = "-768x768.png"


def alpha_box(im: Image.Image):
    return im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()


def figure_height(src: str, cid: str) -> float:
    """The standing figure's height in ChatGPT's pixels, from the idle pose (or the first standing pose found)."""
    for pose in ("idle", "stand", "sleep"):
        path = os.path.join(src, f"{cid}-{pose}-1024x1536.png")
        if os.path.exists(path):
            box = alpha_box(Image.open(path).convert("RGBA"))
            if box:
                return box[3] - box[1]
    raise SystemExit(f"{cid}: no idle/stand pose to measure the figure by")


def kind_of(cid: str) -> str:
    return cid.split("-")[0]


def target_height(cid: str, override: float | None) -> float:
    if override:
        return override
    kind = kind_of(cid)
    if kind in FIGURE:
        return FIGURE[kind]
    if kind in {"ibn", "al", "nasir", "karima"}:
        return SCHOLAR_FIGURE
    return TOWN_FIGURE


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--figure", type=float, default=None)
    ap.add_argument("--name", default=None)
    args = ap.parse_args()

    src, out = args.src, args.out
    files = sorted(f for f in os.listdir(src) if f.lower().endswith(".png"))
    cid = args.name or os.path.basename(src.rstrip("/"))
    prefix = f"{cid}-"
    poses, busts = {}, {}
    for f in files:
        if not f.startswith(prefix):
            continue
        middle = f[len(prefix):]
        if middle.endswith(POSE_SIZE):
            poses[middle[: -len(POSE_SIZE)]] = f
        elif middle.endswith(BUST_SIZE) and middle[: -len(BUST_SIZE)].startswith("bust-"):
            busts[middle[: -len(BUST_SIZE)]] = f
    if not poses and not busts:
        raise SystemExit(f"{src}: no {cid}-<pose>{POSE_SIZE} or {cid}-bust-<mood>{BUST_SIZE} frames found")

    os.makedirs(out, exist_ok=True)
    target = target_height(cid, args.figure)
    scale = target / figure_height(src, cid)
    feet, written = {}, []

    for pose in sorted(poses):
        im = Image.open(os.path.join(src, poses[pose])).convert("RGBA")
        small = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        x = (W - small.width) // 2
        y = BASELINE_OUT - round(BASELINE_SRC * scale)
        canvas.paste(small, (x, y), small)
        path = os.path.join(out, f"{pose}.png")
        canvas.save(path)
        box = alpha_box(canvas)
        feet[pose] = round(box[3] / H, 3) if box else None
        # The pivot the atlas records: centre width, the frame's own feet line.
        pivot = {"x": 0.5, "y": feet[pose] if feet[pose] is not None else BASELINE_OUT / H}
        with open(os.path.join(out, f"{pose}.part.json"), "w") as fh:
            json.dump({"pivot": pivot, "maker": "ChatGPT Codex (AI-painted, draft)", "licence": "the museum's media of its own, CC BY-SA 4.0"}, fh)
        written.append(path)

    for pose in sorted(busts):
        im = Image.open(os.path.join(src, busts[pose])).convert("RGBA").resize((BUST, BUST), Image.LANCZOS)
        path = os.path.join(out, f"{pose}.png")
        im.save(path)
        with open(os.path.join(out, f"{pose}.part.json"), "w") as fh:
            json.dump({"pivot": {"x": 0.5, "y": 0.5}, "maker": "ChatGPT Codex (AI-painted, draft)", "licence": "the museum's media of its own, CC BY-SA 4.0"}, fh)
        written.append(path)

    feet_path = os.path.join(out, f"{cid}.feet.json")
    with open(feet_path, "w") as fh:
        json.dump({"character": cid, "canvas": [W, H], "figureHeight": round(target, 1), "scale": round(scale, 5), "baselineOut": BASELINE_OUT, "feet": feet}, fh, indent=1)
        fh.write("\n")
    print(json.dumps({"character": cid, "figureHeight": round(target, 1), "scale": round(scale, 5), "poses": len(poses), "busts": len(busts), "feet": feet_path, "parts": len(written)}))


if __name__ == "__main__":
    main()
