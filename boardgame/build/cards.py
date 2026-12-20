"""Build the 216 poker cards (825 x 1125 px each, 300 dpi, RGB PNG) from the YAML data.

    python3 boardgame/build/cards.py            # all cards and backs
    python3 boardgame/build/cards.py c101 l05   # only the sheets holding these cards

Fronts are laid out eighteen to a page, rendered once, and cut apart, so every file is exactly the
size of The Game Crafter's poker-card template: 1/8 in bleed on every side, text kept inside the
safe zone a further 1/8 in in. Card backs carry one large centred emblem and no border, so a small
shift at the cutter does not show.
"""
import os, sys
from PIL import Image
from art import (C, REGION, HOUSE, WING, WING_NAME, KIND_ICON, TIER_ICON, ROMAN, OUT, load, esc, pt, icon, icon_svg,
                 shape_name, girih, gold, star, page, render)

W, H, BLEED, SAFE = 275, 375, 12.5, 25
ERA_COL = ["", "emerald", "burgundy", "lapis", "brick", "violet", "teal"]
core, charters, misc = load("core"), load("charters"), load("misc")
ECO = core["economy"]

CSS = f"""
.sheet{{display:grid;grid-template-columns:repeat(6,{W}px);grid-auto-rows:{H}px}}
.card{{position:relative;width:{W}px;height:{H}px;overflow:hidden;background:{C['parch']}}}
.card svg.bgp{{position:absolute;left:0;top:0}}
.band{{position:absolute;left:0;top:0;width:{W}px;height:104px;background:var(--c)}}
.band.light{{color:{C['ink']}}}
.safe{{position:absolute;left:{SAFE}px;top:{SAFE}px;width:{W - 2 * SAFE}px;height:{H - 2 * SAFE}px;display:flex;flex-direction:column;overflow:hidden}}
.safe>*{{flex-shrink:0}}
.head{{height:79px;color:{C['white']};position:relative;overflow:hidden}}
.head.light{{color:{C['ink']}}}
.kick{{font:600 {pt(9)}px/1.15 Inter;letter-spacing:.05em;text-transform:uppercase;opacity:.95;padding-right:40px}}
.title{{font:700 {pt(12.6)}px/1.08 'Source Serif 4',serif;margin-top:3px;padding-right:38px}}
.title.long{{font-size:{pt(11.2)}px}}
.sub{{font:500 {pt(9)}px/1.15 Inter;margin-top:2px;padding-right:38px}}
.hicon{{position:absolute;right:0;top:2px;width:36px;height:36px}}
.body{{font:500 {pt(9.4)}px/1.3 Inter;margin-top:8px}}
.body p{{margin:0 0 5px}}
.body b{{font-weight:700}}
.lines{{font:500 {pt(9)}px/1.24 Inter;margin-top:7px}}
.lines p{{margin:0 0 4.5px}}
.card.ref .band{{height:80px}}
.card.ref .head{{height:55px}}
.card.ref .lines{{line-height:1.2}}
.card.ref .lines p{{margin:0 0 3.5px}}
.row{{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}}
.chip{{display:flex;align-items:center;gap:4px;font:700 {pt(9.4)}px/1 Inter;background:{C['parch2']};border-radius:11px;padding:4px 8px 4px 5px}}
.chip svg{{width:15px;height:15px}}
.spacer{{flex:1 1 0;min-height:4px;flex-shrink:1 !important}}
.fact{{font:400 {pt(9)}px/1.27 'Source Serif 4',serif;background:{C['parch2']};border-radius:6px;padding:6px 8px 7px;position:relative}}
.fact:before{{content:'';position:absolute;left:0;top:6px;bottom:6px;width:3px;border-radius:2px;background:var(--c)}}
.foot{{display:flex;justify-content:space-between;font:600 {pt(9)}px/1 Inter;color:#6f6455;margin-top:6px;letter-spacing:.03em}}
.banner{{display:inline-block;background:{C['gold']};color:{C['ink']};font:700 {pt(9)}px/1 Inter;letter-spacing:.06em;padding:3px 7px;border-radius:3px;margin-top:6px;align-self:flex-start}}
.big{{font:700 64px/1 'Source Serif 4',serif;color:var(--c);text-align:center;margin-top:6px}}
.law{{font:700 {pt(10.5)}px/1.2 'Source Serif 4',serif;margin:8px 0 3px;color:var(--c)}}
.emb{{display:flex;justify-content:center;margin:10px 0 2px}}
.back{{position:relative;width:{W}px;height:{H}px;overflow:hidden}}
"""


def bg(mark=None):
    wm = icon(mark, W / 2 - 70, 150, 140, C["golddark"], 'opacity="0.09"') if mark else ""
    return (f'<svg class="bgp" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{girih("g", 30, C["golddark"], 0.16, 0.8)}</defs>'
            f'<rect width="{W}" height="{H}" fill="url(#g)"/>{wm}</svg>')


def chip(ic, text, colour=None):
    return f'<span class="chip">{icon_svg(ic, 15, colour or C["golddark"])}{esc(text)}</span>'


def card(cid, colour, kick, title, parts, hicon=None, sub=None, foot=None, light=False, ref=False):
    lt = " light" if light else ""
    tl = " long" if len(title) > 19 else ""
    hi = f'<div class="hicon">{icon_svg(hicon, 36, C["ink"] if light else C["goldlight"])}</div>' if hicon else ""
    sb = f'<div class="sub">{esc(sub)}</div>' if sub else ""
    ft = foot or ("Caravan of Empires", cid.upper())
    if ref:
        return (f'<div class="card ref" style="--c:{colour}">{bg(hicon)}<div class="band"></div>'
                f'<div class="safe" data-fit data-id="{cid}"><div class="head" data-fit data-id="{cid}-head">{hi}'
                f'<div class="kick">{esc(kick)}</div><div class="title{tl}">{esc(title)}</div></div>{"".join(parts)}</div></div>')
    return (f'<div class="card" style="--c:{colour}">{bg(hicon)}<div class="band{lt}"></div>'
            f'<div class="safe" data-fit data-id="{cid}"><div class="head{lt}" data-fit data-id="{cid}-head">{hi}'
            f'<div class="kick">{esc(kick)}</div><div class="title{tl}">{esc(title)}</div>{sb}</div>'
            f'{"".join(parts)}<div class="foot"><span>{esc(ft[0])}</span><span>{esc(ft[1])}</span></div></div></div>')


def fact(t):
    return f'<div class="spacer"></div><div class="fact">{esc(t)}</div>'


def body(*ps, cls="body"):
    return f'<div class="{cls}">' + "".join(f"<p>{p}</p>" for p in ps) + "</div>"


def plural(n, w):
    return f"{n} {w}" + ("" if n == 1 else "s")


def all_cards():
    out = []  # (file stem, back key, html)
    eras = {e["n"]: e for e in core["eras"]}
    # Chronicle
    for i, c in enumerate(load("chronicle"), 1):
        col = C[ERA_COL[c["era"]]]
        html = card(c["id"], col, f'Era {ROMAN[c["era"]]} · {c["year"]}', c["title"],
                    [body(esc(c["text"])), fact(c["fact"])], KIND_ICON.get(c["kind"]), foot=(f'Chronicle · {c["kind"]}', c["id"].upper()))
        out.append((f'chronicle_{i:03d}_{c["id"]}', f'chronicle_{c["era"]}', html))
    # Quests
    for i, q in enumerate(load("quests"), 1):
        ic, col = WING[q["wing"]]
        chips = [chip("star", f'+{q["legacy"]} Legacy')] if q.get("legacy") else []
        if q.get("dinars"):
            chips.append(chip("coin", "+" + plural(q["dinars"], "dinar")))
        html = card(q["id"], C[col], f'Quest · {WING_NAME[q["wing"]]}', q["title"],
                    [body(esc(q["text"])), f'<div class="row">{"".join(chips)}</div>', fact(q["fact"])], ic,
                    foot=(f'Wing: {WING_NAME[q["wing"]]}', q["id"].upper()))
        out.append((f'quest_{i:03d}_{q["id"]}', "quest", html))
    # Luminaries
    for i, l in enumerate(load("luminaries"), 1):
        chips = chip("coin", "Stipend " + str(l["stipend"])) + chip("star", f'+{l["legacy"]} Legacy')
        ban = '<div class="banner">STUDENT</div>' if l.get("student") else ""
        html = card(l["id"], C["teal"], f'{l["role"]} · {l["place"]}', l["name"],
                    [f'<div class="row">{chips}</div>', ban, body(esc(l["text"])), fact(l["fact"])], l["emblem"], sub=l["lived"],
                    foot=("Luminary", l["id"].upper()))
        out.append((f'luminary_{i:03d}_{l["id"]}', "luminary", html))
    # Charters: cities, harbours, honoured cities
    build = "Build: " + " · ".join(f'{t["name"]} {ECO["tier_cost"][t["n"] - 1]}' for t in core["tiers"])
    n = 0
    for cid, c in core["cities"].items():
        n += 1
        reg = core["regions"][c["region"]]
        chips = chip("coin", f'Charter {c["price"]}') + (chip("star", f'+{c["charter_legacy"]} Legacy') if c["charter_legacy"] else "")

        html = card(cid, C[REGION[c["region"]][0]], f'{reg["name"]} · Era {ROMAN[c["era"]]}', c["name"],
                    [f'<div class="row">{chips}</div>', body(f'<b>Landmark:</b> {esc(c["landmark"])}.', f'<b>{esc(reg["seal"])}:</b> two cities of this region score 3 Legacy at the end, all three score 5.', cls="lines"),
                     fact(charters["cities"][cid])], shape_name(c["region"]), foot=("Charter", f"CITY {n:02d}"))
        out.append((f'charter_{n:03d}_{cid}', "charter", html))
    for cid, h in core["harbours"].items():
        n += 1
        chips = chip("coin", f'Charter {ECO["harbour_price"]}') + chip("star", f'+{ECO["harbour_legacy"]} Legacy')
        html = card(cid, C["turq"], f'Harbour · Era {ROMAN[h["era"]]}', h["name"],
                    [f'<div class="row">{chips}</div>',
                     body(f'<b>{esc(h["sea"])}.</b> Never built upon. Pays you 1 dinar at every Dawn. A guest gives you 1 dinar; the bank adds 1 for each harbour you hold. '
                          f'From here you may sail on for {plural(ECO["sail_cost"], "dinar")}.', cls="lines"),
                     fact(charters["harbours"][cid])], "anchor", foot=("Charter", f"HARBOUR {n - 27}"))
        out.append((f'charter_{n:03d}_{cid}', "charter", html))
    hic = {"makkah": "cube", "madinah": "greendome", "jerusalem": "rockdome"}
    names = {s["id"]: s for s in core["route"]["spine"]}
    for cid, h in charters["honoured"].items():
        n += 1
        html = card(cid, C["gold"], "Honoured city", names[cid]["name"], [body(esc(h["rule"])), fact(h["fact"])], hic[cid],
                    sub=names[cid]["title"], foot=("Honoured city", "NEVER CHARTERED"), light=True)
        out.append((f'charter_{n:03d}_{cid}', "charter", html))
    # Relief, Pacts
    for i, r in enumerate(misc["relief"]["cards"], 1):
        html = card(r["id"], C["emerald"], "Relief · 1 Legacy", r["title"], [body(esc(misc["relief"]["rule"])), fact(r["fact"])], "heart",
                    foot=("Relief", r["id"].upper()))
        out.append((f'relief_{i:03d}_{r["id"]}', "relief", html))
    for i, r in enumerate(misc["pacts"]["cards"], 1):
        html = card(r["id"], C["lapis"], "Pact", r["title"], [f'<div class="lines"><p>{esc(misc["pacts"]["rule"])}</p></div>', fact(r["fact"])], "rings",
                    foot=("Pact", r["id"].upper()))
        out.append((f'pact_{i:03d}_{r["id"]}', "pact", html))
    # Curator (solo)
    for i, k in enumerate(misc["curator"]["cards"], 1):
        regs = [core["regions"][r]["name"] for r in k["regions"]]
        g = f' Then the Curator scores {k["gather"]} Legacy.' if k["gather"] and k["act"] != "gather" else ""
        if k["act"] == "charter":
            t = [f'The Curator charters, without paying, the first open city with no patron in <b>{esc(regs[0])}</b>, then <b>{esc(regs[1])}</b>, then <b>{esc(regs[2])}</b>, in board order.',
                 "It scores that city's charter Legacy. If there is none, the Curator builds instead: one institution in its city that has the fewest." + g]
        elif k["act"] == "build":
            t = ["The Curator builds, without paying, one institution in its city that has the fewest, if this era allows it, and scores its Legacy." + g]
        elif k["act"] == "gather":
            t = [f'The Curator scores {k["gather"]} Legacy.']
        else:
            t = ["Nothing happens. Enjoy the quiet."]
        html = card(k["id"], C["teal2"], "Solo · the Curator", k["title"], [body(*t), '<div class="spacer"></div>'], "key", foot=("Curator", k["id"].upper()))
        out.append((f'curator_{i:03d}_{k["id"]}', "curator", html))
    # Reference and game modes
    for i, r in enumerate(misc["reference"] + misc["modes"], 1):
        ls = "".join(f"<p>{esc(x)}</p>" for x in r["lines"])
        html = card(r["id"], C["teal"], "Reference" if r["id"].startswith("f") else "Ways to play", r["title"],
                    [f'<div class="lines">{ls}</div>'], "book", ref=True)
        out.append((f'reference_{i:03d}_{r["id"]}', "reference", html))
    # Era cards
    for e in core["eras"]:
        opens = [c["name"] for c in core["cities"].values() if c["era"] == e["n"]] + [h["name"] for h in core["harbours"].values() if h["era"] == e["n"]]
        tier = core["tiers"][e["unlock_tier"] - 1]["name"] if e.get("unlock_tier") else None
        parts = [f'<div class="law">{esc(e["law_title"])}</div>', body(esc(e["law"]))]
        if opens:
            parts.append(body("<b>Now open:</b> " + esc(", ".join(opens)) + "."))
        if tier and e["unlock_tier"] <= 5 and (e["n"] == 1 or core["eras"][e["n"] - 2].get("unlock_tier") != e["unlock_tier"]):
            parts.append(body(f"<b>You may now build:</b> {esc(tier)}."))
        parts.append('<div class="spacer"></div>')
        html = card(f'e{e["n"]}', C[ERA_COL[e["n"]]], f'Era {ROMAN[e["n"]]} · {e["years"]}', e["name"], parts, "hourglass", foot=("Era card", f'ERA {ROMAN[e["n"]]}'))
        out.append((f'era_{e["n"]:03d}_{e["key"]}', "era", html))
    # House cards
    for i, (hid, h) in enumerate(core["houses"].items(), 1):
        col, pawn, emb = HOUSE[hid]
        light = hid in ("compass", "caravan")
        parts = [f'<div class="emb">{icon_svg(emb, 58, C["teal"] if hid == "compass" else col)}</div>',
                 body(f'<b>{esc(h["power"].split(":")[0])}:</b>{esc(h["power"].split(":", 1)[1])}', esc(h["start"])),
                 '<div class="spacer"></div>']
        html = card(hid, col, h["short"], h["name"], parts, None, foot=(f"{pawn} pawn", "HOUSE"), light=light)
        out.append((f'house_{i:03d}_{hid}', "house", html))
    return out


BACKS = {  # key: (colour, icon, label)
    **{f"chronicle_{n}": (C[ERA_COL[n]], None, f"Chronicle · Era {ROMAN[n]}") for n in range(1, 7)},
    "quest": (C["brick"], "scroll", "Quests"), "luminary": (C["teal"], "star", "Luminaries"),
    "charter": (C["burgundy"], "gate", "Charters"), "relief": (C["emerald"], "heart", "Relief"),
    "pact": (C["lapis"], "rings", "Pacts"), "curator": (C["teal2"], "key", "The Curator"),
    "reference": (C["teal"], "book", "Reference"), "era": (C["violet"], "hourglass", "Eras"), "house": (C["golddark"], "arch", "Houses"),
}


def back(key):
    col, ic, label = BACKS[key]
    cx, cy = W / 2, H / 2 - 8
    inner = icon(ic, cx - 34, cy - 34, 68, C["teal2"]) if ic else \
        f'<text x="{cx}" y="{cy + 24}" text-anchor="middle" font-family="&apos;Source Serif 4&apos;" font-weight="700" font-size="66" fill="{C["teal2"]}">{ROMAN[int(key[-1])]}</text>'
    return (f'<div class="back"><svg width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{girih("gb", 46, C["goldlight"], 0.42, 1.3)}{gold()}</defs>'
            f'<rect width="{W}" height="{H}" fill="{col}"/><rect width="{W}" height="{H}" fill="url(#gb)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="96" fill="{col}"/>'
            f'<polygon points="{star(cx, cy, 92, 70)}" fill="url(#gold)" stroke="{C["golddark"]}" stroke-width="2"/>'
            f'<circle cx="{cx}" cy="{cy}" r="56" fill="{C["sand"]}"/>{inner}'
            f'<text x="{cx}" y="{H - 62}" text-anchor="middle" font-family="&apos;Source Serif 4&apos;" font-weight="700" font-size="{pt(13)}" fill="{C["white"]}" letter-spacing="1.5">{esc(label.upper())}</text>'
            f'<text x="{cx}" y="{H - 42}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="{pt(9)}" fill="{C["goldlight"]}" letter-spacing="2">CARAVAN OF EMPIRES</text>'
            f'</svg></div>')


def main(only=None):
    cards = all_cards()
    assert len(cards) == 216, len(cards)
    d = os.path.join(OUT, "print", "cards")
    os.makedirs(d, exist_ok=True)
    problems = []
    for s in range(0, len(cards), 18):
        chunk = cards[s:s + 18]
        if only and not any(any(o in c[0] for o in only) for c in chunk):
            continue
        sheet = os.path.join(OUT, "src", "cards", f"fronts_sheet_{s // 18 + 1:02d}.png")
        over = render(page(f'<div class="sheet">{"".join(c[2] for c in chunk)}</div>', W * 6, H * 3, CSS), sheet, W * 6, H * 3)
        problems += over
        im = Image.open(sheet).convert("RGB")
        assert im.size == (4950, 3375), im.size
        for i, c in enumerate(chunk):
            x, y = (i % 6) * 825, (i // 6) * 1125
            im.crop((x, y, x + 825, y + 1125)).save(os.path.join(d, c[0] + ".png"), optimize=True)
        print(f"sheet {s // 18 + 1:02d}: {len(chunk)} cards", "OVERFLOW " + ", ".join(over) if over else "ok", flush=True)
    if not only:
        keys = list(BACKS)
        sheet = os.path.join(OUT, "src", "cards", "backs_sheet.png")
        render(page(f'<div class="sheet">{"".join(back(k) for k in keys)}</div>', W * 6, H * 3, CSS), sheet, W * 6, H * 3, check=False)
        im = Image.open(sheet).convert("RGB")
        for i, k in enumerate(keys):
            x, y = (i % 6) * 825, (i // 6) * 1125
            im.crop((x, y, x + 825, y + 1125)).save(os.path.join(d, f"back_{i + 1:03d}_{k}.png"), optimize=True)
        with open(os.path.join(d, "card_backs.csv"), "w", encoding="utf-8") as f:
            f.write("card_file,back_file\n")
            for c in cards:
                f.write(f'{c[0]}.png,back_{keys.index(c[1]) + 1:03d}_{c[1]}.png\n')
    print("cards built:", len(cards), "| text that does not fit:", problems or "none")
    return problems


if __name__ == "__main__":
    sys.exit(1 if main(sys.argv[1:] or None) else 0)
