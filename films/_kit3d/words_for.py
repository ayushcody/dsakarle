"""words_for.py <film_dir> <beat> <tempo> [<beat> <tempo> ...]: word timings after slow_clip.py stretched these clips.
The words were already checked at import, and a tempo change only moves them, so the times are scaled, not heard again
(the transcriber can mishear a slowed clip that it read correctly before)."""
import json, sys
from pathlib import Path

LEAD = 0.12   # the pad slow_clip.py puts back in front, not stretched
film, a = Path(sys.argv[1]), sys.argv[2:]
man = json.loads((film / "audio/manifest.json").read_text())
for beat, k in zip(a[::2], map(float, a[1::2])):
    f = film / "build/words" / f"{beat}.json"
    words = json.loads(f.read_text())
    for w in words:
        for e in ("start", "end"):
            w[e] = round(max(0.0, LEAD + (w[e] - LEAD) / k), 3)
    end, dur = words[-1]["end"], man[beat]["duration_s"]
    if words[-1]["start"] > dur - 0.35 and len(words) > 2 and words[-2]["start"] < dur - 0.4:   # only the last word is late:
        last = dur - 0.2                                                     # it lies between the one before it and the 0.2 s tail pad
        words[-1]["start"] = round((words[-2]["start"] + last) / 2, 3); words[-2]["end"] = min(words[-2]["end"], words[-1]["start"]); end = last
    if words[-1]["start"] > dur - 0.1:
        sys.exit(f"{beat}: last word starts at {words[-1]['start']:.2f} s but the clip is {dur:.2f} s")
    words[-1]["end"] = end = min(end, round(dur - 0.1, 3))   # the transcriber often runs the last word past the speech
    f.write_text(json.dumps(words, indent=2))
    print(f"{beat}: timings scaled by 1/{k}, last word {end:.2f} s of {dur:.2f} s")
