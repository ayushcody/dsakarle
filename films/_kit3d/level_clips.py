#!/usr/bin/env python3
"""level_clips.py <film_dir> [--dry-run]

Evens out per-clip loudness before a render so qa_video.py's per-clip spread (<= 1.5 LU) holds.
Two-pass loudnorm on short clips (2-3 s) lands up to ~1 LU off target, so the final mix can fail QA
even though every clip passed the import gate.

For each audio/<beat>.wav further than 0.5 LU from the film's median, apply a plain gain to bring it to
median +/- 0.5 LU, then a true-peak limiter at -1.5 dBTP when the gain is positive. Gain and a limiter never
move the clip's edges, so the edge gate (first/last 30 ms below -50 dB) still holds; it is re-checked anyway.
"""
import json, re, subprocess, sys, statistics, pathlib

TOL = 0.5


def measure(wav):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(wav), "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", out)
    p = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", out)
    return float(i[-1]), float(p[-1]) if p else None


def edge_db(wav, reverse=False):
    af = ("areverse," if reverse else "") + "atrim=0:0.03,volumedetect"
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", af, "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"max_volume: (-?[\d.]+|-inf) dB", out)
    return -999.0 if not m or m.group(1) == "-inf" else float(m.group(1))


def main():
    film = pathlib.Path(sys.argv[1]); dry = "--dry-run" in sys.argv
    clips = sorted((film / "audio").glob("s*.wav"))
    if not clips:
        sys.exit(f"no clips in {film/'audio'}")
    loud = {c: measure(c) for c in clips}
    med = statistics.median(v[0] for v in loud.values())
    lo, hi = min(v[0] for v in loud.values()), max(v[0] for v in loud.values())
    print(f"level: {len(clips)} clips, median {med:.1f} LUFS, spread {lo:.1f}..{hi:.1f} ({hi-lo:.1f} LU)")
    changed = 0
    for c, (i, pk) in loud.items():
        if abs(i - med) <= TOL:
            continue
        target = med - TOL if i < med else med + TOL
        g = round(target - i, 2)
        print(f"  {c.stem}: {i:.1f} -> {target:.1f} LUFS ({g:+.2f} dB)" + (" [dry run]" if dry else ""))
        if dry:
            continue
        codec = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name", "-of", "csv=p=0", str(c)],
                               capture_output=True, text=True).stdout.strip() or "pcm_s16le"
        af = f"volume={g}dB" + (",alimiter=limit=0.82:attack=5:release=50:level=disabled" if g > 0 else "")
        tmp = c.with_suffix(".lvl.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(c), "-af", af, "-c:a", codec, str(tmp)], check=True)
        a, b = edge_db(tmp), edge_db(tmp, reverse=True)
        if a > -50 or b > -50:
            tmp.unlink(); print(f"    SKIPPED {c.stem}: edge check would fail ({a:.1f}/{b:.1f} dB)"); continue
        tmp.replace(c); changed += 1
    if changed:
        v = [measure(c)[0] for c in clips]
        print(f"level: changed {changed}, spread now {min(v):.1f}..{max(v):.1f} ({max(v)-min(v):.1f} LU)")


if __name__ == "__main__":
    main()
