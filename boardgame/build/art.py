"""Shared drawing kit for Islam-o-polee: palette, fonts, icons, patterns, QR codes, rendering.

Everything is drawn at 100 CSS pixels to the inch and rendered by headless Chrome at a device
scale of 3, which gives The Game Crafter's 300 pixels to the inch exactly.
No face is drawn anywhere: every emblem is an object, a building or a geometric shape, and the one figure, the
traveller in the game's name, has no face.
"""
import hashlib, math, os, subprocess, sys, json
import yaml
import segno

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                      # boardgame/
REPO = os.path.dirname(ROOT)
DATA = os.path.join(ROOT, "data")
OUT = os.environ.get("ISLAM_O_POLEE_BUILD", "/Volumes/exmicroSD/islam-museum-boardgame-build")
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
FONTS = os.environ.get("ISLAM_O_POLEE_FONTS", "/Users/ahmedabdelaal/Documents/GitHub/islam-museum/site/node_modules/@fontsource")
SCALE = 3

# Fixed addresses printed on the box, the manual and the board (see docs/engineering/111).
# PERMANENT. These three are printed as QR codes and can never change (AGENTS.md, "Printed addresses never change").
URL_GAME = "https://islam.museum/islam-o-polee"
URL_VIDEO = "https://islam.museum/islam-o-polee/video"
URL_RULES = "https://islam.museum/islam-o-polee/rules"


def pt(n):
    """Typographic points to CSS pixels at 100 px to the inch."""
    return round(n * 100 / 72, 2)


C = dict(
    teal="#113F4E", teal2="#0B2C37", gold="#C5A059", golddark="#9A7B38", goldlight="#E9D29A",
    sand="#E6D5B8", parch="#F6EEDB", parch2="#EBDFC3", ink="#231C14", white="#FFFDF7",
    lapis="#1F3F7A", turq="#1C8C8C", emerald="#0F6B4F", burgundy="#7A1F2B", brick="#B5482F",
    violet="#5B3A8E", amber="#D69E1C", rose="#A8456B", sky="#2F7FB8", saffron="#D9731A", olive="#6B7A2A",
)
REGION = {  # colour and a shape, so that colour is never the only signal
    "sham": ("burgundy", "circle"), "anatolia": ("lapis", "pointed"), "maghrib": ("emerald", "square"),
    "andalus": ("brick", "horseshoe"), "sahel": ("amber", "triangle"), "egypt": ("turq", "diamond"),
    "iraq": ("violet", "ring"), "persia": ("rose", "hexagon"), "transoxiana": ("sky", "star8"),
    "hind": ("saffron", "multifoil"),
}
HOUSE = {  # art colour, The Game Crafter pawn colour, emblem
    "caravan": ("#D69E1C", "Yellow", "scales"), "pen": ("#27408B", "Blue", "pen"),
    "compass": ("#EFE6D2", "White", "dhow"), "arch": ("#B5482F", "Red", "arch"),
    "star": ("#5B3A8E", "Purple", "astrolabe"), "lamp": ("#2E7D4F", "Green", "lamp"),
}
WING = {"time": ("hourglass", "burgundy"), "place": ("pin", "emerald"), "people": ("circle", "brick"),
        "ideas": ("spark", "violet"), "objects": ("ewer", "turq"), "words": ("scroll", "lapis"),
        "living": ("leaf", "olive"), "today": ("sun", "saffron"), "made": ("gear", "rose")}
WING_NAME = {"time": "Time", "place": "Place", "people": "People", "ideas": "Ideas", "objects": "Objects",
             "words": "Words", "living": "Living Faith", "today": "Today", "made": "Made by Hand"}
KIND_ICON = {"architecture": "dome", "diplomacy": "olive", "fortune": "spark", "hardship": "dune",
             "invention": "gear", "museum": "star", "scholarship": "book", "trade": "scales", "war": "column"}
LUM_ICON = {"calendar": "hourglass", "garden": "leaf", "globe": "armillary", "inkwell": "ewer",
            "instruments": "armillary", "manuscript": "scroll", "quill": "pen", "reed": "pen", "slate": "book",
            "sundial": "sun", "well": "gate", "wing": "spark"}
TIER_ICON = ["stall", "gate", "book", "armillary", "dome"]
ROMAN = ["", "I", "II", "III", "IV", "V", "VI"]


def load(name):
    with open(os.path.join(DATA, name + ".yaml"), encoding="utf-8") as f:
        return yaml.safe_load(f)


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def star(cx, cy, R, r=None, n=8, rot=-90):
    r = R * 0.62 if r is None else r
    pts = []
    for i in range(2 * n):
        a = math.radians(rot + i * 180 / n)
        q = R if i % 2 == 0 else r
        pts.append(f"{cx + q * math.cos(a):.2f},{cy + q * math.sin(a):.2f}")
    return " ".join(pts)


def _gear():
    pts = []
    for i in range(32):
        a = math.radians(i * 11.25 - 5.6)
        q = 42 if (i // 2) % 2 == 0 else 32
        pts.append(f"{50 + q * math.cos(a):.1f},{50 + q * math.sin(a):.1f}")
    return f'<path fill-rule="evenodd" d="M{" L".join(pts)} Z M62 50 a12 12 0 1 0 -24 0 a12 12 0 1 0 24 0 Z"/>'


def _sun():
    rays = "".join(f'<rect x="47" y="4" width="6" height="16" rx="3" transform="rotate({i * 45} 50 50)"/>' for i in range(8))
    return f'<circle cx="50" cy="50" r="20"/>{rays}'


def _olive():
    leaves = "".join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="5.5" transform="rotate({a} {x} {y})"/>'
                     for x, y, a in [(30, 66, -50), (42, 48, -60), (58, 34, -40), (48, 74, 20), (62, 58, 15), (76, 42, 10)])
    return f'<path d="M14 90 Q40 70 86 22" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>{leaves}'


ICON = {
    "star": f'<polygon points="{star(50, 50, 46, 35)}"/>',
    "spark": f'<polygon points="{star(50, 50, 46, 15)}"/>',
    "scales": '<circle cx="50" cy="15" r="6"/><rect x="47" y="18" width="6" height="60"/><rect x="16" y="24" width="68" height="5" rx="2"/>'
              '<path d="M34 84 H66 L60 76 H40 Z"/><path d="M6 54 H38 Q22 74 6 54 Z"/><path d="M62 54 H94 Q78 74 62 54 Z"/>'
              '<path d="M22 27 L8 54 M22 27 L36 54 M78 27 L64 54 M78 27 L92 54" fill="none" stroke="currentColor" stroke-width="2.5"/>',
    "pen": '<path d="M70 8 L92 30 L44 78 L22 56 Z"/><path d="M19 60 L40 81 L8 92 Z"/>',
    "dhow": '<path d="M8 66 H92 Q78 88 50 88 Q22 88 8 66 Z"/><rect x="46" y="12" width="4.5" height="54"/>'
            '<path d="M54 12 L88 60 H54 Z"/><path d="M42 24 V60 H18 Z"/>',
    "arch": '<path fill-rule="evenodd" d="M14 92 V36 Q14 8 50 8 Q86 8 86 36 V92 H70 V54 A22 22 0 1 0 30 54 V92 Z"/>',
    "astrolabe": f'<circle cx="50" cy="54" r="36" fill="none" stroke="currentColor" stroke-width="7"/>'
                 f'<circle cx="50" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="4"/><polygon points="{star(50, 54, 24, 11)}"/>',
    "lamp": '<path d="M38 12 H62 L58 28 Q82 44 70 72 L78 90 H22 L30 72 Q18 44 42 28 Z"/>',
    "book": '<path d="M50 30 Q30 16 8 22 V78 Q30 72 50 86 Q70 72 92 78 V22 Q70 16 50 30 Z M48 36 V78 H52 V36 Z" fill-rule="evenodd"/>',
    "gate": '<path fill-rule="evenodd" d="M12 90 V30 H22 V20 H34 V30 H44 V20 H56 V30 H66 V20 H78 V30 H88 V90 H64 V62 A14 14 0 0 0 36 62 V90 Z"/>',
    "stall": '<path d="M8 44 L20 18 H80 L92 44 Q85 54 78 44 Q71 54 64 44 Q57 54 50 44 Q43 54 36 44 Q29 54 22 44 Q15 54 8 44 Z"/>'
             '<rect x="16" y="50" width="6" height="40"/><rect x="78" y="50" width="6" height="40"/><rect x="24" y="64" width="52" height="26" rx="2"/>',
    "dome": '<circle cx="50" cy="12" r="4"/><rect x="48.5" y="14" width="3" height="12"/><path d="M28 64 Q26 30 50 24 Q74 30 72 64 Z"/>'
            '<rect x="22" y="64" width="56" height="26"/><rect x="6" y="34" width="9" height="56"/><path d="M4 34 L10.5 18 L17 34 Z"/>'
            '<rect x="85" y="34" width="9" height="56"/><path d="M83 34 L89.5 18 L96 34 Z"/>',
    "armillary": '<circle cx="50" cy="42" r="30" fill="none" stroke="currentColor" stroke-width="6"/>'
                 '<ellipse cx="50" cy="42" rx="30" ry="10" fill="none" stroke="currentColor" stroke-width="5" transform="rotate(-30 50 42)"/>'
                 '<rect x="47" y="72" width="6" height="16"/><rect x="30" y="86" width="40" height="7" rx="2"/>',
    "anchor": '<circle cx="50" cy="15" r="8" fill="none" stroke="currentColor" stroke-width="5"/><rect x="47" y="22" width="6" height="60"/>'
              '<rect x="32" y="32" width="36" height="6" rx="2"/><path d="M12 56 Q18 88 50 90 Q82 88 88 56 L76 62 Q72 78 50 80 Q28 78 24 62 Z"/>',
    "wave": "".join(f'<path d="M6 {y} q11 -16 22 0 t22 0 t22 0 t22 0" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>' for y in (30, 54, 78)),
    "dune": '<circle cx="74" cy="26" r="12"/><path d="M2 86 Q28 36 56 70 Q72 50 98 86 Z"/>',
    "steppe": '<path d="M4 86 L32 30 L48 58 L64 38 L96 86 Z"/>',
    "cube": '<path fill-rule="evenodd" d="M22 24 H78 V86 H22 Z M22 38 V46 H78 V38 Z"/>',
    "greendome": '<circle cx="42" cy="14" r="4"/><rect x="40.5" y="16" width="3" height="10"/><path d="M18 62 Q16 30 42 24 Q68 30 66 62 Z"/>'
                 '<rect x="12" y="62" width="60" height="28"/><rect x="80" y="30" width="10" height="60"/><path d="M78 30 L85 12 L92 30 Z"/>',
    "rockdome": '<circle cx="50" cy="8" r="4"/><rect x="48.5" y="10" width="3" height="8"/><path d="M28 50 Q26 20 50 16 Q74 20 72 50 Z"/>'
                '<rect x="26" y="50" width="48" height="10"/><path d="M12 90 L20 60 H80 L88 90 Z"/>',
    "hourglass": '<path d="M24 10 H76 V19 L57 50 L76 81 V90 H24 V81 L43 50 L24 19 Z"/>',
    "pin": '<path fill-rule="evenodd" d="M50 94 Q20 56 20 38 A30 30 0 1 1 80 38 Q80 56 50 94 Z M62 38 A12 12 0 1 0 38 38 A12 12 0 1 0 62 38 Z"/>',
    "circle": '<circle cx="50" cy="50" r="10"/>' + "".join(
        f'<circle cx="{50 + 34 * math.cos(math.radians(a)):.1f}" cy="{50 + 34 * math.sin(math.radians(a)):.1f}" r="9"/>' for a in range(0, 360, 60)),
    "ewer": '<path d="M40 8 H60 V20 Q80 34 80 58 Q80 82 62 90 H38 Q20 82 20 58 Q20 34 40 20 Z"/>',
    "scroll": '<path d="M18 16 H76 A9 9 0 0 1 76 34 H72 V84 H24 A9 9 0 0 1 24 66 H28 V34 H18 A9 9 0 0 1 18 16 Z"/>',
    "leaf": '<path d="M50 94 Q10 64 26 28 Q40 10 50 6 Q60 10 74 28 Q90 64 50 94 Z"/>',
    "sun": _sun(), "gear": _gear(), "olive": _olive(),
    "coin": f'<path fill-rule="evenodd" d="M50 4 A46 46 0 1 0 50 96 A46 46 0 1 0 50 4 Z M50 12 A38 38 0 1 1 50 88 A38 38 0 1 1 50 12 Z"/><polygon points="{star(50, 50, 28, 20)}"/>',
    "column": '<path d="M30 84 V44 L40 34 L50 46 L60 30 L70 42 V84 Z"/><rect x="22" y="84" width="56" height="9" rx="2"/>',
    "heart": '<path d="M50 88 Q6 56 20 28 Q34 8 50 28 Q66 8 80 28 Q94 56 50 88 Z"/>',
    "rings": '<circle cx="36" cy="50" r="24" fill="none" stroke="currentColor" stroke-width="8"/><circle cx="64" cy="50" r="24" fill="none" stroke="currentColor" stroke-width="8"/>',
    "key": '<circle cx="50" cy="26" r="17" fill="none" stroke="currentColor" stroke-width="8"/><rect x="46" y="42" width="8" height="50"/><rect x="54" y="70" width="16" height="7"/><rect x="54" y="84" width="12" height="7"/>',
    # region shapes
    "pointed": '<path d="M14 92 V48 Q14 22 50 6 Q86 22 86 48 V92 Z"/>',
    "square": '<rect x="14" y="14" width="72" height="72" rx="4"/>',
    "horseshoe": '<path d="M26 92 V60 A30 30 0 1 1 74 60 V92 Z"/>',
    "triangle": '<path d="M50 8 L94 88 H6 Z"/>',
    "diamond": '<path d="M50 4 L92 50 L50 96 L8 50 Z"/>',
    "ring": '<circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" stroke-width="16"/>',
    "hexagon": '<path d="M50 6 L90 28 V72 L50 94 L10 72 V28 Z"/>',
    "star8": f'<polygon points="{star(50, 50, 46, 34)}"/>',
    "multifoil": '<path d="M12 92 V56 A14 14 0 0 1 22 34 A16 16 0 0 1 50 12 A16 16 0 0 1 78 34 A14 14 0 0 1 88 56 V92 Z"/>',
}
ICON["circle_shape"] = '<circle cx="50" cy="50" r="42"/>'


def icon(name, x, y, size, colour, extra=""):
    """An icon as a positioned SVG group; x, y is the top-left corner."""
    body = ICON.get(name) or ICON.get(LUM_ICON.get(name, "")) or ICON["star"]
    s = size / 100
    return f'<g transform="translate({x:.2f} {y:.2f}) scale({s:.4f})" fill="{colour}" color="{colour}" {extra}>{body}</g>'


def icon_svg(name, size, colour):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 100 100">{icon(name, 0, 0, 100, colour)}</svg>'


def shape_name(region):
    s = REGION[region][1]
    return "circle_shape" if s == "circle" else s


def girih(pid, s, colour, opacity=0.5, width=1.0):
    """Star-and-cross lattice: two overlapping squares in every cell make an eight-pointed star."""
    c, R = s / 2, s / 2
    d = R * math.cos(math.pi / 4)
    return (f'<pattern id="{pid}" width="{s}" height="{s}" patternUnits="userSpaceOnUse">'
            f'<g fill="none" stroke="{colour}" stroke-width="{width}" opacity="{opacity}">'
            f'<path d="M{c} {c - R} L{c + R} {c} L{c} {c + R} L{c - R} {c} Z"/>'
            f'<path d="M{c - d} {c - d} H{c + d} V{c + d} H{c - d} Z"/>'
            f'<circle cx="{c}" cy="{c}" r="{R * 0.22:.2f}"/></g></pattern>')


def gold(pid="gold"):
    return (f'<linearGradient id="{pid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0DDA8"/>'
            f'<stop offset="0.35" stop-color="{C["gold"]}"/><stop offset="0.6" stop-color="#E3C680"/>'
            f'<stop offset="1" stop-color="{C["golddark"]}"/></linearGradient>')


def logo(x, y, size):
    """The museum's own mark, drawn from site/public/brand/logo-mark.svg (viewBox 120)."""
    s = size / 120
    return (f'<g transform="translate({x:.2f} {y:.2f}) scale({s:.4f})">'
            '<path d="M60 2 L76.07 21.2 L101.01 18.99 L98.8 43.93 L118 60 L98.8 76.07 L101.01 101.01 L76.07 98.8 L60 118 L43.93 98.8 L18.99 101.01 L21.2 76.07 L2 60 L21.2 43.93 L18.99 18.99 L43.93 21.2 Z" fill="#C5A059" stroke="#9A7B38" stroke-width="1.5" stroke-linejoin="round"/>'
            '<circle cx="60" cy="60" r="36" fill="#113F4E" stroke="#E6D5B8" stroke-width="1"/>'
            '<path d="M47 74 V58 Q47 42 60 42 Q73 42 73 58 V74" fill="none" stroke="#E6D5B8" stroke-width="3.5" stroke-linecap="round"/>'
            '<circle cx="60" cy="36" r="2.2" fill="#C5A059"/>'
            '<path d="M38 80 Q49 75 60 80 Q71 75 82 80 V92 Q71 87 60 92 Q49 87 38 92 Z" fill="#E6D5B8"/>'
            '<path d="M60 80 V92" stroke="#113F4E" stroke-width="1.5"/></g>')


# ---- the game's own logo: its name, with the middle o as a traveller ------------------------
_ADV = {"I": 400, "S": 578, "L": 614, "A": 712, "M": 925, "-": 340, "o": 860, "P": 655, "O": 746, "E": 630}
_NAME = "ISLAM-o-POLEE"
_SERIF = "&apos;Source Serif 4&apos;,serif"


def wordmark_width(size, tracking=0.03):
    return (sum(_ADV[c] for c in _NAME) / 1000 + tracking * (len(_NAME) - 1)) * size


def traveller(cx, y, s, body="#E8734A"):
    """The middle o of the name as a little traveller: the o is the body; no face, no hat or cane of any other game."""
    def p(x, v):
        return f"{cx + x * s:.2f} {y + v * s:.2f}"
    ink, sand, green, gold_ = "#0B2C37", "#F2D9B1", "#2E9E6E", "#E3C680"
    w = s
    out = []
    # walking staff, behind the hand
    out.append(f'<path d="M{p(-.43, -.74)} L{p(-.37, .0)}" stroke="{gold_}" stroke-width="{.045 * w:.2f}" stroke-linecap="round" fill="none"/>')
    # legs mid-stride, and boots
    for a, b, c in (((-.08, -.18), (-.15, -.09), (-.22, -.025)), ((.08, -.18), (.19, -.12), (.17, -.025))):
        out.append(f'<path d="M{p(*a)} L{p(*b)} L{p(*c)}" stroke="{sand}" stroke-width="{.085 * w:.2f}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
    for x, v, r in ((-.245, -.02, -10), (.21, -.02, 0)):
        out.append(f'<ellipse cx="{cx + x * s:.2f}" cy="{y + v * s:.2f}" rx="{.085 * w:.2f}" ry="{.048 * w:.2f}" fill="{gold_}" transform="rotate({r} {cx + x * s:.2f} {y + v * s:.2f})"/>')
    # arms: one holds the staff, one waves
    out.append(f'<path d="M{p(-.20, -.56)} Q{p(-.33, -.56)} {p(-.40, -.47)}" stroke="{sand}" stroke-width="{.08 * w:.2f}" stroke-linecap="round" fill="none"/>')
    out.append(f'<path d="M{p(.20, -.57)} Q{p(.38, -.60)} {p(.40, -.82)}" stroke="{sand}" stroke-width="{.08 * w:.2f}" stroke-linecap="round" fill="none"/>')
    out.append(f'<circle cx="{cx + .405 * s:.2f}" cy="{y - .86 * s:.2f}" r="{.062 * w:.2f}" fill="{sand}"/>')
    out.append(f'<circle cx="{cx - .405 * s:.2f}" cy="{y - .465 * s:.2f}" r="{.058 * w:.2f}" fill="{sand}"/>')
    # the o: the body
    R, r, by = .285, .125, -.41
    out.append(f'<path fill-rule="evenodd" fill="{body}" d="M{p(-R, by)} a{R * s:.2f} {R * s:.2f} 0 1 0 {2 * R * s:.2f} 0 a{R * s:.2f} {R * s:.2f} 0 1 0 {-2 * R * s:.2f} 0 Z '
               f'M{p(-r, by)} a{r * s:.2f} {r * s:.2f} 0 1 0 {2 * r * s:.2f} 0 a{r * s:.2f} {r * s:.2f} 0 1 0 {-2 * r * s:.2f} 0 Z"/>')
    # satchel strap
    out.append(f'<path d="M{p(-.17, -.62)} L{p(.19, -.27)}" stroke="{ink}" stroke-width="{.035 * w:.2f}" opacity=".55" fill="none"/>')
    out.append(f'<rect x="{cx + .12 * s:.2f}" y="{y - .31 * s:.2f}" width="{.17 * s:.2f}" height="{.13 * s:.2f}" rx="{.035 * s:.2f}" fill="{gold_}"/>')
    # head and headwrap with its tail
    out.append(f'<circle cx="{cx:.2f}" cy="{y - .81 * s:.2f}" r="{.14 * w:.2f}" fill="{sand}"/>')
    out.append(f'<path d="M{p(-.155, -.84)} C{p(-.165, -1.05)} {p(.165, -1.05)} {p(.155, -.84)} C{p(.05, -.885)} {p(-.05, -.885)} {p(-.155, -.84)} Z" fill="{green}"/>')
    out.append(f'<path d="M{p(-.13, -.90)} Q{p(-.27, -.93)} {p(-.31, -.80)} Q{p(-.22, -.85)} {p(-.13, -.82)} Z" fill="{green}"/>')
    # a little speed
    for v, a, b in ((-.34, -.60, -.50), (-.22, -.56, -.44)):
        out.append(f'<path d="M{p(a, v)} L{p(b, v)}" stroke="{sand}" stroke-width="{.03 * w:.2f}" stroke-linecap="round" opacity=".7" fill="none"/>')
    return "".join(out)


def wordmark(x, y, size, anchor="middle", tracking=0.03, fill="url(#gold)", road="#F2D9B1"):
    """The game's name. The middle o is a traveller on the road; the hyphens are the road's dashes."""
    w = wordmark_width(size, tracking)
    px = x - w / 2 if anchor == "middle" else (x - w if anchor == "end" else x)
    out = []
    for c in _NAME:
        adv = _ADV[c] / 1000 * size
        if c == "o":
            out.append(traveller(px + adv / 2, y, size))
        elif c == "-":
            out.append(f'<rect x="{px + .06 * size:.2f}" y="{y - .37 * size:.2f}" width="{.22 * size:.2f}" height="{.085 * size:.2f}" rx="{.042 * size:.2f}" fill="{road}"/>')
        elif c == "O":
            cx, cy = px + adv / 2, y - 0.330 * size
            R, r, hole = 0.405 * size, 0.335 * size, 0.165 * size
            pts = []
            for i in range(16):
                a = math.radians(-90 + i * 22.5)
                q = R if i % 2 == 0 else r
                pts.append(f"{cx + q * math.cos(a):.2f} {cy + q * math.sin(a):.2f}")
            d = "M" + " L".join(pts) + " Z" + f" M{cx - hole:.2f} {cy:.2f} a{hole:.2f} {hole:.2f} 0 1 0 {2 * hole:.2f} 0 a{hole:.2f} {hole:.2f} 0 1 0 {-2 * hole:.2f} 0 Z"
            out.append(f'<path d="{d}" fill="{fill}" fill-rule="evenodd"/>')
        else:
            out.append(f'<text x="{px:.2f}" y="{y:.2f}" font-family="{_SERIF}" font-weight="700" font-size="{size:.2f}" fill="{fill}">{c}</text>')
        px += adv + tracking * size
    return "".join(out)


def qr(url, x, y, size, dark=None, light="#FFFFFF"):
    """A QR code with its quiet zone, error correction Q, as plain SVG rectangles."""
    dark = dark or C["ink"]
    q = segno.make(url, error="q", micro=False)
    m = [list(r) for r in q.matrix]
    n, border = len(m), 4
    cell = size / (n + 2 * border)
    out = [f'<rect x="{x:.2f}" y="{y:.2f}" width="{size:.2f}" height="{size:.2f}" rx="{cell * 1.5:.2f}" fill="{light}"/>']
    for r in range(n):
        c0 = 0
        while c0 < n:
            if m[r][c0]:
                c1 = c0
                while c1 + 1 < n and m[r][c1 + 1]:
                    c1 += 1
                out.append(f'<rect x="{x + (c0 + border) * cell:.3f}" y="{y + (r + border) * cell:.3f}" '
                           f'width="{(c1 - c0 + 1) * cell + 0.02:.3f}" height="{cell + 0.02:.3f}" fill="{dark}"/>')
                c0 = c1 + 1
            else:
                c0 += 1
    return "".join(out)


def font_css():
    def face(fam, pkg, w, style="normal"):
        f = f"{FONTS}/{pkg}/files/{pkg}-latin-{w}-{style}.woff2"
        e = f"{FONTS}/{pkg}/files/{pkg}-latin-ext-{w}-{style}.woff2"
        return (f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{style};src:url('file://{e}');unicode-range:U+0100-02AF,U+1E00-1EFF,U+2020,U+20A0-20AB;}}"
                f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{style};src:url('file://{f}');}}")
    css = "".join(face("Inter", "inter", w) for w in (400, 500, 600, 700))
    css += "".join(face("Source Serif 4", "source-serif-4", w) for w in (400, 600, 700))
    css += face("Source Serif 4", "source-serif-4", 400, "italic")
    return css


def page(body, w, h, css="", bg="#FFFFFF"):
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><style>{font_css()}'
            f'html,body{{margin:0;padding:0;background:{bg};width:{w}px;height:{h}px;overflow:hidden}}'
            f'body{{font-family:Inter,sans-serif;color:{C["ink"]};-webkit-font-smoothing:antialiased}}svg{{display:block}}{css}</style></head>'
            f'<body>{body}<script>document.fonts.ready.then(()=>{{let n=0;document.querySelectorAll("[data-fit]").forEach(e=>{{'
            f'if(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1){{e.setAttribute("data-overflow","1");n++}}}});'
            f'document.body.setAttribute("data-overflows",n)}})</script></body></html>')


def chrome(args, timeout=240):
    return subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                           "--virtual-time-budget=4000"] + args, capture_output=True, text=True, timeout=timeout)


def render(html, png, w, h, scale=SCALE, check=True):
    """Write html beside the png as its editable source, render it, and report text that does not fit."""
    src = os.path.splitext(png)[0] + ".html"
    os.makedirs(os.path.dirname(png), exist_ok=True)
    with open(src, "w", encoding="utf-8") as f:
        f.write(html)
    chrome([f"--force-device-scale-factor={scale}", f"--window-size={w},{h}", f"--screenshot={png}", "file://" + src])
    over = []
    if check:
        dom = chrome(["--dump-dom", "file://" + src]).stdout
        import re
        over = re.findall(r'data-id="([^"]*)"[^>]*data-overflow="1"|data-overflow="1"[^>]*data-id="([^"]*)"', dom)
        over = [a or b for a, b in over]
        if 'data-overflows="' not in dom:
            over.append("(overflow check did not run)")
    return over


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()
