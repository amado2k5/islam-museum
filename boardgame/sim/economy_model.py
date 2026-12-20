"""Write the economy of the game as one table: boardgame/docs/economy-model.csv.

    python3 boardgame/sim/economy_model.py

Every figure is read from boardgame/data/core.yaml, so the table cannot drift from the rules.
"Pays back by Dawn income" counts the Dawns left after the era in which the thing can first be bought.
"""
import csv, os, yaml

HERE = os.path.dirname(os.path.abspath(__file__))
core = yaml.safe_load(open(os.path.join(HERE, "..", "data", "core.yaml"), encoding="utf-8"))
eco = core["economy"]
rows = [("item", "from era", "cost in dinars", "Legacy at once", "Legacy at the end", "dinars per Legacy",
         "Dawn income per era", "Dawns left", "Dawn income over the game", "net dinars over the game")]
prev = 0
for i, t in enumerate(core["tiers"]):
    cost, leg = eco["tier_cost"][i], eco["tier_legacy"][i] - prev
    prev = eco["tier_legacy"][i]
    dawns = 6 - t["from_era"]
    inc = eco["dawn_per_tier"]
    rows.append((t["name"], t["from_era"], cost, leg, "", round(cost / leg, 2), inc, dawns, inc * dawns, inc * dawns - cost))
for cid, c in core["cities"].items():
    dawns = 6 - c["era"]
    rows.append((f'Charter: {c["name"]}', c["era"], c["price"], c["charter_legacy"], "Seal 3 or 5 with its region",
                 round(c["price"] / c["charter_legacy"], 2) if c["charter_legacy"] else "", 0, dawns, 0, -c["price"]))
for hid, h in core["harbours"].items():
    dawns = 6 - h["era"]
    inc = eco["dawn_per_harbour"]
    rows.append((f'Harbour: {h["name"]}', h["era"], eco["harbour_price"], eco["harbour_legacy"], "",
                 round(eco["harbour_price"] / eco["harbour_legacy"], 2), inc, dawns, inc * dawns, inc * dawns - eco["harbour_price"]))
rows += [("Relief given", "", eco["relief_cost"], eco["relief_legacy"], "", round(eco["relief_cost"] / eco["relief_legacy"], 2), "", "", "", ""),
         ("Gift to the Museum (Era VI)", 6, eco["museum_gift"]["cost"], eco["museum_gift"]["legacy"], "",
          round(eco["museum_gift"]["cost"] / eco["museum_gift"]["legacy"], 2), "", "", "", ""),
         ("Dinars kept to the end", "", eco["coins_per_legacy"], "", 1, eco["coins_per_legacy"], "", "", "", ""),
         ("Start", 1, "", "", "", "", "", "", f'{eco["start_coins"]} dinars plus seat bonus', ""),
         ("Dawn base income", "", "", "", "", "", eco["dawn_base"], 5, eco["dawn_base"] * 5, ""),
         ("Passing Makkah", "", "", "", "", "", "", "", f'{eco["heart_income"]} dinars each pass', "")]
out = os.path.join(HERE, "..", "docs", "economy-model.csv")
with open(out, "w", newline="", encoding="utf-8") as fh:
    csv.writer(fh).writerows(rows)
print("rows:", len(rows) - 1, "->", os.path.relpath(out))
