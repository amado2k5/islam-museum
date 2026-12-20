"""Build the rulebook from boardgame/rules/rulebook.html and the YAML data.

    python3 boardgame/build/manual.py

Writes, under the build folder:
  print/booklet/booklet_###.png   one 2475 x 3075 px page each (Jumbo Booklet, 8 x 10 in plus 1/8 in bleed)
  pdf/islam-o-polee-rules.pdf            the same pages, for the website
  pdf/islam-o-polee-rules-easy-read.pdf  larger type, wider spacing, one column, no italics

Body text is 11 pt or larger everywhere. The page count of the booklet must be a multiple of 4.
"""
import os, re, sys
import pymupdf
from art import (C, REGION, HOUSE, ROMAN, OUT, ROOT, URL_GAME, URL_VIDEO, URL_RULES, load, esc, icon_svg, shape_name, gold, girih,
                 logo, qr, font_css, chrome, render, page)
from art import wordmark, REPO
import parts

core, charters, misc = load("core"), load("charters"), load("misc")
ECO = core["economy"]
SITE = "islam.museum/en/"

GLOSSARY = [
    ("Makkah", "MAK-kah", "the city of the Kaaba, in western Arabia; also written Mecca"),
    ("Madinah", "ma-DEE-nah", "the city of the Prophet Muhammad; also written Medina"),
    ("Al-Aqsa", "al-AK-sa", "the mosque and sanctuary in Jerusalem"),
    ("Hijra", "HIJ-ra", "the emigration from Makkah to Madinah in 622, from which the Islamic calendar counts"),
    ("Sham", "shaam", "the lands of greater Syria"),
    ("Maghrib", "MAGH-rib", "“the West”: north-west Africa. The gh is like a French r"),
    ("Ifriqiya", "if-REE-kee-ya", "roughly today's Tunisia and eastern Algeria"),
    ("Al-Andalus", "al-AN-da-loos", "Muslim-ruled Spain and Portugal"),
    ("Sahel", "sa-HEL", "the “shore” of the Sahara, south of the desert"),
    ("Khurasan", "khoo-ra-SAHN", "north-east Iran and the lands beyond; kh as in Scottish “loch”"),
    ("Transoxiana", "tran-sok-see-AH-na", "the land beyond the river Oxus, around Bukhara and Samarkand"),
    ("Hind", "hind", "the Indian subcontinent"),
    ("dinar", "dee-NAR", "the gold coin of the early Islamic world"),
    ("suq", "sook", "a market"),
    ("khan, caravanserai", "khahn; ka-ra-VAN-se-rye", "an inn for travellers and their animals"),
    ("madrasa", "MAD-ra-sa", "a college"),
    ("bimaristan", "bee-MAH-ris-tahn", "a hospital"),
    ("waqf", "wakf", "a gift of property whose income pays for a public good for ever"),
    ("Qarawiyyin", "ka-ra-wee-YEEN", "the mosque and college of Fez"),
    ("Kairouan", "kair-WAHN", ""), ("Córdoba", "KOR-do-ba", ""), ("Isfahan", "is-fa-HAHN", ""),
    ("Nishapur", "nee-shah-POOR", ""), ("Samarkand", "sa-mar-KAND", ""), ("Timbuktu", "tim-buk-TOO", ""),
    ("Ibn", "IB-in", "“son of”; bint is “daughter of”"),
]

METHOD = """<p>Every fact in this box was written for the game and then read, card by card, against the records of islam.museum, which name their sources. Where a card said more than a record does, it was reworded to what the record states. The list, with the passage behind each fact, is kept in the game's open files.</p>
<p>Where a story rests on later reports, the card says so with words such as “is said to” or “tradition credits”. Dates before the modern period are often approximate and are marked “about” or “c.”. If you find a mistake, please tell us through the game's page: we correct the files and reprint.</p>
<p>The game's balance was tested by computer over tens of thousands of simulated games. Trading, Pacts and team play depend on the people at the table and were not simulated.</p>"""


def museum(mid):
    return f'<span class="adr">{esc(mid)}</span>' if mid else ""


def table_start():
    sb = ECO["seat_bonus"]
    rows = "".join(f'<tr><td>{n} players</td><td>{", ".join(str(ECO["start_coins"] + b) for b in sb[n])}</td>'
                   f'<td>{core["clock"]["standard"][n] // n}</td><td>{core["clock"]["standard"][n]}</td></tr>' for n in range(2, 7))
    return ('<table class="t"><thead><tr><th>Players</th><th>Starting dinars, in turn order</th><th>Rounds in an era</th><th>Chronicle cards per era</th></tr></thead>'
            f'<tbody>{rows}</tbody></table><p class="note">Later seats start with a little more because they act later. A round is one turn for every player.</p>')


def table_tiers():
    inc = [ECO["tier_legacy"][0]] + [ECO["tier_legacy"][i] - ECO["tier_legacy"][i - 1] for i in range(1, 5)]
    rows = "".join(f'<tr><td>{ROMAN[t["n"]]}</td><td>{esc(t["name"])}</td><td>{ECO["tier_cost"][i]} dinars</td><td>+{inc[i]}</td><td>Era {ROMAN[t["from_era"]]}</td></tr>'
                   for i, t in enumerate(core["tiers"]))
    return f'<table class="t"><thead><tr><th></th><th>Institution</th><th>Cost</th><th>Legacy</th><th>From</th></tr></thead><tbody>{rows}</tbody></table>'


def table_eras():
    rows = ""
    for e in core["eras"]:
        opens = [c["name"] for c in core["cities"].values() if c["era"] == e["n"]] + [h["name"] + " (harbour)" for h in core["harbours"].values() if h["era"] == e["n"]]
        tier = core["tiers"][e["n"] - 1]["name"] if e["n"] <= 5 else "—"
        rows += (f'<tr><td><b>{ROMAN[e["n"]]}</b><br>{esc(e["years"])}</td><td><b>{esc(e["name"])}</b><br>{esc(", ".join(opens)) or "No new cities."}</td>'
                 f'<td>{esc(tier)}</td><td><b>{esc(e["law_title"])}.</b> {esc(e["law"])}</td></tr>')
    return f'<table class="t eras"><thead><tr><th>Era</th><th>Name, and what opens</th><th>You may now build</th><th>Law of the era</th></tr></thead><tbody>{rows}</tbody></table>'


def houses():
    o = ""
    for hid, h in core["houses"].items():
        col, pawn, emb = HOUSE[hid]
        o += (f'<div class="house"><div class="hi">{icon_svg(emb, 44, C["teal"] if hid == "compass" else col)}</div><div><b>{esc(h["name"])}</b> · {esc(h["short"])} · {pawn.lower()} pawn<br>'
              f'{esc(h["power"])} {esc(h["start"])}</div></div>')
    return o


def gazetteer():
    o = ""
    spine = {s["id"]: s for s in core["route"]["spine"]}
    o += '<h3>The honoured cities</h3>'
    for cid, h in charters["honoured"].items():
        o += f'<p class="ent"><b>{esc(spine[cid]["name"])}</b> · {esc(spine[cid]["title"])}. {esc(h["fact"])} {museum(spine[cid].get("museum"))}</p>'
    for rid, r in core["regions"].items():
        col = C[REGION[rid][0]]
        o += f'<h3><span class="dot">{icon_svg(shape_name(rid), 15, col)}</span> {esc(r["name"])} <span class="seal">{esc(r["seal"])}</span></h3>'
        for cid, c in core["cities"].items():
            if c["region"] == rid:
                o += f'<p class="ent"><b>{esc(c["name"])}</b> · {esc(c["landmark"])}. {esc(charters["cities"][cid])} {museum(c.get("museum"))}</p>'
    o += '<h3>The harbours</h3>'
    for cid, h in core["harbours"].items():
        o += f'<p class="ent"><b>{esc(h["name"])}</b> · {esc(h["sea"])} · {esc(h["landmark"])}. {esc(charters["harbours"][cid])} {museum(h.get("museum"))}</p>'
    return o


def luminaries():
    return "".join(f'<p class="ent"><b>{esc(l["name"])}</b> · {esc(l["role"].lower())}, {esc(l["place"])}, {esc(l["lived"])}'
                   f'{" · student" if l.get("student") else ""}. {esc(l["fact"])} {museum(l.get("museum"))}</p>' for l in load("luminaries"))


def chronicle():
    o = ""
    cards = load("chronicle")
    for e in core["eras"]:
        o += f'<h3>Era {ROMAN[e["n"]]} · {esc(e["name"])} · {esc(e["years"])}</h3><p class="chron">'
        era = sorted((c for c in cards if c["era"] == e["n"]), key=lambda c: int(re.search(r"\d{3,4}", str(c["year"])).group()))   # "in the order of history"
        o += " · ".join(f'{esc(c["title"])} <span class="yr">({esc(c["year"])})</span>' for c in era) + ".</p>"
    return o


def glossary():
    return '<dl class="gloss">' + "".join(f'<dt>{esc(w)} <span class="say">{esc(s)}</span></dt><dd>{esc(d)}</dd>' if d else
                                          f'<dt>{esc(w)} <span class="say">{esc(s)}</span></dt><dd></dd>' for w, s, d in GLOSSARY) + "</dl>"


def fig_box():
    d = os.path.join(OUT, "print")
    cards = ["cards/chronicle_025_c301.png", "cards/charter_016_baghdad.png", "cards/luminary_001_l01.png", "cards/quest_001_q01.png"]
    chits = ["chits/chit_001_market_caravanserai_front.png", "chits/chit_002_library_hospital_front.png", "chits/chit_003_grand_complex_front.png",
             "chits/chit_004_dinar_1_front.png", "chits/chit_010_dinar_5_front.png", "chits/chit_011_dinar_10_front.png",
             "chits/chit_015_seal_andalus_front.png", "chits/chit_023_house_pen_front.png", "chits/chit_005_truce_front.png"]
    return ('<div class="figbox">' + "".join(f'<img class="fc" src="file://{d}/{c}">' for c in cards) + '</div><div class="figbox chits">'
            + "".join(f'<img class="{"sq" if ("dinar_5" in c or "house" in c) else "rd"}" src="file://{d}/{c}">' for c in chits) + "</div>")


def fig_setup():
    """The table laid out for play, with numbered callouts."""
    def card(x, y, w, h, fill, stroke=None):
        return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{fill}" stroke="{stroke or C["golddark"]}" stroke-width="1.5"/>'

    def tag(x, y, n):
        return (f'<circle cx="{x}" cy="{y}" r="13" fill="{C["burgundy"]}" stroke="{C["white"]}" stroke-width="2"/>'
                + parts.T(x, y + 6, str(n), 17, 700, C["white"]))
    o = [f'<svg class="setup" viewBox="0 0 661 312" role="img" aria-label="The table laid out for play"><defs>{gold()}</defs>',
         f'<rect x="0" y="6" width="300" height="300" rx="8" fill="{C["teal"]}"/>', parts.mini_board(150, 156, 138)]
    # on the board: Chronicle, Quests, Era track
    o += [card(84, 126, 30, 42, C["lapis"]), card(186, 126, 30, 42, C["brick"]), tag(99, 120, 1), tag(201, 120, 2)]
    o += [f'<circle cx="108" cy="204" r="7" fill="{C["teal"]}" stroke="{C["white"]}" stroke-width="2"/>', tag(88, 222, 3)]
    # beside the board: three Luminaries and their deck
    for i in range(3):
        o.append(card(330 + i * 50, 10, 42, 58, C["parch"]) + icon_svg_at(("pen", "astrolabe", "arch")[i], 339 + i * 50, 27, 24, C["violet"]))
    o += [card(486, 10, 42, 58, C["violet"]), tag(545, 39, 4)]
    # the bank
    o.append(f'<rect x="330" y="86" width="331" height="82" rx="8" fill="{C["parch2"]}" stroke="{C["gold"]}" stroke-width="1.5"/>')
    o += [card(342, 97, 42, 58, C["emerald"]), card(350, 101, 42, 58, C["turq"])]
    for i, col in enumerate((C["saffron"], C["brick"], C["lapis"], C["emerald"], C["violet"])):
        o.append(f'<circle cx="{420 + i * 26}" cy="112" r="11" fill="{col}"/>')
    for i in range(5):
        o.append(f'<circle cx="{420 + i * 26}" cy="142" r="11" fill="url(#gold)" stroke="{C["golddark"]}"/>')
    o += [f'<rect x="556" y="100" width="24" height="24" rx="3" fill="url(#gold)" stroke="{C["golddark"]}"/>', card(590, 97, 42, 58, C["rose"]), tag(646, 100, 5)]
    # one player's place
    o.append(f'<rect x="330" y="186" width="331" height="120" rx="8" fill="none" stroke="{C["teal"]}" stroke-width="1.5" stroke-dasharray="6 5"/>')
    o += [card(342, 198, 68, 96, C["lapis"]), icon_svg_at("pen", 358, 226, 36, C["white"])]
    o.append(f'<circle cx="436" cy="214" r="9" fill="{C["lapis"]}"/><path d="M424 250 L436 222 L448 250 Z" fill="{C["lapis"]}"/>')
    for i in range(4):
        o.append(f'<rect x="{424 + i * 20}" y="266" width="16" height="16" rx="2" fill="{C["lapis"]}"/>')
    for i in range(3):
        o.append(card(470 + i * 14, 198, 36, 50, C["brick"]))
    o += [card(556, 198, 36, 50, C["teal"])]
    for i in range(3):
        o.append(f'<circle cx="{528 + i * 24}" cy="276" r="10" fill="url(#gold)" stroke="{C["golddark"]}"/>')
    o += [tag(634, 244, 6), "</svg>"]
    legend = ["The Chronicle, Era I on top", "The Quests", "The Era marker on I, with Era card I beside the board",
              "Three Luminaries face up, and their deck", "The bank: Charters, chits, dinars, Seals, tokens and Relief cards",
              "Each player: a House card, a pawn beside Makkah, 14 markers with one on 0 of the Legacy track, dinars, 3 Quests and a Pact"]
    return "".join(o) + '<ol class="legend">' + "".join(f"<li>{esc(x)}</li>" for x in legend) + "</ol>"


def icon_svg_at(name, x, y, size, colour):
    from art import icon
    return icon(name, x, y, size, colour)


def fig_qr(dark=None, light="#FFFFFF", fg=None):
    o = '<div class="qrs">'
    for url, a in ((URL_GAME, "The game's page"), (URL_VIDEO, "How to play, on film"), (URL_RULES, "This rulebook")):
        o += (f'<div><svg width="96" height="96" viewBox="0 0 96 96">{qr(url, 0, 0, 96, dark, light)}</svg><b>{a}</b><br>{url.replace("https://", "")}</div>')
    return o + "</div>"


def cover():
    return (f'<svg width="825" height="1025" viewBox="0 0 825 1025"><defs>{gold()}{girih("gd", 62, C["gold"], 0.4, 1.5)}</defs>'
            f'<rect width="825" height="1025" fill="{C["teal"]}"/><rect width="825" height="1025" fill="url(#gd)"/>'
            + wordmark(412.5, 214, 86)
            + parts.T(412.5, 280, "THE RULES OF PLAY", 20, 700, C["sand"], parts.SANS, "middle", 'letter-spacing="6"')
            + parts.mini_board(412.5, 572, 232)
            + logo(412.5 - 46, 838, 92) + parts.T(412.5, 962, "islam.museum", 24, 700, C["goldlight"])
            + parts.T(412.5, 988, "2 to 6 players · 60 to 90 minutes · Ages 14+", 15.5, 600, C["sand"]) + "</svg>")


def back_cover():
    return (f'<svg width="825" height="1025" viewBox="0 0 825 1025"><defs>{gold()}{girih("gd2", 62, C["gold"], 0.4, 1.5)}</defs>'
            f'<rect width="825" height="1025" fill="{C["teal"]}"/><rect width="825" height="1025" fill="url(#gd2)"/>'
            + logo(412.5 - 80, 150, 160) + parts.T(412.5, 370, "islam.museum", 40, 700, "url(#gold)", parts.SERIF)
            + parts.T(412.5, 410, "An open, free museum of Islam", 19, 600, C["sand"])
            + "".join(qr(u, 150 + i * 200, 520, 130, None, "#FFFFFF") + parts.T(215 + i * 200, 678, a, 15.5, 700, C["goldlight"]) + parts.T(215 + i * 200, 700, u.replace("https://", ""), 12.5, 600, C["sand"])
                      for i, (u, a) in enumerate(((URL_GAME, "The game"), (URL_VIDEO, "The film"), (URL_RULES, "The rules"))))
            + parts.T(412.5, 800, "Income supports free education and helps keep islam.museum free.", 15.5, 600, C["sand"])
            + parts.T(412.5, 826, "Priced to support the museum, not for profit.", 15.5, 600, C["sand"])
            + parts.T(412.5, 900, "Game design: Ahmed Abdel Aal — islam.museum", 15.5, 700, C["goldlight"])
            + parts.T(412.5, 926, "Artwork created with AI assistance under the designer's direction.", 15.5, 600, C["sand"]) + "</svg>")


CSS_PRINT = f"""
@page{{size:8.25in 10.25in;margin:0.72in 0.68in 0.78in 0.68in;@bottom-center{{content:counter(page);font:600 11pt Inter;color:{C['teal']}}}}}
html{{-webkit-print-color-adjust:exact;print-color-adjust:exact;counter-reset:page 1}}
body{{margin:0;font:400 11pt/1.36 'Source Serif 4',serif;color:{C['ink']};overflow-wrap:break-word}}
section{{columns:2;column-gap:0.32in;break-before:page}}
section.first{{break-before:auto}}
section.flow{{break-before:auto;margin-top:15pt}}
svg.setup{{column-span:all;width:100%;height:auto;display:block;margin:8pt 0 4pt;break-inside:avoid}}
ol.legend{{column-span:all;columns:2;column-gap:0.32in;font:500 11pt/1.3 Inter;margin:2pt 0 8pt;padding-left:18pt}} ol.legend li{{break-inside:avoid}}
aside.wide{{column-span:all}}
h2{{font:700 19pt/1.1 'Source Serif 4',serif;color:{C['teal']};margin:0 0 7pt;padding-bottom:4pt;border-bottom:2.5pt solid {C['gold']};break-after:avoid;break-inside:avoid}}
*+h2{{margin-top:15pt}}
h3{{font:700 12.5pt/1.2 'Source Serif 4',serif;color:{C['burgundy']};margin:10pt 0 3pt;break-after:avoid}}
h4{{font:700 11pt/1.2 Inter;color:{C['teal']};margin:0 0 3pt;text-transform:uppercase;letter-spacing:.05em}}
p{{margin:0 0 6pt;orphans:2;widows:2}}
p.lead{{font-size:12.5pt;line-height:1.34}}
ul,ol{{margin:0 0 6pt;padding-left:15pt}} li{{margin-bottom:3pt}}
ul.cols2{{font-size:11pt}}
dl{{margin:0 0 6pt}} dt{{font-weight:700;color:{C['teal']};break-after:avoid}} dd{{margin:0 0 5pt 0}}
.tag{{font:700 11pt Inter;color:{C['brick']}}}
aside.box{{background:{C['parch2']};border-left:4pt solid {C['gold']};padding:7pt 9pt 3pt;margin:8pt 0;break-inside:avoid}}
table.t{{width:100%;border-collapse:collapse;font:500 11pt/1.25 Inter;margin:6pt 0 8pt;break-inside:avoid;column-span:all}}
table.t th{{background:{C['teal']};color:{C['white']};text-align:left;padding:4pt 6pt;font-weight:700}}
table.t td{{padding:4pt 6pt;border-bottom:1pt solid {C['sand']};vertical-align:top}}
table.eras{{break-inside:auto}} table.eras tr{{break-inside:avoid}}
.note{{font:500 11pt/1.3 Inter;color:#5a5044;column-span:all}}
.house{{display:flex;gap:8pt;margin:0 0 8pt;break-inside:avoid;font:500 11pt/1.3 Inter}} .house .hi{{flex:0 0 44px}}
section.ref p.ent{{font:400 11pt/1.3 'Source Serif 4',serif;margin-bottom:5pt;break-inside:avoid}}
.adr{{font:500 11pt Inter;color:#7a6e5e;overflow-wrap:anywhere}}
.dot svg{{display:inline-block;vertical-align:-2px}} .seal{{font:600 11pt Inter;color:#7a6e5e}}
.chron{{font:400 11pt/1.34 'Source Serif 4',serif}} .yr{{color:#7a6e5e}}
dl.gloss dt{{color:{C['ink']}}} .say{{font:600 11pt Inter;color:{C['brick']}}} dl.gloss dd{{margin-bottom:3pt}}
.figbox{{display:flex;gap:4pt;margin:4pt 0 6pt;break-inside:avoid}} .figbox img.fc{{width:23%;border-radius:5pt;box-shadow:0 1pt 3pt #0003;clip-path:inset(3.3% round 4pt)}}
.figbox.chits img{{width:8.6%;min-width:0}} .figbox.chits img.rd{{clip-path:circle(37.5%)}} .figbox.chits img.sq{{clip-path:inset(12.5% round 2pt)}}
img.board{{width:100%;margin:2pt 0 7pt;break-inside:avoid;border-radius:4pt}}
.qrs{{display:flex;gap:10pt;column-span:all;font:500 11pt/1.25 Inter;margin:8pt 0;break-inside:avoid}} .qrs div{{flex:1}} .qrs svg{{display:block;margin-bottom:3pt}}
.small{{font:500 11pt/1.3 Inter;color:#4a4136;column-span:all}}
"""

CSS_EASY = f"""
@page{{size:8.5in 11in;margin:0.9in;@bottom-center{{content:counter(page);font:600 12pt Inter}}}}
html{{background:#FBF3DC;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
body{{margin:0;font:500 13.5pt/1.62 Inter,sans-serif;color:#1d1a16;letter-spacing:.02em;word-spacing:.08em;text-align:left}}
section{{break-before:auto}}
h2{{font:700 21pt/1.2 Inter;color:{C['teal']};margin:22pt 0 8pt;break-after:avoid}}
h3{{font:700 15pt/1.25 Inter;color:{C['burgundy']};margin:14pt 0 4pt;break-after:avoid}}
h4{{font:700 13.5pt Inter;margin:0 0 4pt}}
p{{margin:0 0 10pt;max-width:34em}} li{{margin-bottom:6pt;max-width:33em}} dt{{font-weight:700}} dd{{margin:0 0 9pt}}
aside.box{{background:#F1E6C6;padding:10pt 12pt 4pt;margin:10pt 0;break-inside:avoid}}
table.t{{width:100%;border-collapse:collapse;margin:8pt 0 12pt;font-size:12.5pt}} table.t th{{background:{C['teal']};color:#fff;text-align:left;padding:6pt}}
table.t td{{padding:6pt;border-bottom:1pt solid #d8c9a3;vertical-align:top}}
.house{{display:flex;gap:10pt;margin:0 0 12pt;break-inside:avoid}} .house .hi{{flex:0 0 44px}}
.adr{{color:#5f5547;overflow-wrap:anywhere}} .say{{font-weight:700;color:{C['brick']}}} .yr{{color:#5f5547}}
.figbox{{display:none}} img.board{{width:70%;margin:6pt 0 12pt}}
h1{{font:700 26pt/1.15 Inter;color:{C['teal']};margin:0 0 4pt}} .sub{{font-weight:700;color:{C['burgundy']}}}
svg.setup{{width:100%;height:auto;display:block;margin:10pt 0 6pt}} ol.legend{{padding-left:22pt}}
.qrs{{display:flex;gap:14pt;margin:10pt 0;font-size:12pt}} .qrs div{{flex:1;min-width:0;overflow-wrap:anywhere}} .qrs svg{{display:block;margin-bottom:4pt}}
i,em{{font-style:normal}}
"""


def web_fragment():
    """The rulebook's words for the museum's page at /islam-o-polee/rules: same text and tables, no print pictures."""
    src = open(os.path.join(ROOT, "rules", "rulebook.html"), encoding="utf-8").read()
    src = re.sub(r"<!-- Islam-o-polee.*?-->", "", src, count=1, flags=re.S)
    fills = {"TABLE-START": table_start(), "TABLE-TIERS": table_tiers(), "TABLE-ERAS": table_eras(), "HOUSES": houses(), "GAZETTEER": gazetteer(),
             "LUMINARIES": luminaries(), "CHRONICLE": chronicle(), "GLOSSARY": glossary(), "METHOD": METHOD, "FIG-BOX": "",
             "FIG-BOARD": "", "FIG-QR": "", "FIG-SETUP": fig_setup()}
    for k, v in fills.items():
        src = src.replace(f"<!--{k}-->", v)
    src = re.sub(r"<img[^>]*file://[^>]*>", "", src)
    src = re.sub(r"<image[^>]*file://[^>]*?(/>|></image>)", "", src)
    assert "file://" not in src and "<!--" not in src, "the web copy still points at a local file or an unfilled mark"
    out = os.path.join(REPO, "site", "src", "data", "islam-o-polee-rules.en.html")
    with open(out, "w", encoding="utf-8") as f:
        f.write("<!-- Written by boardgame/build/manual.py from boardgame/rules/rulebook.html. Do not edit by hand. -->\n" + src.strip() + "\n")
    print("web rules:", out, len(src), "characters")


def build_html(css, easy=False):
    src = open(os.path.join(ROOT, "rules", "rulebook.html"), encoding="utf-8").read()
    src = re.sub(r"<!-- Islam-o-polee.*?-->", "", src, count=1, flags=re.S)
    board = os.path.join(OUT, "proof", "board_preview.jpg")
    fills = {"TABLE-START": table_start(), "TABLE-TIERS": table_tiers(), "TABLE-ERAS": table_eras(), "HOUSES": houses(), "GAZETTEER": gazetteer(),
             "LUMINARIES": luminaries(), "CHRONICLE": chronicle(), "GLOSSARY": glossary(), "METHOD": METHOD, "FIG-BOX": fig_box(),
             "FIG-BOARD": f'<img class="board" src="file://{board}" alt="The board">', "FIG-QR": fig_qr(), "FIG-SETUP": fig_setup()}
    for k, v in fills.items():
        assert f"<!--{k}-->" in src, k
        src = src.replace(f"<!--{k}-->", v)
    assert "<!--" not in src, re.findall(r"<!--.*?-->", src)[:3]
    src = src.replace("<section>", '<section class="first">', 1)
    title = "Islam-o-polee: the rules of play"
    head = ('<h1>Islam-o-polee</h1><p class="sub">The rules of play · easy-read edition · islam.museum</p>'
            '<p>This edition has the same words as the printed rulebook, in larger type, in one column and without pictures of the cards.</p>') if easy else ""
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title><style>{font_css()}{css}</style></head>'
            f'<body>{head}{src}</body></html>')


def pdf(html_path, pdf_path):
    chrome([f"--print-to-pdf={pdf_path}", "--no-pdf-header-footer", "file://" + html_path], timeout=300)
    return pymupdf.open(pdf_path)


def too_wide(html_path, width_px):
    """Lay the page out at the width of the text area and report anything that sticks out of it."""
    js = ("<script>document.fonts.ready.then(()=>{const W=document.documentElement.clientWidth;const o=[];"
          "document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();"
          "if(r.right>W+1&&r.width>0)o.push(e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,30))});"
          "document.body.setAttribute('data-wide',o.slice(0,8).join(' | ')||'none')})</script>")
    tmp = html_path.replace(".html", "_widthcheck.html")
    open(tmp, "w", encoding="utf-8").write(open(html_path, encoding="utf-8").read().replace("</body>", js + "</body>"))
    dom = chrome([f"--window-size={width_px},900", "--dump-dom", "file://" + tmp]).stdout
    os.remove(tmp)
    m = re.search(r'data-wide="([^"]*)"', dom)
    return m.group(1) if m else "check did not run"


def small_type(doc, floor):
    out = {}
    for pg in doc:
        for b in pg.get_text("dict")["blocks"]:
            if b["type"] == 0:
                for ln in b["lines"]:
                    for sp in ln["spans"]:
                        if sp["text"].strip() and sp["size"] < floor - 0.05:
                            out.setdefault(round(sp["size"], 1), (pg.number + 1, sp["text"][:40]))
    return out


def main():
    web_fragment()
    src_dir, pdf_dir, png_dir = os.path.join(OUT, "src"), os.path.join(OUT, "pdf"), os.path.join(OUT, "print", "booklet")
    for d in (src_dir, pdf_dir, png_dir):
        os.makedirs(d, exist_ok=True)
    for f in os.listdir(png_dir):
        if f.startswith("booklet_"):
            os.remove(os.path.join(png_dir, f))
    # the two covers: full-bleed pictures
    covers = {}
    for name, svg in (("front", cover()), ("back", back_cover())):
        png = os.path.join(src_dir, f"rulebook_cover_{name}.png")
        render(page(svg, 825, 1025, bg=C["teal"]), png, 825, 1025, check=False)
        covers[name] = png
    # the inside pages
    h = os.path.join(src_dir, "rulebook_print.html")
    open(h, "w", encoding="utf-8").write(build_html(CSS_PRINT))
    inner = pdf(h, os.path.join(src_dir, "rulebook_inside.pdf"))
    n = len(inner) + 2
    out = pymupdf.open()
    W, H = 8.25 * 72, 10.25 * 72
    paper = tuple(int(C["parch"][i:i + 2], 16) / 255 for i in (1, 3, 5))
    pg = out.new_page(width=W, height=H); pg.insert_image(pg.rect, filename=covers["front"])
    for i in range(len(inner)):
        pg = out.new_page(width=W, height=H)
        pg.draw_rect(pg.rect, color=None, fill=paper)
        pg.show_pdf_page(pg.rect, inner, i)
    pg = out.new_page(width=W, height=H); pg.insert_image(pg.rect, filename=covers["back"])
    for i, pg in enumerate(out, 1):
        pm = pg.get_pixmap(dpi=300, alpha=False)
        assert (pm.width, pm.height) == (2475, 3075), (pm.width, pm.height)
        pm.save(os.path.join(png_dir, f"booklet_{i:03d}.png"))
    for pg in out:                      # the copy for the website shows the page as it is after trimming: 8 x 10 in
        pg.set_cropbox(pymupdf.Rect(9, 9, W - 9, H - 9))
    out.set_metadata({"title": "Islam-o-polee: the rules of play", "author": "Ahmed Abdel Aal — islam.museum", "subject": "Board game rulebook"})
    out.save(os.path.join(pdf_dir, "islam-o-polee-rules.pdf"), garbage=3, deflate=True)
    words = sum(len(pg.get_text().split()) for pg in inner)
    small = small_type(inner, 11)
    wide = too_wide(h, int((8.25 - 1.36) * 96))
    ok = n % 4 == 0 and n <= 40 and wide == "none"
    print(f"booklet: {n} pages ({'ok' if ok else 'NOT a multiple of 4'}), {words} words inside, type under 11 pt: {small or 'none'}, wider than the page: {wide}")
    h2 = os.path.join(src_dir, "rulebook_easy_read.html")
    open(h2, "w", encoding="utf-8").write(build_html(CSS_EASY, easy=True))
    d2 = pdf(h2, os.path.join(pdf_dir, "islam-o-polee-rules-easy-read.pdf"))
    wide2, small2 = too_wide(h2, int((8.5 - 1.8) * 96)), small_type(d2, 12)
    print("easy-read pdf:", len(d2), "pages; type under 12 pt:", small2 or "none", "; wider than the page:", wide2)
    return 0 if ok and not small and not small2 and wide2 == "none" else 1


if __name__ == "__main__":
    sys.exit(main())
