"""Proof every print file and write the manifest.

    python3 boardgame/build/proof.py

Checks, for every file under <build>/print:
  * the name follows component_###_name.png
  * it is a PNG, in RGB, with no transparency, at exactly the pixel size of its Game Crafter template (300 DPI)
  * it is under 100 MB
  * its edge carries artwork (bleed), not blank white paper
  * every card has a back, every chit a front and a back, and the counts match the design
Writes:
  <build>/print/manifest.csv     one row per file with size, SHA-256, product and quantity
  boardgame/print-manifest.csv   the same list, kept in the repository
  <build>/proof/contact_*.jpg    contact sheets of every face, for the eye
Exits 1 if any check fails.
"""
import csv, os, re, sys
from PIL import Image
from art import OUT, ROOT, sha256

Image.MAX_IMAGE_PIXELS = None
PRINT = os.path.join(OUT, "print")
PROOF = os.path.join(OUT, "proof")
SIZE = {"PokerDeck": (825, 1125), "LargeQuadFoldBoard": (6075, 6075), "LargeStoutBox": (5925, 5925), "JumboBooklet": (2475, 3075),
        "MediumCircleChit": (300, 300), "MediumSquareChit": (300, 300), "LargeCircleChit": (375, 375), "SmallSquareChit": (225, 225)}
EXPECT = {"cards": 216 + 15, "board": 1, "box": 2, "booklet": 20, "chits": 27 * 2}
NAME = re.compile(r"^[a-z]+_\d{3}(_[a-z0-9]+)*\.png$")
problems = []


def bad(msg):
    problems.append(msg)


def check(path, product):
    name = os.path.basename(path)
    if not NAME.match(name):
        bad(f"{name}: name does not follow component_###_name.png")
    size = os.path.getsize(path)
    if size > 100 * 1024 * 1024:
        bad(f"{name}: over 100 MB")
    with Image.open(path) as im:
        if im.format != "PNG":
            bad(f"{name}: not a PNG")
        if im.mode != "RGB":
            bad(f"{name}: colour mode is {im.mode}, not RGB")
        if im.size != SIZE[product]:
            bad(f"{name}: {im.size} px, the template is {SIZE[product]}")
        w, h = im.size
        raw = b"".join(im.crop(box).tobytes() for box in ((0, 0, w, 1), (0, h - 1, w, h), (0, 0, 1, h), (w - 1, 0, w, h)))
        edge = [raw[i:i + 3] for i in range(0, len(raw), 3)]
        white = sum(1 for p in edge if min(p) >= 250) / len(edge)
        if white > 0.02:
            bad(f"{name}: {white:.0%} of the edge is blank white (no bleed)")
        return {"width": w, "height": h, "mode": im.mode, "bytes": size, "sha256": sha256(path)}


def contact(files, name, cols, thumb):
    """One sheet of small pictures of the given files, in order."""
    rows = (len(files) + cols - 1) // cols
    tw, th = thumb
    sheet = Image.new("RGB", (cols * (tw + 6) + 6, rows * (th + 6) + 6), "#888888")
    for i, f in enumerate(files):
        with Image.open(f) as im:
            im = im.convert("RGB").resize((tw, th), Image.LANCZOS)
        sheet.paste(im, (6 + (i % cols) * (tw + 6), 6 + (i // cols) * (th + 6)))
    os.makedirs(PROOF, exist_ok=True)
    sheet.save(os.path.join(PROOF, name), quality=85)


def main():
    rows = []
    # cards
    d = os.path.join(PRINT, "cards")
    backs = dict(csv.reader(open(os.path.join(d, "card_backs.csv"), encoding="utf-8")))
    backs.pop("card_file", None)
    fronts = sorted(f for f in os.listdir(d) if f.endswith(".png") and not f.startswith("back_"))
    back_files = sorted(f for f in os.listdir(d) if f.startswith("back_"))
    if len(fronts) != 216:
        bad(f"cards: {len(fronts)} fronts, the design has 216")
    for f in fronts:
        if backs.get(f) not in back_files:
            bad(f"{f}: no back is named for it")
    for f in fronts + back_files:
        r = check(os.path.join(d, f), "PokerDeck")
        rows.append({"file": f"cards/{f}", "component": "card back" if f.startswith("back_") else "card front", "product": "PokerDeck",
                     "quantity": 1 if not f.startswith("back_") else sum(1 for v in backs.values() if v == f), "pairs_with": backs.get(f, ""), **r})
    decks = sorted({f.split("_")[0] for f in fronts})
    for dk in decks:
        contact([os.path.join(d, f) for f in fronts if f.startswith(dk + "_")], f"contact_cards_{dk}.jpg", 12, (165, 225))
    contact([os.path.join(d, f) for f in back_files], "contact_cards_backs.jpg", 8, (165, 225))
    # board, box
    for sub, files, product, comp in (("board", ["board_001_face.png"], "LargeQuadFoldBoard", "board face"),
                                      ("box", ["box_001_top.png", "box_002_bottom.png"], "LargeStoutBox", "box wrap")):
        for f in files:
            r = check(os.path.join(PRINT, sub, f), product)
            rows.append({"file": f"{sub}/{f}", "component": comp, "product": product, "quantity": 1, "pairs_with": "", **r})
    # booklet
    d = os.path.join(PRINT, "booklet")
    pages = sorted(f for f in os.listdir(d) if f.endswith(".png"))
    if len(pages) % 4 or len(pages) > 40:
        bad(f"booklet: {len(pages)} pages; it must be a multiple of 4, at most 40")
    for f in pages:
        r = check(os.path.join(d, f), "JumboBooklet")
        rows.append({"file": f"booklet/{f}", "component": "rulebook page", "product": "JumboBooklet", "quantity": 1, "pairs_with": "", **r})
    contact([os.path.join(d, f) for f in pages], "contact_booklet.jpg", 5, (330, 410))
    # chits
    d = os.path.join(PRINT, "chits")
    total = {}
    for row in csv.DictReader(open(os.path.join(d, "chits.csv"), encoding="utf-8")):
        for side in ("file_front", "file_back"):
            f = row[side]
            if not os.path.exists(os.path.join(d, f)):
                bad(f"chits: {f} is listed and missing")
                continue
            r = check(os.path.join(d, f), row["product"])
            rows.append({"file": f"chits/{f}", "component": "chit front" if side == "file_front" else "chit back", "product": row["product"],
                         "quantity": int(row["quantity"]), "pairs_with": row["file_back"] if side == "file_front" else row["file_front"], **r})
        total[row["product"]] = total.get(row["product"], 0) + int(row["quantity"])
    want = {"MediumCircleChit": 150, "MediumSquareChit": 30, "LargeCircleChit": 24, "SmallSquareChit": 84}
    if total != want:
        bad(f"chits: {total}, the design has {want}")
    chit_files = sorted(f for f in os.listdir(d) if f.endswith(".png"))
    for f in chit_files:
        if not any(r["file"] == f"chits/{f}" for r in rows):
            bad(f"chits: {f} is on disk and not listed in chits.csv")
    contact([os.path.join(d, f) for f in chit_files], "contact_chits.jpg", 12, (150, 150))
    # counts
    for sub, n in EXPECT.items():
        have = sum(1 for r in rows if r["file"].startswith(sub + "/"))
        if have != n:
            bad(f"{sub}: {have} files, expected {n}")
    cols = ["file", "component", "product", "quantity", "pairs_with", "width", "height", "mode", "bytes", "sha256"]
    for target in (os.path.join(PRINT, "manifest.csv"), os.path.join(ROOT, "print-manifest.csv")):
        with open(target, "w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, fieldnames=cols)
            w.writeheader()
            w.writerows(rows)
    mb = sum(r["bytes"] for r in rows) / 1e6
    print(f"print files: {len(rows)} ({mb:.0f} MB) | largest {max(r['bytes'] for r in rows) / 1e6:.1f} MB | problems: {len(problems)}")
    for p in problems[:40]:
        print("  -", p)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
