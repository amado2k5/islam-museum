"""Build the pictures for the game's shop page: a boxed product shot, what is in the box, the game on a table, the cards,
the pieces, a turn at a glance, and the three images The Game Crafter's Sell tab asks for.

    python3 boardgame/build/listing.py           # everything
    python3 boardgame/build/listing.py box turn  # only the named pictures

Sizes are the ones the Sell tab states (read 19 December 2026): logo exactly 350 x 150, shop backdrop exactly 1600 x 600,
advertisement exactly 216 x 150, the crowd sale advertisement 525 x 700, action shots no larger than 800 x 600, and the designer profile's logo exactly
300 x 300. Each action shot is also written at twice the
size under listing/large/ for the museum page and for social posts.

Every picture is drawn from the print files themselves, so it shows the real artwork. None is a photograph: no printed
copy exists yet. The pictures of objects say so in a small line, and photographs replace them once a proof copy is in hand.
"""
import os, sys
from PIL import Image
from art import C, HOUSE, OUT, load, esc, icon_svg, girih, gold, logo, page, render, chrome
from art import wordmark

P = os.path.join(OUT, "print")
L = os.path.join(OUT, "listing")
SRC = os.path.join(L, "src")
SERIF, SANS = "'Source Serif 4',serif", "Inter,sans-serif"
NOTE = "Digital render of the game's print files"
PAWN = {"Yellow": "#E2B714", "Blue": "#1F4EA8", "White": "#F2EEE4", "Red": "#C22A1E", "Purple": "#6B2FA3", "Green": "#1F8A3B"}
# cut size of each punch-out in file px (the file carries 1/8 inch of bleed all round)
CHIT = {"MediumCircleChit": (300, 225, "50%"), "MediumSquareChit": (300, 225, "9%"), "LargeCircleChit": (375, 300, "50%"),
        "SmallSquareChit": (225, 150, "9%")}
core = load("core")
COUNTS = dict(cards=216, chits=288, cities=len(core["cities"]), harbours=len(core["harbours"]), eras=len(core["eras"]),
              houses=len(core["houses"]), luminaries=len(load("luminaries")),
              events=len(load("chronicle")), quests=len(load("quests")))


# ---------------------------------------------------------------- sources, scaled down once
def prep():
    os.makedirs(SRC, exist_ok=True)
    Image.MAX_IMAGE_PIXELS = None

    def small(src, name, size, crop=0, q=90):
        dst = os.path.join(SRC, name)
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
            return
        im = Image.open(src).convert("RGB")
        if crop:
            im = im.crop((crop, crop, im.width - crop, im.height - crop))
        im.resize(size, Image.LANCZOS).save(dst, quality=q)

    small(os.path.join(P, "box", "box_001_top.png"), "box_top.jpg", (1975, 1975))
    small(os.path.join(P, "box", "box_002_bottom.png"), "box_bottom.jpg", (1975, 1975))
    small(os.path.join(P, "board", "board_001_face.png"), "board.jpg", (2000, 2000), crop=37)
    small(os.path.join(P, "booklet", "booklet_001.png"), "rulebook.jpg", (600, 750), crop=37)
    for f in sorted(os.listdir(os.path.join(P, "cards"))):
        if f.endswith(".png"):
            small(os.path.join(P, "cards", f), "card_" + f[:-4] + ".jpg", (376, 526), crop=36)
    for f in sorted(os.listdir(os.path.join(P, "chits"))):
        if f.endswith(".png"):
            small(os.path.join(P, "chits", f), f, Image.open(os.path.join(P, "chits", f)).size)


def url(name):
    return "file://" + os.path.join(SRC, name)


def card_file(prefix):
    for f in sorted(os.listdir(SRC)):
        if f.startswith("card_" + prefix):
            return f
    raise SystemExit("no card for " + prefix)


def chit_kind(name):
    for row in open(os.path.join(P, "chits", "chits.csv"), encoding="utf-8").read().splitlines()[1:]:
        cells = row.split(",")
        if cells[0].startswith(name) or name in row:
            for k in CHIT:
                if k in row:
                    return k
    raise SystemExit("no chit " + name)


# ---------------------------------------------------------------- small drawn things
def mix(hexcol, t):
    """Lighten (t > 0) or darken (t < 0) a colour."""
    r, g, b = (int(hexcol[i:i + 2], 16) for i in (1, 3, 5))
    to = 255 if t > 0 else 0
    return "#%02X%02X%02X" % tuple(round(c + (to - c) * abs(t)) for c in (r, g, b))


def pawn(col, h):
    """A wooden Halma pawn, seen from the side."""
    i = col[1:]
    return (f'<svg width="{h * 0.5:.1f}" height="{h:.1f}" viewBox="0 0 50 100"><defs><linearGradient id="p{i}" x1="0" x2="1">'
            f'<stop offset="0" stop-color="{mix(col, 0.38)}"/><stop offset="0.45" stop-color="{col}"/><stop offset="1" stop-color="{mix(col, -0.42)}"/>'
            f'</linearGradient></defs><path d="M25 28 C14 44 6 70 4 90 Q4 98 25 98 Q46 98 46 90 C44 70 36 44 25 28Z" fill="url(#p{i})" stroke="{mix(col, -0.5)}" stroke-width="0.8"/>'
            f'<circle cx="25" cy="19" r="17" fill="url(#p{i})" stroke="{mix(col, -0.5)}" stroke-width="0.8"/><ellipse cx="18.5" cy="12" rx="5" ry="3.4" fill="#FFFFFF" opacity="0.4"/></svg>')


def die(n, s):
    """A pearl white die, seen from above."""
    pips = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
            5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}[n]
    dots = "".join(f'<circle cx="{50 + x * 24}" cy="{50 + y * 24}" r="8.5" fill="#1B1B1B"/>' for x, y in pips)
    return (f'<svg width="{s}" height="{s}" viewBox="0 0 100 100"><defs><radialGradient id="dg{n}" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stop-color="#FFFFFF"/>'
            f'<stop offset="1" stop-color="#DDD6C8"/></radialGradient></defs><rect x="3" y="3" width="94" height="94" rx="18" fill="url(#dg{n})" stroke="#B9B1A0" stroke-width="2"/>{dots}</svg>')


def pic(name, x, y, w, h, rot=0, radius=0, shadow=0.3, extra=""):
    return (f'<div style="position:absolute;left:{x:.1f}px;top:{y:.1f}px;width:{w:.1f}px;height:{h:.1f}px;border-radius:{radius}px;'
            f'background:url({url(name)}) center/100% 100%;transform:rotate({rot}deg);box-shadow:0 {h * 0.02 + 2:.1f}px {h * 0.05 + 4:.1f}px rgba(45,32,10,{shadow});{extra}"></div>')


def card(prefix, x, y, w, rot=0, shadow=0.3, extra=""):
    return pic(card_file(prefix), x, y, w, w * 1.4, rot, w * 0.048, shadow, extra)


def chit(name, x, y, k=0.25, back=False, rot=0, shadow=0.3):
    """A punch-out at x, y (its centre), k CSS px to the file px, cut to its real outline."""
    fpx, cut, rad = CHIT[chit_kind(name)]
    f = [f for f in sorted(os.listdir(SRC)) if f.startswith("chit_") and name in f and f.endswith(("_back.png" if back else "_front.png"))][0]
    d = cut * k
    return (f'<div style="position:absolute;left:{x - d / 2:.1f}px;top:{y - d / 2:.1f}px;width:{d:.1f}px;height:{d:.1f}px;border-radius:{rad};'
            f'background:url({url(f)}) center/{fpx * k:.1f}px {fpx * k:.1f}px;transform:rotate({rot}deg);'
            f'box-shadow:0 1.5px 3px rgba(45,32,10,{shadow}),inset 0 0 0 0.6px rgba(0,0,0,0.25)"></div>')


def pill(text, x, y, bg, fg="#FFFFFF", size=13, anchor="left"):
    tr = {"left": "", "center": "transform:translateX(-50%);", "right": "transform:translateX(-100%);"}[anchor]
    return (f'<div style="position:absolute;left:{x}px;top:{y}px;{tr}background:{bg};color:{fg};font:700 {size}px {SANS};padding:{size * 0.42:.1f}px {size * 0.9:.1f}px;'
            f'border-radius:{size * 1.2:.0f}px;white-space:nowrap;box-shadow:0 2px 5px rgba(45,32,10,0.22)">{esc(text)}</div>')


def note(w, h, dark=False):
    return (f'<div style="position:absolute;left:14px;top:{h - 20}px;font:500 9.5px {SANS};letter-spacing:0.2px;'
            f'color:{"rgba(255,255,255,0.62)" if dark else "rgba(70,58,38,0.72)"}">{NOTE}</div>')


STAGE = "background:radial-gradient(120% 95% at 50% 32%,#FFFEFA 0%,#F6EFE2 52%,#E7DBC5 100%);"
TABLE = f"background:radial-gradient(110% 100% at 45% 40%,#1B5566 0%,{C['teal']} 45%,{C['teal2']} 100%);"


def stage(w, h, inner, bg=STAGE):
    return f'<div style="position:relative;width:{w}px;height:{h}px;overflow:hidden;{bg}">{inner}</div>'


def heading(title, sub, x=28, y=20, col=None, size=27):
    col = col or C["teal"]
    return (f'<div style="position:absolute;left:{x}px;top:{y}px;font:700 {size}px {SERIF};color:{col};letter-spacing:0.2px">{esc(title)}</div>'
            + (f'<div style="position:absolute;left:{x}px;top:{y + size * 1.32:.0f}px;font:500 {size * 0.5:.1f}px {SANS};color:{C["ink"] if col == C["teal"] else C["sand"]};opacity:0.86">{esc(sub)}</div>' if sub else ""))


# ---------------------------------------------------------------- the box, folded up
def box3d(s, rx=58, rz=28):
    """The printed lid as a solid: the flat artwork with its four sides folded down, then turned and tilted."""
    S, f0, fw, d = 1975 * s, 431.39 * s, 1111.81 * s, 307.22 * s
    f1 = f0 + fw
    img = f"url({url('box_top.jpg')})"

    def face(x, y, w, h, bx, by, tf, dark):
        return (f'<div style="position:absolute;left:{x:.2f}px;top:{y:.2f}px;width:{w:.2f}px;height:{h:.2f}px;backface-visibility:hidden;'
                f'background:{img} {-bx:.2f}px {-by:.2f}px/{S:.2f}px {S:.2f}px no-repeat;{tf}"><div style="position:absolute;inset:0;background:{dark}"></div></div>')
    sheen = "linear-gradient(115deg,rgba(255,255,255,0.16) 0%,rgba(255,255,255,0) 38%,rgba(0,0,0,0.06) 100%)"
    faces = (face(0, -d, fw, d, f0, f0 - d, "transform-origin:50% 100%;transform:rotateX(90deg);", "rgba(0,0,0,0.3)")
             + face(-d, 0, d, fw, f0 - d, f0, "transform-origin:100% 50%;transform:rotateY(-90deg);", "rgba(0,0,0,0.3)")
             + face(0, 0, fw, fw, f0, f0, "", sheen)
             + face(0, fw, fw, d, f0, f1, "transform-origin:50% 0;transform:rotateX(-90deg);", "rgba(0,0,0,0.16)")
             + face(fw, 0, d, fw, f1, f0, "transform-origin:0 50%;transform:rotateY(90deg);", "rgba(0,0,0,0.34)"))
    shadow = (f'<div style="position:absolute;left:{-fw * 0.03:.1f}px;top:{fw * 0.03:.1f}px;width:{fw * 1.08:.1f}px;height:{fw * 1.08:.1f}px;'
              f'background:rgba(40,28,8,0.55);filter:blur({fw * 0.05:.1f}px);transform:translateZ({-d:.1f}px)"></div>')
    return (f'<div style="position:relative;width:{fw:.2f}px;height:{fw:.2f}px;transform-style:preserve-3d;transform:rotateX({rx}deg) rotateZ({rz}deg)">'
            f'{shadow}{faces}</div>'), fw, d


def scene3d(inner, x, y, persp=1700, origin="50% 30%"):
    return f'<div style="position:absolute;left:{x}px;top:{y}px;perspective:{persp}px;perspective-origin:{origin};transform-style:preserve-3d">{inner}</div>'


# ---------------------------------------------------------------- the board on a table, with pieces on it
def table(size, rx, rz, pawns=True, coins=True):
    """The board as a tilted plane. Flat things lie on it; pawns stand on it and face the viewer."""
    B = size
    flat = []

    def lay(html):
        flat.append(html)

    def lift(inner, z):
        return f'<div style="position:absolute;left:0;top:0;transform:translateZ({z}px);transform-style:preserve-3d">{inner}</div>'
    cw = 0.128 * B
    # the decks on their printed places
    for i in range(5):
        lay(lift(pic(card_file("back_003"), 0.2885 * B, 0.3155 * B, cw, cw * 1.4, 0, cw * 0.05, 0.22), 1 + i * 1.3))
        lay(lift(pic(card_file("back_007"), 0.5845 * B, 0.3155 * B, cw, cw * 1.4, 0, cw * 0.05, 0.22), 1 + i * 1.3))
    lay(lift(pic(card_file("chronicle_025"), 0.2885 * B, 0.5085 * B, cw, cw * 1.4, 0, cw * 0.05, 0.3), 1.5))
    lay(lift(pic(card_file("quest_004"), 0.5845 * B, 0.5085 * B, cw, cw * 1.4, 3, cw * 0.05, 0.3), 1.5))
    k = B / 6000  # board file px to CSS px; punch-outs are printed at the same 300 px to the inch
    if coins:
        for name, x, y, r in (("market_caravanserai", 0.4667, 0.2367, 0), ("library_hospital", 0.4667, 0.2367, 0), ("dinar_1", 0.71, 0.60, 12),
                              ("dinar_1", 0.728, 0.612, -20), ("dinar_5", 0.70, 0.635, 8), ("dinar_10", 0.745, 0.642, 0), ("dinar_1", 0.268, 0.72, 30),
                              ("dinar_5", 0.25, 0.70, -12), ("seal_andalus", 0.115, 0.42, -8), ("seal_iraq", 0.86, 0.25, 10),
                              ("house_pen", 0.519, 0.2313, 0), ("house_arch", 0.118, 0.535, 6), ("house_lamp", 0.438, 0.895, -4)):
            lay(lift(chit(name, x * B, y * B, k, rot=r, shadow=0.45), 1.2 if name != "library_hospital" else 2.6))
    stand = []
    if pawns:
        for colour, x, y in (("Red", 0.128, 0.53), ("Green", 0.424, 0.865), ("Blue", 0.579, 0.135), ("Purple", 0.871, 0.463),
                             ("Yellow", 0.239, 0.767), ("White", 0.825, 0.683)):
            h = 0.065 * B
            stand.append(f'<div style="position:absolute;left:{x * B - h * 0.2:.1f}px;top:{y * B - h * 0.1:.1f}px;width:{h * 0.5:.1f}px;height:{h * 0.26:.1f}px;border-radius:50%;'
                         f'background:rgba(20,14,4,0.5);filter:blur({h * 0.06:.1f}px);transform:translateZ(0.6px)"></div>')
            stand.append(f'<div style="position:absolute;left:{x * B:.1f}px;top:{y * B:.1f}px;width:0;height:0;transform-style:preserve-3d;transform:rotateZ({-rz}deg) rotateX({-rx}deg)">'
                         f'<div style="position:absolute;left:{-h * 0.25:.1f}px;top:{-h:.1f}px">{pawn(PAWN[colour], h)}</div></div>')
        for n, x, y, r in ((5, 0.335, 0.80, 20), (3, 0.372, 0.822, -14)):
            s = 0.031 * B
            stand.append(lift(f'<div style="position:absolute;left:{x * B:.1f}px;top:{y * B:.1f}px;transform:rotate({r}deg);filter:drop-shadow(0 3px 3px rgba(20,14,4,0.5))">{die(n, s)}</div>', 6))
    board = (f'<div style="position:absolute;left:0;top:0;width:{B}px;height:{B}px;background:url({url("board.jpg")}) center/100% 100%;border-radius:{B * 0.004:.1f}px;'
             f'box-shadow:0 0 0 1px rgba(0,0,0,0.35)"></div>')
    shadow = f'<div style="position:absolute;left:{B * 0.015:.1f}px;top:{B * 0.03:.1f}px;width:{B}px;height:{B}px;background:rgba(0,0,0,0.55);filter:blur({B * 0.03:.1f}px);transform:translateZ(-4px)"></div>'
    return (f'<div style="position:relative;width:{B}px;height:{B}px;transform-style:preserve-3d;transform:rotateX({rx}deg) rotateZ({rz}deg)">'
            f'{shadow}{board}{"".join(flat)}{"".join(stand)}</div>')


# ---------------------------------------------------------------- the pictures
def shot_box():
    box, fw, d = box3d(0.37, 52, 24)
    inner = scene3d(box, 400 - fw / 2 - 6, 40, 1700, "50% 40%") + note(800, 600)
    return stage(800, 600, inner), 800, 600


def shot_in_the_box():
    o = [heading("In the box", "Islam-o-polee · The Islam Museum Board Game")]
    o.append(pic("board.jpg", 28, 84, 296, 296, -2, 3, 0.34))
    o.append(pill("20-inch folding board", 176, 362, C["teal"], anchor="center"))
    # the lid, straight on
    s = 0.185
    f0, fw = 431.39 * s, 1111.81 * s
    o.append(f'<div style="position:absolute;left:354px;top:90px;width:{fw:.1f}px;height:{fw:.1f}px;transform:rotate(3deg);border-radius:2px;'
             f'background:url({url("box_top.jpg")}) {-f0:.1f}px {-f0:.1f}px/{1975 * s:.1f}px {1975 * s:.1f}px;box-shadow:0 8px 16px rgba(45,32,10,0.36)"></div>')
    o.append(pill("11-inch box", 354 + fw / 2, 90 + fw + 4, C["burgundy"], anchor="center"))
    o.append(pic("rulebook.jpg", 598, 96, 164, 205, -4, 2, 0.34))
    o.append(pill("20-page rulebook", 680, 310, C["emerald"], anchor="center"))
    # cards, four small fans
    y = 420
    for i, (back, face, x) in enumerate((("back_003", "chronicle_025", 34), ("back_008", "luminary_001", 150), ("back_009", "charter_009", 266), ("back_007", "quest_004", 382))):
        o.append(card(back, x, y + 6, 66, -9, 0.25) + card(face, x + 22, y, 66, 5, 0.3))
    o.append(pill("216 cards in 12 kinds", 250, 540, C["lapis"], anchor="center"))
    # punch-outs
    k = 0.2
    for j, (name, x, yy, r) in enumerate((("market_caravanserai", 520, 392, 0), ("library_hospital", 566, 396, 0), ("grand_complex", 612, 392, 0),
                                          ("dinar_10", 532, 448, 0), ("dinar_5", 590, 450, 6), ("dinar_1", 640, 446, 0), ("dinar_1", 652, 462, 0),
                                          ("seal_sham", 528, 512, 0), ("seal_egypt", 592, 516, 0), ("seal_hind", 656, 512, 0),
                                          ("house_caravan", 664, 396, -5), ("house_pen", 700, 400, 4), ("truce", 702, 452, 0))):
        o.append(chit(name, x, yy, k, rot=r))
    o.append(pill("288 punch-out pieces", 566, 548, C["brick"], anchor="center"))
    # pawns and dice
    for i, colour in enumerate(("Yellow", "Blue", "White", "Red", "Purple", "Green")):
        o.append(f'<div style="position:absolute;left:{724 + (i % 3) * 22}px;top:{386 + (i // 3) * 56}px;filter:drop-shadow(0 3px 3px rgba(45,32,10,0.35))">{pawn(PAWN[colour], 46)}</div>')
    o.append(f'<div style="position:absolute;left:728px;top:504px;transform:rotate(-10deg);filter:drop-shadow(0 2px 3px rgba(45,32,10,0.35))">{die(4, 24)}</div>'
             f'<div style="position:absolute;left:760px;top:508px;transform:rotate(14deg);filter:drop-shadow(0 2px 3px rgba(45,32,10,0.35))">{die(6, 24)}</div>')
    o.append(pill("6 pawns · 2 dice", 786, 548, C["violet"], anchor="right"))
    o.append(note(800, 600))
    return stage(800, 600, "".join(o)), 800, 600


def shot_table():
    inner = scene3d(table(640, 54, -16), 64, -36, 1500, "50% 20%") + note(800, 600, True).replace("left:14px", "right:14px;left:auto")
    inner += f'<div style="position:absolute;right:22px;top:18px;text-align:right;font:700 25px {SERIF};color:{C["goldlight"]};letter-spacing:0.4px">From Córdoba to Delhi</div>'
    inner += f'<div style="position:absolute;right:22px;top:52px;text-align:right;font:500 13px {SANS};color:{C["sand"]}">{COUNTS["cities"]} cities, {COUNTS["harbours"]} harbours, one road</div>'
    return stage(800, 600, inner, TABLE), 800, 600


def shot_cards():
    o = [heading("216 cards in 12 kinds", f'Among them {COUNTS["events"]} events, {COUNTS["quests"]} Quests, {COUNTS["luminaries"]} Luminaries and {COUNTS["cities"] + COUNTS["harbours"] + 3} Charters, each with a short fact')]  # +3 honoured cities
    picks = (("era_003", "Era"), ("chronicle_025", "Chronicle"), ("luminary_001", "Luminary"), ("charter_009", "Charter"), ("quest_004", "Quest"))
    w, step, x0 = 168, 150, 22
    for i, (p, label) in enumerate(picks):
        rot = (i - 2) * 3.2
        o.append(card(p, x0 + i * step, 128 + abs(i - 2) * 9, w, rot, 0.34))
    for i, (p, label) in enumerate(picks):
        o.append(pill(label, x0 + i * step + w / 2, 410 + abs(i - 2) * 12, [C["teal"], C["burgundy"], C["lapis"], C["emerald"], C["brick"]][i], anchor="center", size=12.5))
    # the backs, small, along the foot
    backs = [f[5:-4] for f in sorted(os.listdir(SRC)) if f.startswith("card_back_")]
    for i, b in enumerate(backs):
        o.append(card(b, 40 + i * 49, 480, 44, (i % 3 - 1) * 2.5, 0.25))
    o.append(note(800, 600))
    return stage(800, 600, "".join(o)), 800, 600


def shot_pieces():
    o = [heading("Pieces that tell you what they are", "Every kind has its own shape, colour and emblem, so colour is never the only signal")]
    k = 0.3
    rows = (("Institutions, five tiers", 132, [("market_caravanserai", 0), ("market_caravanserai", 1), ("library_hospital", 0), ("library_hospital", 1), ("grand_complex", 0)]),
            ("Dinars", 232, [("dinar_1", 0), ("dinar_5", 0), ("dinar_10", 0)]),
            ("Seals of ten regions", 348, [("seal_" + r, 0) for r in ("sham", "anatolia", "maghrib", "andalus", "sahel", "egypt", "iraq", "persia", "transoxiana", "hind")]),
            ("Six Houses", 474, [("house_" + h, 0) for h in HOUSE]))
    for label, y, items in rows:
        o.append(f'<div style="position:absolute;left:28px;top:{y - 9}px;width:150px;font:700 13.5px {SANS};color:{C["teal"]}">{esc(label)}</div>')
        x = 214
        for name, back in items:
            d = CHIT[chit_kind(name)][1] * k
            if label.startswith("Seals"):
                d2 = d * 0.54
                o.append(chit(name, x + d2 / 2, y, k * 0.54))
                x += d2 + 7
            else:
                o.append(chit(name, x + d / 2, y, k, back=bool(back)))
                x += d + 12
        if label == "Six Houses":
            x += 14
            for h in HOUSE:
                o.append(f'<div style="position:absolute;left:{x}px;top:{y - 44}px;filter:drop-shadow(0 3px 3px rgba(45,32,10,0.35))">{pawn(PAWN[HOUSE[h][1]], 64)}</div>')
                x += 36
        if label == "Dinars":
            o.append(f'<div style="position:absolute;left:560px;top:{y - 9}px;font:700 13.5px {SANS};color:{C["teal"]}">Two dice</div>'
                     f'<div style="position:absolute;left:650px;top:{y - 22}px;transform:rotate(-8deg);filter:drop-shadow(0 2px 3px rgba(45,32,10,0.35))">{die(5, 38)}</div>'
                     f'<div style="position:absolute;left:702px;top:{y - 14}px;transform:rotate(12deg);filter:drop-shadow(0 2px 3px rgba(45,32,10,0.35))">{die(2, 38)}</div>')
    o.append(pill("288 punch-out pieces · 6 wooden pawns · 2 dice", 400, 540, C["teal"], anchor="center"))
    o.append(note(800, 600))
    return stage(800, 600, "".join(o)), 800, 600


def shot_turn():
    ref = {r["id"]: r for r in load("misc")["reference"]}["f01"]["lines"]
    steps = [(l.split(":", 1)[0].split(". ", 1)[1], l.split(":", 1)[1].strip()) for l in ref[:4]]
    steps = [(a, b[0].upper() + b[1:]) for a, b in steps]
    icons = ["scroll", "pin", "gate", "book"]
    cols = [C["burgundy"], C["lapis"], C["emerald"], C["brick"]]
    o = [heading("Your turn, in four steps", "Easy to teach: the same four steps from the first era to the sixth", col=C["goldlight"])]
    for i, (name, text) in enumerate(steps):
        x, y = 28 + (i % 2) * 380, 120 + (i // 2) * 180
        o.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:364px;height:160px;border-radius:14px;background:{C["parch"]};box-shadow:0 6px 14px rgba(0,0,0,0.35)">'
                 f'<div style="position:absolute;left:18px;top:18px;width:58px;height:58px;border-radius:50%;background:{cols[i]};display:flex;align-items:center;justify-content:center">{icon_svg(icons[i], 32, "#FFFFFF")}</div>'
                 f'<div style="position:absolute;left:92px;top:16px;font:700 13px {SANS};color:{cols[i]};letter-spacing:1.5px">STEP {i + 1}</div>'
                 f'<div style="position:absolute;left:92px;top:34px;font:700 25px {SERIF};color:{C["ink"]}">{esc(name)}</div>'
                 f'<div style="position:absolute;left:18px;top:90px;width:328px;font:500 14.5px/1.42 {SANS};color:{C["ink"]}">{esc(text)}</div></div>')
    o.append(f'<div style="position:absolute;left:0;right:0;top:500px;text-align:center;font:600 15px {SANS};color:{C["sand"]}">Nobody is knocked out. Nobody goes bankrupt. When the sixth era closes, the greatest Legacy wins.</div>')
    o.append(f'<div style="position:absolute;left:0;right:0;top:540px;display:flex;justify-content:center;gap:12px">'
             + "".join(f'<span style="background:{C["gold"]};color:{C["teal2"]};font:700 13px {SANS};padding:6px 14px;border-radius:16px">{t}</span>' for t in ("2 to 6 players", "60 to 90 minutes", "Ages 14+")) + "</div>")
    return stage(800, 600, "".join(o), TABLE), 800, 600


def shot_glance():
    box, fw, d = box3d(0.27)
    o = [scene3d(box, 430, 150)]
    o.append(heading("Islam-o-polee", "Fourteen centuries in one journey", col=C["goldlight"], size=34))
    facts = ((str(COUNTS["eras"]), "eras, each with its own law", C["burgundy"]), (str(COUNTS["houses"]), "Houses to lead", C["lapis"]),
             (str(COUNTS["cities"]), "cities to charter", C["emerald"]), (str(COUNTS["luminaries"]), "Luminaries, women and men", C["brick"]),
             (str(COUNTS["cards"]), "cards", C["violet"]))
    for i, (n, t, col) in enumerate(facts):
        y = 122 + i * 66
        o.append(f'<div style="position:absolute;left:28px;top:{y}px;width:330px;height:54px;border-radius:10px;background:{col};box-shadow:0 4px 10px rgba(0,0,0,0.3)">'
                 f'<div style="position:absolute;left:14px;top:6px;width:84px;text-align:center;font:700 34px {SERIF};color:#FFFFFF">{n}</div>'
                 f'<div style="position:absolute;left:104px;top:17px;font:600 16px {SANS};color:#FFFFFF">{esc(t)}</div></div>')
    o.append(f'<div style="position:absolute;left:28px;top:470px;width:330px;font:500 13.5px/1.45 {SANS};color:{C["sand"]}">Two players, teams, a classroom game, a 35 to 55 minute Sprint, and a solo game against the Curator.</div>')
    o.append(f'<div style="position:absolute;left:0;right:0;top:548px;display:flex;justify-content:center;gap:12px">'
             + "".join(f'<span style="background:{C["gold"]};color:{C["teal2"]};font:700 13px {SANS};padding:6px 14px;border-radius:16px">{t}</span>' for t in ("2 to 6 players", "60 to 90 minutes", "Ages 14+")) + "</div>")
    o.append(note(800, 600, True).replace("left:14px", "right:14px;left:auto"))
    return stage(800, 600, "".join(o), TABLE), 800, 600


def shot_backdrop():
    """The Game Crafter lays the game's logo over the lower right of this picture, so that corner stays quiet."""
    inner = scene3d(table(1180, 60, -14), -90, -330, 1900, "40% 10%")
    inner += f'<div style="position:absolute;inset:0;background:linear-gradient(100deg,rgba(11,44,55,0) 45%,rgba(11,44,55,0.82) 78%,rgba(11,44,55,0.96) 100%)"></div>'
    return stage(1600, 600, inner, TABLE), 1600, 600


def shot_ad():
    s = 0.128
    f0, fw = 431.39 * s, 1111.81 * s
    inner = (f'<div style="position:absolute;left:{(216 - fw) / 2:.1f}px;top:{(150 - fw) / 2 + 28:.1f}px;width:{fw:.1f}px;height:{fw:.1f}px;'
             f'background:url({url("box_top.jpg")}) {-f0:.1f}px {-f0:.1f}px/{1975 * s:.1f}px {1975 * s:.1f}px"></div>')
    return stage(216, 150, inner, f"background:{C['teal2']};"), 216, 150


def shot_sale_ad():
    """The Game Crafter's crowd sale advertisement, 525 x 700 (its own template, "525 x 700 px Crowd Sale Ad Template";
    the help page's sentence giving 216 x 150 repeats the shop ad's). Name, box, a few cards and what a crowd sale does:
    the price falls as more people back it."""
    box, fw, d = box3d(0.28)
    o = [f'<svg style="position:absolute;left:0;top:0" width="525" height="700" viewBox="0 0 525 700"><defs>{gold()}{girih("ga", 54, C["gold"], 0.2, 1.2)}</defs>'
         f'<rect width="525" height="700" fill="url(#ga)"/>{wordmark(262.5, 76, 53)}'
         f'<text x="262.5" y="112" text-anchor="middle" font-family="{SANS}" font-weight="700" font-size="15" letter-spacing="2.4" fill="#F6EEDB">THE ISLAM MUSEUM BOARD GAME</text></svg>']
    o.append(scene3d(box, (525 - fw) / 2, 118, 1500, "50% 20%"))
    for back, x, y, rot in (("chronicle_025", 62, 418, -12), ("luminary_001", 162, 404, -4), ("charter_009", 262, 404, 4), ("quest_004", 362, 418, 12)):
        o.append(card(back, x, y, 100, rot, 0.45))
    o.append(f'<div style="position:absolute;left:0;right:0;top:600px;height:100px;background:{C["gold"]}">'
             f'<div style="margin-top:14px;text-align:center;font:700 27px {SERIF};color:{C["teal2"]}">The crowd sale</div>'
             f'<div style="margin-top:3px;text-align:center;font:700 17px {SANS};color:{C["teal2"]}">The price falls as more people back it</div>'
             f'<div style="margin-top:5px;text-align:center;font:600 12px {SANS};color:{C["teal2"]}">2 to 6 players · 60 to 90 minutes · ages 14+ · islam.museum</div></div>')
    o.append(f'<div style="position:absolute;left:0;right:0;top:580px;text-align:center;font:500 9.5px {SANS};color:rgba(255,255,255,0.66)">{NOTE}</div>')
    return stage(525, 700, "".join(o), TABLE), 525, 700


def shot_logo():
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="350" height="150" viewBox="0 0 350 150"><defs>{gold()}'
           f'<filter id="ds" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#000000" flood-opacity="0.85"/></filter></defs>'
           f'<g filter="url(#ds)">{wordmark(175, 86, 39)}'
           f'<text x="175" y="116" text-anchor="middle" font-family="{SANS}" font-weight="700" font-size="11" letter-spacing="1.4" fill="#F6EEDB">THE ISLAM MUSEUM BOARD GAME</text></g></svg>')
    return svg, 350, 150


def shot_designer():
    """The designer profile's square picture: the museum's own mark and its address, nothing else."""
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><defs>{gold()}</defs>'
           f'{logo(66, 36, 168)}'
           f'<text x="150" y="252" text-anchor="middle" font-family="{SERIF}" font-weight="700" font-size="31" letter-spacing="1.2" fill="url(#gold)">islam.museum</text></svg>')
    return stage(300, 300, svg, TABLE), 300, 300


def shot_brand():
    """The game's logo on its own, stacked, for posts and the museum's page."""
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><defs>{gold()}{girih("gl", 70, C["gold"], 0.28, 1.4)}</defs>'
           f'<rect width="1200" height="900" fill="{C["teal"]}"/><rect width="1200" height="900" fill="url(#gl)"/>'
           f'{wordmark(600, 440, 128)}'
           f'<text x="600" y="560" text-anchor="middle" font-family="{SANS}" font-weight="700" font-size="30" letter-spacing="6" fill="#F6EEDB">FOURTEEN CENTURIES IN ONE JOURNEY</text>'
           f'<text x="600" y="660" text-anchor="middle" font-family="{SANS}" font-weight="600" font-size="24" letter-spacing="3" fill="{C["goldlight"]}">THE ISLAM MUSEUM BOARD GAME · islam.museum</text></svg>')
    return stage(1200, 900, svg, TABLE), 1200, 900


SHOTS = {"brand": ("islam-o-polee_logo_1200x900", shot_brand), "box": ("shot_01_box", shot_box), "inbox": ("shot_02_in_the_box", shot_in_the_box), "table": ("shot_03_on_the_table", shot_table),
         "cards": ("shot_04_cards", shot_cards), "pieces": ("shot_05_pieces", shot_pieces), "turn": ("shot_06_your_turn", shot_turn),
         "glance": ("shot_07_at_a_glance", shot_glance), "backdrop": ("tgc_backdrop_1600x600", shot_backdrop), "ad": ("tgc_ad_216x150", shot_ad),
         "logo": ("tgc_logo_350x150", shot_logo), "designer": ("tgc_designer_300x300", shot_designer), "salead": ("tgc_crowd_sale_ad_525x700", shot_sale_ad)}


def build(which):
    prep()
    os.makedirs(os.path.join(L, "large"), exist_ok=True)
    for key in which:
        name, fn = SHOTS[key]
        body, w, h = fn()
        png = os.path.join(L, name + ".png")
        if key == "logo":   # a see-through background, because the shop lays the logo over the backdrop
            src = os.path.join(L, name + ".html")
            with open(src, "w", encoding="utf-8") as f:
                f.write(page(body, w, h, bg="transparent"))
            chrome(["--force-device-scale-factor=1", f"--window-size={w},{h}", "--default-background-color=00000000", f"--screenshot={png}", "file://" + src])
        else:
            render(page(body, w, h), png, w, h, scale=1, check=False)
            if key in ("box", "inbox", "table", "cards", "pieces", "turn", "glance"):
                render(page(body, w, h), os.path.join(L, "large", name + ".png"), w, h, scale=2, check=False)
        im = Image.open(png)
        assert im.size == (w, h), (name, im.size)
        print(name, im.size, im.mode, round(os.path.getsize(png) / 1024), "KB")


if __name__ == "__main__":
    build([a for a in sys.argv[1:] if a in SHOTS] or list(SHOTS))
