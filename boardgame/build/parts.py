"""Build the box (Large Stout Box, top and bottom, 5925 x 5925 px each) and the punch-out pieces.

    python3 boardgame/build/parts.py            # box and chits
    python3 boardgame/build/parts.py box        # only the box
    python3 boardgame/build/parts.py chits      # only the chits

Box geometry is read off The Game Crafter's Large-Stout-Box templates (1422 pt = 5925 px):
lid face 800.5 pt square at 310.6 pt, sides 221 pt deep; base face 784 pt square at 319 pt.
Every side panel is turned so that its words read upright on the closed box.
Chits keep words and emblems well inside the cut; the colour runs to the edge of the file.
"""
import json, math, os, sys
from PIL import Image
from art import (C, REGION, HOUSE, TIER_ICON, ROMAN, OUT, REPO, URL_GAME, URL_VIDEO, URL_RULES, load, esc, pt, icon, shape_name,
                 girih, gold, star, logo, qr, page, render)

core = load("core")
ECO = core["economy"]
SERIF, SANS = "&apos;Source Serif 4&apos;,serif", "Inter,sans-serif"
K = 100 / 72  # template points to CSS px
CREDIT = "Ahmed Abdel Aal — islam.museum"
AI_LINE = "Artwork created with AI assistance under the designer's direction."
GIVING = "Income supports free education and helps keep islam.museum free."


def T(x, y, s, size, weight=600, fill=None, family=SANS, anchor="middle", extra=""):
    return (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-family="{family}" font-weight="{weight}" '
            f'font-size="{size}" fill="{fill or C["ink"]}" {extra}>{esc(s)}</text>')


def para(x, y, lines, size, lh, **kw):
    return "".join(T(x, y + i * lh, ln, size, **kw) for i, ln in enumerate(lines))


def wrap(s, n):
    out, line = [], ""
    for w in s.split():
        if len(line) + len(w) + 1 > n and line:
            out.append(line)
            line = w
        else:
            line = (line + " " + w).strip()
    return out + [line]


def mini_board(cx, cy, R):
    """The board in miniature: the astrolabe with its ring of regions and the map inside."""
    world = json.load(open(os.path.join(REPO, "site/src/data/basemap-world.json")))
    land = "".join(f'<path d="{p["d"]}"/>' for p in world["paths"])
    k = R * 0.66 * 3.3 / 640
    o = [f'<g transform="translate({cx} {cy})"><circle r="{R}" fill="url(#gold)"/><circle r="{R * 0.955}" fill="{C["parch"]}"/>']
    for n in range(100):
        a = math.radians(n * 3.6)
        r1, r2 = R * (0.925 if n % 5 else 0.905), R * 0.955
        o.append(f'<line x1="{r1 * math.sin(a):.1f}" y1="{-r1 * math.cos(a):.1f}" x2="{r2 * math.sin(a):.1f}" y2="{-r2 * math.cos(a):.1f}" stroke="{C["golddark"]}" stroke-width="{1.2 if n % 5 else 2.4}"/>')
    order = {"east": core["route"]["east"], "west": core["route"]["west"]}
    u = (180 - 14) / 20
    for side, sign in (("east", 1), ("west", -1)):
        for i, sp in enumerate(order[side]):
            t1, t2 = sign * (7 + i * u), sign * (7 + (i + 1) * u)
            col = C[REGION[core["cities"][sp["id"]]["region"]][0]] if sp["kind"] == "city" else {"harbour": C["turq"], "quest": C["brick"], "court": C["teal"]}.get(sp["kind"], C["ink"])
            p = []
            for r, t in ((R * 0.70, t1), (R * 0.89, t1), (R * 0.89, t2), (R * 0.70, t2)):
                a = math.radians(t)
                p.append(f"{r * math.sin(a):.1f} {-r * math.cos(a):.1f}")
            o.append(f'<path d="M{p[0]} L{p[1]} L{p[2]} L{p[3]} Z" fill="{col}" stroke="{C["parch"]}" stroke-width="2"/>')
    for t, col in ((0, C["teal"]), (180, "url(#gold)")):
        p = []
        for r, tt in ((R * 0.70, t - 7), (R * 0.89, t - 7), (R * 0.89, t + 7), (R * 0.70, t + 7)):
            a = math.radians(tt)
            p.append(f"{r * math.sin(a):.1f} {-r * math.cos(a):.1f}")
        o.append(f'<path d="M{p[0]} L{p[1]} L{p[2]} L{p[3]} Z" fill="{col}" stroke="{C["parch"]}" stroke-width="2"/>')
    o.append(f'<circle r="{R * 0.68}" fill="{C["golddark"]}"/><circle r="{R * 0.66}" fill="#D9E4DD"/><clipPath id="mb{int(R)}"><circle r="{R * 0.66}"/></clipPath>'
             f'<g clip-path="url(#mb{int(R)})"><g transform="translate({-611 * k:.1f} {-196 * k:.1f}) scale({k:.4f})" fill="{C["parch2"]}" stroke="{C["golddark"]}" stroke-width="0.5">{land}</g></g>')
    o.append(f'<line x1="0" y1="{-R * 0.66}" x2="0" y2="{R * 0.66}" stroke="{C["golddark"]}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>')
    for i in range(4):
        y = (-0.45 + i * 0.3) * R
        o.append(f'<polygon points="{star(0, y, R * 0.085, R * 0.062)}" fill="{C["teal"] if i in (1, 3) else C["burgundy"] if i == 0 else C["brick"]}" stroke="{C["parch"]}" stroke-width="2"/>')
    o.append(f'<polygon points="{star(0, 0, R * 0.2, R * 0.07)}" fill="{C["golddark"]}" opacity="0.0"/></g>')
    return "".join(o)


def skyline(x0, y, w, col):
    """A row of domes, arches and towers: buildings only, no figures."""
    o, x = [], x0
    seq = ["dome", "gate", "rockdome", "arch", "greendome", "gate", "dome", "arch", "rockdome", "gate", "dome"]
    step = w / len(seq)
    for i, ic in enumerate(seq):
        s = step * (1.25 if ic in ("dome", "greendome", "rockdome") else 0.95)
        o.append(icon(ic, x + (step - s) / 2, y - s, s, col))
        x += step
    return "".join(o) + f'<rect x="{x0}" y="{y - 2}" width="{w}" height="6" fill="{col}"/>'


def badges(cx, y, fg, bg):
    items = ["2 to 6 players", "60 to 90 minutes", "Ages 14+"]
    w, gap = 168, 14
    x = cx - (3 * w + 2 * gap) / 2
    return "".join(f'<rect x="{x + i * (w + gap)}" y="{y}" width="{w}" height="38" rx="19" fill="{bg}"/>' + T(x + i * (w + gap) + w / 2, y + 25, s, 16, 700, fg)
                   for i, s in enumerate(items))


def lid_badges(xr, cy, r=40, gap=12):
    """Players, minutes and ages as three round badges, the way a shop shelf expects to find them."""
    o = []
    for i, (cap, val) in enumerate((("AGES", "14+"), ("MINUTES", "60–90"), ("PLAYERS", "2–6"))):
        cx = xr - r - i * (2 * r + gap)
        o.append(f'<circle cx="{cx:.1f}" cy="{cy}" r="{r}" fill="{C["teal"]}" stroke="url(#gold)" stroke-width="3"/>'
                 + T(cx, cy - 13, cap, 10.5, 700, C["sand"], SANS, "middle", 'letter-spacing="1.2"')
                 + T(cx, cy + 15, val, 23 if len(val) < 5 else 20, 700, C["goldlight"], SERIF))
    return "".join(o)


def side_panel(kind, w=1111, h=307):
    """One lid side, drawn upright in a w x h frame."""
    if kind == "long":
        return (logo(40, h / 2 - 62, 124) + T(190, h / 2 - 8, "CARAVAN OF EMPIRES", 54, 700, "url(#gold)", SERIF, "start", 'letter-spacing="2"')
                + T(192, h / 2 + 36, "Fourteen Centuries · The Islam Museum Board Game", 21, 600, C["sand"], SANS, "start")
                + T(192, h / 2 + 72, "islam.museum", 21, 700, C["goldlight"], SANS, "start")
                + T(w - 40, h / 2 + 72, "2 to 6 players · 60 to 90 minutes · Ages 14+", 19, 600, C["sand"], SANS, "end"))
    return (T(w / 2, h / 2 - 20, "CARAVAN OF EMPIRES", 60, 700, "url(#gold)", SERIF, "middle", 'letter-spacing="3"')
            + T(w / 2, h / 2 + 28, "The Islam Museum Board Game", 24, 600, C["sand"])
            + logo(w / 2 - 250, h / 2 + 48, 64) + T(w / 2 - 172, h / 2 + 90, "islam.museum", 24, 700, C["goldlight"], SANS, "start")
            + T(w / 2 + 250, h / 2 + 90, "Ages 14+", 22, 700, C["sand"], SANS, "end"))


def defs():
    return f'<defs>{gold()}{girih("gd", 62, C["gold"], 0.4, 1.5)}<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{C["teal2"]}"/><stop offset="0.6" stop-color="{C["teal"]}"/><stop offset="1" stop-color="#3A8A93"/></linearGradient></defs>'


def box_top():
    S, f0, fw, d = 1975, 310.6 * K, 800.5 * K, 221.2 * K      # face origin, face width, side depth
    f1 = f0 + fw
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">{defs()}'
         f'<rect width="{S}" height="{S}" fill="{C["teal"]}"/><rect width="{S}" height="{S}" fill="url(#gd)"/>']
    # lid face
    o.append(f'<g transform="translate({f0:.1f} {f0:.1f})"><rect width="{fw:.1f}" height="{fw:.1f}" fill="url(#sky)"/><rect width="{fw:.1f}" height="{fw:.1f}" fill="url(#gd)"/>')
    c = fw / 2
    o.append(T(c, 150, "CARAVAN", 124, 700, "url(#gold)", SERIF, "middle", 'letter-spacing="10"'))
    o.append(T(c, 232, "OF EMPIRES", 70, 700, "url(#gold)", SERIF, "middle", 'letter-spacing="12"'))
    o.append(T(c, 280, "FOURTEEN CENTURIES IN ONE JOURNEY", 22, 700, C["sand"], SANS, "middle", 'letter-spacing="5"'))
    o.append(mini_board(c, 610, 290))
    o.append(skyline(60, 1010, fw - 120, C["teal2"]))
    o.append(f'<rect x="0" y="1010" width="{fw:.1f}" height="{fw - 1010:.1f}" fill="{C["teal2"]}"/>')
    o.append(logo(60, 1019, 84) + T(158, 1058, "islam.museum", 30, 700, C["goldlight"], SANS, "start")
             + T(158, 1086, "The Islam Museum Board Game", 17, 600, C["sand"], SANS, "start"))
    o.append(T(590, 1067, CREDIT, 17, 600, C["goldlight"], SANS, "middle") + lid_badges(fw - 64, 1061))
    o.append("</g>")
    # lid sides: south upright, north upside down, east and west turned to face outward
    o.append(f'<g transform="translate({f0:.1f} {f1:.1f})">{side_panel("long", fw, d)}</g>')
    o.append(f'<g transform="translate({f1:.1f} {f0:.1f}) rotate(180)">{side_panel("long", fw, d)}</g>')
    o.append(f'<g transform="translate({f1:.1f} {f1:.1f}) rotate(-90)">{side_panel("short", fw, d)}</g>')
    o.append(f'<g transform="translate({f0:.1f} {f0:.1f}) rotate(90)">{side_panel("short", fw, d)}</g>')
    return "".join(o) + "</svg>", S


def box_bottom():
    S, f0, fw, d = 1975, 318.96 * K, 784.08 * K, 221.04 * K
    f1 = f0 + fw
    board = os.path.join(OUT, "proof", "board_preview.jpg")
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{S}" height="{S}" viewBox="0 0 {S} {S}">{defs()}'
         f'<rect width="{S}" height="{S}" fill="{C["teal"]}"/><rect width="{S}" height="{S}" fill="url(#gd)"/>'
         f'<g transform="translate({f0:.1f} {f0:.1f})"><rect width="{fw:.1f}" height="{fw:.1f}" fill="{C["parch"]}"/>']
    m = 56
    o.append(f'<rect width="{fw:.1f}" height="150" fill="{C["teal"]}"/>' + T(m, 78, "CARAVAN OF EMPIRES", 50, 700, "url(#gold)", SERIF, "start", 'letter-spacing="3"')
             + T(m, 118, "Fourteen Centuries · The Islam Museum Board Game", 22, 600, C["sand"], SANS, "start") + logo(fw - m - 104, 22, 104))
    pitch = ("Lead a House of merchants, scholars, navigators, builders, astronomers or physicians along the roads between Córdoba, "
             "Timbuktu, Cairo, Baghdad, Samarkand and Delhi. Charter cities, raise markets, libraries and hospitals, host great minds, "
             "and answer the turns of history together. No one is knocked out, nobody goes bankrupt: when the sixth era closes, "
             "the richest Legacy wins.")
    o.append(para(m, 196, wrap(pitch, 54), 19, 26, weight=500, anchor="start"))
    o.append(f'<image href="file://{board}" x="{fw - m - 400}" y="178" width="400" height="400"/>')
    y = 440
    o.append(T(m, y, "A true fact on every card", 23, 700, C["teal"], SERIF, "start"))
    facts = ("Every city, event, quest and Luminary carries one short fact, each tied to a page of the open museum at "
             "islam.museum. Men and women, students and teachers, from fourteen centuries and three continents.")
    o.append(para(m, y + 30, wrap(facts, 56), 18, 25, weight=500, anchor="start"))
    y = 626
    o.append(T(m, y, "In the box", 23, 700, C["teal"], SERIF, "start"))
    inbox = ["1 folding board, 20 in", "216 cards in 12 kinds", "288 punch-out pieces: institutions,", "dinars, seals, markers and tokens",
             "6 wooden pawns and 2 dice", "1 illustrated rulebook"]
    o.append(para(m, y + 30, inbox, 18, 25, weight=500, anchor="start"))
    o.append(T(m + 370, y, "Ways to play", 23, 700, C["teal"], SERIF, "start"))
    ways = ["2 to 6 players, 60 to 90 minutes", "Sprint game, 35 to 55 minutes", "Grand Caliphate, a long evening", "Team Houses and Classroom play",
            "Solo against the Curator"]
    o.append(para(m + 370, y + 30, ways, 18, 25, weight=500, anchor="start"))
    # QR codes
    y = 812
    for i, (url, a, b) in enumerate([(URL_GAME, "The game's page", "islam.museum/caravan"), (URL_VIDEO, "How to play, on film", "islam.museum/caravan/video"),
                                     (URL_RULES, "The rulebook", "islam.museum/caravan/rules")]):
        x = m + i * 340
        o.append(qr(url, x, y, 124) + T(x + 138, y + 52, a, 17, 700, C["teal"], SANS, "start") + T(x + 138, y + 76, b, 13.5, 600, C["ink"], SANS, "start"))
    o.append(f'<rect x="0" y="952" width="{fw:.1f}" height="{fw - 952:.1f}" fill="{C["parch2"]}"/>')
    small = [GIVING + " Priced to support the museum, not for profit.", f"Game design: {CREDIT}. {AI_LINE}",
             "For ages 14 and up. WARNING: small parts. Not for children under 3 years.",
             "Made to order by The Game Crafter. © 2026 islam.museum. Rules and facts are free to share; see the rulebook."]
    o.append(para(m, 982, small, 14.5, 23, weight=600, anchor="start"))
    o.append(f'<polygon points="{star(fw - m - 44, 1018, 46, 35)}" fill="{C["teal"]}"/>' + T(fw - m - 44, 1025, "14+", 19, 700, C["goldlight"], SERIF))
    o.append("</g>")
    side = T(fw / 2, d / 2 + 14, "CARAVAN OF EMPIRES · islam.museum", 36, 700, "url(#gold)", SERIF, "middle", 'letter-spacing="3"')
    o.append(f'<g transform="translate({f0:.1f} {f0 - d:.1f})">{side}</g><g transform="translate({f1:.1f} {f1 + d:.1f}) rotate(180)">{side}</g>')
    o.append(f'<g transform="translate({f1 + d:.1f} {f0:.1f}) rotate(90)">{side}</g><g transform="translate({f0 - d:.1f} {f1:.1f}) rotate(-90)">{side}</g>')
    return "".join(o) + "</svg>", S


# ---------------------------------------------------------------- chits
# Safe zones, read from The Game Crafter's proofing overlays on 19 December 2026 (file px, measured from the centre to the
# inside edge of the dashed line): a punch-out can drift up to 1/8 inch, so nothing that matters may sit outside them.
CHIT_SAFE = {"MediumCircleChit": ("circle", 73), "MediumSquareChit": ("square", 73),
             "LargeCircleChit": ("circle", 111), "SmallSquareChit": ("square", 36)}
BARE = False   # True draws the background alone, so the artwork can be measured against the safe zone


def chit(size, shape, bg, inner, ring=None, k=1.0):
    """size in CSS px (the file is 3x). The cut is a centred circle or square 3/4 of the file wide.
    k shrinks the artwork about the centre so that it stays inside the safe zone."""
    c = size / 2
    art = "" if BARE else f'<g transform="translate({c} {c}) scale({k}) translate({-c} {-c})">{inner}</g>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}"><defs>{gold()}</defs>'
            f'<rect width="{size}" height="{size}" fill="{bg}"/>{art}</svg>')


def chit_list():
    L = []   # (file stem, product, size css, quantity, front svg, back svg)
    tl = ECO["tier_legacy"]
    MC = 0.86   # medium circles: the safe circle is only half an inch wide

    def tier(n):
        col = [C["amber"], C["brick"], C["lapis"], C["emerald"], C["violet"]][n - 1]
        inner = (icon(TIER_ICON[n - 1], 34, 21, 32, C["white"]) + T(44, 68, ROMAN[n], 12.5, 700, C["white"], SERIF, "end")
                 + icon("star", 46, 57, 13, C["goldlight"]) + T(61, 68, tl[n - 1], 12.5, 700, C["white"], SANS, "start"))
        return chit(100, "circle", col, inner, C["goldlight"], MC)
    L.append(("chit_001_market_caravanserai", "MediumCircleChit", 100, 20, tier(1), tier(2)))
    L.append(("chit_002_library_hospital", "MediumCircleChit", 100, 25, tier(3), tier(4)))
    L.append(("chit_003_grand_complex", "MediumCircleChit", 100, 30, tier(5), tier(5)))
    d1 = chit(100, "circle", "url(#gold)", icon("coin", 22, 22, 56, C["golddark"]) + f'<circle cx="50" cy="50" r="13" fill="{C["parch"]}"/>' + T(50, 55.5, "1", 16, 700, C["ink"], SERIF), None, MC)
    L.append(("chit_004_dinar_1", "MediumCircleChit", 100, 45, d1, d1))
    tr = chit(100, "circle", C["parch"], icon("olive", 33, 22, 34, C["emerald"]) + T(50, 68, "Truce", 12.5, 700, C["emerald"]), C["emerald"], MC)
    L.append(("chit_005_truce", "MediumCircleChit", 100, 12, tr, tr))
    stn = chit(100, "circle", C["ink"], icon("column", 35, 23, 30, C["sand"]) + T(50, 67, "Stricken", 12.5, 700, C["sand"], SANS, "middle", 'textLength="46" lengthAdjust="spacingAndGlyphs"'), C["sand"], MC)
    L.append(("chit_006_stricken", "MediumCircleChit", 100, 10, stn, stn))
    p1 = chit(100, "circle", C["teal"], T(50, 53, "+100", 20, 700, C["goldlight"], SERIF) + T(50, 68, "Legacy", 12.5, 700, C["sand"]), C["goldlight"], MC)
    p2 = chit(100, "circle", C["burgundy"], T(50, 53, "+200", 20, 700, C["goldlight"], SERIF) + T(50, 68, "Legacy", 12.5, 700, C["sand"]), C["goldlight"], MC)
    L.append(("chit_007_legacy_100_200", "MediumCircleChit", 100, 6, p1, p2))
    ld = chit(100, "circle", C["brick"], icon("star", 39, 23, 22, C["goldlight"]) + T(50, 59, "Caravan", 12.5, 700, C["white"]) + T(50, 72, "Leader", 12.5, 700, C["white"], SANS, "middle", 'textLength="36" lengthAdjust="spacingAndGlyphs"'), C["goldlight"], MC)
    L.append(("chit_008_caravan_leader", "MediumCircleChit", 100, 1, ld, ld))
    er = chit(100, "circle", C["teal"], icon("hourglass", 35, 23, 30, C["goldlight"]) + T(50, 68, "Era", 12.5, 700, C["white"]), C["goldlight"], MC)
    L.append(("chit_009_era_marker", "MediumCircleChit", 100, 1, er, er))
    d5 = chit(100, "square", "url(#gold)", f'<polygon points="{star(50, 50, 30, 23)}" fill="{C["golddark"]}"/><circle cx="50" cy="50" r="14" fill="{C["parch"]}"/>' + T(50, 56, "5", 18, 700, C["ink"], SERIF), C["golddark"], 0.8)
    L.append(("chit_010_dinar_5", "MediumSquareChit", 100, 30, d5, d5))
    d10 = chit(125, "circle", "url(#gold)", f'<polygon points="{star(62.5, 62.5, 40, 31)}" fill="{C["golddark"]}"/><circle cx="62.5" cy="62.5" r="20" fill="{C["parch"]}"/>'
               + T(62.5, 70, "10", 21, 700, C["ink"], SERIF), C["golddark"], 0.92)
    L.append(("chit_011_dinar_10", "LargeCircleChit", 125, 14, d10, d10))
    for i, (rid, r) in enumerate(core["regions"].items()):
        col = C[REGION[rid][0]]
        short = r["seal"].replace("Seal of ", "").replace("the ", "")
        s = chit(125, "circle", col, icon(shape_name(rid), 47.5, 27, 30, C["white"]) + T(62.5, 75, short, 13.5, 700, C["white"])
                 + T(62.5, 90, "SEAL", 12.5, 700, C["goldlight"], SANS, "middle", 'letter-spacing="2"'), C["goldlight"], 0.94)
        L.append((f"chit_{12 + i:03d}_seal_{rid}", "LargeCircleChit", 125, 1, s, s))
    for i, (hid, (col, pawn, emb)) in enumerate(HOUSE.items()):
        fg = C["teal"] if hid == "compass" else (C["ink"] if hid == "caravan" else C["white"])
        m = chit(75, "square", col, icon(emb, 22.5, 22.5, 30, fg), fg, 0.82)
        L.append((f"chit_{22 + i:03d}_house_{hid}", "SmallSquareChit", 75, 14, m, m))
    return L


def chit_sheet(L, name):
    """One page, every image in a 130 px cell; returns the picture and the cells."""
    cells = []
    for stem, prod, size, qty, f, b in L:
        cells += [(stem + "_front", size, f, prod), (stem + "_back", size, b, prod)]
    cols, cell = 10, 130
    rows = math.ceil(len(cells) / cols)
    body = "".join(f'<div style="position:absolute;left:{(i % cols) * cell}px;top:{(i // cols) * cell}px">{c[2]}</div>' for i, c in enumerate(cells))
    sheet = os.path.join(OUT, "src", name)
    render(page(body, cols * cell, rows * cell), sheet, cols * cell, rows * cell, check=False)
    return Image.open(sheet).convert("RGB"), cells, cols, cell


def build_chits():
    global BARE
    import numpy as np
    d = os.path.join(OUT, "print", "chits")
    os.makedirs(d, exist_ok=True)
    L = chit_list()
    im, cells, cols, cell = chit_sheet(L, "chits_sheet.png")
    BARE = True
    bare, _, _, _ = chit_sheet(chit_list(), "chits_sheet_bare.png")
    BARE = False
    outside = []
    for i, (name, size, _, prod) in enumerate(cells):
        x, y = (i % cols) * cell * 3, (i // cols) * cell * 3
        box = (x, y, x + size * 3, y + size * 3)
        tile = im.crop(box)
        tile.save(os.path.join(d, name + ".png"), optimize=True)
        # the artwork is whatever differs from the background alone; it must stay inside the safe zone
        diff = np.abs(np.asarray(tile).astype(int) - np.asarray(bare.crop(box)).astype(int)).sum(axis=2) > 40
        ys, xs = np.nonzero(diff)
        c = (size * 3 - 1) / 2
        shape, safe = CHIT_SAFE[prod]
        reach = float(np.sqrt((xs - c) ** 2 + (ys - c) ** 2).max()) if shape == "circle" else float(max(np.abs(xs - c).max(), np.abs(ys - c).max()))
        if reach > safe:
            outside.append(f"{name}: artwork reaches {reach:.1f} px from the centre, the safe zone ends at {safe}")
    with open(os.path.join(d, "chits.csv"), "w", encoding="utf-8") as f:
        f.write("file_front,file_back,product,quantity\n")
        for stem, prod, size, qty, _, _ in L:
            f.write(f"{stem}_front.png,{stem}_back.png,{prod},{qty}\n")
    tot = {}
    for _, prod, _, qty, _, _ in L:
        tot[prod] = tot.get(prod, 0) + qty
    print("chits built:", len(L), "designs,", sum(tot.values()), "pieces", tot)
    print("artwork outside the safe zone:", "none" if not outside else "")
    for o in outside:
        print("  " + o)
    if outside:
        sys.exit(1)


def build_box():
    for name, (svg, S) in (("box_001_top", box_top()), ("box_002_bottom", box_bottom())):
        png = os.path.join(OUT, "print", "box", name + ".png")
        with open(os.path.join(OUT, "src", name + ".svg"), "w", encoding="utf-8") as f:
            f.write(svg)
        render(page(svg, S, S, bg=C["teal"]), png, S, S, check=False)
        Image.MAX_IMAGE_PIXELS = None
        im = Image.open(png).convert("RGB")
        assert im.size == (5925, 5925), im.size
        im.save(png, optimize=True)
        im.resize((1400, 1400), Image.LANCZOS).save(os.path.join(OUT, "proof", name + "_preview.jpg"), quality=88)
        print(name, im.size, round(os.path.getsize(png) / 1e6, 1), "MB")


if __name__ == "__main__":
    what = sys.argv[1:] or ["box", "chits"]
    if "chits" in what:
        build_chits()
    if "box" in what:
        build_box()
