"""Cut the "how to play" film: the game's own print files on screen, one narrated scene for each step of a game.

    python3 boardgame/build/walkthrough.py            # the film
    python3 boardgame/build/walkthrough.py script     # print the narration to paste into the voice tool

The narration (proof/video/walk-narration.mp3, one recording with a long pause between scenes) was generated at
ElevenLabs and is not in git; without it the film is cut silent, at estimated lengths, so the pictures can be checked.
The pictures are renders: no printed copy has arrived yet, and the end card says so.
Output: proof/video/islam-o-polee-how-to-play.mp4, a smaller -upload.mp4 and an .srt of the narration.
"""
import math, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from art import C, gold, girih, page, render, chrome, wordmark, esc
import listing as L

HERE = os.path.dirname(os.path.abspath(__file__))
V = os.path.normpath(os.path.join(HERE, "..", "proof", "video"))
W = os.path.join(V, "walk")
NARRATION = os.path.join(V, "walk-narration.mp3")
SERIF, SANS = "'Source Serif 4',serif", "Inter,sans-serif"
PAUSE = "[long pause]"

SAY = {
    "title": "Welcome to Islam-o-polee, the Islam Museum board game. Here is how a game goes, from setting up to the final score.",
    "aim": "Two to six players each lead a House along the old roads, from Córdoba to Delhi. You charter cities, build in them, and win by earning the most Legacy. Nobody is knocked out, and nobody goes bankrupt.",
    "board": "The board is drawn like an astrolabe. The outer scale counts your Legacy. The ring is the road, west and east. The spine climbs from Makkah, through Madinah and Jerusalem, to the Crossroads.",
    "setup": "To set up, each player takes a House card, a pawn, fourteen markers, three Quests, a Pact card and some dinars. Three great minds, the Luminaries, lie face up, and the Chronicle deck is stacked era by era.",
    "chronicle": "A turn has four steps. First, turn the top Chronicle card, read it aloud, and do what it says. Each card is a page of history.",
    "travel": "Second, travel. Roll two dice, and move by one die, the other, or both. Here Layla, on Madinah, rolls a three and a one. She can reach the Pilgrim Road, Damascus, or the Crossroads.",
    "arrive": "Third, act where you stop. Layla moves three, to Damascus, her own city, and takes a dinar. In an open city with no patron, you may pay its price and take its charter.",
    "stops": "Stop in another player's city and you are their guest: you pay them a dinar or two. An oasis gives you a Quest, a harbour lets you sail, and a sea or desert crossing may cost you, or pay you.",
    "build": "Fourth, build. Each era allows something new: a market, then a caravanserai, a library and madrasa, a hospital and observatory, and at last a grand complex. Every one adds to your Legacy.",
    "minds": "The first to hold two cities of one region takes its Seal. You can host a Luminary, such as Fatima al-Fihri, whose power stays with you. And Quests reward you for going places and building things.",
    "hard": "History was not only building. War can strike a city, and it earns nothing until it is rebuilt. Rebuild another player's city, and you are rewarded for the help.",
    "dawn": "When an era's cards run out, a new era dawns. The relief fund goes to whoever is last, everyone collects income, and new cities open under a new law.",
    "score": "After the sixth era, add your Seals, your Luminaries, the range of your Quests and your dinars to your score. The House with the greatest Legacy wins.",
    "end": "Preordering will be available soon. To find out more, go to islam.museum.",
}


def ff(*args):
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", *args], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-2500:])


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True)
    return float(r.stdout.strip())


# ---------------------------------------------------------------- drawing
def shot(name, body, clear=False):
    """A 1920 x 1080 picture from a 960 x 540 drawing; clear ones keep a see-through background."""
    png = os.path.join(W, name + ".png")
    if not clear:
        render(page(body, 960, 540, bg=C["teal2"]), png, 960, 540, scale=2, check=False)
        return png
    src = os.path.join(W, name + ".html")
    with open(src, "w", encoding="utf-8") as f:
        f.write(page(body, 960, 540, bg="transparent"))
    chrome(["--force-device-scale-factor=2", "--window-size=960,540", "--default-background-color=00000000", f"--screenshot={png}", "file://" + src])
    return png


def ground(inner):
    deco = (f'<svg style="position:absolute;left:0;top:0" width="960" height="540"><defs>{gold()}{girih("gw", 54, C["gold"], 0.16, 1.1)}</defs>'
            f'<rect width="960" height="540" fill="url(#gw)"/></svg>')
    return L.stage(960, 540, deco + inner, L.TABLE)


def panel(kicker, title, bullets, extra=""):
    lis = "".join(f'<li style="margin:0 0 13px;padding-left:20px;position:relative"><span style="position:absolute;left:0;color:{C["goldlight"]}">&#9670;</span>{esc(b)}</li>' for b in bullets)
    return (f'<div style="position:absolute;left:566px;top:52px;width:356px;color:#FFFFFF">'
            f'<div style="font:700 13px {SANS};letter-spacing:3px;color:{C["goldlight"]}">{esc(kicker)}</div>'
            f'<div style="font:700 33px/1.12 {SERIF};margin:8px 0 22px">{esc(title)}</div>'
            f'<ul style="list-style:none;margin:0;padding:0;font:500 18px/1.38 {SANS}">{lis}</ul>{extra}</div>'
            f'<div style="position:absolute;left:566px;top:500px">{wordmark_small()}</div>')


def wordmark_small():
    return f'<svg width="356" height="30" viewBox="0 0 356 30"><defs>{gold()}</defs>{wordmark(2, 23, 20, anchor="start")}</svg>'


def note_():
    return f'<div style="position:absolute;left:14px;top:522px;font:500 9px {SANS};color:rgba(255,255,255,0.6)">{esc(L.NOTE)}</div>'


# The board seen from above: 500 px square at (30, 20); the print file's centre and radii are board.py's.
BX, BY, BS = 30, 20, 500
K = BS / 2000.0


def at(x, y):
    """Board units (from the centre, y downwards) to the drawing's px."""
    return BX + BS / 2 + x * K, BY + BS / 2 + y * K


def top_board():
    return (f'<div style="position:absolute;left:{BX}px;top:{BY}px;width:{BS}px;height:{BS}px;background:url({L.url("board.jpg")}) center/100% 100%;'
            f'box-shadow:0 14px 34px rgba(0,0,0,0.55);border-radius:4px"></div>')


SPOT = {"madinah": (0, 560), "pilgrim": (0, 240), "jerusalem": (0, -80), "damascus": (0, -400), "crossroads": (0, -745)}


def ring_marker(name, spot):
    x, y = at(*SPOT[spot])
    return shot(name, f'<div style="position:absolute;left:{x - 30}px;top:{y - 30}px;width:52px;height:52px;border-radius:50%;border:4px solid #FFE08A;'
                      f'box-shadow:0 0 16px 6px rgba(255,214,90,0.85),inset 0 0 12px rgba(255,214,90,0.8)"></div>', True)


def pawn_sprite():
    png = os.path.join(W, "pawn.png")
    src = os.path.join(W, "pawn.html")
    with open(src, "w", encoding="utf-8") as f:
        f.write(page(f'<div style="width:30px;height:52px;filter:drop-shadow(0 3px 3px rgba(0,0,0,0.6));padding-left:3px">{L.pawn(L.PAWN["Red"], 46)}</div>', 30, 52, bg="transparent"))
    chrome(["--force-device-scale-factor=2", "--window-size=30,52", "--default-background-color=00000000", f"--screenshot={png}", "file://" + src])
    return png


def pawn_xy(spot):
    """Top left of the sprite, in film px, so that the pawn's foot stands on the spot."""
    x, y = at(*SPOT[spot])
    return (x - 16) * 2, (y - 40) * 2


def zone(name, shape):
    """A gold wash over one part of the board."""
    cx, cy = at(0, 0)
    return shot(name, f'<svg width="960" height="540" viewBox="0 0 960 540" style="position:absolute;left:0;top:0">{shape(cx, cy)}</svg>', True)


def cards_row(items):
    return "".join(L.card(p, x, y, w, rot, 0.5) for p, x, y, w, rot in items)


def scenes():
    """Each scene: its key, the still, and optionally overlays [(png, from, to)] and a moving pawn."""
    L.prep()
    out = []

    def add(key, body, overlays=(), move=None, zoom=False):
        still = shot("s_" + key, ground(body))
        im = Image.open(still)
        assert "A" not in im.mode or im.getchannel("A").getextrema()[0] == 255, f"the picture for {key} has unpainted parts; run again"
        out.append(dict(key=key, still=still, overlays=list(overlays), move=move, zoom=zoom))

    add("title", f'<svg style="position:absolute;left:0;top:0" width="960" height="540"><defs>{gold()}</defs>{wordmark(480, 250, 96)}'
                 f'<text x="480" y="330" text-anchor="middle" font-family="{SANS}" font-weight="700" font-size="34" letter-spacing="8" fill="#FFFFFF">HOW TO PLAY</text>'
                 f'<text x="480" y="372" text-anchor="middle" font-family="{SANS}" font-weight="600" font-size="15" letter-spacing="3" fill="{C["sand"]}">THE ISLAM MUSEUM BOARD GAME</text></svg>', zoom=True)

    box, fw, d = L.box3d(0.33)
    add("aim", L.scene3d(box, (560 - fw) / 2, 70, 1500, "50% 20%") + note_()
        + panel("THE AIM", "Lead a House along the roads", ["2 to 6 players, ages 14 and up", "Charter cities and build in them", "Host great minds and finish Quests", "The most Legacy wins"]), zoom=True)

    ring = lambda r1, r2: (lambda cx, cy: f'<circle cx="{cx}" cy="{cy}" r="{(r1 + r2) / 2 * K}" fill="none" stroke="#FFD65A" stroke-opacity="0.55" stroke-width="{(r2 - r1) * K}"/>')
    spine = lambda cx, cy: f'<rect x="{cx - 125 * K}" y="{cy - 650 * K}" width="{250 * K}" height="{1300 * K}" rx="8" fill="#FFD65A" fill-opacity="0.32" stroke="#FFD65A" stroke-width="3"/>'
    add("board", top_board() + note_() + panel("THE BOARD", "An astrolabe of roads", ["Outer scale: your Legacy", "The ring: the West and East Roads", "The spine: Makkah up to the Crossroads"]),
        overlays=[(zone("z_track", ring(908, 962)), 0.20, 0.42), (zone("z_ring", ring(646, 900)), 0.42, 0.66), (zone("z_spine", spine), 0.66, 1.0)])

    bits = cards_row((("house_002", 26, 34, 118, -4), ("pact_001", 154, 30, 92, 3), ("quest_004", 262, 40, 88, -5), ("quest_010", 322, 44, 88, 0), ("quest_017", 382, 40, 88, 6),
                      ("luminary_001", 60, 256, 104, -3), ("luminary_005", 174, 250, 104, 0), ("luminary_009", 288, 256, 104, 3), ("back_001", 428, 250, 100, 5)))
    bits += "".join(L.chit("house_pen", 70 + i * 34, 446, 0.14) for i in range(7)) + "".join(L.chit("house_pen", 70 + i * 34, 484, 0.14) for i in range(7))
    bits += "".join(L.chit(n, 350 + i * 58, 464, 0.2) for i, n in enumerate(("dinar_1", "dinar_1", "dinar_10")))
    bits += f'<div style="position:absolute;left:478px;top:40px;filter:drop-shadow(0 6px 6px rgba(0,0,0,0.5))">{L.pawn(L.PAWN["Blue"], 110)}</div>'
    add("setup", bits + note_() + panel("SETTING UP", "Each player takes", ["A House card, a pawn and 14 markers", "3 Quests and a Pact card", "Dinars by their place in the turn order", "3 Luminaries face up; the Chronicle stacked by era"]), zoom=True)

    add("chronicle", cards_row((("era_003", 40, 96, 190, -5), ("chronicle_025", 250, 60, 270, 3))) + note_()
        + panel("STEP 1 OF 4", "Chronicle", ["Turn the top card", "Read its title and its fact aloud", "Do what it says"]), zoom=True)

    dice = (f'<div style="display:flex;gap:18px;margin-top:8px;filter:drop-shadow(0 5px 5px rgba(0,0,0,0.5))">{L.die(3, 74)}{L.die(1, 74)}</div>')
    x, y = pawn_xy("madinah")
    add("travel", top_board() + note_() + panel("STEP 2 OF 4", "Travel", ["Move 1, 3 or 4 spaces", "At the Crossroads, go West or East", "Doubles are a Fair Wind: move and act twice", "Pass Makkah: take 3 dinars"], dice),
        overlays=[(ring_marker("m_pil", "pilgrim"), 0.55, 1.0), (ring_marker("m_dam", "damascus"), 0.68, 1.0), (ring_marker("m_cro", "crossroads"), 0.80, 1.0)],
        move=dict(path=["madinah"], times=(0, 0)))

    add("arrive", top_board() + note_() + panel("STEP 3 OF 4", "Arrive", ["Your own city: take 1 dinar", "An open city: pay its price and take its Charter"],
                                                f'<div style="position:relative;height:200px">{L.card("charter_001", 8, 6, 126, -4, 0.5)}{L.chit("dinar_1", 220, 100, 0.3)}</div>'),
        move=dict(path=["madinah", "pilgrim", "jerusalem", "damascus"], times=(0.08, 0.45)))

    table = L.scene3d(L.table(470, 52, -16), 70, -20, 1300, "50% 20%")
    add("stops", table + note_() + panel("WHERE YOU STOP", "Every space does something", ["A guest pays the host 1 or 2 dinars", "An oasis gives a Quest", "A harbour lets you sail", "A sea or desert: roll a die"]), zoom=True)

    ladder = []
    for i, (name, back, label, cost) in enumerate((("market_caravanserai", False, "Market", 2), ("market_caravanserai", True, "Caravanserai", 3), ("library_hospital", False, "Library and Madrasa", 4),
                                                   ("library_hospital", True, "Hospital and Observatory", 5), ("grand_complex", False, "Grand Complex", 6))):
        yy = 62 + i * 98
        ladder.append(L.chit(name, 96, yy, 0.27, back=back))
        ladder.append(f'<div style="position:absolute;left:160px;top:{yy - 27}px;color:#FFFFFF"><div style="font:700 25px {SERIF}">{label}</div>'
                      f'<div style="font:600 14px {SANS};color:{C["goldlight"]};margin-top:4px">Era {("I", "II", "III", "IV", "V")[i]} · {cost} dinars</div></div>')
    add("build", "".join(ladder) + panel("STEP 4 OF 4", "Build", ["Each era allows something new", "1 dinar less where your pawn stands", "Your marker climbs the Legacy track"]), zoom=True)

    minds = cards_row((("luminary_001", 60, 66, 200, -5), ("quest_004", 300, 80, 180, 5)))
    minds += "".join(L.chit(n, 100 + i * 120, 440, 0.34) for i, n in enumerate(("seal_sham", "seal_iraq", "seal_egypt", "seal_andalus")))
    add("minds", minds + note_() + panel("SEALS, MINDS, QUESTS", "More ways to grow", ["Two cities of one region: take its Seal", "A Luminary's power stays with you", "Quests reward journeys and building"]), zoom=True)

    hard = cards_row((("chronicle_006", 44, 66, 210, -5), ("relief_001", 320, 110, 180, 6))) + L.chit("stricken", 280, 420, 0.42, rot=-8) + L.chit("truce", 180, 440, 0.34)
    add("hard", hard + note_() + panel("HARD TIMES", "Losses, and repair", ["A stricken city earns nothing", "Rebuild your own for 2 dinars", "Rebuild another's: take a Relief card"]), zoom=True)

    eras = cards_row(tuple((f"era_00{i}", 16 + (i - 1) * 80, 130 + int(abs(i - 3.5) * 14), 124, (i - 3.5) * 5) for i in range(1, 7)))
    add("dawn", eras + note_() + panel("DAWN OF A NEW ERA", "Six eras in all", ["The Relief Fund goes to whoever is last", "Everyone takes income", "New cities open, under a new law"]), zoom=True)

    total = (f'<div style="position:absolute;left:30px;top:150px;width:500px;text-align:center;color:#FFFFFF">'
             f'<div style="font:600 18px {SANS};color:{C["sand"]}">An example from the rulebook</div>'
             f'<div style="font:700 36px {SERIF};margin-top:22px">58 + 5 + 3 + 5 + 3 + 2</div>'
             f'<div style="font:700 130px/1.1 {SERIF};color:{C["goldlight"]};margin-top:8px">76</div>'
             f'<div style="font:600 14px {SANS};color:{C["sand"]};margin-top:6px">track · Seals · Luminaries · Quest wings · dinars</div></div>')
    add("score", total + panel("THE END", "After the sixth era, add", ["3 for each Seal, or 5 for a whole region", "Your Luminaries", "The range of your Quests", "1 for every 5 dinars"]), zoom=True)

    add("end", f'<svg style="position:absolute;left:0;top:0" width="960" height="540"><defs>{gold()}</defs>{wordmark(480, 196, 80)}'
               f'<text x="480" y="300" text-anchor="middle" font-family="{SANS}" font-weight="700" font-size="34" fill="#FFFFFF">Preordering will be available soon</text>'
               f'<text x="480" y="352" text-anchor="middle" font-family="{SANS}" font-weight="700" font-size="25" fill="{C["goldlight"]}">To find out more, go to islam.museum</text>'
               f'<text x="480" y="506" text-anchor="middle" font-family="{SANS}" font-weight="500" font-size="11" fill="{C["sand"]}">The voice is AI-generated. Pictures are renders of the game\'s print files; no printed copy has arrived yet.</text></svg>')
    assert [s["key"] for s in out] == list(SAY), "the scenes and the narration are out of step"
    return out


# ---------------------------------------------------------------- sound
def cuts(n):
    """Where the recording's long pauses are: the n - 1 longest silences split it into n scenes."""
    r = subprocess.run(["ffmpeg", "-i", NARRATION, "-af", "silencedetect=noise=-38dB:d=0.45", "-f", "null", "-"], capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    total = probe(NARRATION)
    gaps = [(a, b) for a, b in zip(starts, ends) if a > 0.3 and b < total - 0.3]
    assert len(gaps) >= n - 1, f"only {len(gaps)} pauses found, {n - 1} needed"
    best = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[:n - 1])
    edges = [0.0] + [t for g in best for t in (g[0] + 0.15, g[1] - 0.1)] + [total]
    return [(edges[i], edges[i + 1]) for i in range(0, len(edges), 2)]


# ---------------------------------------------------------------- the cut
V_OPTS = ["-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", "24", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2"]


def pawn_expr(move, seconds):
    """Overlay x and y that walk the pawn along its path, with a small hop for each space."""
    pts = [pawn_xy(p) for p in move["path"]]
    if len(pts) == 1:
        return str(int(pts[0][0])), str(int(pts[0][1]))
    t0, t1 = move["times"][0] * seconds, move["times"][1] * seconds
    step = (t1 - t0) / (len(pts) - 1)
    ex, ey = str(int(pts[-1][0])), str(int(pts[-1][1]))
    for i in range(len(pts) - 2, -1, -1):
        a, b, s, e = pts[i], pts[i + 1], t0 + i * step, t0 + (i + 1) * step
        u = f"clip((t-{s:.3f})/{step:.3f},0,1)"
        ex = f"if(lt(t,{e:.3f}),{a[0]:.0f}+({b[0] - a[0]:.0f})*{u},{ex})"
        ey = f"if(lt(t,{e:.3f}),{a[1]:.0f}+({b[1] - a[1]:.0f})*{u}-34*sin(PI*{u}),{ey})"
    return ex, ey


def cut_scene(i, scene, pawn, seconds, audio):
    out = os.path.join(W, f"part{i:02d}.mp4")
    frames = int(round(seconds * 24))
    still_like = scene["zoom"] and not scene["overlays"] and not scene["move"]
    args = ["-i", scene["still"]] if still_like else ["-loop", "1", "-framerate", "24", "-i", scene["still"]]
    if still_like:
        graph = f"[0:v]scale=2880:-1,zoompan=z='1+0.035*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s=1920x1080:fps=24[v0]"
    else:
        graph = "[0:v]scale=1920:1080,fps=24[v0]"
    n, last = 1, "v0"
    for png, a, b in scene["overlays"]:
        args += ["-loop", "1", "-framerate", "24", "-i", png]
        graph += f";[{last}][{n}:v]overlay=0:0:enable='between(t,{a * seconds:.2f},{b * seconds:.2f})'[v{n}]"
        last, n = f"v{n}", n + 1
    if scene["move"]:
        ex, ey = pawn_expr(scene["move"], seconds)
        args += ["-loop", "1", "-framerate", "24", "-i", pawn]
        graph += f";[{last}][{n}:v]overlay=x='{ex}':y='{ey}':eval=frame[v{n}]"
        last, n = f"v{n}", n + 1
    graph += f";[{last}]fade=t=in:st=0:d=0.25,fade=t=out:st={seconds - 0.25:.2f}:d=0.25,format=yuv420p[v]"
    if audio:
        args += ["-ss", f"{audio[0]:.3f}", "-t", f"{audio[1] - audio[0]:.3f}", "-i", NARRATION]
        graph += f";[{n}:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,adelay=350:all=1,apad[a]"
    else:
        args += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
        graph += f";[{n}:a]anull[a]"
    ff(*args, "-filter_complex", graph, "-map", "[v]", "-map", "[a]", "-t", f"{seconds:.3f}", *V_OPTS, out)
    return out


def stamp(t):
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"


def main():
    if "script" in sys.argv[1:]:
        text = f"\n{PAUSE}\n".join(SAY.values())
        print(text)
        print(f"-- {len(text)} characters, {len(text.split())} words")
        return
    os.makedirs(W, exist_ok=True)
    all_scenes = scenes()
    pawn = pawn_sprite()
    audio = cuts(len(all_scenes)) if os.path.exists(NARRATION) else [None] * len(all_scenes)
    jobs, srt, clock = [], [], 0.0
    for i, (scene, piece) in enumerate(zip(all_scenes, audio)):
        said = SAY[scene["key"]]
        length = (piece[1] - piece[0]) if piece else len(said.split()) / 2.5
        seconds = round((length + (2.6 if scene["key"] == "end" else 0.9)) * 24) / 24
        jobs.append((i, scene, pawn, seconds, piece))
        srt.append(f"{i + 1}\n{stamp(clock + 0.35)} --> {stamp(clock + 0.35 + length)}\n{said}\n")
        clock += seconds
        print(f"  {scene['key']:<10} {seconds:5.1f} s", flush=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        parts = list(pool.map(lambda j: cut_scene(*j), jobs))
    listing = os.path.join(W, "parts.txt")
    with open(listing, "w") as f:
        f.writelines(f"file '{p}'\n" for p in parts)
    name = "islam-o-polee-how-to-play"
    film = os.path.join(V, name + ".mp4")
    ff("-f", "concat", "-safe", "0", "-i", listing, "-c", "copy", "-movflags", "+faststart", film)
    with open(os.path.join(V, name + ".srt"), "w", encoding="utf-8") as f:
        f.write("\n".join(srt))
    # a copy under 10 MB, the most the browser can hand to YouTube
    small = os.path.join(V, name + "-upload.mp4")
    kbps = int(9.0 * 8192 / probe(film)) - 96
    common = ["-c:v", "libx264", "-preset", "slow", "-tune", "stillimage", "-b:v", f"{min(kbps, 1200)}k", "-pix_fmt", "yuv420p"]
    log = os.path.join(W, "pass")
    ff("-i", film, *common, "-pass", "1", "-passlogfile", log, "-an", "-f", "mp4", os.devnull)
    ff("-i", film, *common, "-pass", "2", "-passlogfile", log, "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", small)
    print(f"{film}: {probe(film):.0f} s, {os.path.getsize(film) / 1e6:.1f} MB; upload copy {os.path.getsize(small) / 1e6:.1f} MB; voice: {'yes' if audio[0] else 'not yet'}")


if __name__ == "__main__":
    main()
