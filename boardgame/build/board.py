"""Build the board: The Game Crafter Large Quad-Fold Game Board, 6075 x 6075 px (20 in, 300 dpi).

The board is drawn as a great astrolabe. The outer scale (the limb) is the Legacy track, 0 to 99.
Inside it runs the ring road: the West Road down the left, the East Road down the right. The spine
climbs the middle from Makkah to the Crossroads. Nothing here is a square track with corner squares.

The board folds along the vertical and horizontal centre lines; no small text sits on either line.
"""
import json, math, os, sys
from art import (C, REGION, ROMAN, OUT, REPO, URL_GAME, load, esc, pt, icon, shape_name, girih, gold, star, logo, qr, page, render)

S = 2025                 # canvas in CSS px (20.25 in); trim is 12.5 px in; safe zone 34 px in
CX = CY = S / 2
LIMB_OUT, LIMB_IN, RING_OUT, RING_IN, DISC = 962, 908, 900, 646, 640
AJ, U = 7.0, (180 - 14) / 20
core, charters = load("core"), load("charters")
ECO = core["economy"]
F_SERIF, F_SANS = "&apos;Source Serif 4&apos;,serif", "Inter,sans-serif"


def P(r, th):
    a = math.radians(th)
    return r * math.sin(a), -r * math.cos(a)


def wedge(r1, r2, t1, t2):
    a, b, c, d = P(r1, t1), P(r2, t1), P(r2, t2), P(r1, t2)
    return (f"M{a[0]:.2f} {a[1]:.2f} L{b[0]:.2f} {b[1]:.2f} A{r2} {r2} 0 0 1 {c[0]:.2f} {c[1]:.2f} "
            f"L{d[0]:.2f} {d[1]:.2f} A{r1} {r1} 0 0 0 {a[0]:.2f} {a[1]:.2f} Z")


def text(x, y, s, size, weight=600, fill=None, family=F_SANS, anchor="middle", extra=""):
    return (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-family="{family}" font-weight="{weight}" '
            f'font-size="{size}" fill="{fill or C["ink"]}" {extra}>{esc(s)}</text>')


def fit(s, size, width, per=0.56):
    """A textLength attribute when the string would run wider than the space."""
    return f'textLength="{width}" lengthAdjust="spacingAndGlyphs"' if len(s) * size * per > width else ""


def spot_square(x, y, s=48):
    return f'<rect x="{x - s / 2}" y="{y - s / 2}" width="{s}" height="{s}" rx="5" fill="{C["white"]}" fill-opacity="0.55" stroke="{C["golddark"]}" stroke-width="1.6" stroke-dasharray="5 4"/>'


def spot_circle(x, y, r=40):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{C["white"]}" fill-opacity="0.55" stroke="{C["golddark"]}" stroke-width="1.6" stroke-dasharray="5 4"/>'


def price_badge(x, y, price, era):
    return (f'<circle cx="{x}" cy="{y - 9}" r="15" fill="url(#gold)" stroke="{C["golddark"]}" stroke-width="1.2"/>'
            + text(x, y - 4, price, 14.5, 700) + text(x, y + 22, ROMAN[era], 12.5, 700, C["teal"], F_SERIF))


SPECIAL = {  # kind -> (band colour, icon, line under the icon)
    "quest": (C["brick"], "scroll", "Quest + 1 dinar"), "court": (C["teal"], "book", "Host a Luminary"),
    "hazard": (C["ink"], "wave", "Roll one die"), "harbour": (C["turq"], "anchor", ""),
}
HAZ_ICON = {"middle-sea": "wave", "great-desert": "dune", "steppe-road": "steppe", "monsoon-sea": "wave"}


def ring_space(sp, th):
    """One space on the ring road, drawn in a frame whose bottom points outward."""
    t1, t2 = th - U / 2, th + U / 2
    kind, sid = sp["kind"], sp["id"]
    out = [f'<path d="{wedge(RING_IN, RING_OUT, t1, t2)}" fill="{C["parch"]}" stroke="{C["golddark"]}" stroke-width="1.4"/>']
    g = [f'<g transform="rotate({th + 180:.3f})">']
    if kind == "city":
        c = core["cities"][sid]
        col = C[REGION[c["region"]][0]]
        out.append(f'<path d="{wedge(856, RING_OUT, t1, t2)}" fill="{col}"/>')
        g.append(text(0, 884, c["name"], 13.6, 700, C["white"], extra=fit(c["name"], 13.6, 104)))
        g.append(icon(shape_name(c["region"]), -9, 833, 18, col))
        g.append(spot_square(-27, 764) + price_badge(30, 764, c["price"], c["era"]) + spot_circle(0, 693))
        g.append(icon("stall", -15, 678, 30, C["golddark"], 'opacity="0.35"'))
    elif kind == "harbour":
        h = core["harbours"][sid]
        out.append(f'<path d="{wedge(856, RING_OUT, t1, t2)}" fill="{C["turq"]}"/>')
        g.append(text(0, 884, h["name"], 13.6, 700, C["white"]))
        g.append(spot_square(-27, 764) + price_badge(30, 764, ECO["harbour_price"], h["era"]))
        g.append(icon("anchor", -30, 662, 60, C["turq"]) + text(0, 742 - 8, "Harbour", 12.5, 700, C["turq"]))
    else:
        col, ic, line = SPECIAL[kind]
        ic = HAZ_ICON.get(sid, ic)
        name = {"quest": "Oasis", "court": "Court of Learning"}.get(kind, sp["name"])
        out.append(f'<path d="{wedge(856, RING_OUT, t1, t2)}" fill="{col}"/>')
        g.append(text(0, 884, name, 13.2, 700, C["white"], extra=fit(name, 13.2, 104)))
        g.append(icon(ic, -32, 668, 64, col))
        g.append(text(0, 760, line, 12.5, 700, col, extra=fit(line, 12.5, 96)))
        if kind == "hazard":
            g.append(text(0, 777, "1-2 lose 2 · 5-6 gain 2", 12.5, 600, col, extra='textLength="98" lengthAdjust="spacingAndGlyphs"'))
    g.append("</g>")
    return "".join(out) + "".join(g)


def junction(th, name, lines, ic, col, light=False):
    """A junction of ring and spine. The fold (or the cut) runs down its middle, so the emblem
    sits whole on one side and every word on the other."""
    t1, t2 = th - AJ, th + AJ
    fg = C["ink"] if light else C["white"]
    o = (f'<path d="{wedge(RING_IN, RING_OUT, t1, t2)}" fill="{C["parch2"]}" stroke="{C["golddark"]}" stroke-width="1.4"/>'
         f'<path d="{wedge(852, RING_OUT, t1, t2)}" fill="{col}"/><g transform="rotate({th + 180:.3f})">')
    o += text(8, 884, name, 15, 700, fg, F_SERIF, "start", fit(name, 15, 86, 0.5))
    o += icon(ic, -80, 700, 66, C["golddark"] if light else col)
    for i, ln in enumerate(lines):
        o += text(8, 716 + i * 17, ln, 12.5, 700 if i == 0 else 600, C["ink"], F_SANS, "start", fit(ln, 12.5, 76, 0.54))
    return o + "</g>"


def spine_tile(sp, y0):
    """A spine space: 236 x 300, upright; y0 is its top. The fold runs down its middle, so the
    emblem keeps to the left half and the words to the right half; pawns stand in the lower part."""
    sid, kind = sp["id"], sp["kind"]
    x0, w = -118, 236
    top = f'M{x0} {y0 + 44} V{y0 + 16} a16 16 0 0 1 16 -16 H{x0 + w - 16} a16 16 0 0 1 16 16 V{y0 + 44} Z'
    out = [f'<rect x="{x0}" y="{y0}" width="{w}" height="300" rx="16" fill="{C["parch"]}" stroke="{C["golddark"]}" stroke-width="2"/>',
           f'<polygon points="{star(0, y0 + 228, 56, 43)}" fill="none" stroke="{C["golddark"]}" stroke-width="2" opacity="0.35"/>',
           f'<polygon points="{star(0, y0 + 228, 36, 14)}" fill="{C["golddark"]}" opacity="0.14"/>']

    def words(lines, col, y=y0 + 74):
        return "".join(text(10, y + i * 17, ln, 12.5, 700 if i == 0 else 600, col, F_SANS, "start") for i, ln in enumerate(lines))
    if kind == "honoured":
        ic = {"madinah": "greendome", "jerusalem": "rockdome"}[sid]
        lines = {"madinah": ["The City of", "the Prophet", "Never chartered.", "Stop here:", "draw a Quest."],
                 "jerusalem": ["Al-Aqsa", "Never chartered.", "Stop here:", "take a Truce", "token."]}[sid]
        out.append(f'<path d="{top}" fill="url(#gold)"/>' + text(10, y0 + 30, sp["name"], 19, 700, C["ink"], F_SERIF, "start"))
        out.append(f'<polygon points="{star(-62, y0 + 106, 50, 39)}" fill="{C["teal"]}"/><circle cx="-62" cy="{y0 + 106}" r="33" fill="{C["sand"]}"/>')
        out.append(icon(ic, -84, y0 + 84, 44, C["teal"]) + words(lines, C["ink"]))
    elif kind == "city":
        c = core["cities"][sid]
        col = C[REGION[c["region"]][0]]
        out.append(f'<path d="{top}" fill="{col}"/>' + text(10, y0 + 30, c["name"], 19, 700, C["white"], F_SERIF, "start")
                   + icon(shape_name(c["region"]), -72, y0 + 11, 22, C["white"]))
        out.append(spot_circle(-62, y0 + 100) + icon("stall", -77, y0 + 85, 30, C["golddark"], 'opacity="0.35"'))
        out.append(spot_square(38, y0 + 86) + price_badge(92, y0 + 88, c["price"], c["era"]))
        lm = c["landmark"].split(" ")
        out.append(words([" ".join(lm[:2]), " ".join(lm[2:])], col, y0 + 136))
    else:
        nm = sp["name"].split(" ")
        out.append(f'<path d="{top}" fill="{C["brick"]}"/>' + text(10, y0 + 30, nm[-1], 17, 700, C["white"], F_SERIF, "start")
                   + text(-10, y0 + 30, " ".join(nm[:-1]), 17, 700, C["white"], F_SERIF, "end"))
        out.append(icon("scroll", -92, y0 + 62, 60, C["brick"]) + words(["Oasis", "Draw a Quest,", "take 1 dinar."], C["brick"]))
    return "".join(out)


def card_slot(x, y, label, sub, col):
    return (f'<rect x="{x}" y="{y}" width="262" height="362" rx="14" fill="{C["parch"]}" fill-opacity="0.82" stroke="{col}" stroke-width="3" stroke-dasharray="10 7"/>'
            + text(x + 131, y + 172, label, 19, 700, col, F_SERIF) + text(x + 131, y + 196, sub, 12.5, 600, col))


def chevron(x, y, rot, col):
    return f'<path d="M-7 5 L0 -5 L7 5" transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f})" fill="none" stroke="{col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'


def build():
    world = json.load(open(os.path.join(REPO, "site/src/data/basemap-world.json")))
    land = "".join(f'<path d="{p["d"]}"/>' for p in world["paths"])
    k = 3.3
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}"><defs>{gold()}'
         f'{girih("gd", 62, C["gold"], 0.42, 1.5)}{girih("gl", 44, C["golddark"], 0.13, 1.0)}'
         f'<clipPath id="disc"><circle r="{DISC}"/></clipPath></defs>'
         f'<rect width="{S}" height="{S}" fill="{C["teal"]}"/><rect width="{S}" height="{S}" fill="url(#gd)"/>'
         f'<g transform="translate({CX} {CY})">']
    # the limb: Legacy track 0..99, clockwise from the bottom
    o.append(f'<circle r="{LIMB_OUT + 8}" fill="url(#gold)"/><circle r="{LIMB_OUT}" fill="{C["parch"]}"/>')
    for n in range(100):
        th = 180 + 1.8 + n * 3.6
        fill = C["teal"] if n % 10 == 0 else (C["sand"] if n % 5 == 0 else (C["parch"] if n % 2 else C["parch2"]))
        o.append(f'<path d="{wedge(LIMB_IN, LIMB_OUT, th - 1.8, th + 1.8)}" fill="{fill}" stroke="{C["golddark"]}" stroke-width="0.9"/>')
        o.append(f'<g transform="rotate({th + 180:.2f})">' + text(0, 942, n, 15 if n % 10 == 0 else 13.5, 700,
                                                               C["white"] if n % 10 == 0 else C["ink"]) + "</g>")
    o.append(f'<circle r="{LIMB_IN}" fill="{C["golddark"]}"/><circle r="{RING_OUT}" fill="{C["parch"]}"/>')
    # the ring road
    for side, sign in (("east", 1), ("west", -1)):
        for i, sp in enumerate(core["route"][side], 1):
            o.append(ring_space(sp, sign * (AJ + (i - 0.5) * U)))
    spine = core["route"]["spine"]
    o.append(junction(0, "Crossroads", ["Court of", "Learning", "Host a", "Luminary.", "Then go", "West or East."], "book", C["teal"]))
    o.append(junction(180, "Makkah", ["Never", "chartered.", "Pass or stop:", "take 3 dinars."], "cube", "url(#gold)", light=True))
    # the caravan trail with direction marks
    o.append(f'<circle r="822" fill="none" stroke="{C["golddark"]}" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity="0.8"/>')
    for i in range(0, 21):
        for sign in (1, -1):
            th = sign * (AJ + i * U)
            x, y = P(822, th)
            o.append(chevron(x, y, th + (90 if sign > 0 else -90), C["brick"]))
    # the inner disc: sea, land, lattice
    o.append(f'<circle r="{RING_IN}" fill="{C["golddark"]}"/><circle r="{DISC}" fill="#D9E4DD"/>'
             f'<g clip-path="url(#disc)"><g transform="translate({-611 * k:.1f} {-196 * k:.1f}) scale({k})" fill="{C["parch2"]}" stroke="{C["golddark"]}" stroke-width="0.35" stroke-opacity="0.8">{land}</g>'
             f'<rect x="-{DISC}" y="-{DISC}" width="{2 * DISC}" height="{2 * DISC}" fill="url(#gl)"/></g>')
    # the spine: Madinah, the Pilgrim Road, Jerusalem, Damascus (bottom to top)
    o.append(f'<line x1="0" y1="{DISC}" x2="0" y2="-{DISC}" stroke="{C["golddark"]}" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>')
    for i, sp in enumerate(spine[1:5]):
        y0 = 330 - i * 320
        o.append(spine_tile(sp, y0))
        o.append(chevron(0, y0 - 10, 0, C["brick"]))
    o.append(chevron(0, 640 - 4, 0, C["brick"]))
    # decks, era track, relief fund
    o.append(card_slot(-432, -377, "Chronicle", "the deck, face down", C["teal"]) + card_slot(-432, 15, "This Turn", "the card in play", C["teal"]))
    o.append(card_slot(170, -377, "Quests", "the deck, face down", C["brick"]) + card_slot(170, 15, "Quests", "discards", C["brick"]))
    o.append(text(-520, -238, "ERA", 15, 700, C["teal"], F_SERIF, extra='letter-spacing="2"'))
    for n in range(1, 7):
        y = -266 + n * 76
        o.append(f'<circle cx="-520" cy="{y}" r="31" fill="{C["parch"]}" stroke="{C["teal"]}" stroke-width="2.5"/>' + text(-520, y + 8, ROMAN[n], 21, 700, C["teal"], F_SERIF))
    o.append(f'<polygon points="{star(520, -120, 78, 62)}" fill="{C["emerald"]}"/><circle cx="520" cy="-120" r="52" fill="{C["parch"]}"/>'
             + icon("heart", 500, -148, 40, C["emerald"]) + text(520, -90, "Relief Fund", 12.5, 700, C["emerald"]))
    o.append(f'<polygon points="{star(520, 120, 60, 22)}" fill="{C["golddark"]}" opacity="0.75"/><circle cx="520" cy="120" r="10" fill="{C["parch"]}"/>'
             + text(520, 48, "N", 15, 700, C["golddark"], F_SERIF))
    o.append(text(-300, -420, "THE WEST ROAD", 15, 700, C["teal"], F_SERIF, extra='letter-spacing="3"')
             + text(300, -420, "THE EAST ROAD", 15, 700, C["teal"], F_SERIF, extra='letter-spacing="3"'))
    o.append("</g>")
    # the four corners (outside the astrolabe)
    o.append(text(52, 92, "CARAVAN", 40, 700, "url(#gold)", F_SERIF, "start", 'letter-spacing="2"')
             + text(52, 132, "OF EMPIRES", 29, 700, "url(#gold)", F_SERIF, "start", 'letter-spacing="2"')
             + text(54, 160, "Fourteen Centuries", 14, 600, C["sand"], F_SANS, "start"))
    o.append(logo(S - 52 - 104, 48, 104) + text(S - 104, 178, "islam.museum", 15, 700, C["sand"]))
    o.append(qr(URL_GAME, 50, S - 50 - 112, 112) + text(50, S - 176, "Rules, film and story", 12.5, 700, C["sand"], F_SANS, "start")
             + text(172, S - 62, "islam.museum", 12.5, 600, C["sand"], F_SANS, "start") + text(172, S - 46, "/caravan", 12.5, 600, C["sand"], F_SANS, "start"))
    o.append(f'<polygon points="{star(S - 104, S - 112, 50, 38)}" fill="url(#gold)"/>' + text(S - 104, S - 107, "14+", 17, 700, C["teal"], F_SERIF)
             + text(S - 104, S - 46, "Ages 14 and up", 12.5, 600, C["sand"]))
    o.append("</svg>")
    return "".join(o)


if __name__ == "__main__":
    svg = build()
    png = os.path.join(OUT, "print", "board", "board_001_face.png")
    with open(os.path.join(OUT, "src", "board_001_face.svg") if os.path.isdir(os.path.join(OUT, "src")) else os.devnull, "w", encoding="utf-8") as f:
        f.write(svg)
    render(page(svg, S, S, bg=C["teal"]), png, S, S, check=False)
    from PIL import Image
    Image.MAX_IMAGE_PIXELS = None
    im = Image.open(png)
    assert im.size == (6075, 6075), im.size
    im.convert("RGB").save(png, optimize=True)
    im.resize((1500, 1500), Image.LANCZOS).convert("RGB").save(os.path.join(OUT, "proof", "board_preview.jpg") if os.path.isdir(os.path.join(OUT, "proof")) else "/dev/null", quality=88)
    print("board built", im.size, round(os.path.getsize(png) / 1e6, 1), "MB")
