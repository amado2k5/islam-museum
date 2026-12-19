#!/usr/bin/env python3
"""Cuts the tour of DIVE's seven places (19 December 2026): one picture, a film in each language.

  tour-cut.py <lang> --shots <dir of film.ts's shots> --voice narration.mp3 --out film.mp4 [--music track.mp3]

The picture is the shots of tools/tour-shots.ts joined in their order. The narration is one reading with a long
pause after each of its eleven lines; it is cut at those pauses (found by their silence) and each line is set
where its shots begin, so the English and the Arabic film show the same thing at the same word. The lengths of the
shots are the longer of the two readings of each line. Music, when a track is given, lies under the voice.

Needs ffmpeg and ffprobe. No media is kept in Git: the shots, the narration and the films stay outside it.
"""
import argparse
import re
import subprocess
import sys
import tempfile
from pathlib import Path

# the narration's lines, and the shots each is read over
LINES = [
    ("sea", ["t01-boats", "t02-plunge"]),
    ("own", ["t03-descent"]),
    ("court", ["t04-court", "t05-astrolabe"]),
    ("observatory", ["t06-observatory"]),
    ("wheel", ["t07-wheel"]),
    ("well", ["t08-well"]),
    ("chamber", ["t09-chamber", "t10-lights"]),
    ("mill", ["t11-mill", "t12-vanes"]),
    ("dark", ["t13-dark"]),
    ("rise", ["t14-rise"]),
    ("free", ["t15-return"]),
]
# a pause this long, at least, parts two lines of the reading (a breath inside a line is shorter)
PAUSE = {"en": 1.6, "ar": 0.7}
# seconds of picture before a line begins, and before the first
LEAD, FIRST = 0.5, 1.0


def run(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True)


def seconds(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]).stdout)


def spoken(voice, least):
    """The stretches of the reading between its long pauses: [(from, to), ...]."""
    told = run(["ffmpeg", "-hide_banner", "-i", str(voice), "-af", f"silencedetect=noise=-38dB:d={least}", "-f", "null", "-"]).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", told)]
    ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", told)]
    length = seconds(voice)
    parts, at = [], 0.0
    for s, e in zip(starts, ends):
        if s <= 0.05 or e >= length - 0.05:
            continue
        parts.append((at, s + 0.2))
        at = e - 0.15
    parts.append((at, length))
    return parts


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("lang", choices=sorted(PAUSE))
    ap.add_argument("--shots", required=True)
    ap.add_argument("--voice", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--music")
    a = ap.parse_args()
    shots = Path(a.shots)
    parts = spoken(a.voice, PAUSE[a.lang])
    if len(parts) != len(LINES):
        sys.exit(f"the reading has {len(parts)} lines between its pauses, and the tour has {len(LINES)}")
    # where each line's shots begin, and whether the line is over before the next begins
    begins, at = [], 0.0
    for (name, names), (s, e) in zip(LINES, parts):
        length = sum(seconds(shots / f"{n}.mp4") for n in names)
        lead = FIRST if not begins else LEAD
        if e - s + lead > length + 0.05:
            sys.exit(f"{name}: the line takes {e - s:.1f} s and its shots {length:.1f} s")
        begins.append(at + lead)
        at += length
    with tempfile.TemporaryDirectory() as tmp:
        listed = Path(tmp) / "shots.txt"
        listed.write_text("".join(f"file '{shots / f'{n}.mp4'}'\n" for _, names in LINES for n in names))
        graph = []
        for i, ((s, e), b) in enumerate(zip(parts, begins)):
            graph.append(f"[1:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={e - s - 0.08:.3f}:d=0.08,adelay={round(b * 1000)}:all=1[v{i}]")
        graph.append("".join(f"[v{i}]" for i in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0,apad=whole_dur={at:.3f}[voice]")
        inputs = ["-f", "concat", "-safe", "0", "-i", str(listed), "-i", a.voice]
        if a.music:
            inputs += ["-stream_loop", "-1", "-i", a.music]
            graph.append(f"[2:a]atrim=0:{at:.3f},volume=0.16,afade=t=in:d=2,afade=t=out:st={at - 3:.3f}:d=3[bed]")
            graph.append("[voice][bed]amix=inputs=2:normalize=0[mix]")
        else:
            graph.append("[voice]anull[mix]")
        graph.append("[mix]loudnorm=I=-15:TP=-1.5:LRA=11[out]")
        run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(graph), "-map", "0:v", "-map", "[out]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{at:.3f}", "-movflags", "+faststart", a.out])
    print(f"{a.out}: {at:.1f} s; lines begin at " + ", ".join(f"{n} {b:.1f}" for (n, _), b in zip(LINES, begins)))


main()
