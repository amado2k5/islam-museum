#!/usr/bin/env python3
"""The sound and the joining of DIVE's promotional film, as film-cut.json lays it out.

  film-cut.py sound <lang> --voice narration.mp3 --music track.mp3 --sea recording.mp4 --out <dir>
      Cuts the narration into its lines and sets each where the cut says, lays the music under it (drawn down
      while she speaks) and the sea's own sound wherever the camera is under water, brings the whole to about
      -14 LUFS, and writes sound-<lang>.wav, captions-<lang>.srt and sound-<lang>.json (what was measured).

  film-cut.py join <lang> --shots <dir of film.ts> --overlay overlay-<lang>.mov --sound sound-<lang>.wav --out <dir>
      Joins the shots in the cut's order, lays the writing over them and the sound under them, and writes the
      4K film, a 1080p copy and a small copy for looking at.

Nothing is done to the picture but the writing laid over it: no grade, no sharpening, no change of speed.
Needs ffmpeg and ffprobe; no media is kept in Git (the narration, the music, the recording and the shots are
given by path).
"""
import argparse
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CUT = json.load(open(os.path.join(HERE, "film-cut.json"), encoding="utf-8"))
LENGTH = sum(seconds for _, seconds in CUT["shots"])
LEAD, TAIL = 0.05, 0.1  # kept before a line's first sound and after its last, so no breath is clipped


def run(args):
    done = subprocess.run(args, capture_output=True, text=True)
    if done.returncode != 0:
        sys.exit(f"{' '.join(args[:6])} ... failed:\n{done.stderr[-2000:]}")
    return done.stderr


def loudness(path):
    """Integrated loudness (LUFS) and true peak (dBTP) of a sound file, as ffmpeg's EBU R128 meter gives them."""
    told = run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"])
    summary = told[told.rindex("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summary).group(1))


def stamp(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def captions(lang):
    """Every caption of a language with the seconds of the film it shows over."""
    out = []
    for line in CUT[lang]["lines"]:
        says = line["says"]
        for i, (at, words) in enumerate(says):
            start = line["at"] + at - line["from"]
            end = line["at"] + (says[i + 1][0] if i + 1 < len(says) else line["to"] + 0.3) - line["from"]
            out.append((round(start, 3), round(end, 3), words))
    return out


def sound(a):
    lang, out = a.lang, a.out
    os.makedirs(out, exist_ok=True)
    lines = CUT[lang]["lines"]
    fmt = "aformat=sample_rates=48000:channel_layouts=stereo"
    # 1. the narration, each line where the cut puts it
    parts, names = [], []
    for i, line in enumerate(lines):
        start, end = max(0, line["from"] - LEAD), line["to"] + TAIL
        long = end - start
        ms = round((line["at"] - (line["from"] - start)) * 1000)
        parts.append(f"[0:a]atrim=start={start:.3f}:end={end:.3f},asetpts=PTS-STARTPTS,{fmt},afade=t=in:d=0.02,afade=t=out:st={long - 0.08:.3f}:d=0.08,adelay={ms}:all=1[v{i}]")
        names.append(f"[v{i}]")
    graph = ";".join(parts) + f";{''.join(names)}amix=inputs={len(lines)}:normalize=0,highpass=f=70,apad,atrim=0:{LENGTH}[out]"
    raw = os.path.join(out, f"voice-{lang}-raw.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", a.voice, "-filter_complex", graph, "-map", "[out]", "-c:a", "pcm_s24le", raw])
    spoken, _ = loudness(raw)
    lift = -17.0 - spoken
    voice = os.path.join(out, f"voice-{lang}.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"volume={lift:.2f}dB", "-c:a", "pcm_s24le", voice])
    # 2. music under her, drawn down while she speaks; the sea's own sound wherever the camera is under water
    wet = "+".join(f"clip((t-{s})/0.35,0,1)*clip(({e}-t)/0.35,0,1)" for s, e in CUT["underWater"])
    m, sea = CUT["music"], CUT["seaSound"]
    graph = (
        f"[0:a]{fmt},asplit[say][key];"
        f"[1:a]atrim=start={m['from']}:end={m['from'] + LENGTH},asetpts=PTS-STARTPTS,{fmt},"
        f"acompressor=threshold=0.063:ratio=2:attack=40:release=900:makeup=1.41,volume={m['gain']},"
        f"afade=t=in:d=1,afade=t=out:st={LENGTH - 1.2}:d=1.2[bed];"
        "[bed][key]sidechaincompress=threshold=0.04:ratio=3:attack=60:release=600[under];"
        f"[2:a]atrim=start={sea['from']}:end={sea['from'] + LENGTH},asetpts=PTS-STARTPTS,{fmt},volume='{sea['gain']}*({wet})':eval=frame[sea];"
        f"[say][under][sea]amix=inputs=3:normalize=0,alimiter=limit=0.89,atrim=0:{LENGTH}[out]"
    )
    pre = os.path.join(out, f"sound-{lang}-pre.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", voice, "-i", a.music, "-i", a.sea, "-filter_complex", graph, "-map", "[out]", "-c:a", "pcm_s24le", pre])
    # 3. to about -14 LUFS, by one gain for the whole film (the balance of voice, music and sea is not touched again)
    was, _ = loudness(pre)
    final = os.path.join(out, f"sound-{lang}.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af", f"volume={-14.0 - was:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", "-c:a", "pcm_s24le", final])
    whole, peak = loudness(final)
    caps = captions(lang)
    with open(os.path.join(out, f"captions-{lang}.srt"), "w", encoding="utf-8") as f:
        for i, (s, e, words) in enumerate(caps):
            f.write(f"{i + 1}\n{stamp(s)} --> {stamp(e)}\n{words}\n\n")
    told = {
        "language": lang,
        "seconds": LENGTH,
        "narrationAsRecorded": {"LUFS": spoken, "broughtToMinus17By": round(lift, 2)},
        "film": {"LUFS": whole, "truePeakdBTP": peak},
        "lines": [{"id": line["id"], "from": line["at"], "to": round(line["at"] + line["to"] - line["from"], 2)} for line in lines],
        "captions": len(caps),
    }
    json.dump(told, open(os.path.join(out, f"sound-{lang}.json"), "w"), indent=1)
    print(json.dumps(told["film"]), f"narration {spoken} LUFS as recorded")
    for stray in (raw, pre):
        os.remove(stray)


def join(a):
    lang, out = a.lang, a.out
    os.makedirs(out, exist_ok=True)
    fps = CUT["framesASecond"]
    listing = os.path.join(out, f"shots-{lang}.txt")
    with open(listing, "w") as f:
        for name, seconds in CUT["shots"]:
            both = [os.path.join(a.shots, f"{name}.{lang}.mp4"), os.path.join(a.shots, f"{name}.mp4")]
            file = next((p for p in both if os.path.exists(p)), None)
            if not file:
                sys.exit(f"no film of the shot {name} in {a.shots}")
            frames = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file], capture_output=True, text=True).stdout.strip())
            if frames != round(seconds * fps):
                sys.exit(f"{file} has {frames} frames; the cut wants {round(seconds * fps)}")
            f.write(f"file '{file}'\n")
    w, h = CUT["picture"]
    stem = os.path.join(out, f"{a.name}-{lang}")
    look = ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", "-movflags", "+faststart"]
    graph = f"[1:v]scale={w}:{h}:flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuva420p[over];[0:v][over]overlay=format=yuv420,format=yuv420p[v]"
    master = f"{stem}-4k.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-r", str(fps), "-i", listing, "-i", a.overlay, "-i", a.sound, "-filter_complex", graph, "-map", "[v]", "-map", "2:a",
         "-c:v", "libx264", "-preset", "slow", "-crf", str(a.crf), "-profile:v", "high", "-g", str(fps // 2), "-bf", "2", "-r", str(fps), *look, "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-t", str(LENGTH), master])
    run(["ffmpeg", "-v", "error", "-y", "-i", master, "-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high", "-g", str(fps // 2), "-bf", "2", *look, "-c:a", "aac", "-b:a", "256k", f"{stem}-1080p.mp4"])
    run(["ffmpeg", "-v", "error", "-y", "-i", master, "-vf", "scale=960:540:flags=lanczos,fps=30", "-c:v", "libx264", "-preset", "slow", "-crf", "27", *look, "-c:a", "aac", "-b:a", "128k", f"{stem}-small.mp4"])
    for file in (master, f"{stem}-1080p.mp4", f"{stem}-small.mp4"):
        print(f"{os.path.getsize(file) / 1e6:8.1f} MB  {file}")


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sub = p.add_subparsers(dest="what", required=True)
s = sub.add_parser("sound")
s.add_argument("lang", choices=[k for k in CUT if isinstance(CUT[k], dict) and "lines" in CUT[k]])
for name in ("voice", "music", "sea", "out"):
    s.add_argument(f"--{name}", required=True)
s.set_defaults(go=sound)
j = sub.add_parser("join")
j.add_argument("lang")
for name in ("shots", "overlay", "sound", "out"):
    j.add_argument(f"--{name}", required=True)
j.add_argument("--name", default="dive-promo")
j.add_argument("--crf", type=int, default=19)
j.set_defaults(go=join)
args = p.parse_args()
args.go(args)
