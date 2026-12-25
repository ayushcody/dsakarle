#!/usr/bin/env python3
"""level_clips.py <film_dir> [--dry-run]

Evens out per-clip loudness before a render so qa_video.py's per-clip spread (<= 1.5 LU) holds.
Two-pass loudnorm on short clips (2-3 s) lands up to ~1 LU off target, so the final mix can fail QA
even though every clip passed the import gate.

For each audio/<beat>.wav further than 0.5 LU from the film's median, apply a plain gain to bring it to
median +/- 0.5 LU, then a true-peak limiter at -1.5 dBTP when the gain is positive. Gain and a limiter never
move the clip's edges, so the edge gate (first/last 30 ms below -50 dB) still holds; it is re-checked anyway.
"""
import array, json, re, subprocess, sys, statistics, pathlib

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


def quiet_edge(wav, reverse=False):
    """True when the first (last) 80 ms hold only room noise, no speech: every 10 ms block below -45 dB RMS."""
    af = ("areverse," if reverse else "") + "atrim=0:0.08,asetpts=N/SR/TB,aformat=sample_fmts=s16:channel_layouts=mono"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-af", af, "-ar", "24000", "-f", "s16le", "-"], capture_output=True).stdout
    x = array.array("h", raw[:len(raw) // 2 * 2]); n = 240
    blocks = [x[i:i + n] for i in range(0, len(x) - n + 1, n)]
    return bool(blocks) and all(sum(v * v for v in b) / n < (32768 * 10 ** (-45 / 20)) ** 2 for b in blocks)


def main():
    film = pathlib.Path(sys.argv[1]); dry = "--dry-run" in sys.argv
    clips = sorted((film / "audio").glob("s*.wav"))
    if not clips:
        sys.exit(f"no clips in {film/'audio'}")
    loud = {c: measure(c) for c in clips}
    med = statistics.median(v[0] for v in loud.values())
    lo, hi = min(v[0] for v in loud.values()), max(v[0] for v in loud.values())
    print(f"level: {len(clips)} clips, median {med:.1f} LUFS, spread {lo:.1f}..{hi:.1f} ({hi-lo:.1f} LU)")
    if abs(med + 16) > 0.5:   # the whole film is off the -16 LUFS target: level towards the target, not towards its own median
        med = -16.0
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
        if (a > -50 or b > -50) and (a <= -50 or quiet_edge(tmp)) and (b <= -50 or quiet_edge(tmp, True)):
            # only hiss in the pad, lifted by the gain: silence the outer 35 ms there, 15 ms fade, well clear of the speech
            f = [] if a <= -50 else ["afade=t=in:st=0.035:d=0.015"]
            f += [] if b <= -50 else ["areverse,afade=t=in:st=0.035:d=0.015,areverse"]
            t2 = c.with_suffix(".edge.wav")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", ",".join(f), "-c:a", codec, str(t2)], check=True)
            t2.replace(tmp); print(f"    {c.stem}: silenced room noise at the edge ({a:.1f}/{b:.1f} dB before)")
            a, b = edge_db(tmp), edge_db(tmp, reverse=True)
        if a > -50 or b > -50:
            tmp.unlink(); print(f"    SKIPPED {c.stem}: edge check would fail ({a:.1f}/{b:.1f} dB)"); continue
        tmp.replace(c); changed += 1
    # alimiter sees samples, not the peaks between them: any clip still over -1.5 dBTP is limited at 8x the rate, or the renderer
    # lowers the whole film (audio_lowered)
    for c in clips:
        pk = measure(c)[1]
        if dry or pk is None or pk <= -1.3:
            continue
        info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name,sample_rate", "-of", "csv=p=0", str(c)],
                              capture_output=True, text=True).stdout.strip().split(",")
        tmp = c.with_suffix(".tp.wav"); sr = int(info[1])
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(c), "-af",
                        f"aresample={sr * 8},alimiter=limit=0.82:attack=5:release=50:level=disabled,aresample={sr}", "-ar", str(sr), "-c:a", info[0], str(tmp)], check=True)
        if edge_db(tmp) > -50 or edge_db(tmp, reverse=True) > -50:
            tmp.unlink(); print(f"    SKIPPED {c.stem}: true-peak limiting would break the edge check"); continue
        i2, p2 = measure(tmp); tmp.replace(c); changed += 1
        print(f"level: {c.stem} true peak {pk:.1f} -> {p2:.1f} dBTP ({i2:.1f} LUFS)")
    if changed:
        v = [measure(c)[0] for c in clips]
        print(f"level: changed {changed}, spread now {min(v):.1f}..{max(v):.1f} ({max(v)-min(v):.1f} LU)")


if __name__ == "__main__":
    main()
