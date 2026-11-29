"""Each game's name in a font of its own character, cut down to the letters of that name.

The fonts are free under the SIL Open Font License 1.1 (OFL), from Google Fonts' repository
(github.com/google/fonts/tree/main/ofl); their licence texts are kept in art/font-licences/, in git. For every game this script
keeps only the glyphs of the game's name in its seven languages (gaming/games/<game>/i18n/<lang>.json, "title"), so
each file is a few kilobytes, and writes them as WOFF2 under media/models/fonts/:

  <game>-latin.woff2   the name in English, French, Spanish, Turkish and Indonesian
  <game>-arabic.woff2  the name in Arabic
  <game>-urdu.woff2    the name in Urdu, in Nastaliq

A variable font is fixed at the weight given below first. Usage (with fontTools and brotli installed):
  python3 art/title-fonts.py <folder of the downloaded fonts> <out folder>   (prints the files with size and sha256)
"""
import hashlib
import json
import os
import shutil
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = os.path.dirname(os.path.abspath(__file__))
GAMES_DIR = os.path.join(HERE, "..", "games")
# font folder/file, and the weight a variable font is fixed at
FONTS = {
    "cinzel": ("cinzel/Cinzel[wght].ttf", 700),
    "cormorant": ("cormorantgaramond/CormorantGaramond[wght].ttf", 700),
    "baloo": ("baloobhaijaan2/BalooBhaijaan2[wght].ttf", 700),
    "reemkufi": ("reemkufi/ReemKufi[wght].ttf", 700),
    "amiri": ("amiri/Amiri-Bold.ttf", None),
    "ruqaa": ("arefruqaa/ArefRuqaa-Bold.ttf", None),
    "nastaliq": ("notonastaliqurdu/NotoNastaliqUrdu[wght].ttf", 700),
    "marcellus": ("marcellus/Marcellus-Regular.ttf", None),
}
# game: (Latin font, Arabic font); Urdu is always Nastaliq
GAMES = {
    "granada": ("cinzel", "ruqaa"),
    "golden-age": ("cormorant", "amiri"),
    "hudhud": ("baloo", "baloo"),
    "atlas": ("marcellus", "reemkufi"),
    "five-questions": ("baloo", "baloo"),
    "kalima": ("reemkufi", "reemkufi"),
    "lamp": ("cormorant", "amiri"),
    "lantern": ("marcellus", "reemkufi"),
    "thread": ("cormorant", "ruqaa"),
}
LATIN = ["en", "fr", "es", "tr", "id"]


def title(game: str, lang: str) -> str:
    with open(os.path.join(GAMES_DIR, game, "i18n", f"{lang}.json"), encoding="utf-8") as f:
        return json.load(f)["title"]


def cut(src: str, font: str, text: str, out: str) -> None:
    path, weight = FONTS[font]
    tt = TTFont(os.path.join(src, path))
    if weight is not None and "fvar" in tt:
        tt = instancer.instantiateVariableFont(tt, {"wght": weight})
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    # The letters of the name, both cases for the Latin names (a style may set them in capitals), and the space.
    sub.populate(text=text + text.upper() + text.lower() + " ")
    sub.subset(tt)
    tt.flavor = "woff2"
    tt.save(out)


def main(src: str, out: str) -> None:
    os.makedirs(out, exist_ok=True)
    files = []
    for game, (latin, arabic) in GAMES.items():
        made = [
            (os.path.join(out, f"{game}-latin.woff2"), latin, "".join(title(game, l) for l in LATIN)),
            (os.path.join(out, f"{game}-arabic.woff2"), arabic, title(game, "ar")),
            (os.path.join(out, f"{game}-urdu.woff2"), "nastaliq", title(game, "ur")),
        ]
        for path, font, text in made:
            cut(src, font, text, path)
            data = open(path, "rb").read()
            files.append({"path": f"fonts/{os.path.basename(path)}", "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
    # The licences travel with the fonts.
    for font in sorted({f for pair in GAMES.values() for f in pair} | {"nastaliq"}):
        folder = FONTS[font][0].split("/")[0]
        dst = os.path.join(HERE, "font-licences", f"OFL-{folder}.txt")
        shutil.copyfile(os.path.join(src, folder, "OFL.txt"), dst)
    print(json.dumps(files, indent=1))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
