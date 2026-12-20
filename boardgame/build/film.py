"""Cut the game's short film: our own stills of the real print files, the five cartoon clips, the narration and captions.

    python3 boardgame/build/film.py

The clips (c1_dice.mp4 ... c5_laugh.mp4) and the narration (narration.mp3, five lines split by long pauses; closing.mp3)
were generated at ElevenLabs and live in boardgame/proof/video/, which is not in git. The family, the room and the
voices are AI-generated and the end card says so. Everything that shows the game itself is drawn from the print files.
Output: proof/video/islam-o-polee-film.mp4 (16:9) and islam-o-polee-film-4x5.mp4 (for Instagram).
"""
import os, subprocess, sys
from art import C, gold, girih, page, render, chrome, wordmark, esc
import listing as L

HERE = os.path.dirname(os.path.abspath(__file__))
V = os.path.normpath(os.path.join(HERE, "..", "proof", "video"))
W = os.path.join(V, "work")
SANS = "Inter,sans-serif"
ENDING = ("Preordering will be available soon", "To find out more, go to islam.museum")
DISCLOSURE = "Family, scenes and voices are AI-generated. Board, cards and pieces are drawn from the game's print files; no printed copy exists yet."


def ff(*args):
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", *args], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-2000:])


def still(name, body):
    """A 1920 x 1080 picture from an 800 x 450 drawing."""
    png = os.path.join(W, name + ".png")
    render(page(body, 800, 450), png, 800, 450, scale=2.4, check=False)
    return png


def backdrop(extra):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs>{gold()}{girih("gf", 52, C["gold"], 0.26, 1.1)}</defs>'
            f'<rect width="800" height="450" fill="{C["teal"]}"/><rect width="800" height="450" fill="url(#gf)"/>{extra}</svg>')


def line(y, text, size, fill, weight=700, spacing=0.0):
    return (f'<text x="400" y="{y}" text-anchor="middle" font-family="{SANS}" font-weight="{weight}" font-size="{size}" '
            f'letter-spacing="{spacing}" fill="{fill}">{esc(text)}</text>')


def stills():
    L.prep()
    title = still("title", L.stage(800, 450, backdrop(wordmark(400, 228, 84) + line(282, "FOURTEEN CENTURIES IN ONE JOURNEY", 15, C["sand"], 700, 4))))
    table = still("table", L.stage(800, 450, L.scene3d(L.table(560, 50, -14), 120, -66, 1400, "50% 20%"), L.TABLE))
    cards = []
    for i, p in enumerate(("era_003", "chronicle_025", "luminary_001", "charter_009", "quest_004")):
        cards.append(L.card(p, 26 + i * 150, 62 + abs(i - 2) * 10, 148, (i - 2) * 3.4, 0.4))
    cards = still("cards", L.stage(800, 450, "".join(cards), L.TABLE))
    bits = []
    for i, name in enumerate(("market_caravanserai", "library_hospital", "grand_complex")):
        bits.append(L.chit(name, 180 + i * 220, 92, 0.5))
    for i, name in enumerate(("dinar_1", "dinar_5", "dinar_10")):
        bits.append(L.chit(name, 130 + i * 90, 214, 0.34))
    for i, name in enumerate(("seal_sham", "seal_egypt", "seal_hind")):
        bits.append(L.chit(name, 450 + i * 100, 214, 0.34))
    for i, colour in enumerate(("Yellow", "Blue", "White", "Red", "Purple", "Green")):
        bits.append(f'<div style="position:absolute;left:{206 + i * 68}px;top:272px;filter:drop-shadow(0 5px 5px rgba(0,0,0,0.45))">{L.pawn(L.PAWN[colour], 84)}</div>')
    pieces = still("pieces", L.stage(800, 450, "".join(bits), L.TABLE))
    end = still("end", L.stage(800, 450, backdrop(wordmark(400, 150, 66) + line(238, ENDING[0], 29, "#FFFFFF") + line(282, ENDING[1], 21, C["goldlight"])
                                                  + line(424, DISCLOSURE, 9.2, C["sand"], 500))))
    return title, table, cards, pieces, end


def caption(name, text):
    """A see-through caption card the size of the film."""
    html = os.path.join(W, name + ".html")
    png = os.path.join(W, name + ".png")
    body = (f'<div style="position:relative;width:1920px;height:1080px"><div style="position:absolute;left:0;right:0;bottom:56px;text-align:center">'
            f'<span style="display:inline-block;max-width:1500px;background:rgba(11,35,44,0.82);color:#FFFFFF;font:600 46px/1.35 {SANS};'
            f'padding:14px 34px;border-radius:18px">{esc(text)}</span></div></div>')
    with open(html, "w", encoding="utf-8") as f:
        f.write(page(body, 1920, 1080, bg="transparent"))
    chrome(["--force-device-scale-factor=1", "--window-size=1920,1080", "--default-background-color=00000000", f"--screenshot={png}", "file://" + html])
    return png


V_OPTS = ["-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "24", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]
LOUD = "loudnorm=I=-17:TP=-1.5:LRA=11,aresample=48000"


def from_still(out, png, cap, seconds, audio=None, cut=None, zoom=True, delay=0.35):
    """A still, gently zoomed, with one stretch of narration and its caption."""
    frames = int(seconds * 24)
    vf = (f"scale=3840:-1,zoompan=z='1+0.06*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s=1920x1080:fps=24" if zoom
          else f"scale=1920:1080,loop=loop={frames}:size=1,fps=24")
    args = ["-i", png]
    if cap:
        args += ["-i", cap]
    args += (["-ss", str(cut[0]), "-t", str(cut[1] - cut[0]), "-i", audio] if audio and cut else ["-i", audio] if audio else ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"])
    a = 2 if cap else 1
    graph = f"[0:v]{vf}[bg];" + ("[bg][1:v]overlay=0:0[v];" if cap else "[bg]null[v];")
    graph += f"[{a}:a]{LOUD + ',' if audio else ''}adelay={int(delay * 1000)}:all=1,apad[a]"
    ff(*args, "-filter_complex", graph, "-map", "[v]", "-map", "[a]", "-t", str(seconds), *V_OPTS, out)


def from_clip(out, clip, cap, voice=None, cut=None):
    """A cartoon clip with its own sound and a caption; a narration line may be laid over it."""
    args = ["-i", clip, "-i", cap]
    graph = "[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=24[bg];[bg][1:v]overlay=0:0[v];"
    if voice:
        args += ["-ss", str(cut[0]), "-t", str(cut[1] - cut[0]), "-i", voice]
        graph += f"[0:a]volume=0.45[room];[2:a]{LOUD},adelay=300:all=1[say];[room][say]amix=inputs=2:duration=first:normalize=0,aresample=48000[a]"
    else:
        graph += f"[0:a]{LOUD}[a]"
    ff(*args, "-filter_complex", graph, "-map", "[v]", "-map", "[a]", "-t", "5.04" if "dice" not in clip else "4.04", *V_OPTS, out)


def main():
    os.makedirs(W, exist_ok=True)
    title, table, cards, pieces, end = stills()
    n = os.path.join(V, "narration.mp3")
    caps = {k: caption("cap_" + k, t) for k, t in {
        "open": "Fourteen centuries. One road. One family around the table.",
        "road": "From Córdoba to Delhi, charter cities and become their patron.",
        "page": "Every turn begins with a page of history.",
        "paper": "“Listen to this: by the 790s, people were making paper in Baghdad!”",
        "dice": "“Five and two! I can go either way, or both!”",
        "library": "“I'm building a library in Fez!”",
        "build": "Build libraries and hospitals, and nobody is ever knocked out.",
        "relief": "“A new era! The Relief Fund goes to whoever is last. That's you!”",
        "name": "Islam-o-polee. The Islam Museum board game.",
    }.items()}
    parts = [os.path.join(W, f"part{i:02d}.mp4") for i in range(10)]
    from_still(parts[0], title, caps["open"], 5.7, n, (0.0, 5.15), zoom=False)
    from_still(parts[1], table, caps["road"], 4.5, n, (6.85, 10.75))
    from_still(parts[2], cards, caps["page"], 3.3, n, (12.2, 14.85))
    from_clip(parts[3], os.path.join(V, "c2_card.mp4"), caps["paper"])
    from_clip(parts[4], os.path.join(V, "c1_dice.mp4"), caps["dice"])
    from_clip(parts[5], os.path.join(V, "c3_library.mp4"), caps["library"])
    from_still(parts[6], pieces, caps["build"], 4.5, n, (16.15, 20.0))
    from_clip(parts[7], os.path.join(V, "c4_coin.mp4"), caps["relief"])
    from_clip(parts[8], os.path.join(V, "c5_laugh.mp4"), caps["name"], n, (21.2, 25.63))
    from_still(parts[9], end, None, 7.0, os.path.join(V, "closing.mp3"), zoom=False, delay=0.6)

    listing = os.path.join(W, "parts.txt")
    with open(listing, "w") as f:
        f.writelines(f"file '{p}'\n" for p in parts)
    film = os.path.join(V, "islam-o-polee-film.mp4")
    ff("-f", "concat", "-safe", "0", "-i", listing, "-c", "copy", "-movflags", "+faststart", film)

    # 4:5 for Instagram: the same film in the middle of a tall teal frame, the logo above and the ending below.
    frame = os.path.join(W, "frame45.png")
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs>{gold()}{girih("g4", 70, C["gold"], 0.26, 1.4)}</defs>'
           f'<rect width="1080" height="1350" fill="{C["teal"]}"/><rect width="1080" height="1350" fill="url(#g4)"/>{wordmark(540, 232, 100)}'
           f'<text x="540" y="1120" text-anchor="middle" font-family="{SANS}" font-weight="700" font-size="46" fill="#FFFFFF">{esc(ENDING[0])}</text>'
           f'<text x="540" y="1190" text-anchor="middle" font-family="{SANS}" font-weight="700" font-size="38" fill="{C["goldlight"]}">islam.museum</text></svg>')
    render(page(svg, 1080, 1350), frame, 1080, 1350, scale=1, check=False)
    ff("-loop", "1", "-i", frame, "-i", film, "-filter_complex", "[1:v]scale=1080:-2[v1];[0:v][v1]overlay=0:(H-h)/2:shortest=1[v]",
       "-map", "[v]", "-map", "1:a", *V_OPTS, "-movflags", "+faststart", os.path.join(V, "islam-o-polee-film-4x5.mp4"))
    for name in ("islam-o-polee-film.mp4", "islam-o-polee-film-4x5.mp4"):
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=width,height", "-of", "csv=p=0",
                            os.path.join(V, name)], capture_output=True, text=True)
        print(name, r.stdout.split())


if __name__ == "__main__":
    main()
