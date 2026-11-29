"""Hudhud the hoopoe, ChatGPT's set of 29 November 2026 (AI-painted, draft), made into the frames the game loads.

The game shows the bird as one picture per frame, 512×512, under media/models/hudhud/bird/ (scenes/room.ts with
art/painted.ts). ChatGPT drew it 1024×1536 with the feet on a common baseline. Every frame here is scaled by ONE
factor, so the bird keeps its size from frame to frame, and set so that the baseline falls at the same height in
every standing frame; the flying frames are centred, as the game centres them. The talk portrait is the bust that
speaks. The feet line of each frame, which the game needs, is measured from the picture and printed with the files.

Usage: python3 -I art/hudhud/bird.py <folder of ChatGPT's hudhud-*.png> <out folder>
"""
import hashlib
import json
import os
import sys

from PIL import Image

OUT = 512
# One factor for every frame: the standing bird is about 360 px tall in a 512 frame, near the old bird's size.
SCALE = 0.376
BASELINE_SRC = 1443  # where the feet are in ChatGPT's frames
BASELINE_OUT = 470  # where they go in the game's frames
# game frame <- ChatGPT's pose
FRAMES = {
    "crest-down": "idle",
    "crest-raised": "crest-up",
    "happy": "pleased",
    "thinking": "think",
    "surprised": "surprised",
    "peck": "peck",
    "carrying-object-in-beak": "carry",
    **{f"walk-{i}": f"walk-{i}" for i in range(1, 5)},
    **{f"fly-{i}": f"fly-{i}" for i in range(1, 7)},
}


def alpha_box(im: Image.Image):
    return im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()


def main(src: str, out: str) -> None:
    os.makedirs(out, exist_ok=True)
    files, feet = [], {}
    for frame, pose in FRAMES.items():
        im = Image.open(os.path.join(src, f"hudhud-{pose}-1024x1536.png")).convert("RGBA")
        small = im.resize((round(im.width * SCALE), round(im.height * SCALE)), Image.LANCZOS)
        canvas = Image.new("RGBA", (OUT, OUT), (0, 0, 0, 0))
        x = (OUT - small.width) // 2
        if frame.startswith("fly-"):
            box = alpha_box(small)
            y = OUT // 2 - (box[1] + box[3]) // 2
        else:
            y = BASELINE_OUT - round(BASELINE_SRC * SCALE)
        canvas.alpha_composite(small, (x, y)) if 0 <= y and y + small.height <= OUT else canvas.paste(small, (x, y), small)
        path = os.path.join(out, f"{frame}.webp")
        canvas.save(path, quality=88, alpha_quality=95, method=6)
        box = alpha_box(canvas)
        if not frame.startswith("fly-"):
            feet[frame] = round(box[3] / OUT, 3)
        files.append(path)
    bust = Image.open(os.path.join(src, "hudhud-bust-speaking-768x768.png")).convert("RGBA").resize((256, 256), Image.LANCZOS)
    path = os.path.join(out, "portrait.webp")
    bust.save(path, quality=88, alpha_quality=95, method=6)
    files.append(path)
    print(json.dumps({"feet": feet, "files": [{"path": f"hudhud/bird/{os.path.basename(p)}", "bytes": os.path.getsize(p), "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest()} for p in files]}, indent=1))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
