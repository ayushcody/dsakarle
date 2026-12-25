"""AI Studio takes for the shorts: many lines read in one run, cut back into one clip per beat.

    python3 films/_kit3d/studio_takes.py text  <short>:<beat[,beat…]> …          the text to paste (one paragraph per beat)
    python3 films/_kit3d/studio_takes.py split <take.wav> <short>:<beat[,beat…]> …  cut it into inbox-gemini/<short>/<beat>.wav

    python3 films/_kit3d/studio_takes.py auto  <take.wav> …     narrator takes: finds each take's short from its words, splits
                                                                it and files the take as voice-scripts/studio-takes/<short>.wav

<beat> may be `narrator`, `Tara` or `Arjun` for every line of that speaker. Same model and voices as the API clips.
A cut is made only in the middle of a real silence (>= MIN_GAP s) between the last word of one beat and the first word of
the next, found from the word timings, so no word is ever trimmed. No such silence: nothing is written, exit 1.
The pieces are raw: import_voice.py still does the cleaning, loudness and every gate.
"""
import difflib, json, os, shutil, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice_check as V  # noqa: E402

REPO = Path(__file__).resolve().parents[2]
INBOX = REPO / "films/_review/voice-scripts/inbox-gemini"
MIN_GAP = float(os.environ.get('MIN_GAP', 0.25))   # a lower one needs the text gate to pass on both sides


def beats(specs):
    out = []
    for spec in specs:
        short, _, ids = spec.partition(":")
        sb = json.loads((REPO / "films/_shorts" / short / "storyboard.json").read_text())
        allb = [b for s in sb["scenes"] for b in s["beats"]]
        for i in (ids or "narrator").split(","):
            hit = [b for b in allb if b["id"] == i] or [b for b in allb if (b.get("speaker") or "narrator") == i]
            if not hit:
                sys.exit(f"no beat or speaker {i} in {short}")
            out += [(short, b["id"], b["narration"]) for b in hit]
    return out


def split(take, bs, words=None):
    x, sr, _ = V.decode_file(take, V.probe(take))
    words = words or V.transcribe_words(take)
    keys = lambda text: [k for k, _, _ in V.canon(V._plural_digits(text))]
    heard = [(k, i) for i, w in enumerate(words) for k in keys(w["text"].strip())]
    script = [(k, n) for n, b in enumerate(bs) for w in b[2].split() for k in keys(w)]
    m = difflib.SequenceMatcher(None, [k for k, _ in script], [h[0] for h in heard], autojunk=False)
    first = {}
    for a, b, size in m.get_matching_blocks():
        for i in range(size):
            n, w = script[a + i][1], words[heard[b + i][1]]
            first.setdefault(n, w["start"])
    if len(first) < len(bs):
        sys.exit(f"not heard at all: {[bs[n][1] for n in range(len(bs)) if n not in first]}")
    voiced = V.islands(x, sr)
    cuts, bad = [0], []
    for n in range(len(bs) - 1):
        t = first[n + 1] * sr          # word times drift by up to ~0.9 s, but they stay in or next to the real pause
        away = lambda g: max(g[1] - t, t - g[2], 0)
        gaps = [g for g in ((b[0] - a[1], a[1], b[0]) for a, b in zip(voiced, voiced[1:])) if away(g) < 1.1 * sr]
        g = max(gaps, key=lambda g: g[0] - 0.5 * away(g), default=(0, 0, 0))
        if g[0] < MIN_GAP * sr:
            bad.append(f"{bs[n][0]} {bs[n][1]}|{bs[n + 1][1]}: longest silence {g[0] / sr:.2f} s")
        cuts.append((g[1] + g[2]) // 2)
    if bad:
        sys.exit("NOT SPLIT\n  " + "\n  ".join(bad))
    cuts.append(len(x))
    for (short, bid, text), a, b in zip(bs, cuts, cuts[1:]):
        d = INBOX / short; d.mkdir(parents=True, exist_ok=True)
        isl = [i for i in voiced if i[0] >= a and i[1] <= b]
        y = x[a:b].copy()             # the pause around the speech becomes true silence (faint breaths and clicks fail the edge gate)
        keep, fade = int(0.08 * sr), int(0.02 * sr)
        i, j = max(0, isl[0][0] - a - keep), min(len(y), isl[-1][1] - a + keep)
        ramp = V.np.linspace(0, 1, fade, dtype=V.np.float32)
        y[:i] = 0; y[i:i + fade] *= ramp; y[j:] = 0; y[j - fade:j] *= ramp[::-1]
        V.G._write_wav(d / f"{bid}.wav", y, sr)
        sp = (isl[-1][1] - isl[0][0]) / sr
        print(f"{short} {bid}: {(b - a) / sr:.1f} s, {len(text.split()) / sp * 60:.0f} wpm")


def auto(take):
    words = V.transcribe_words(take)
    bag = {k for k, _, _ in V.canon(" ".join(w["text"] for w in words))}
    best = (0, None)
    for p in (REPO / "films/_shorts").glob("*/storyboard.json"):
        if p.parent.name.endswith(".stand-in"):
            continue
        bs = beats([p.parent.name])
        mine = {k for _, _, t in bs for k, _, _ in V.canon(t)}
        best = max(best, (len(bag & mine) / len(bag | mine), p.parent.name))
    if best[0] < 0.7:
        return print(f"{Path(take).name}: no short matches (closest {best[1]}, {best[0]:.2f})")
    try:
        split(take, beats([best[1]]), words)
    except SystemExit as e:
        return print(f"{Path(take).name} = {best[1]}: {e}")
    d = REPO / "films/_review/voice-scripts/studio-takes"; d.mkdir(exist_ok=True)
    shutil.move(take, d / f"{best[1]}.wav")
    print(f"{Path(take).name} = {best[1]} ({best[0]:.2f})")


if __name__ == "__main__":
    if sys.argv[1] == "auto":
        with ThreadPoolExecutor(3) as pool:
            list(pool.map(auto, sys.argv[2:]))
        sys.exit()
    if sys.argv[1] == "text":
        print("\n\n".join(b[2] for b in beats(sys.argv[2:])))
    else:
        split(sys.argv[2], beats(sys.argv[3:]))
